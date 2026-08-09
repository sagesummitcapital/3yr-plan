"use client";

import React from "react";
import { Card, CheckItem, SectionLabel } from "@/components/ui";
import { money } from "@/lib/format";
import { useStore } from "@/lib/store";

const PHASES = [
  { when: "Aug–Sept ’26", name: "Foundation + launch", what: "Update both W-4s · AIDMW books + 35% set-aside running · list Claire (rents Sept 1) · no Cave Creek payment in Aug (first 9/1) · close storage · term life ×2 · DP-3 policy · enter the final Edith amount" },
  { when: "Oct–Dec ’26", name: "Dimitri + four rentals", what: "Dimitri born Oct → Trump Account + $1k seed · baby one-times from the reserve · cards near $0 at the new income · Waltann rents Dec 1 · Mother self-funded · balance-transfer cards added when posted" },
  { when: "2027", name: "Debt-free & investing", what: "Cards + Edith cleared · Solo 401(k) + backdoor Roths · trust + rental LLC · investing every month · refi watch below 6.5%" },
  { when: "2028–2031", name: "Kalamata + compound", what: "$20k/yr to the aunt (reserve already flowing) · portfolio compounds in four buckets · Greek citizenship track · rentals seasoned" },
  { when: "2032+", name: "Colorado & freedom", what: "Ski-in/out short-term rental bought from portfolio money (2033) · passive income marches up · lifestyle assets funded by assets, not paychecks" }
];

const TAX_CHECKS: [string, string][] = [
  ["t-solo", "Open a Solo 401(k) for AIDMW before Dec 31 — up to $24.5k employee deferral + ~20% employer on top"],
  ["t-qbi", "QBI: taxable income is over the ~$394k MFJ threshold and consulting may be an SSTB — CPA decides the allowed amount"],
  ["t-scorp", "S-corp election watch: revisit when AIDMW profit clears ~$80–100k/yr — not worth it at $58k"],
  ["t-w4", "Reset both W-4s and target the 110% safe harbor on 2025's total tax"],
  ["t-depr", "Claire depreciation ~$14.5k/yr shelters the rent — confirm basis split with the CPA"],
  ["t-costseg", "Colorado (2033): cost segregation + short-term-rental loophole for accelerated depreciation"],
  ["t-niit", "NIIT 3.8% can touch net rental profit at your MAGI — CPA item"],
  ["t-roth", "Backdoor Roth ×2 ($7k each): check the pro-rata rule — any pre-tax IRA balances poison it"],
  ["t-bt", "Balance-transfer hygiene: fee vs. interest math done, promo end dates in the calendar, no spending on BT cards"],
  ["t-fbar", "Kalamata: FBAR/FinCEN filings once Greek accounts exist; document the buyout as purchase, not gift"],
  ["t-q", "Quarterly rhythm: review withholding vs. the estimate every quarter once AIDMW income moves"]
];

const STRUCTURE: [string, string][] = [
  ["s-aidmw", "AIDMW LLC — done. Separate bank + cards + QuickBooks, 35% set-aside automated"],
  ["s-trust", "Revocable living trust — both homes + accounts titled in; guardianship for Dimitri"],
  ["s-rellc", "Rental LLC (or umbrella first) for Claire + future doors — ask the attorney which order"],
  ["s-ins", "Insurance stack: term life ×2 (before October), DP-3 landlord policy, $1–2M umbrella"],
  ["s-water", "Income waterfall: paychecks → joint ops → floor + buckets; AIDMW → set-aside → draw"],
  ["s-dimitri", "Dimitri: Trump Account at birth + $1k seed, then $2k+/yr; 529 once cards are dead"]
];

