"use client";

import React from "react";
import { Card, Money, SectionLabel, YellowInput } from "@/components/ui";
import { computeAidmw, computeTax } from "@/lib/engine";
import { money, pct } from "@/lib/format";
import { useStore } from "@/lib/store";

function Row({ label, value, bold = false, cents = false, signed = false }: { label: string; value: number; bold?: boolean; cents?: boolean; signed?: boolean }) {
  return (
    <div className={`flex items-baseline justify-between gap-4 border-b border-line/70 py-1.5 ${bold ? "font-semibold" : ""}`}>
      <span className="text-[13.5px]">{label}</span>
      <Money value={value} cents={cents} signed={signed} className="text-[14px]" />
    </div>
  );
}

export default function IncomePage() {
  const { data, updateAssumptions } = useStore();
  const a = data.assumptions;
  const tax = computeTax(a);
  const llc = computeAidmw(a);

  const setLlcExpense = (id: string, amount: number) =>
    updateAssumptions({ aidmwExpenses: a.aidmwExpenses.map((l) => (l.id === id ? { ...l, amount } : l)) });

  const setBracket = (i: number, field: "from" | "to" | "rate", v: number) =>
    updateAssumptions({ brackets: a.brackets.map((b, j) => (j === i ? { ...b, [field]: v } : b)) });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-navy">Income &amp; Tax</h1>
        <p className="mt-1 max-w-2xl text-[14px] text-mist">
          The adaptive engine from the workbook: W-2 and 1099 in → estimated taxes, the withholding gap
          and its fix, and the monthly take-home that drives everything else. 2026 MFJ figures — verify
          with your CPA.
        </p>
      </div>

      {/* Take-home banner */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl bg-cypress p-5 text-white shadow-card">
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/70">Household take-home / mo</div>
          <div className="mt-1 font-display text-4xl">{money(tax.householdMonthly)}</div>
          <div className="mt-1 text-[12.5px] text-white/70">W-2 {money(tax.w2Monthly)} + AIDMW {money(tax.aidmwDraw)}</div>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-mist">Total estimated tax</div>
          <div className="mt-1 font-mono text-3xl tabular-nums">{money(tax.totalTax)}</div>
          <div className="mt-1 text-[12.5px] text-mist">effective {pct(tax.effRate)} of total income</div>
        </div>
        <div className={`rounded-2xl border p-5 shadow-card ${tax.shortfall > 0 ? "border-clay/40 bg-clay-soft" : "border-line bg-surface"}`}>
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-mist">
            {tax.shortfall > 0 ? "Shortfall at filing" : "Over-covered"}
          </div>
          <div className={`mt-1 font-mono text-3xl tabular-nums ${tax.shortfall > 0 ? "text-clay" : "text-cypress"}`}>
            {money(Math.abs(tax.shortfall))}
          </div>
          <div className="mt-1 text-[12.5px] text-mist">
            {tax.shortfall > 0
              ? `Fix: +${money(tax.extraMonthly)}/mo withholding or ${money(tax.quarterly)}/quarter`
              : "vs. current withholding + set-aside"}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Inputs */}
        <Card title="Inputs" subtitle="Wages come from Assumptions. Pre-tax 401(k) is the biggest available tax lever — every dollar skips your ~32% bracket.">
          <div className="grid gap-4 sm:grid-cols-2">
            <YellowInput label="Pre-tax 401(k) — Stavros" value={a.k401Stavros} onChange={(v) => updateAssumptions({ k401Stavros: v })} note="2026 employee limit $24,500" />
            <YellowInput label="Pre-tax 401(k) — Devnie" value={a.k401Devnie} onChange={(v) => updateAssumptions({ k401Devnie: v })} note="Deep in the 32% bracket at $237k" />
            <YellowInput label="Other pre-tax (HSA, premiums)" value={a.otherPretax} onChange={(v) => updateAssumptions({ otherPretax: v })} />
            <YellowInput label="Taxable rental income" value={a.taxableRental} onChange={(v) => updateAssumptions({ taxableRental: v })} note="≈ $0 after ~$14.5k/yr Claire depreciation" />
            <YellowInput label="Standard deduction (MFJ)" value={a.stdDeduction} onChange={(v) => updateAssumptions({ stdDeduction: v })} />
            <YellowInput label="QBI deduction allowed" value={a.qbiDeduction} onChange={(v) => updateAssumptions({ qbiDeduction: v })} note="Likely limited over the ~$394k threshold — CPA decides" />
            <YellowInput label="AZ tax rate" value={a.azRate} onChange={(v) => updateAssumptions({ azRate: v })} percent />
            <YellowInput label="SS wage base" value={a.ssWageBase} onChange={(v) => updateAssumptions({ ssWageBase: v })} />
          </div>
          <SectionLabel>Withholding (from paystubs)</SectionLabel>
          <div className="grid gap-4 sm:grid-cols-2">
            <YellowInput label="Current federal withholding / yr" value={a.fedWithholding} onChange={(v) => updateAssumptions({ fedWithholding: v })} note="YTD withheld ÷ pay periods × annual — update your W-4s, both raises changed the math" />
            <YellowInput label="Current AZ withholding / yr" value={a.azWithholding} onChange={(v) => updateAssumptions({ azWithholding: v })} note="From the A-4 forms" />
            <YellowInput label="AIDMW tax set-aside" value={a.setAsidePct} onChange={(v) => updateAssumptions({ setAsidePct: v })} percent note="Auto-moved to a Mercury sub-account monthly" />
          </div>
        </Card>

        {/* The statement */}
        <Card title="The tax estimate" subtitle="Same math as the workbook's Tax & Withholding tab.">
          <SectionLabel>Self-employment tax (AIDMW)</SectionLabel>
          <Row label="SE base (92.35% × profit)" value={tax.seBase} />
          <Row label="Social Security portion (coordinated with Stavros W-2)" value={tax.seSS} />
          <Row label="Medicare portion (2.9%)" value={tax.seMedicare} />
          <Row label="Total SE tax" value={tax.seTax} bold />
          <SectionLabel>Income tax</SectionLabel>
          <Row label="Taxable W-2 wages" value={tax.taxableWages} />
          <Row label="AIDMW net profit (annual)" value={tax.aidmwAnnualProfit} />
          <Row label="Adjusted gross income" value={tax.agi} bold />
          <Row label="Taxable income" value={tax.taxableIncome} bold />
          <Row label="Federal income tax" value={tax.fedTax} />
          <Row label="Additional Medicare 0.9% (over $250k)" value={tax.addlMedicare} />
          <Row label="Arizona state tax" value={tax.azTax} />
          <Row label="TOTAL ESTIMATED TAX" value={tax.totalTax} bold />
          <SectionLabel>Withholding planner</SectionLabel>
          <Row label="Covered (withholding + set-aside)" value={tax.covered} />
          <Row label="Shortfall if positive" value={tax.shortfall} signed bold />
          <Row label="Planned annual withholding (take-home basis)" value={tax.plannedWithholding} />
          <SectionLabel>Take-home</SectionLabel>
          <Row label="Employee FICA" value={tax.fica} />
          <Row label="W-2 monthly take-home" value={tax.w2Monthly} bold />
          <Row label="AIDMW monthly owner draw" value={tax.aidmwDraw} />
          <Row label="Household monthly take-home" value={tax.householdMonthly} bold />
          <p className="mt-3 text-[12px] leading-snug text-mist">
            Safe harbor: no underpayment penalty if withholding ≥ 110% of the 2025 total tax. Withholding
            counts as paid evenly through the year — a late-year W-4 bump still works.
          </p>
        </Card>

        {/* AIDMW */}
        <Card title="AIDMW LLC — monthly P&L" subtitle="The $5k/mo engine. Expenses run through the LLC pre-tax.">
          <div className="grid gap-4 sm:grid-cols-2">
            {a.aidmwExpenses.map((e) => (
              <YellowInput key={e.id} label={e.label} value={e.amount} onChange={(v) => setLlcExpense(e.id, v)} note={e.note} step={0.01} />
            ))}
          </div>
          <div className="mt-5 space-y-0">
            <Row label="Revenue" value={llc.revenue} />
            <Row label="Expenses" value={-llc.expensesTotal} signed />
            <Row label="Net profit / mo" value={llc.netMonthly} bold />
            <Row label={`Tax set-aside (${pct(a.setAsidePct, 0)})`} value={-llc.setAsideMonthly} signed />
            <Row label="Owner draw to household" value={llc.ownerDrawMonthly} bold />
          </div>
          <p className="mt-3 text-[12px] leading-snug text-mist">
            Keep it clean: Mercury + AMEX/Chase Ink in the LLC's own QuickBooks, no personal spend, the
            set-aside moved monthly. Solo 401(k) by Dec 31 and the S-corp watch live in the Playbook.
          </p>
        </Card>

        {/* Brackets */}
        <Card title="2026 MFJ brackets" subtitle="Editable, like the workbook — update when the IRS publishes new figures.">
          <div className="grid grid-cols-[1fr_1fr_72px_1fr] items-center gap-x-3 gap-y-2 text-[13px]">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-mist">From</div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-mist">To</div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-mist">Rate</div>
            <div className="text-right text-[11px] font-semibold uppercase tracking-wider text-mist">Tax</div>
            {a.brackets.map((b, i) => (
              <React.Fragment key={i}>
                <input
                  type="number"
                  value={b.from}
                  onChange={(e) => setBracket(i, "from", parseFloat(e.target.value) || 0)}
                  className="rounded-lg border border-honey-line bg-honey-soft px-2 py-1.5 font-mono text-[12.5px] tabular-nums"
                />
                <input
                  type="number"
                  value={b.to}
                  onChange={(e) => setBracket(i, "to", parseFloat(e.target.value) || 0)}
                  className="rounded-lg border border-honey-line bg-honey-soft px-2 py-1.5 font-mono text-[12.5px] tabular-nums"
                />
                <input
                  type="number"
                  value={+(b.rate * 100).toFixed(2)}
                  onChange={(e) => setBracket(i, "rate", (parseFloat(e.target.value) || 0) / 100)}
                  className="rounded-lg border border-honey-line bg-honey-soft px-2 py-1.5 font-mono text-[12.5px] tabular-nums"
                />
                <div className="text-right font-mono text-[12.5px] tabular-nums">{money(tax.bracketTax[i]?.amount ?? 0)}</div>
              </React.Fragment>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
