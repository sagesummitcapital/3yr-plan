"use client";

import Link from "next/link";
import { Card, CheckItem, Money, Stat } from "@/components/ui";
import { DebtInvestChart, NetWorthChart, VarianceChart } from "@/components/charts";
import {
  build25yr,
  buildProforma,
  computeMilestones,
  computeTax,
  currentMonth,
  latestPosition,
  monthCmp,
  monthLabel
} from "@/lib/engine";
import { money, moneyShort } from "@/lib/format";
import { useStore } from "@/lib/store";

const TODO = [
  ["w4", "Update BOTH W-4s — enter paystub withholding on Income & Tax, apply the recommended extra"],
  ["aidmw", "Set up AIDMW: Mercury sub-account + auto-move 35% of profit monthly; separate QuickBooks file"],
  ["edith", "Enter the FINAL Edith renovation amount + payoff months on Assumptions"],
  ["cpa", "Book the CPA strategy session — bring the Playbook tax list (Solo 401(k) + backdoor Roth + QBI)"],
  ["claire", "List Claire Dr — photos by Aug 10, lease signed for Sept 1"],
  ["storage", "Give Extra Space 30-day notice — unit empty by Sept 30 ($505/mo freed)"],
  ["verizon", "Call Verizon (or switch) — target $350/mo; re-quote Progressive at the new address"],
  ["life", "Term life quotes for both of you — before Dimitri arrives"],
  ["bt", "When balance transfers post: upload the new balance sheet + drop the CC APR toward 0% on Assumptions"]
] as const;

