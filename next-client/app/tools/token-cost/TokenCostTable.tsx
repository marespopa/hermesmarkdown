import { useLocale, useTranslations } from "next-intl";
import { englishTokenTable } from "@/app/i18n/english";
import { MODEL_PRICES, PRICES_AS_OF, formatUsd, isExactCount, modelCost } from "./model-prices";

interface Props {
  // Input tokens; null while the tokenizer is still loading.
  inputTokens: number | null;
  // The expected reply. Without it, one Cost column prices the input only.
  outputTokens?: number;
  /** In the app (the Token cost dialog): words and prices in the app's language. The tools pages stay English. */
  inApp?: boolean;
}

const CELL = "px-3 py-2 text-right tabular-nums";

// What `inputTokens` in and `outputTokens` out cost on each model in
// MODEL_PRICES. Shared by the calculator page (input, reply, total) and the
// editor's Token cost dialog (input only).
export default function TokenCostTable({ inputTokens, outputTokens, inApp = false }: Props) {
  const tApp = useTranslations("editor.tokens.table");
  const appLocale = useLocale();
  const t = inApp ? tApp : (englishTokenTable as unknown as typeof tApp);
  const locale = inApp ? appLocale : "en";
  const usd = (amount: number) => formatUsd(amount, locale);
  const show = (amount: number) => (inputTokens === null ? "…" : usd(amount));
  const withReply = outputTokens !== undefined;

  return (
    <div className="space-y-2">
      <div className="overflow-x-auto rounded-xl border border-edge-subtle">
        <table className="w-full text-ui-subhead">
          <thead className="text-ui-footnote text-fg-muted">
            <tr className="border-b border-edge-subtle">
              <th scope="col" className="px-3 py-2 text-left font-medium">{t("model")}</th>
              {withReply ? (
                <>
                  <th scope="col" className={`${CELL} font-medium`}>{t("input")}</th>
                  <th scope="col" className={`${CELL} font-medium`}>{t("reply")}</th>
                  <th scope="col" className={`${CELL} font-medium`}>{t("total")}</th>
                </>
              ) : (
                <th scope="col" className={`${CELL} font-medium`}>{t("cost")}</th>
              )}
            </tr>
          </thead>
          <tbody>
            {MODEL_PRICES.map((model) => {
              const cost = modelCost(model, inputTokens ?? 0, outputTokens ?? 0);
              return (
                <tr key={model.id} className="border-b border-edge-subtle last:border-0">
                  <th scope="row" className="px-3 py-2 text-left font-normal">
                    <span className="font-semibold">{model.name}</span>
                    {!isExactCount(model) && <span className="text-fg-muted" title={t("estimated")}>{" ≈"}</span>}
                    <span className="block text-ui-caption text-fg-muted">
                      {t("perMillion", { prices: withReply ? `${usd(model.input)} / ${usd(model.output)}` : usd(model.input) })}
                    </span>
                  </th>
                  {withReply && <td className={CELL}>{show(cost.input)}</td>}
                  {withReply && <td className={CELL}>{show(cost.output)}</td>}
                  <td className={`${CELL} font-semibold`}>{show(cost.total)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-ui-caption text-fg-muted">
        {t(withReply ? "noteBoth" : "noteInput", { date: PRICES_AS_OF })}
      </p>
    </div>
  );
}
