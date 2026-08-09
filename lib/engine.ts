import {
  AidmwResult,
  Assumptions,
  BalanceActual,
  Milestones,
  MonthRow,
  PnlActual,
  TaxResult,
  YearRow
} from "./types";

// ---------- month helpers ("YYYY-MM") ----------
export function monthAdd(m: string, n: number): string {
  const [y, mo] = m.split("-").map(Number);
  const t = y * 12 + (mo - 1) + n;
  const ny = Math.floor(t / 12);
  const nm = (t % 12) + 1;
  return `${ny}-${String(nm).padStart(2, "0")}`;
}
export function monthCmp(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}
export function monthLabel(m: string): string {
  const [y, mo] = m.split("-").map(Number);
  const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${names[mo - 1]} ’${String(y).slice(2)}`;
}
export function currentMonth(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

// ---------- AIDMW LLC (monthly P&L) ----------
export function computeAidmw(a: Assumptions): AidmwResult {
  const expensesTotal = a.aidmwExpenses.reduce((s, e) => s + (e.amount || 0), 0);
  const netMonthly = a.aidmwRevenue - expensesTotal;
  const setAsideMonthly = netMonthly * a.setAsidePct;
  const ownerDrawMonthly = netMonthly - setAsideMonthly;
  return { revenue: a.aidmwRevenue, expensesTotal, netMonthly, setAsideMonthly, ownerDrawMonthly, annualNet: netMonthly * 12 };
}

// ---------- Tax & withholding (mirrors the Tax & Withholding tab) ----------
export function computeTax(a: Assumptions): TaxResult {
  const aidmw = computeAidmw(a);
  const combinedW2 = a.stavrosW2 + a.devnieW2;
  const taxableWages = combinedW2 - a.k401Stavros - a.k401Devnie - a.otherPretax;
  const aidmwAnnualProfit = aidmw.annualNet;

  // SE tax — Social Security coordinated with Stavros's W-2 (he is the AIDMW owner)
  const seBase = 0.9235 * aidmwAnnualProfit;
  const seSS = 0.124 * Math.max(0, Math.min(seBase, a.ssWageBase - a.stavrosW2));
  const seMedicare = 0.029 * seBase;
  const seTax = seSS + seMedicare;
  const halfSeDeduction = seTax / 2;

  const agi = taxableWages + aidmwAnnualProfit + a.taxableRental - halfSeDeduction;
  const taxableIncome = Math.max(0, agi - a.stdDeduction - a.qbiDeduction);

  const bracketTax = a.brackets.map((b) => ({
    rate: b.rate,
    amount: Math.max(0, Math.min(taxableIncome, b.to) - b.from) * b.rate
  }));
  const fedTax = bracketTax.reduce((s, b) => s + b.amount, 0);
  const addlMedicare = 0.009 * Math.max(0, combinedW2 + seBase - 250000);
  const azTax = a.azRate * taxableIncome;
  const totalTax = fedTax + seTax + addlMedicare + azTax;
  const effRate = totalTax / (combinedW2 + aidmwAnnualProfit + a.taxableRental || 1);

  const setAsideAnnual = a.setAsidePct * aidmwAnnualProfit;
  const covered = a.fedWithholding + a.azWithholding + setAsideAnnual;
  const shortfall = totalTax - covered;
  const extraMonthly = Math.max(0, shortfall) / 12;
  const quarterly = Math.max(0, shortfall) / 4;
  const plannedWithholding =
    a.plannedWithholdingOverride ?? a.fedWithholding + a.azWithholding + Math.max(0, shortfall);

  const fica =
    0.062 * Math.min(a.stavrosW2, a.ssWageBase) +
    0.062 * Math.min(a.devnieW2, a.ssWageBase) +
    0.0145 * combinedW2 +
    0.009 * Math.max(0, a.stavrosW2 - 200000) +
    0.009 * Math.max(0, a.devnieW2 - 200000);

  const w2AnnualNet = taxableWages - fica - plannedWithholding;
  const w2Monthly = w2AnnualNet / 12;
  const householdMonthly = w2Monthly + aidmw.ownerDrawMonthly;

  return {
    combinedW2,
    taxableWages,
    aidmwAnnualProfit,
    seBase,
    seSS,
    seMedicare,
    seTax,
    halfSeDeduction,
    agi,
    taxableIncome,
    bracketTax,
    fedTax,
    addlMedicare,
    azTax,
    totalTax,
    effRate,
    setAsideAnnual,
    covered,
    shortfall,
    extraMonthly,
    quarterly,
    plannedWithholding,
    fica,
    w2AnnualNet,
    w2Monthly,
    aidmwDraw: aidmw.ownerDrawMonthly,
    householdMonthly
  };
}

export function budgetTotal(a: Assumptions): number {
  return a.budget.reduce((s, l) => s + (l.amount || 0), 0);
}

// ---------- 3-year monthly proforma (mirrors the Proforma 3yr tab) ----------
// Balance-sheet actuals re-anchor the plan: for any month with an uploaded
// balance sheet, cash / credit cards (and investments, auto, Edith when given)
// snap to the real numbers and everything after re-projects from there.
export function buildProforma(
  a: Assumptions,
  balances: BalanceActual[] = [],
  pnl: PnlActual[] = [],
  nMonths = 37
): MonthRow[] {
  const tax = computeTax(a);
  const budget = budgetTotal(a);
  const edithTotal = a.edithReno + a.edithFernando;
  const edithPmt = a.edithMonths > 0 ? edithTotal / a.edithMonths : 0;
  const edithEnd = monthAdd(a.edithStart, a.edithMonths); // exclusive
  const babyReserveFull = a.babyBirthCost + a.babySetupCost;

  const balByMonth = new Map(balances.map((b) => [b.month, b]));
  const pnlByMonth = new Map(pnl.map((p) => [p.month, p]));

  const rows: MonthRow[] = [];
  let prev: MonthRow | null = null;

  for (let i = 0; i < nMonths; i++) {
    const m = monthAdd(a.startMonth, i);

    // ----- income -----
    const w2TakeHome = tax.w2Monthly;
    const aidmwDraw = tax.aidmwDraw;
    const claireRent = monthCmp(m, a.claireRentStart) >= 0 ? a.claireRent : 0;
    const freedAuto = prev && prev.autoBalance <= 0.01 ? a.autoPayment : 0;
    const totalIncome = w2TakeHome + aidmwDraw + claireRent + freedAuto;

    // ----- outflow (stored as negatives, like the workbook) -----
    const piti = monthCmp(m, a.firstPitiMonth) >= 0 ? -a.piti : 0;
    const claireMortgage = -a.claireMortgage;
    const landlordCosts = monthCmp(m, a.claireRentStart) >= 0 ? -a.landlordCosts : 0;
    const budgetOut = -budget;
    const motherSupport = monthCmp(m, a.motherSupportEndsWhen) < 0 ? -a.motherSupport : 0;
    const birth = a.babyBirthMonth;
    const babyOneTime =
      m === birth ? -(a.babyBirthCost + a.babySetupCost / 2) : m === monthAdd(birth, 1) ? -(a.babySetupCost / 2) : 0;
    const babyOngoing = monthCmp(m, monthAdd(birth, 1)) >= 0 ? -a.babyMonthly : 0;
    const edithPayment =
      monthCmp(m, a.edithStart) >= 0 && monthCmp(m, edithEnd) < 0 ? -edithPmt : 0;
    const kalamataReserve = monthCmp(m, a.kalamataStart) >= 0 ? -a.kalamataAnnual / 12 : 0;
    const totalOutflow =
      piti + claireMortgage + landlordCosts + budgetOut + motherSupport + babyOneTime + babyOngoing + edithPayment + kalamataReserve;
    const net = totalIncome + totalOutflow;

    // ----- waterfall: floor (+ baby reserve) -> credit cards -> investments -----
    const cashStart = prev ? prev.cashEnd : a.openingCash;
    const babyReserve =
      monthCmp(m, birth) < 0 ? babyReserveFull : m === birth ? a.babySetupCost / 2 : 0;
    const available = Math.max(0, cashStart + net - a.cashFloor - babyReserve);
    const ccStart = prev ? prev.ccEnd : a.openingCC;
    const ccInterest = (ccStart * a.ccApr) / 12;
    const toCC = Math.min(available, ccStart + ccInterest);
    let ccEnd = ccStart + ccInterest - toCC;
    const toInvest = available - toCC;
    let investEnd = prev ? prev.investEnd * (1 + a.annualReturn / 12) + toInvest : toInvest;
    let cashEnd = cashStart + net - toCC - toInvest;

    let autoBalance = Math.max(0, (prev ? prev.autoBalance : a.autoBalance) - a.autoPayment);
    let edithBalance = prev
      ? Math.max(0, prev.edithBalance + edithPayment)
      : edithTotal + edithPayment;

    // ----- snap to balance-sheet actuals when present -----
    const bal = balByMonth.get(m);
    const isActualAnchor = !!bal;
    if (bal) {
      cashEnd = bal.cash;
      ccEnd = bal.creditCards;
      if (bal.investments != null) investEnd = bal.investments;
      if (bal.autoLoan != null) autoBalance = bal.autoLoan;
      if (bal.edith != null) edithBalance = bal.edith;
    }

    const p = pnlByMonth.get(m);

    const row: MonthRow = {
      month: m,
      w2TakeHome,
      aidmwDraw,
      claireRent,
      freedAuto,
      totalIncome,
      piti,
      claireMortgage,
      landlordCosts,
      budget: budgetOut,
      motherSupport,
      babyOneTime,
      babyOngoing,
      edithPayment,
      kalamataReserve,
      totalOutflow,
      net,
      cashStart,
      babyReserve,
      available,
      ccStart,
      ccInterest,
      toCC,
      ccEnd,
      toInvest,
      investEnd,
      cashEnd,
      autoBalance,
      edithBalance,
      isActualAnchor,
      actualNet: p ? p.net : null,
      actualIncome: p ? p.income : null,
      actualExpenses: p ? p.expenses : null
    };
    rows.push(row);
    prev = row;
  }
  return rows;
}

// ---------- 25-year projection (mirrors the Proforma 25yr tab) ----------
export function build25yr(a: Assumptions, proforma: MonthRow[]): YearRow[] {
  const decByYear = new Map<number, MonthRow>();
  for (const r of proforma) {
    const [y, mo] = r.month.split("-").map(Number);
    if (mo === 12) decByYear.set(y, r);
  }
  const startYear = Number(a.startMonth.split("-")[0]);
  const years: YearRow[] = [];
  const purchasesByYear = new Map<number, number>();
  for (const p of a.purchases) {
    purchasesByYear.set(p.year, (purchasesByYear.get(p.year) || 0) + p.amount);
  }

  let prevInvest = 0;
  let prevColorado = 0;
  let ccLoan = a.caveCreekLoan;
  const kalStartYear = Number(a.kalamataStart.split("-")[0]);
  const kalEndYear = kalStartYear + a.kalamataPayments - 1;

  for (let year = startYear; year <= startYear + 25; year++) {
    const n = year - startYear;
    const purchases = purchasesByYear.get(year) || 0;
    const dec = decByYear.get(year);

    let investCash: number;
    let debtsLeft = 0;
    if (dec) {
      investCash = dec.investEnd + dec.cashEnd;
      debtsLeft = dec.autoBalance + dec.edithBalance;
    } else if (year === 2029) {
      investCash = prevInvest * (1 + a.annualReturn) + a.baselineSavings * 12 - purchases;
    } else {
      investCash =
        prevInvest * (1 + a.annualReturn) +
        a.baselineSavings * 12 * Math.pow(1 + a.savingsGrowth, year - 2029) +
        (year >= 2030 ? a.autoPayment * 12 : 0) +
        (year >= 2032 ? a.kalamataAnnual : 0) -
        purchases;
    }

    if (year > startYear) {
      ccLoan = Math.max(0, ccLoan * (1 + a.caveCreekRate) - a.caveCreekAnnualPI);
    }
    const caveCreekEquity = a.caveCreekValue * Math.pow(1 + a.azAppreciation, n) - ccLoan;
    const claireEquity =
      a.claireValue * Math.pow(1 + a.azAppreciation, n) -
      Math.max(0, a.claireLoan - a.clairePaydownYr * n);

    let kalamataEquity = 0;
    if (year >= kalStartYear) {
      if (year <= kalEndYear) {
        kalamataEquity = a.kalamataAnnual * (year - kalStartYear + 1);
      } else {
        kalamataEquity =
          a.kalamataAnnual * a.kalamataPayments * Math.pow(1 + a.greeceAppreciation, year - kalEndYear);
      }
    }

    let coloradoEquity = 0;
    if (year === a.coloradoYear) {
      coloradoEquity = a.coloradoPrice * a.coloradoDownPct;
    } else if (year > a.coloradoYear) {
      coloradoEquity =
        prevColorado +
        a.coloradoPrice * a.azAppreciation * Math.pow(1 + a.azAppreciation, year - a.coloradoYear - 1);
    }

    const netWorth = investCash + claireEquity + caveCreekEquity + kalamataEquity + coloradoEquity - debtsLeft;

    years.push({
      year,
      investCash,
      claireEquity,
      caveCreekEquity,
      kalamataEquity,
      coloradoEquity,
      purchases,
      debtsLeft,
      netWorth,
      caveCreekLoan: ccLoan
    });
    prevInvest = investCash;
    prevColorado = coloradoEquity;
  }
  return years;
}

export function computeMilestones(proforma: MonthRow[], years: YearRow[]): Milestones {
  const ccZero = proforma.find((r) => r.ccEnd < 1);
  const edithZero = proforma.find((r) => r.edithBalance < 1);
  const last = years[years.length - 1];
  return {
    ccZeroMonth: ccZero ? ccZero.month : null,
    edithZeroMonth: edithZero ? edithZero.month : null,
    investAtEnd: proforma.length ? proforma[proforma.length - 1].investEnd : 0,
    nwFinal: last ? last.netWorth : 0,
    nwFinalYear: last ? last.year : 0
  };
}

// Latest known "today" position: prefers uploaded balance sheets over the plan.
export function latestPosition(a: Assumptions, balances: BalanceActual[]) {
  if (balances.length === 0) {
    return { month: a.startMonth, cash: a.openingCash, creditCards: a.openingCC, investments: 0, source: "plan" as const };
  }
  const latest = [...balances].sort((x, y) => monthCmp(x.month, y.month))[balances.length - 1];
  return {
    month: latest.month,
    cash: latest.cash,
    creditCards: latest.creditCards,
    investments: latest.investments ?? 0,
    source: "actual" as const
  };
}
