import { beginAiAction, dismissAiActionStatus, finishAiActionSuccess, finishAiActionError } from "./ai-status";

import type { AIProvider } from "@/app/atoms/ai-atoms";
import { appT } from "@/app/i18n/app-translator";
import { AUTO_MODEL_ID, resolveAutoModel } from "@/app/editor/components/ai-chat/auto-model";
import { DEFAULT_OLLAMA_BASE_URL } from "@/app/atoms/ai-atoms";

export type { AIProvider };


const getFromStorage = (key: string) => {
  if (typeof window === 'undefined') return null;
  const val = localStorage.getItem(key);
  if (!val) return null;
  try {
    return JSON.parse(val);
  } catch {
    return val;
  }
};

// The Ollama base URL and whether it is a local instance the server can't (and
// shouldn't) reach: those are called straight from the browser.
export const getOllamaBaseUrl = (): string => getFromStorage("hermes_ollama_base_url") || DEFAULT_OLLAMA_BASE_URL;

export const isLocalBaseUrl = (baseUrl: string): boolean => {
  try {
    const host = new URL(baseUrl).hostname.replace(/^\[|\]$/g, '');
    return host === 'localhost' || host === '::1' || /^127\./.test(host)
      || /^10\./.test(host) || /^192\.168\./.test(host) || /^172\.(1[6-9]|2\d|3[01])\./.test(host)
      || host.endsWith('.local');
  } catch {
    return false;
  }
};

// The models the Ollama instance last reported, so Auto can pick among them
// without a request.
let knownOllamaModels: { id: string; name: string }[] = [];

// The picked model; Auto (the default) is the provider's balanced model
// here. The companion picks per message itself (use-companion-chat.ts).
const selectedModel = (provider: AIProvider): string => {
  const picked = getFromStorage("selectedAiModel") || AUTO_MODEL_ID;
  return picked === AUTO_MODEL_ID ? resolveAutoModel(provider, 'balanced', knownOllamaModels) : picked;
};

// `model` overrides the picked one: the companion's per-message Auto choice.
export const getAIConfig = (model?: string) => {
  const provider = (getFromStorage("hermes_ai_provider") as AIProvider) || 'claude';
  const apiKey = getFromStorage(`hermes_${provider}_key`) || '';
  const modelKey = model || selectedModel(provider);

  if (provider === 'ollama') {
    if (!modelKey) throw new Error('No model available. Open Settings → AI to load your models (pull one in Ollama first).');
    return { provider, apiKey, baseUrl: getOllamaBaseUrl(), modelKey };
  }
  if (!apiKey) {
    throw new Error(`No API key set for ${provider}. Please add it in Settings.`);
  }

  return { provider, apiKey, modelKey };
};

// Whether the AI companion may search the web (Settings → AI Features).
export const isWebSearchEnabled = () => getFromStorage("hermes_ai_web_search") === true;

// A provider error in plain words, in the app's language; an unknown one as it came.
export const beautifyAIError = (error: string) => {
  const t = appT("ai");
  const lowerError = error.toLowerCase();

  // Checked first: a too-long request is the usual cause of a sudden failure
  // in a long chat or with a big file attached.
  if (
    lowerError.includes("prompt is too long") ||
    lowerError.includes("context length") ||
    lowerError.includes("context window") ||
    lowerError.includes("maximum context") ||
    lowerError.includes("too many tokens") ||
    lowerError.includes("input token count") ||
    lowerError.includes("payload too large") ||
    lowerError.includes("request entity too large") ||
    lowerError.includes("request_too_large")
  ) {
    return t("errors.tooLong");
  }

  if (lowerError.includes("quota exceeded") || lowerError.includes("exceeded your current quota")) {
    const retryMatch = error.match(/retry in ([\d.]+)s/i);
    return retryMatch ? t("errors.quotaRetry", { seconds: Math.ceil(parseFloat(retryMatch[1])) }) : t("errors.quota");
  }
  
  if (lowerError.includes("rate limit") || lowerError.includes("429")) {
    return t("errors.rateLimit");
  }

  if (lowerError.includes("high demand") || lowerError.includes("overloaded") || lowerError.includes("529")) {
    return t("errors.overloaded");
  }
  
  if (
    lowerError.includes("unauthorized") ||
    lowerError.includes("authentication") ||
    lowerError.includes("api key not valid") ||
    lowerError.includes("api_key_invalid") ||
    lowerError.includes("permission_denied") ||
    (lowerError.includes("invalid") && (lowerError.includes("api key") || lowerError.includes("api-key")))
  ) {
    return t("errors.apiKey");
  }

  if (lowerError.includes("usage credits") || lowerError.includes("free usage") || lowerError.includes("upgrade for included usage")) {
    // Ollama names a model the plan does include ("Try gemma4:31b-cloud, ..."); keep that hint.
    const suggestion = error.match(/Try ([\w.:-]+)/i)?.[1];
    return suggestion ? t("errors.ollamaPlanTry", { model: suggestion }) : t("errors.ollamaPlan");
  }

  if (lowerError.includes("base url") && lowerError.includes("not allowed")) {
    return t("errors.baseUrl");
  }

  if (lowerError.includes("404") || lowerError.includes("not found")) {
    return t("errors.modelNotFound");
  }

  if (lowerError.includes("cannot connect to api") || lowerError.includes("econnrefused") || lowerError.includes("fetch failed")) {
    return t("errors.ollamaUnreachable");
  }

  if (lowerError.includes("failed to fetch") || lowerError.includes("network error")) {
    return t("errors.network");
  }

  return error;
};

