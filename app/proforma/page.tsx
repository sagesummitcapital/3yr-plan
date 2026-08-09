"use client";

import React, { useState } from "react";
import { Card } from "@/components/ui";
import { build25yr, buildProforma, monthLabel } from "@/lib/engine";
import { money, moneyShort } from "@/lib/format";
import { useStore } from "@/lib/store";
import { MonthRow } from "@/lib/types";

const ROWS: { key: keyof MonthRow; label: string; bold?: boolean; group?: string }[] = [
  { key: "w2TakeHome", label: "W-2 take-home", group: "Income" },
  { key: "aidmwDraw", label: "AIDMW owner draw" },
  { key: "claireRent", label: "Claire Dr rent (Sept ’26)" },
  { key: "freedAuto", label: "Freed auto payment (mid-’29)" },
  { key: "totalIncome", label: "TOTAL INCOME", bold: true },
  { key: "piti", label: "Cave Creek PITI (first 9/1)", group: "Outflow" },
  { key: "claireMortgage", label: "Claire Dr mortgage" },
  { key: "landlordCosts", label: "Claire landlord costs" },
  { key: "budget", label: "Household budget" },
  { key: "motherSupport", label: "Mother support (ends Dec)" },
  { key: "babyOneTime", label: "Baby one-time (Oct/Nov)" },
  { key: "babyOngoing", label: "Baby ongoing" },
  { key: "edithPayment", label: "Edith loan payment" },
  { key: "kalamataReserve", label: "Kalamata reserve (Jan ’28)" },
  { key: "totalOutflow", label: "TOTAL OUTFLOW", bold: true },
  { key: "net", label: "NET CASH FLOW", bold: true },
  { key: "cashStart", label: "Cash — start", group: "Waterfall" },
  { key: "babyReserve", label: "Baby reserve held" },
  { key: "available", label: "Available to deploy" },
  { key: "ccInterest", label: "Card interest" },
  { key: "toCC", label: "→ to credit cards" },
  { key: "ccEnd", label: "Credit cards — end", bold: true },
  { key: "toInvest", label: "→ to investments" },
  { key: "investEnd", label: "Investments — end", bold: true },
  { key: "cashEnd", label: "Cash — end", bold: true },
  { key: "autoBalance", label: "Auto balance (0%, memo)", group: "Memo" },
  { key: "edithBalance", label: "Edith balance (memo)" }
];

