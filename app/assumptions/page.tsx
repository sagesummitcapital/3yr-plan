"use client";

import React, { useRef } from "react";
import { Card, Money, SectionLabel, YellowInput } from "@/components/ui";
import { BudgetBar } from "@/components/charts";
import { budgetTotal } from "@/lib/engine";
import { money } from "@/lib/format";
import { useStore } from "@/lib/store";
import { BudgetLine } from "@/lib/types";

export default function AssumptionsPage() {
  const { data, updateAssumptions, exportJson, importJson, resetAll } = useStore();
  const a = data.assumptions;
  const importRef = useRef<HTMLInputElement>(null);

  const setBudget = (id: string, amount: number) =>
    updateAssumptions({ budget: a.budget.map((l) => (l.id === id ? { ...l, amount } : l)) });

  const edithTotal = a.edithReno + a.edithFernando;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl text-navy">Assumptions</h1>
          <p className="mt-1 max-w-2xl text-[14px] text-mist">
            Every honey-yellow field is editable — same convention as the workbook. Change anything and
            the tax engine, proforma, and dashboard re-flow instantly.
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportJson} className="rounded-full border border-line bg-surface px-4 py-2 text-[13px] font-medium">
            Export backup
          </button>
          <button onClick={() => importRef.current?.click()} className="rounded-full border border-line bg-surface px-4 py-2 text-[13px] font-medium">
            Import
          </button>
          <input
            ref={importRef}
            type="file"
            accept=".json"
            className="sr-only"
            onChange={(e) => e.target.files?.[0] && importJson(e.target.files[0])}
          />
          <button
            onClick={() => {
              if (confirm("Reset EVERYTHING (assumptions, uploads, checklists) back to the workbook defaults?")) resetAll();
            }}
            className="rounded-full border border-clay/40 bg-clay-soft px-4 py-2 text-[13px] font-medium text-clay"
          >
            Reset
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Income" subtitle="Withholding, 401(k), and the tax detail live on Income & Tax.">
          <div className="grid gap-4 sm:grid-cols-2">
            <YellowInput label="Stavros W-2 gross" value={a.stavrosW2} onChange={(v) => updateAssumptions({ stavrosW2: v })} />
            <YellowInput label="Devnie W-2 gross" value={a.devnieW2} onChange={(v) => updateAssumptions({ devnieW2: v })} />
            <YellowInput label="AIDMW revenue / mo" value={a.aidmwRevenue} onChange={(v) => updateAssumptions({ aidmwRevenue: v })} />
          </div>
        </Card>

        <Card title="Balances & floor" subtitle="Opening position (7/31). Uploaded balance sheets take over from here.">
          <div className="grid gap-4 sm:grid-cols-2">
            <YellowInput label="Opening cash" value={a.openingCash} onChange={(v) => updateAssumptions({ openingCash: v })} step={0.01} />
            <YellowInput label="Opening credit cards" value={a.openingCC} onChange={(v) => updateAssumptions({ openingCC: v })} step={0.01} />
            <YellowInput label="Card APR" value={a.ccApr} onChange={(v) => updateAssumptions({ ccApr: v })} percent note="Drop toward 0 when the balance transfers post" />
            <YellowInput label="Cash floor" value={a.cashFloor} onChange={(v) => updateAssumptions({ cashFloor: v })} />
            <YellowInput label="Auto loan balance (0%)" value={a.autoBalance} onChange={(v) => updateAssumptions({ autoBalance: v })} step={0.01} />
            <YellowInput label="Auto payment / mo" value={a.autoPayment} onChange={(v) => updateAssumptions({ autoPayment: v })} step={0.01} />
          </div>
        </Card>

        <Card title="Edith loan" subtitle="One 0% family debt: renovation + the former Fernando balance. Paid on YOUR schedule, alongside the cards.">
          <div className="grid gap-4 sm:grid-cols-2">
            <YellowInput label="Renovation amount" value={a.edithReno} onChange={(v) => updateAssumptions({ edithReno: v })} note="Placeholder until the final number is known" />
            <YellowInput label="Former Fernando balance" value={a.edithFernando} onChange={(v) => updateAssumptions({ edithFernando: v })} />
            <YellowInput label="Payoff months" value={a.edithMonths} onChange={(v) => updateAssumptions({ edithMonths: Math.max(1, Math.round(v)) })} />
            <div className="rounded-xl bg-limestone px-4 py-3">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-mist">Monthly payment</div>
              <div className="mt-0.5 font-mono text-xl tabular-nums">{money(edithTotal / Math.max(1, a.edithMonths))}</div>
              <div className="text-[12px] text-mist">on {money(edithTotal)} total, from Sept ’26</div>
            </div>
          </div>
        </Card>

        <Card title="Housing & rentals">
          <div className="grid gap-4 sm:grid-cols-2">
            <YellowInput label="Cave Creek PITI / mo" value={a.piti} onChange={(v) => updateAssumptions({ piti: v })} note="First payment Sept 1, 2026" />
            <YellowInput label="Claire Dr mortgage / mo" value={a.claireMortgage} onChange={(v) => updateAssumptions({ claireMortgage: v })} />
            <YellowInput label="Claire Dr rent" value={a.claireRent} onChange={(v) => updateAssumptions({ claireRent: v })} note="From Sept ’26" />
            <YellowInput label="Landlord costs / mo" value={a.landlordCosts} onChange={(v) => updateAssumptions({ landlordCosts: v })} />
            <YellowInput label="Waltann rent (to Mother)" value={a.waltannRent} onChange={(v) => updateAssumptions({ waltannRent: v })} note="From Dec ’26 — ends the $500 support" />
          </div>
        </Card>

        <Card title="Family" subtitle="Dimitri arrives October. Mother's support ends when Waltann rents.">
          <div className="grid gap-4 sm:grid-cols-2">
            <YellowInput label="Mother support / mo" value={a.motherSupport} onChange={(v) => updateAssumptions({ motherSupport: v })} />
            <YellowInput label="Birth cost (Oct)" value={a.babyBirthCost} onChange={(v) => updateAssumptions({ babyBirthCost: v })} />
            <YellowInput label="Baby setup (Oct/Nov)" value={a.babySetupCost} onChange={(v) => updateAssumptions({ babySetupCost: v })} />
            <YellowInput label="Baby ongoing / mo" value={a.babyMonthly} onChange={(v) => updateAssumptions({ babyMonthly: v })} note="From Nov ’26" />
          </div>
        </Card>

        <Card title="Growth & big moves">
          <div className="grid gap-4 sm:grid-cols-2">
            <YellowInput label="Investment return / yr" value={a.annualReturn} onChange={(v) => updateAssumptions({ annualReturn: v })} percent />
            <YellowInput label="Arizona appreciation" value={a.azAppreciation} onChange={(v) => updateAssumptions({ azAppreciation: v })} percent />
            <YellowInput label="Greece appreciation" value={a.greeceAppreciation} onChange={(v) => updateAssumptions({ greeceAppreciation: v })} percent />
            <YellowInput label="Baseline savings / mo (2029+)" value={a.baselineSavings} onChange={(v) => updateAssumptions({ baselineSavings: v })} note="Drives the 25-yr model after the detailed 3 years" />
            <YellowInput label="Kalamata payment / yr" value={a.kalamataAnnual} onChange={(v) => updateAssumptions({ kalamataAnnual: v })} note="4 payments, reserve starts Jan ’28" />
            <YellowInput label="Colorado price" value={a.coloradoPrice} onChange={(v) => updateAssumptions({ coloradoPrice: v })} />
            <YellowInput label="Colorado down payment" value={a.coloradoDownPct} onChange={(v) => updateAssumptions({ coloradoDownPct: v })} percent />
            <YellowInput label="Colorado year" value={a.coloradoYear} onChange={(v) => updateAssumptions({ coloradoYear: Math.round(v) })} />
          </div>
        </Card>
      </div>

      <Card
        title="Monthly household budget"
        subtitle="The itemized budget that feeds the proforma — your Aug 2026 edits are the defaults. Tesla FSD stays."
      >
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {a.budget.map((line: BudgetLine) => (
              <YellowInput
                key={line.id}
                label={line.label}
                value={line.amount}
                onChange={(v) => setBudget(line.id, v)}
                note={line.note}
                step={0.01}
              />
            ))}
          </div>
          <div>
            <div className="sticky top-20 rounded-2xl bg-navy p-5 text-white">
              <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/60">
                Budget total / month
              </div>
              <div className="mt-1 font-display text-4xl">{money(budgetTotal(a))}</div>
              <div className="mt-4 rounded-xl bg-white/10 p-3">
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-white/60">
                  Biggest lines
                </div>
                <div className="rounded-lg bg-surface p-2">
                  <BudgetBar lines={a.budget} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
