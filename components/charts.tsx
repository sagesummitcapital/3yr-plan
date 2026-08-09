"use client";

import React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { MonthRow, YearRow } from "@/lib/types";
import { monthLabel } from "@/lib/engine";
import { money, moneyShort } from "@/lib/format";

const AXIS = { fontSize: 11, fill: "#68766E", fontFamily: "var(--font-mono)" };
const GRID = "#E4E9E3";

function Tip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-line bg-surface px-3 py-2 text-[12px] shadow-card">
      <div className="mb-1 font-semibold text-ink">{label}</div>
      {payload.map((p: any) => (
        <div key={p.dataKey} className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color || p.fill }} />
          <span className="text-mist">{p.name}:</span>
          <span className="font-mono tabular-nums text-ink">{money(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

export function NetWorthChart({ years }: { years: YearRow[] }) {
  const data = years.map((y) => ({ label: String(y.year), netWorth: Math.round(y.netWorth) }));
  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="nw" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#256D51" stopOpacity={0.28} />
            <stop offset="100%" stopColor="#256D51" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={false} interval={4} />
        <YAxis tick={AXIS} tickLine={false} axisLine={false} tickFormatter={moneyShort} width={54} />
        <Tooltip content={<Tip />} />
        <Area
          type="monotone"
          dataKey="netWorth"
          name="Net worth"
          stroke="#256D51"
          strokeWidth={2.5}
          fill="url(#nw)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function DebtInvestChart({ rows }: { rows: MonthRow[] }) {
  const data = rows.map((r) => ({
    label: monthLabel(r.month),
    Investments: Math.round(r.investEnd),
    Cash: Math.round(r.cashEnd),
    "Credit cards": Math.round(r.ccEnd),
    "Edith + auto": Math.round(r.edithBalance + r.autoBalance)
  }));
  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={false} interval={5} />
        <YAxis tick={AXIS} tickLine={false} axisLine={false} tickFormatter={moneyShort} width={54} />
        <Tooltip content={<Tip />} />
        <Legend wrapperStyle={{ fontSize: 12 }} iconType="plainline" />
        <Line type="monotone" dataKey="Investments" stroke="#256D51" strokeWidth={2.5} dot={false} />
        <Line type="monotone" dataKey="Cash" stroke="#22314E" strokeWidth={1.8} dot={false} />
        <Line type="monotone" dataKey="Credit cards" stroke="#A34A2A" strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="Edith + auto" stroke="#B98A1F" strokeWidth={1.8} dot={false} strokeDasharray="5 4" />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function VarianceChart({ rows }: { rows: MonthRow[] }) {
  const data = rows
    .filter((r) => r.actualNet !== null)
    .map((r) => ({
      label: monthLabel(r.month),
      Planned: Math.round(r.net),
      Actual: Math.round(r.actualNet as number)
    }));
  if (data.length === 0) return null;
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={false} />
        <YAxis tick={AXIS} tickLine={false} axisLine={false} tickFormatter={moneyShort} width={54} />
        <Tooltip content={<Tip />} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey="Planned" fill="#9FB6AA" radius={[4, 4, 0, 0]} />
        <Bar dataKey="Actual" fill="#256D51" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function BudgetBar({ lines }: { lines: { label: string; amount: number }[] }) {
  const data = [...lines]
    .filter((l) => l.amount > 0)
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 12)
    .map((l) => ({ label: l.label, Amount: l.amount }));
  return (
    <ResponsiveContainer width="100%" height={data.length * 26 + 20}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
        <XAxis type="number" hide />
        <YAxis type="category" dataKey="label" tick={{ ...AXIS, fontFamily: "var(--font-sans)" }} width={160} tickLine={false} axisLine={false} />
        <Tooltip content={<Tip />} />
        <Bar dataKey="Amount" fill="#22314E" radius={[0, 4, 4, 0]} barSize={14} />
      </BarChart>
    </ResponsiveContainer>
  );
}