export default function Dashboard() {
  const { data, ready, toggleCheck } = useStore();
  const a = data.assumptions;
  const tax = computeTax(a);
  const proforma = buildProforma(a, data.balances, data.pnl);
  const years = build25yr(a, proforma);
  const ms = computeMilestones(proforma, years);
  const pos = latestPosition(a, data.balances);
  const edithTotal = a.edithReno + a.edithFernando;
  const hasPnl = data.pnl.length > 0;

  const now = currentMonth();
  const ccDone = ms.ccZeroMonth !== null && monthCmp(ms.ccZeroMonth, now) <= 0;
  const edithDone = ms.edithZeroMonth !== null && monthCmp(ms.edithZeroMonth, now) <= 0;

  const waterfall = [
    { label: "$5k floor + baby reserve", state: "active" },
    { label: "Credit cards + Edith", state: ccDone && edithDone ? "done" : "active" },
    { label: "Kalamata reserve · Jan ’28", state: monthCmp(now, a.kalamataStart) >= 0 ? "active" : "next" },
    { label: "The 4 buckets", state: ccDone ? "active" : "next" },
    { label: `Colorado · ${a.coloradoYear}`, state: "next" }
  ];

  if (!ready) return null;

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="rounded-3xl bg-navy px-6 py-8 text-white shadow-card sm:px-10 sm:py-10">
        <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/60">
          Projected net worth · {ms.nwFinalYear}
        </div>
        <div className="mt-1 font-display text-6xl leading-none sm:text-7xl">
          {moneyShort(ms.nwFinal)}
        </div>
        <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2 text-[13px]">
          <span>
            <span className="text-white/60">Cards $0 · </span>
            <span className="font-mono">{ms.ccZeroMonth ? monthLabel(ms.ccZeroMonth) : "—"}</span>
          </span>
          <span>
            <span className="text-white/60">Edith paid · </span>
            <span className="font-mono">{ms.edithZeroMonth ? monthLabel(ms.edithZeroMonth) : "—"}</span>
          </span>
          <span>
            <span className="text-white/60">Invested by Aug ’29 · </span>
            <span className="font-mono">{moneyShort(ms.investAtEnd)}</span>
          </span>
          <span>
            <span className="text-white/60">Colorado · </span>
            <span className="font-mono">{a.coloradoYear}</span>
          </span>
        </div>
      </section>

      {/* Position stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat
          label={`Cash · ${pos.source === "actual" ? monthLabel(pos.month) : "opening"}`}
          value={money(pos.cash)}
          note={pos.source === "actual" ? "from your uploaded balance sheet" : "upload a balance sheet to update"}
        />
        <Stat
          label="Credit cards"
          value={money(pos.creditCards)}
          tone={pos.creditCards > 0 ? "bad" : "good"}
          note="moving to 0% balance transfer — still die first"
        />
        <Stat label="Due to Edith" value={money(edithTotal)} note={`${money(edithTotal / Math.max(1, a.edithMonths))}/mo · ${a.edithMonths} months`} />
        <Stat
          label="Household take-home"
          value={`${money(tax.householdMonthly)}/mo`}
          tone="good"
          note="W-2 (both raises) + AIDMW draw"
        />
      </div>

      {/* Waterfall strip — every spare dollar, in order */}
      <Card title="Every spare dollar, in order" subtitle="The waterfall the proforma runs on. Edith is paid on your fixed schedule alongside the cards.">
        <ol className="flex flex-wrap items-center gap-y-2">
          {waterfall.map((w, i) => (
            <li key={w.label} className="flex items-center">
              <span
                className={`rounded-full border px-3 py-1.5 text-[12.5px] font-medium ${
                  w.state === "done"
                    ? "border-cypress bg-cypress-soft text-cypress-deep line-through"
                    : w.state === "active"
                    ? "border-cypress bg-cypress text-white"
                    : "border-line bg-surface text-mist"
                }`}
              >
                {w.label}
              </span>
              {i < waterfall.length - 1 && <span className="mx-1.5 text-mist">→</span>}
            </li>
          ))}
        </ol>
      </Card>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Net worth, 2026 → 2051" subtitle="Investments + home equity + Kalamata + Colorado − remaining 0% debts.">
          <NetWorthChart years={years} />
        </Card>
        <Card title="The next 36 months" subtitle="Cards die, Edith amortizes, investing takes over.">
          <DebtInvestChart rows={proforma} />
        </Card>
      </div>

      {/* Actuals vs plan */}
      <Card
        title="Actual vs planned net cash flow"
        subtitle={
          hasPnl
            ? "Each month with an uploaded P&L, compared to the plan for that month."
            : undefined
        }
      >
        {hasPnl ? (
          <VarianceChart rows={proforma} />
        ) : (
          <div className="flex flex-col items-start gap-3 rounded-xl border border-dashed border-line bg-limestone px-5 py-6">
            <p className="text-[14px] text-mist">
              No actuals yet. Upload a monthly Profit &amp; Loss from QuickBooks and this chart compares
              real months against the plan.
            </p>
            <Link
              href="/actuals"
              className="rounded-full bg-cypress px-4 py-2 text-[13px] font-medium text-white transition hover:bg-cypress-deep"
            >
              Upload actuals
            </Link>
          </div>
        )}
      </Card>

      {/* Checklist */}
      <Card title="Do this month" subtitle="Carried over from the workbook — ticks are saved.">
        <div className="grid gap-x-6 sm:grid-cols-2">
          {TODO.map(([id, text]) => (
            <CheckItem key={id} id={id} checked={!!data.checks[id]} onToggle={toggleCheck}>
              {text}
            </CheckItem>
          ))}
        </div>
      </Card>

      {/* This month in the plan */}
      <Card title="This month in the plan">
        <MonthGlance />
      </Card>
    </div>
  );
}

function MonthGlance() {
  const { data } = useStore();
  const a = data.assumptions;
  const proforma = buildProforma(a, data.balances, data.pnl);
  const now = currentMonth();
  const row = proforma.find((r) => r.month === now) ?? proforma[0];
  const items: [string, number][] = [
    ["Planned income", row.totalIncome],
    ["Planned spending & payments", row.totalOutflow],
    ["Planned net", row.net],
    ["→ to credit cards", -row.toCC],
    ["→ to investments", -row.toInvest],
    ["Cash at month end", row.cashEnd]
  ];
  return (
    <div>
      <div className="mb-3 text-[13px] text-mist">{monthLabel(row.month)}</div>
      <div className="grid gap-x-8 gap-y-1.5 sm:grid-cols-2">
        {items.map(([label, v]) => (
          <div key={label} className="flex items-baseline justify-between border-b border-line/70 py-1.5">
            <span className="text-[13.5px]">{label}</span>
            <Money value={v} signed className="text-[14px]" />
          </div>
        ))}
      </div>
    </div>
  );
}
