export interface BudgetLine {
  id: string;
  label: string;
  amount: number;
  note?: string;
}

export interface Bracket {
  from: number;
  to: number; // use a very large number for the top bracket
  rate: number;
}

export interface Purchase {
  year: number;
  amount: number;
  label: string;
}

export interface Assumptions {
  // Income
  stavrosW2: number;
  devnieW2: number;
  k401Stavros: number; // pre-tax 401(k) deferral, annual
  k401Devnie: number;
  otherPretax: number; // health premiums, HSA, FSA

  // AIDMW LLC
  aidmwRevenue: number; // monthly
  aidmwExpenses: BudgetLine[]; // monthly
  setAsidePct: number; // 0.35

  // Tax settings (2026 MFJ defaults)
  stdDeduction: number;
  qbiDeduction: number;
  azRate: number;
  ssWageBase: number;
  brackets: Bracket[];
  taxableRental: number; // usually ~0 after depreciation
  fedWithholding: number; // current combined annual, from paystubs
  azWithholding: number;
  plannedWithholdingOverride: number | null; // null = auto (current + fix)

  // Housing & rentals
  piti: number; // Cave Creek monthly PITI
  firstPitiMonth: string; // "2026-09"
  claireMortgage: number; // monthly P&I
  claireRent: number;
  claireRentStart: string; // "2026-09"
  landlordCosts: number; // monthly
  waltannRent: number; // goes to Mother
  waltannStart: string; // "2026-12"

  // Household
  budget: BudgetLine[];
  motherSupport: number;
  motherSupportEndsWhen: string; // support paid while month < this ("2026-12")
  babyBirthCost: number;
  babySetupCost: number;
  babyMonthly: number;
  babyBirthMonth: string; // "2026-10"

  // Balances (opening, as of the start month)
  startMonth: string; // "2026-08"
  openingCash: number;
  openingCC: number;
  ccApr: number;
  autoBalance: number;
  autoPayment: number;
  cashFloor: number;

  // Edith loan (one 0% family debt)
  edithReno: number;
  edithFernando: number;
  edithMonths: number;
  edithStart: string; // "2026-09"

  // Property values
  caveCreekValue: number;
  caveCreekLoan: number;
  caveCreekRate: number;
  caveCreekAnnualPI: number;
  claireValue: number;
  claireLoan: number;
  clairePaydownYr: number;

  // Growth
  annualReturn: number;
  azAppreciation: number;
  greeceAppreciation: number;
  baselineSavings: number; // monthly, from 2029 in the 25yr model
  savingsGrowth: number;

  // Kalamata
  kalamataAnnual: number;
  kalamataStart: string; // "2028-01"
  kalamataPayments: number;

  // Colorado
  coloradoPrice: number;
  coloradoDownPct: number;
  coloradoYear: number;

  // 25yr purchases (cash out of investments)
  purchases: Purchase[];

  // Mother (reference)
  motherSS: number;
  motherStrMonthly: number;
  motherStrMonths: number;
  motherStrOffCosts: number;
  motherAthensEur: number;
  motherKalamataEurYr: number;
  motherGreeceExpEur: number;
  eurUsd: number;
}

export interface PnlActual {
  id: string;
  month: string; // "2026-08"
  income: number;
  expenses: number;
  net: number;
  note?: string;
  addedAt: string;
}

export interface BalanceActual {
  id: string;
  month: string;
  cash: number;
  creditCards: number;
  investments: number | null;
  autoLoan: number | null;
  edith: number | null;
  note?: string;
  addedAt: string;
}

export interface AppData {
  version: number;
  assumptions: Assumptions;
  pnl: PnlActual[];
  balances: BalanceActual[];
  checks: Record<string, boolean>;
}

// ---------- Engine output types ----------

export interface TaxResult {
  combinedW2: number;
  taxableWages: number;
  aidmwAnnualProfit: number;
  seBase: number;
  seSS: number;
  seMedicare: number;
  seTax: number;
  halfSeDeduction: number;
  agi: number;
  taxableIncome: number;
  bracketTax: { rate: number; amount: number }[];
  fedTax: number;
  addlMedicare: number;
  azTax: number;
  totalTax: number;
  effRate: number;
  setAsideAnnual: number;
  covered: number;
  shortfall: number;
  extraMonthly: number;
  quarterly: number;
  plannedWithholding: number;
  fica: number;
  w2AnnualNet: number;
  w2Monthly: number;
  aidmwDraw: number;
  householdMonthly: number;
}

export interface AidmwResult {
  revenue: number;
  expensesTotal: number;
  netMonthly: number;
  setAsideMonthly: number;
  ownerDrawMonthly: number;
  annualNet: number;
}

export interface MonthRow {
  month: string; // "2026-08"
  // income
  w2TakeHome: number;
  aidmwDraw: number;
  claireRent: number;
  freedAuto: number;
  totalIncome: number;
  // outflow (negative numbers)
  piti: number;
  claireMortgage: number;
  landlordCosts: number;
  budget: number;
  motherSupport: number;
  babyOneTime: number;
  babyOngoing: number;
  edithPayment: number;
  kalamataReserve: number;
  totalOutflow: number;
  net: number;
  // waterfall
  cashStart: number;
  babyReserve: number;
  available: number;
  ccStart: number;
  ccInterest: number;
  toCC: number;
  ccEnd: number;
  toInvest: number;
  investEnd: number;
  cashEnd: number;
  autoBalance: number;
  edithBalance: number;
  // actuals overlay
  isActualAnchor: boolean; // balance-sheet actual snapped this month
  actualNet: number | null; // from P&L upload
  actualIncome: number | null;
  actualExpenses: number | null;
}

export interface YearRow {
  year: number;
  investCash: number;
  claireEquity: number;
  caveCreekEquity: number;
  kalamataEquity: number;
  coloradoEquity: number;
  purchases: number;
  debtsLeft: number;
  netWorth: number;
  caveCreekLoan: number;
}

export interface Milestones {
  ccZeroMonth: string | null;
  edithZeroMonth: string | null;
  investAtEnd: number;
  nwFinal: number;
  nwFinalYear: number;
}