// A request that hasn't answered by then is reported, not left spinning.
const AI_TIMEOUT_MS = 120_000;

// POSTs to the AI proxy and returns its JSON. Times out after AI_TIMEOUT_MS,
// and a reply that isn't JSON (a platform error page, a cut-off response)
// becomes an error naming its status instead of a parse error.
// `signal` lets the caller cancel; a cancelled request throws an AbortError.
async function postAI(body: Record<string, unknown>, fallbackError: (status: number) => string, signal?: AbortSignal) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), AI_TIMEOUT_MS);
  const cancel = () => controller.abort();
  signal?.addEventListener('abort', cancel);
  try {
    const response = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const data = await response.json().catch(() => null);
    if (!response.ok || !data) {
      throw new Error(data?.error || fallbackError(response.status));
    }
    return data;
  } catch (error: any) {
    if (signal?.aborted) throw new DOMException('The AI request was cancelled.', 'AbortError');
    if (error?.name === 'AbortError') {
      throw new Error(appT("ai")("errors.timeout"));
    }
    throw error;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', cancel);
  }
}

/**
 * Fetches available Claude models via the server proxy (Anthropic's API doesn't
 * allow direct browser calls, unlike Gemini's).
 */
export async function fetchClaudeModels(apiKey: string) {
  try {
    const response = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'models', provider: 'claude', apiKey }),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || appT("ai")("errors.modelsFailedStatus", { status: response.status }));
    }
    return data.models as { id: string; name: string }[];
  } catch (error: any) {
    throw new Error(beautifyAIError(error.message || appT("ai")("errors.modelsFailed")));
  }
}

/**
 * Lists the models an Ollama instance has (its /api/tags). A cloud or hosted
 * instance goes through the server proxy, which guards the URL; a local one is
 * asked directly by the browser (the instance must allow it via OLLAMA_ORIGINS).
 */
export async function fetchOllamaModels(apiKey: string, baseUrl: string = getOllamaBaseUrl()) {
  try {
    if (isLocalBaseUrl(baseUrl)) {
      const response = await fetch(`${baseUrl.replace(/\/+$/, '')}/api/tags`, {
        headers: apiKey ? { Authorization: `Bearer ${apiKey}` } : {},
      });
      if (!response.ok) throw new Error(appT("ai")("errors.modelsFailedStatus", { status: response.status }));
      const data = await response.json();
      return (knownOllamaModels = (data.models || []).map((m: any) => ({ id: m.name, name: m.name })));
    }
    const response = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'models', provider: 'ollama', apiKey, baseUrl }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || appT("ai")("errors.modelsFailedStatus", { status: response.status }));
    return (knownOllamaModels = data.models as { id: string; name: string }[]);
  } catch (error: any) {
    throw new Error(beautifyAIError(error.message || appT("ai")("errors.modelsFailed")));
  }
}

export async function fetchGeminiModels(apiKey: string) {
  try {
    const url = `https://generativelanguage.googleapis.com/v1/models`;
    const response = await fetch(url, {
      headers: {
        'x-goog-api-key': apiKey,
        'Content-Type': 'application/json',
      }
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || appT("ai")("errors.modelsFailedStatus", { status: response.status }));
    }

    const data = await response.json();
    const models = data.models || [];
    
    return models.map((m: any) => ({
      id: m.name.replace('models/', ''), // Strip for consistency
      name: m.displayName || m.name
    }));
  } catch (error: any) {
    throw new Error(beautifyAIError(error.message || appT("ai")("errors.modelsFailed")));
  }
}

/**
 * Simple text generation for Summarize, Expand, Improve features. Cancelled
 * through `signal`, it clears the AI status quietly and throws an AbortError.
 */
export async function callAI(system: string, prompt: string, signal?: AbortSignal) {
  const seq = beginAiAction(appT("ai")("thread.thinking"));

  try {
    const config = getAIConfig();
    // A local Ollama instance is asked straight from the browser.
    if (config.provider === 'ollama' && isLocalBaseUrl(config.baseUrl)) {
      const { localOllamaText } = await import("./ollama-direct");
      const text = await localOllamaText({ apiKey: config.apiKey, baseUrl: config.baseUrl, modelKey: config.modelKey, system, prompt }, signal);
      finishAiActionSuccess(seq, appT("ai")("thread.done"));
      return text;
    }
    const data = await postAI({ action: 'text', ...config, system, prompt }, (status) => appT("ai")("errors.generateFailed", { status }), signal);

    finishAiActionSuccess(seq, appT("ai")("thread.done"));
    return data.text;
  } catch (error: any) {
    if (signal?.aborted) {
      dismissAiActionStatus(seq);
      throw error;
    }
    console.error("AI Generation Error:", error);
    const message = beautifyAIError(error.message || appT("ai")("errors.unexpected"));
    finishAiActionError(seq, message);
    throw new Error(message);
  }
}

/**
 * Validates the connection for a given provider and key.
 */
export async function testAIConnection(provider: AIProvider, apiKey: string, baseUrl?: string) {
  const modelKey = selectedModel(provider);

  try {
    if (provider === 'ollama' && baseUrl && isLocalBaseUrl(baseUrl)) {
      await fetchOllamaModels(apiKey, baseUrl);
      return { success: true };
    }
    const response = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'test',
        provider,
        apiKey,
        modelKey,
        ...(provider === 'ollama' ? { baseUrl } : {}),
      })
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || appT("ai")("errors.testFailed"));

    return { success: true };
  } catch (error: any) {
    return { 
      success: false, 
      error: beautifyAIError(error.message || appT("ai")("errors.testUnexpected"))
    };
  }
}
