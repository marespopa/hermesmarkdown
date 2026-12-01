"use client";

import React, { useEffect, useState } from "react";
import { useAtom } from "jotai";
import { useTranslations } from "next-intl";
import { HiOutlineRefresh } from "react-icons/hi";
import {
  atom_aiEnabled,
  atom_aiProvider,
  atom_availableClaudeModels,
  atom_availableGeminiModels,
  atom_availableOllamaModels,
  atom_claudeKey,
  atom_geminiKey,
  atom_ollamaBaseUrl,
  atom_ollamaKey,
  DEFAULT_OLLAMA_BASE_URL,
  atom_selectedAiModel,
  atom_aiWebSearchEnabled,
} from "@/app/atoms/atoms";
import Button from "@/app/components/Button";
import Input from "@/app/components/Input";
import Toggle from "@/app/components/Toggle";
import { showErrorToast, showSuccessToast } from "@/app/components/Toastr";
import { fetchClaudeModels, fetchGeminiModels, fetchOllamaModels, isLocalBaseUrl, testAIConnection } from "@/app/services/ai";
import { AUTO_MODEL_ID } from "@/app/editor/components/ai-chat/auto-model";
import { SegmentedControl, SelectControl, SettingGroup, SettingItem, SettingNote } from "../components/SettingControls";

// Per-provider names, defaults, and the model list shown before the real one
// loads. Where to get a key is in the messages (settings.ai.keyWhere).
const PROVIDERS = {
  claude: {
    name: "Claude",
    keyPlaceholder: "sk-ant-...",
    fallbackModels: [
      { id: "sonnet-5", name: "Claude Sonnet 5" },
      { id: "haiku-4-5", name: "Claude 4.5 Haiku" },
      { id: "opus-4-8", name: "Claude 4.8 Opus" },
    ],
    fetchModels: fetchClaudeModels,
  },
  gemini: {
    name: "Gemini",
    keyPlaceholder: "AIza...",
    fallbackModels: [
      { id: "gemini-3.5-flash", name: "Gemini 3.5 Flash" },
      { id: "gemini-3.1-pro", name: "Gemini 3.1 Pro (Preview)" },
      { id: "gemini-3.1-flash-lite", name: "Gemini 3.1 Flash-Lite" },
    ],
    fetchModels: fetchGeminiModels,
  },
  ollama: {
    name: "Ollama",
    keyPlaceholder: "",
    fallbackModels: [],
    fetchModels: fetchOllamaModels,
  },
} as const;

type Provider = keyof typeof PROVIDERS;

