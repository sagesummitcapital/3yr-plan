import * as XLSX from "xlsx";

export interface ParsedPnl {
  kind: "pnl";
  income: number | null;
  expenses: number | null;
  net: number | null;
  month: string | null;
}
export interface ParsedBalance {
  kind: "balance";
  cash: number | null;
  creditCards: number | null;
  month: string | null;
}

function toNumber(v: unknown): number | null {
  if (typeof v === "number" && isFinite(v)) return v;
  if (typeof v === "string") {
    const cleaned = v.replace(/[$,\s]/g, "").replace(/^\((.*)\)$/, "-$1");
    const n = parseFloat(cleaned);
    if (!isNaN(n)) return n;
  }
  return null;
}

function lastNumber(row: unknown[]): number | null {
  for (let i = row.length - 1; i >= 0; i--) {
    const n = toNumber(row[i]);
    if (n !== null) return n;
  }
  return null;
}

function findValue(rows: unknown[][], labels: string[]): number | null {
  // exact-ish match first (label is the whole cell), then contains
  for (const exactPass of [true, false]) {
    for (const row of rows) {
      for (const cell of row) {
        if (typeof cell !== "string") continue;
        const t = cell.trim().toLowerCase();
        for (const label of labels) {
          const hit = exactPass ? t === label : t.includes(label);
          if (hit) {
            const n = lastNumber(row);
            if (n !== null) return n;
          }
        }
      }
    }
  }
  return null;
}

const MONTHS = ["january","february","march","april","may","june","july","august","september","october","november","december"];

function findMonth(rows: unknown[][]): string | null {
  // Look in the header area for things like "As of July 31, 2026" or "January - July, 2026"
  const head = rows.slice(0, 10).flat().filter((c): c is string => typeof c === "string");
  for (const cell of head) {
    const t = cell.toLowerCase();
    const yearMatch = t.match(/20\d{2}/);
    if (!yearMatch) continue;
    const year = yearMatch[0];
    // take the LAST month name mentioned (covers "January - July, 2026")
    let best: number | null = null;
    for (let i = 0; i < 12; i++) {
      if (t.includes(MONTHS[i])) best = i;
    }
    if (best !== null) return `${year}-${String(best + 1).padStart(2, "0")}`;
  }
  return null;
}

export async function parseUpload(file: File, kind: "pnl" | "balance"): Promise<ParsedPnl | ParsedBalance> {
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: "array" });
  const ws = wb.Sheets[wb.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<unknown[]>(ws, { header: 1, raw: true });
  const month = findMonth(rows);

  if (kind === "pnl") {
    const income = findValue(rows, ["total income", "total revenue", "gross profit"]);
    const expenses = findValue(rows, ["total expenses", "total expense"]);
    let net = findValue(rows, ["net income", "net operating income", "net earnings", "net revenue"]);
    if (net === null && income !== null && expenses !== null) net = income - expenses;
    return { kind: "pnl", income, expenses, net, month };
  }

  const cash = findValue(rows, [
    "total bank accounts",
    "total checking/savings",
    "total checking / savings",
    "total cash and cash equivalents",
    "total current assets"
  ]);
  const creditCards = findValue(rows, ["total credit cards", "total credit card"]);
  return { kind: "balance", cash, creditCards, month };
}