export default function PlaybookPage() {
  const { data, toggleCheck } = useStore();
  const a = data.assumptions;
  const checks = data.checks;

  const motherIncome =
    a.motherSS +
    a.motherStrMonthly * a.motherStrMonths +
    a.motherAthensEur * 12 * a.eurUsd +
    a.motherKalamataEurYr * a.eurUsd;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-navy">Playbook</h1>
        <p className="mt-1 max-w-2xl text-[14px] text-mist">
          The strategy from the workbook, in one place: the five phases, the four buckets, the structure
          to build, and the CPA agenda. Ticks are saved in this browser.
        </p>
      </div>

      <Card title="The five phases">
        <ol className="space-y-4">
          {PHASES.map((p, i) => (
            <li key={p.when} className="grid gap-1 sm:grid-cols-[130px_180px_1fr] sm:gap-4">
              <div className="font-mono text-[12.5px] font-semibold text-cypress-deep">{p.when}</div>
              <div className="text-[13.5px] font-semibold">{p.name}</div>
              <div className="text-[13.5px] leading-relaxed text-mist">{p.what}</div>
            </li>
          ))}
        </ol>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="The four buckets" subtitle="Once the cards are dead, every spare dollar lands in order:">
          <ol className="space-y-3">
            {[
              ["1 · Cash floor", "Keep the floor at " + money(a.cashFloor) + " (grow toward 3 months of expenses in a HYSA)"],
              ["2 · Retirement", "Devnie 401(k) to the match and beyond · AIDMW Solo 401(k) · backdoor Roth ×2 ($7k each)"],
              ["3 · Dimitri", "Trump Account seeded at birth, $2k+/yr after; 529 later"],
              ["4 · Brokerage & property", "Taxable index investing — this bucket buys Colorado in 2033 and funds Kalamata"]
            ].map(([t, d]) => (
              <li key={t} className="rounded-xl bg-limestone px-4 py-3">
                <div className="text-[13px] font-semibold">{t}</div>
                <div className="mt-0.5 text-[13px] leading-snug text-mist">{d}</div>
              </li>
            ))}
          </ol>
        </Card>

        <Card title="Structure to build">
          <div>
            {STRUCTURE.map(([id, text]) => (
              <CheckItem key={id} id={id} checked={!!checks[id]} onToggle={toggleCheck}>
                {text}
              </CheckItem>
            ))}
          </div>
        </Card>
      </div>

      <Card title="CPA agenda — tax strategy" subtitle="Bring this list to the strategy session.">
        <div className="grid gap-x-6 sm:grid-cols-2">
          {TAX_CHECKS.map(([id, text]) => (
            <CheckItem key={id} id={id} checked={!!checks[id]} onToggle={toggleCheck}>
              {text}
            </CheckItem>
          ))}
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="The rentals">
          <SectionLabel>By New Year's — four doors</SectionLabel>
          <ul className="space-y-2.5 text-[13.5px] leading-relaxed">
            <li><strong>Claire Dr (yours)</strong> — rents Sept 1 at {money(a.claireRent)}; mortgage {money(a.claireMortgage)} + {money(a.landlordCosts)} landlord costs → ~{money(a.claireRent - a.claireMortgage - a.landlordCosts)}/mo net to the plan, sheltered by depreciation.</li>
            <li><strong>Waltann (Mother's)</strong> — rents Dec 1 at {money(a.waltannRent)}, straight to her; your {money(a.motherSupport)}/mo support ends.</li>
            <li><strong>Athens flat (Mother's)</strong> — €{a.motherAthensEur}/mo long-term.</li>
            <li><strong>Kalamata upstairs (Mother's)</strong> — seasonal, ~€{a.motherKalamataEurYr.toLocaleString()}/yr.</li>
            <li className="text-mist"><strong className="text-ink">Colorado (2033)</strong> — ski-in/out short-term rental, modeled cash-flow-neutral (conservative).</li>
          </ul>
        </Card>

        <Card title="Mother — Diane" subtitle="Self-sufficient from December; her assets stay hers and are excluded from your net worth.">
          <ul className="space-y-1.5 text-[13.5px]">
            <li className="flex justify-between border-b border-line/70 py-1"><span>Social Security</span><span className="font-mono tabular-nums">{money(a.motherSS)}/yr</span></li>
            <li className="flex justify-between border-b border-line/70 py-1"><span>Waltann STR ({a.motherStrMonths} months)</span><span className="font-mono tabular-nums">{money(a.motherStrMonthly * a.motherStrMonths)}/yr</span></li>
            <li className="flex justify-between border-b border-line/70 py-1"><span>Athens flat (€{a.motherAthensEur}/mo)</span><span className="font-mono tabular-nums">{money(a.motherAthensEur * 12 * a.eurUsd)}/yr</span></li>
            <li className="flex justify-between border-b border-line/70 py-1"><span>Kalamata seasonal</span><span className="font-mono tabular-nums">{money(a.motherKalamataEurYr * a.eurUsd)}/yr</span></li>
            <li className="flex justify-between py-1 font-semibold"><span>Total income</span><span className="font-mono tabular-nums text-cypress-deep">{money(motherIncome)}/yr</span></li>
          </ul>
          <p className="mt-3 text-[12px] leading-snug text-mist">
            Winters in Greece (Nov–Mar), Waltann runs as a short-term rental while she's away. EUR→USD
            at {a.eurUsd.toFixed(2)}.
          </p>
        </Card>
      </div>

      <Card title="Kalamata & Colorado" subtitle="The two big moves the buckets are building toward.">
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <SectionLabel>Kalamata buyout · 2028–2031</SectionLabel>
            <p className="text-[13.5px] leading-relaxed">
              {money(a.kalamataAnnual)}/yr × {a.kalamataPayments} to the aunt for the downstairs — the
              reserve line starts {money(a.kalamataAnnual / 12)}/mo in Jan ’28 so the payments never touch
              the monthly plan. Document as a purchase (not a gift), FBAR once Greek accounts open, and
              it anchors the Greek citizenship track.
            </p>
          </div>
          <div>
            <SectionLabel>Colorado · {a.coloradoYear}</SectionLabel>
            <p className="text-[13.5px] leading-relaxed">
              ~{money(a.coloradoPrice)} ski-in/out condo, {(a.coloradoDownPct * 100).toFixed(0)}% down
              ({money(a.coloradoPrice * a.coloradoDownPct)}) paid from the brokerage bucket — visible as
              the dip in the 25-year chart. Short-term-rental loophole + cost segregation in its first
              year is the tax play. Modeled cash-flow-neutral.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
