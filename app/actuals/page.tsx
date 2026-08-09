"use client";

import React, { useMemo, useRef, useState } from "react";
import { Card, Money, SectionLabel } from "@/components/ui";
import { buildProforma, currentMonth, monthLabel } from "@/lib/engine";
import { money } from "@/lib/format";
import { parseUpload } from "@/lib/parse";
import { useStore } from "@/lib/store";

type Kind = "pnl" | "balance";

interface Draft {
  kind: Kind;
  month: string;
  fileName: string;
  income: string;
  expenses: string;
  net: string;
  cash: string;
  creditCards: string;
  investments: string;
  parsedOk: boolean;
}

export default function ActualsPage() {
  const { data, addPnl, addBalance, removePnl, removeBalance } = useStore();
  const [kind, setKind] = useState<Kind>("pnl");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    setBusy(true);
    setError(null);
    try {
      const parsed = await parseUpload(file, kind);
      const month = parsed.month ?? currentMonth();
      if (parsed.kind === "pnl") {
        setDraft({
          kind: "pnl",
          month,
          fileName: file.name,
          income: parsed.income?.toFixed(2) ?? "",
          expenses: parsed.expenses?.toFixed(2) ?? "",
          net: parsed.net?.toFixed(2) ?? "",
          cash: "",
          creditCards: "",
          investments: "",
          parsedOk: parsed.net !== null || parsed.income !== null
        });
      } else {
        setDraft({
          kind: "balance",
          month,
          fileName: file.name,
          income: "",
          expenses: "",
          net: "",
          cash: parsed.cash?.toFixed(2) ?? "",
          creditCards: parsed.creditCards?.toFixed(2) ?? "",
          investments: "",
          parsedOk: parsed.cash !== null
        });
      }
    } catch {
      setError("Couldn't read that file. Export from QuickBooks as Excel (.xlsx) or CSV and try again.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function save() {
    if (!draft) return;
    const num = (s: string) => {
      const n = parseFloat(s);
      return isNaN(n) ? null : n;
    };
    if (draft.kind === "pnl") {
      const income = num(draft.income) ?? 0;
      const expenses = num(draft.expenses) ?? 0;
      const net = num(draft.net) ?? income - expenses;
      addPnl({ month: draft.month, income, expenses, net, note: draft.fileName });
    } else {
      addBalance({
        month: draft.month,
        cash: num(draft.cash) ?? 0,
        creditCards: num(draft.creditCards) ?? 0,
        investments: num(draft.investments),
        autoLoan: null,
        edith: null,
        note: draft.fileName
      });
    }
    setDraft(null);
  }

  const proforma = useMemo(
    () => buildProforma(data.assumptions, data.balances, data.pnl),
    [data]
  );
  const varianceRows = proforma.filter((r) => r.actualNet !== null);
  const pnlSorted = [...data.pnl].sort((a, b) => (a.month < b.month ? 1 : -1));
  const balSorted = [...data.balances].sort((a, b) => (a.month < b.month ? 1 : -1));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-navy">Actuals</h1>
        <p className="mt-1 max-w-2xl text-[14px] leading-relaxed text-mist">
          Upload QuickBooks exports. A <strong className="text-ink">Profit &amp; Loss</strong> records how a
          month really went and feeds the actual-vs-plan comparison. A{" "}
          <strong className="text-ink">Balance Sheet</strong> updates your real cash and card balances — the
          whole plan re-projects forward from the latest one.
        </p>
      </div>

      <Card>
        {/* Kind selector */}
        <div className="mb-4 inline-flex rounded-full border border-line bg-limestone p-1">
          {(
            [
              ["pnl", "Profit & Loss"],
              ["balance", "Balance Sheet"]
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              onClick={() => setKind(k)}
              className={`rounded-full px-4 py-1.5 text-[13px] font-medium transition ${
                kind === k ? "bg-navy text-white" : "text-ink hover:bg-line/50"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line bg-limestone px-6 py-10 text-center transition hover:border-cypress">
          <input
            ref={fileRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            className="sr-only"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
          <span className="text-[15px] font-medium text-ink">
            {busy ? "Reading…" : `Choose the ${kind === "pnl" ? "Profit & Loss" : "Balance Sheet"} file`}
          </span>
          <span className="text-[12.5px] text-mist">
            QuickBooks → Reports → {kind === "pnl" ? "Profit and Loss" : "Balance Sheet"} → Export to
            Excel (.xlsx or .csv)
          </span>
        </label>
        {error && <p className="mt-3 text-[13px] text-clay">{error}</p>}

        {/* Review parsed values before saving */}
        {draft && (
          <div className="mt-5 rounded-2xl border border-honey-line bg-honey-soft p-5">
            <div className="mb-1 text-[13px] font-semibold text-ink">
              Check the numbers from <span className="font-mono">{draft.fileName}</span>
            </div>
            <p className="mb-4 text-[12.5px] text-mist">
              {draft.parsedOk
                ? "Found these totals — correct anything, then save."
                : "Couldn't find the totals automatically — enter them from the report, then save."}
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="block">
                <span className="mb-1 block text-[12px] font-medium">Month</span>
                <input
                  type="month"
                  value={draft.month}
                  onChange={(e) => setDraft({ ...draft, month: e.target.value })}
                  className="w-full rounded-lg border border-line bg-surface px-3 py-2 font-mono text-[13.5px]"
                />
              </label>
              {draft.kind === "pnl" ? (
                <>
                  <Field label="Total income" value={draft.income} onChange={(v) => setDraft({ ...draft, income: v })} />
                  <Field label="Total expenses" value={draft.expenses} onChange={(v) => setDraft({ ...draft, expenses: v })} />
                  <Field label="Net income" value={draft.net} onChange={(v) => setDraft({ ...draft, net: v })} />
                </>
              ) : (
                <>
                  <Field label="Total cash (bank accounts)" value={draft.cash} onChange={(v) => setDraft({ ...draft, cash: v })} />
                  <Field label="Total credit cards" value={draft.creditCards} onChange={(v) => setDraft({ ...draft, creditCards: v })} />
                  <Field label="Investments (optional)" value={draft.investments} onChange={(v) => setDraft({ ...draft, investments: v })} />
                </>
              )}
            </div>
            <div className="mt-4 flex gap-2">
              <button
                onClick={save}
                className="rounded-full bg-cypress px-5 py-2 text-[13px] font-medium text-white transition hover:bg-cypress-deep"
              >
                Save {draft.kind === "pnl" ? "P&L" : "balance sheet"} for {monthLabel(draft.month)}
              </button>
              <button
                onClick={() => setDraft(null)}
                className="rounded-full border border-line bg-surface px-5 py-2 text-[13px] font-medium text-ink"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </Card>

      {/* Variance */}
      {varianceRows.length > 0 && (
        <Card
          title="Actual vs plan, by month"
          subtitle="Compare NET first: the plan's outflow includes debt payments and reserves that a QuickBooks P&L categorizes differently."
        >
          <div className="overflow-x-auto scroll-thin">
            <table className="w-full min-w-[560px] text-[13.5px]">
              <thead>
                <tr className="border-b border-line text-left text-[11px] uppercase tracking-wider text-mist">
                  <th className="py-2 pr-4">Month</th>
                  <th className="py-2 pr-4 text-right">Actual net</th>
                  <th className="py-2 pr-4 text-right">Planned net</th>
                  <th className="py-2 pr-4 text-right">Variance</th>
                  <th className="py-2 text-right">Actual income</th>
                </tr>
              </thead>
              <tbody>
                {varianceRows.map((r) => {
                  const variance = (r.actualNet as number) - r.net;
                  return (
                    <tr key={r.month} className="border-b border-line/60">
                      <td className="py-2 pr-4 font-medium">{monthLabel(r.month)}</td>
                      <td className="py-2 pr-4 text-right"><Money value={r.actualNet as number} signed /></td>
                      <td className="py-2 pr-4 text-right"><Money value={r.net} signed /></td>
                      <td className="py-2 pr-4 text-right">
                        <span className={`font-mono tabular-nums ${variance >= 0 ? "text-cypress" : "text-clay"}`}>
                          {variance >= 0 ? "+" : ""}{money(variance)}
                        </span>
                      </td>
                      <td className="py-2 text-right"><Money value={r.actualIncome as number} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* History */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Saved P&L months">
          {pnlSorted.length === 0 ? (
            <p className="text-[13.5px] text-mist">Nothing saved yet.</p>
          ) : (
            <ul className="divide-y divide-line/70">
              {pnlSorted.map((p) => (
                <li key={p.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <div className="text-[13.5px] font-medium">{monthLabel(p.month)}</div>
                    <div className="text-[12px] text-mist">
                      income {money(p.income)} · expenses {money(p.expenses)} · net {money(p.net)}
                    </div>
                  </div>
                  <button onClick={() => removePnl(p.id)} className="text-[12px] text-clay hover:underline">
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Saved balance sheets" subtitle="The latest one anchors the whole projection.">
          {balSorted.length === 0 ? (
            <p className="text-[13.5px] text-mist">
              Nothing saved yet — the plan starts from the workbook's 7/31 balances.
            </p>
          ) : (
            <ul className="divide-y divide-line/70">
              {balSorted.map((b, i) => (
                <li key={b.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <div className="text-[13.5px] font-medium">
                      {monthLabel(b.month)}
                      {i === 0 && (
                        <span className="ml-2 rounded-full bg-cypress-soft px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide text-cypress-deep">
                          anchor
                        </span>
                      )}
                    </div>
                    <div className="text-[12px] text-mist">
                      cash {money(b.cash)} · cards {money(b.creditCards)}
                      {b.investments != null && <> · invested {money(b.investments)}</>}
                    </div>
                  </div>
                  <button onClick={() => removeBalance(b.id)} className="text-[12px] text-clay hover:underline">
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[12px] font-medium">{label}</span>
      <input
        type="number"
        inputMode="decimal"
        step="0.01"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-line bg-surface px-3 py-2 font-mono text-[13.5px] tabular-nums"
      />
    </label>
  );
}
