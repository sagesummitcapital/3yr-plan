import { AppData, Assumptions } from "./types";

// Seeded 1:1 from Christias_Financial_Plan_V7.xlsx (including your Aug 2026 budget edits).
export const defaultAssumptions: Assumptions = {
  stavrosW2: 145000,
  devnieW2: 237000,
  k401Stavros: 0,
  k401Devnie: 0,
  otherPretax: 0,

  aidmwRevenue: 5000,
  aidmwExpenses: [
    { id: "qb", label: "QuickBooks Online ×2", amount: 76, note: "Business + household file moved into the LLC" },
    { id: "x", label: "X Premium", amount: 11 },
    { id: "read", label: "Read.ai", amount: 21.33 },
    { id: "notion", label: "Notion", amount: 24 }
  ],
  setAsidePct: 0.35,

  stdDeduction: 32200,
  qbiDeduction: 0,
  azRate: 0.025,
  ssWageBase: 184500,
  brackets: [
    { from: 0, to: 24800, rate: 0.1 },
    { from: 24800, to: 100800, rate: 0.12 },
    { from: 100800, to: 211100, rate: 0.22 },
    { from: 211100, to: 403550, rate: 0.24 },
    { from: 403550, to: 512450, rate: 0.32 },
    { from: 512450, to: 768700, rate: 0.35 },
    { from: 768700, to: 99999999, rate: 0.37 }
  ],
  taxableRental: 0,
  fedWithholding: 60000,
  azWithholding: 9000,
  plannedWithholdingOverride: null,

  piti: 6290,
  firstPitiMonth: "2026-09",
  claireMortgage: 1464,
  claireRent: 2600,
  claireRentStart: "2026-09",
  landlordCosts: 250,
  waltannRent: 2750,
  waltannStart: "2026-12",

  budget: [
    { id: "groceries", label: "Groceries", amount: 900, note: "Actuals avg $915 — rises a bit with baby, offset by fewer delivery runs" },
    { id: "dining", label: "Meals & dining", amount: 1000, note: "DoorDash deleted ($780/mo YTD); sit-down dinners stay" },
    { id: "supplies", label: "Home supplies", amount: 1200, note: "Post-move cap; run-rate was $1,337 during house stocking" },
    { id: "cash", label: "Cash allowance (ATM)", amount: 300, note: "One monthly draw — closes the untracked-cash leak" },
    { id: "phones", label: "Phones (Verizon)", amount: 350, note: "Renegotiate or switch — YTD avg $628" },
    { id: "autoins", label: "Auto insurance", amount: 500, note: "Re-quote Progressive at the Cave Creek zip" },
    { id: "autoloan", label: "Auto loan payment (0%)", amount: 805.25, note: "Ends mid-2029 — the proforma auto-redirects it to investing" },
    { id: "fuel", label: "Fuel / transportation", amount: 200 },
    { id: "dog", label: "Dog", amount: 420, note: "Re-shop Healthy Paws premium" },
    { id: "wellness", label: "Health & wellness", amount: 300 },
    { id: "medical", label: "Medical (copays, misc)", amount: 450, note: "Lumpy YTD — budgeted flat" },
    { id: "gym", label: "Gym (Life Time)", amount: 268, note: "KEEP — health is a stated pillar" },
    { id: "pool", label: "Pool service", amount: 150, note: "Claire pool goes to tenant Sept 1" },
    { id: "landscape", label: "Landscaping", amount: 125, note: "Tenant covers Claire per lease" },
    { id: "cleaning", label: "Home cleaning", amount: 100, note: "KEEP — newborn coming" },
    { id: "utilities", label: "Utilities (Cave Creek)", amount: 725, note: "Tenant takes Claire utilities at lease start" },
    { id: "subs", label: "Subscriptions (personal)", amount: 175, note: "QuickBooks + Read.ai now run through AIDMW (deductible)" },
    { id: "fsd", label: "Tesla FSD", amount: 108, note: "KEEP — funded here so nothing else has to give" },
    { id: "shopping", label: "Shopping / clothes", amount: 250 },
    { id: "personal", label: "Personal care", amount: 150 },
    { id: "gifts", label: "Gifts / holidays", amount: 200, note: "Annualized" },
    { id: "travel", label: "Travel (budgeted)", amount: 600, note: "YTD travel was $22k of one-times — this is the sustainable version" },
    { id: "misc", label: "Miscellaneous buffer", amount: 1000, note: "Tighten here first if a month runs hot" }
  ],
  motherSupport: 500,
  motherSupportEndsWhen: "2026-12",
  babyBirthCost: 8000,
  babySetupCost: 6000,
  babyMonthly: 800,
  babyBirthMonth: "2026-10",

  startMonth: "2026-08",
  openingCash: 12098.91,
  openingCC: 17882.37,
  ccApr: 0.2,
  autoBalance: 27002.46,
  autoPayment: 805.25,
  cashFloor: 5000,

  edithReno: 30000,
  edithFernando: 22375,
  edithMonths: 18,
  edithStart: "2026-09",

  caveCreekValue: 867000,
  caveCreekLoan: 832750,
  caveCreekRate: 0.07375,
  caveCreekAnnualPI: 69019.2,
  claireValue: 500000,
  claireLoan: 200000,
  clairePaydownYr: 7200,

  annualReturn: 0.07,
  azAppreciation: 0.03,
  greeceAppreciation: 0.025,
  baselineSavings: 6000,
  savingsGrowth: 0.03,

  kalamataAnnual: 20000,
  kalamataStart: "2028-01",
  kalamataPayments: 4,

  coloradoPrice: 750000,
  coloradoDownPct: 0.25,
  coloradoYear: 2033,

  purchases: [
    { year: 2029, amount: 20000, label: "Kalamata payment 2" },
    { year: 2030, amount: 20000, label: "Kalamata payment 3" },
    { year: 2031, amount: 20000, label: "Kalamata payment 4" },
    { year: 2033, amount: 225000, label: "Colorado down + closing" }
  ],

  motherSS: 16392,
  motherStrMonthly: 2700,
  motherStrMonths: 7,
  motherStrOffCosts: 250,
  motherAthensEur: 700,
  motherKalamataEurYr: 1000,
  motherGreeceExpEur: 250,
  eurUsd: 1.1
};

export const emptyData: AppData = {
  version: 1,
  assumptions: defaultAssumptions,
  pnl: [],
  balances: [],
  checks: {}
};