export default function ProformaPage() {
  const { data } = useStore();
  const [view, setView] = useState<"3yr" | "25yr">("3yr");
  const a = data.assumptions;
  const proforma = buildProforma(a, data.balances, data.pnl);
  const years = build25yr(a, proforma);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl text-navy">Proforma</h1>
          <p className="mt-1 max-w-2xl text-[14px] text-mist">
            Every cell recomputes from Assumptions and Income &amp; Tax — nothing is hardcoded. Months
            marked <span className="rounded bg-cypress-soft px-1.5 py-0.5 text-[11px] font-semibold text-cypress-deep">actual</span> are
            anchored to an uploaded balance sheet.
          </p>
        </div>
        <div className="inline-flex rounded-full border border-line bg-limestone p-1">
          {(
            [
              ["3yr", "3-year monthly"],
              ["25yr", "25-year annual"]
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              onClick={() => setView(k)}
              className={`rounded-full px-4 py-1.5 text-[13px] font-medium transition ${
                view === k ? "bg-navy text-white" : "text-ink hover:bg-line/50"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {view === "3yr" ? (
        <Card>
          <div className="overflow-x-auto scroll-thin">
            <table className="text-[12px]">
              <thead>
                <tr>
                  <th className="sticky left-0 z-10 min-w-[210px] bg-surface py-2 pr-4 text-left text-[11px] font-semibold uppercase tracking-wider text-mist">
                    Aug ’26 → Aug ’29
                  </th>
                  {proforma.map((r) => {
                    const dec = r.month.endsWith("-12");
                    return (
                      <th
                        key={r.month}
                        className={`min-w-[86px] px-2 py-2 text-right font-mono text-[11px] font-semibold ${
                          dec ? "bg-navy text-white" : "text-mist"
                        }`}
                      >
                        {monthLabel(r.month)}
                        {r.isActualAnchor && (
                          <div className="mt-0.5 rounded bg-cypress-soft px-1 text-[9.5px] font-semibold uppercase text-cypress-deep">
                            actual
                          </div>
                        )}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {ROWS.map((row) => (
                  <React.Fragment key={row.key as string}>
                    {row.group && (
                      <tr>
                        <td
                          colSpan={proforma.length + 1}
                          className="sticky left-0 bg-limestone py-1.5 pl-1 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-mist"
                        >
                          {row.group}
                        </td>
                      </tr>
                    )}
                    <tr className={`border-b border-line/60 ${row.bold ? "bg-limestone/60" : ""}`}>
                      <td
                        className={`sticky left-0 z-10 whitespace-nowrap bg-surface py-1.5 pr-4 ${
                          row.bold ? "font-semibold" : ""
                        }`}
                      >
                        {row.label}
                      </td>
                      {proforma.map((r) => {
                        const v = r[row.key] as number;
                        const dec = r.month.endsWith("-12");
                        return (
                          <td
                            key={r.month}
                            className={`whitespace-nowrap px-2 py-1.5 text-right font-mono tabular-nums ${
                              dec ? "bg-navy/5" : ""
                            } ${v < 0 ? "text-clay" : ""} ${row.bold ? "font-semibold" : ""}`}
                          >
                            {v === 0 ? "·" : money(v)}
                          </td>
                        );
                      })}
                    </tr>
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[12px] leading-snug text-mist">
            Waterfall each month: keep the $5k floor (+ baby reserve) → credit cards → investments. Edith
            is a fixed payment line, same priority as the cards. December columns highlighted.
          </p>
        </Card>
      ) : (
        <Card>
          <div className="overflow-x-auto scroll-thin">
            <table className="w-full min-w-[820px] text-[13px]">
              <thead>
                <tr className="border-b border-line text-right text-[11px] uppercase tracking-wider text-mist">
                  <th className="py-2 pr-3 text-left">Year</th>
                  <th className="py-2 pr-3">Invest + cash</th>
                  <th className="py-2 pr-3">Claire equity</th>
                  <th className="py-2 pr-3">Cave Creek eq.</th>
                  <th className="py-2 pr-3">Kalamata</th>
                  <th className="py-2 pr-3">Colorado</th>
                  <th className="py-2 pr-3">Purchases</th>
                  <th className="py-2 pr-3">Debts (0%)</th>
                  <th className="py-2">Net worth</th>
                </tr>
              </thead>
              <tbody>
                {years.map((y) => (
                  <tr key={y.year} className="border-b border-line/60">
                    <td className="py-1.5 pr-3 font-mono font-semibold">{y.year}</td>
                    <td className="py-1.5 pr-3 text-right font-mono tabular-nums">{money(y.investCash)}</td>
                    <td className="py-1.5 pr-3 text-right font-mono tabular-nums">{money(y.claireEquity)}</td>
                    <td className="py-1.5 pr-3 text-right font-mono tabular-nums">{money(y.caveCreekEquity)}</td>
                    <td className="py-1.5 pr-3 text-right font-mono tabular-nums">{y.kalamataEquity ? money(y.kalamataEquity) : "·"}</td>
                    <td className="py-1.5 pr-3 text-right font-mono tabular-nums">{y.coloradoEquity ? money(y.coloradoEquity) : "·"}</td>
                    <td className="py-1.5 pr-3 text-right font-mono tabular-nums text-clay">{y.purchases ? money(-y.purchases) : "·"}</td>
                    <td className="py-1.5 pr-3 text-right font-mono tabular-nums">{y.debtsLeft ? money(y.debtsLeft) : "·"}</td>
                    <td className="py-1.5 text-right font-mono font-semibold tabular-nums text-cypress-deep">{money(y.netWorth)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[12px] leading-snug text-mist">
            2026–28 link to the monthly plan's Decembers. From 2029: growth at {(a.annualReturn * 100).toFixed(0)}% +
            baseline savings (growing {(a.savingsGrowth * 100).toFixed(0)}%/yr) + the freed auto payment from
            2030 + the freed Kalamata reserve from 2032, minus major purchases. Excludes Mother's assets —
            hers, not ours.
          </p>
        </Card>
      )}
    </div>
  );
}