// Settings → AI Features: an off-by-default switch, then (once on) the
// provider, your API key (for Ollama, its base URL and an optional key), the
// model loaded from the key's account and a connection check, and for Claude, whether the companion may search the
// web (off by default). Turning it off keeps the key; Remove key deletes it.
export default function AiSettings() {
  const t = useTranslations("settings.ai");
  const [aiEnabled, setAiEnabled] = useAtom(atom_aiEnabled);
  const [aiProvider, setAiProvider] = useAtom(atom_aiProvider);
  const [selectedAiModel, setSelectedAiModel] = useAtom(atom_selectedAiModel);
  const [claudeKey, setClaudeKey] = useAtom(atom_claudeKey);
  const [geminiKey, setGeminiKey] = useAtom(atom_geminiKey);
  const [availableGeminiModels, setAvailableGeminiModels] = useAtom(atom_availableGeminiModels);
  const [availableClaudeModels, setAvailableClaudeModels] = useAtom(atom_availableClaudeModels);
  const [ollamaKey, setOllamaKey] = useAtom(atom_ollamaKey);
  const [ollamaBaseUrl, setOllamaBaseUrl] = useAtom(atom_ollamaBaseUrl);
  const [availableOllamaModels, setAvailableOllamaModels] = useAtom(atom_availableOllamaModels);
  const [isFetchingModels, setIsFetchingModels] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [webSearchEnabled, setWebSearchEnabled] = useAtom(atom_aiWebSearchEnabled);

  const provider = PROVIDERS[aiProvider];
  const isOllama = aiProvider === "ollama";
  const key = aiProvider === "claude" ? claudeKey : aiProvider === "gemini" ? geminiKey : ollamaKey;
  const setKey = aiProvider === "claude" ? setClaudeKey : aiProvider === "gemini" ? setGeminiKey : setOllamaKey;
  const availableModels = aiProvider === "claude" ? availableClaudeModels : aiProvider === "gemini" ? availableGeminiModels : availableOllamaModels;
  const setAvailableModels = aiProvider === "claude" ? setAvailableClaudeModels : aiProvider === "gemini" ? setAvailableGeminiModels : setAvailableOllamaModels;
  // Ollama needs a base URL, not a key; the key is optional.
  const baseUrl = ollamaBaseUrl.trim();
  const ready = isOllama ? baseUrl.length > 0 : key.length > 0;
  const localOllama = isOllama && isLocalBaseUrl(baseUrl);

  useEffect(() => {
    if (!aiEnabled || !ready || availableModels.length > 0 || fetchError) return;
    const loadModels = async () => {
      setIsFetchingModels(true);
      setFetchError(null);
      try {
        const loaded = await provider.fetchModels(key, baseUrl);
        setAvailableModels(loaded);
        // A model the instance doesn't have is replaced by its first one.
        if (isOllama && loaded.length > 0 && selectedAiModel !== AUTO_MODEL_ID && !loaded.some((m: { id: string }) => m.id === selectedAiModel)) {
          setSelectedAiModel(loaded[0].id);
        }
      } catch (error: any) {
        setFetchError(error.message || t("modelLoadError"));
      } finally {
        setIsFetchingModels(false);
      }
    };
    loadModels();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the picked model is only read, never a trigger
  }, [aiEnabled, ready, key, baseUrl, availableModels.length, setAvailableModels, fetchError, provider, isOllama]);

  const handleTestConnection = async () => {
    setIsTestingConnection(true);
    try {
      const result = await testAIConnection(aiProvider, key, isOllama ? baseUrl : undefined);
      if (result.success) {
        showSuccessToast(t("connected", { provider: provider.name }));
      } else {
        showErrorToast(t("connectFailed", { error: String(result.error) }));
      }
    } catch (error: any) {
      showErrorToast(t("connectFailed", { error: error.message || t("unknownError") }));
    } finally {
      setIsTestingConnection(false);
    }
  };

  const removeKey = () => {
    setKey("");
    if (!isOllama) setAvailableModels([]);
    setFetchError(null);
  };

  const resetUrl = () => {
    setOllamaBaseUrl(DEFAULT_OLLAMA_BASE_URL);
    setAvailableOllamaModels([]);
    setFetchError(null);
  };

  const models: ReadonlyArray<{ id: string; name: string }> =
    availableModels.length > 0 ? availableModels : provider.fallbackModels;

  return (
    <>
      <SettingGroup>
        <SettingItem
          label={t("enable")}
          description={t("enableDescription")}
          control={<Toggle variant="soft" active={aiEnabled} onChange={setAiEnabled} label={t("enable")} />}
        />
      </SettingGroup>

      {aiEnabled && (
        <>
        <SettingGroup title={t("setupGroup")}>
          <SettingItem
            label={t("provider")}
            control={
              <SegmentedControl<Provider>
                options={[{ label: "Claude", value: "claude" }, { label: "Gemini", value: "gemini" }, { label: "Ollama", value: "ollama" }]}
                value={aiProvider}
                onChange={(next) => {
                  setAiProvider(next);
                  setSelectedAiModel(AUTO_MODEL_ID);
                }}
              />
            }
          />
          {isOllama && (
            <SettingItem
              label={t("baseUrl")}
              description={
                localOllama ? t("baseUrlLocal") : t("baseUrlCloud")
              }
              layout="stack"
              control={
                <div className="flex flex-col gap-1">
                  <Input
                    name="ollamaBaseUrl"
                    value={ollamaBaseUrl}
                    placeholder={DEFAULT_OLLAMA_BASE_URL}
                    handleChange={(e) => {
                      setOllamaBaseUrl(e.target.value.trim());
                      setAvailableOllamaModels([]);
                      setFetchError(null);
                    }}
                  />
                  {ollamaBaseUrl !== DEFAULT_OLLAMA_BASE_URL && (
                    <div className="flex items-center gap-2">
                      <Button variant="secondary" onClick={resetUrl} className="h-8 px-4 text-ui-footnote font-medium">
                        {t("resetUrl")}
                      </Button>
                    </div>
                  )}
                </div>
              }
            />
          )}
          <SettingItem
            label={isOllama ? t("apiKeyOptional") : t("apiKey")}
            description={t("apiKeyDescription", { where: t(`keyWhere.${aiProvider}`) })}
            layout="stack"
            control={
              <div className="flex flex-col gap-1">
                <Input
                  name={aiProvider === "claude" ? "claudeKey" : aiProvider === "gemini" ? "geminiKey" : "ollamaKey"}
                  value={key}
                  type="password"
                  placeholder={provider.keyPlaceholder || t("keyOptionalPlaceholder")}
                  handleChange={(e) => setKey(e.target.value.trim())}
                />
                {ready && (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      disabled={isTestingConnection}
                      onClick={handleTestConnection}
                      className="h-8 px-4 text-ui-footnote font-medium"
                    >
                      {isTestingConnection && <HiOutlineRefresh className="animate-spin" />}
                      {isTestingConnection ? t("checking") : t("testConnection")}
                    </Button>
                    {key && (
                      <Button variant="secondary" onClick={removeKey} className="h-8 px-4 text-ui-footnote font-medium">
                        {t("removeKey")}
                      </Button>
                    )}
                  </div>
                )}
              </div>
            }
          />
          {ready && (
            <SettingItem
              label={t("model")}
              description={
                isFetchingModels
                  ? t("modelLoading")
                  : fetchError
                    ? t(isOllama ? "modelLoadFailed" : "modelLoadFailedFallback", { error: fetchError })
                    : isOllama && models.length === 0
                      ? t("modelNoneOllama")
                      : isOllama
                        ? t("modelOllama")
                        : t("modelKey")
              }
              control={
                <div className="flex items-center gap-2">
                  <SelectControl value={selectedAiModel} onChange={(v) => setSelectedAiModel(v as any)} ariaLabel={t("model")}>
                    <option value={AUTO_MODEL_ID}>{t("modelAuto")}</option>
                    {models.map((m) => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </SelectControl>
                  <Button
                    variant="icon-small"
                    onClick={() => {
                      setAvailableModels([]);
                      setFetchError(null);
                    }}
                    title={t("refreshModels")}
                    aria-label={t("refreshModels")}
                  >
                    <HiOutlineRefresh size={18} className={isFetchingModels ? "animate-spin" : ""} />
                  </Button>
                </div>
              }
            />
          )}
          {aiProvider === "claude" && (
            <SettingItem
              label={t("webSearch")}
              description={t("webSearchDescription")}
              control={<Toggle variant="soft" active={webSearchEnabled} onChange={setWebSearchEnabled} label={t("webSearch")} />}
            />
          )}
          <SettingNote>{t(localOllama ? "sentLocal" : "sentServer", { provider: provider.name })}</SettingNote>
        </SettingGroup>
        </>
      )}
    </>
  );
}
