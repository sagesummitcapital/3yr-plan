"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";
import { money } from "@/lib/format";

const NAV = [
  { href: "/", label: "Dashboard" },
  { href: "/actuals", label: "Actuals" },
  { href: "/assumptions", label: "Assumptions" },
  { href: "/income", label: "Income & Tax" },
  { href: "/proforma", label: "Proforma" },
  { href: "/playbook", label: "Playbook" }
];

export function Nav() {
  const path = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-limestone/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-1 px-4 py-3 sm:gap-2 sm:px-6">
        <Link href="/" className="mr-2 flex items-baseline gap-2 sm:mr-6">
          <span className="font-display text-xl leading-none text-navy">Christias</span>
          <span className="hidden text-[11px] font-medium uppercase tracking-[0.18em] text-mist sm:inline">
            Family plan
          </span>
        </Link>
        <nav className="flex flex-1 items-center gap-0.5 overflow-x-auto sm:gap-1">
          {NAV.map((n) => {
            const active = path === n.href;
            return (
              <Link
                key={n.href}
                href={n.href}
                className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors ${
                  active ? "bg-navy text-white" : "text-ink hover:bg-line/60"
                }`}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

export function Card({
  title,
  subtitle,
  children,
  className = ""
}: {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-2xl border border-line bg-surface p-5 shadow-card ${className}`}>
      {title && (
        <div className="mb-4">
          <h2 className="font-display text-lg text-navy">{title}</h2>
          {subtitle && <p className="mt-0.5 text-[13px] leading-snug text-mist">{subtitle}</p>}
        </div>
      )}
      {children}
    </section>
  );
}

export function Money({
  value,
  cents = false,
  signed = false,
  className = ""
}: {
  value: number;
  cents?: boolean;
  signed?: boolean;
  className?: string;
}) {
  const color = signed ? (value < 0 ? "text-clay" : value > 0 ? "text-cypress" : "text-mist") : "";
  return (
    <span className={`font-mono tabular-nums ${color} ${className}`}>{money(value, cents)}</span>
  );
}

/** Honey-yellow editable field — same convention as the yellow cells in the workbook. */
export function YellowInput({
  label,
  value,
  onChange,
  note,
  suffix,
  step = 1,
  percent = false
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  note?: string;
  suffix?: string;
  step?: number;
  percent?: boolean;
}) {
  const display = percent ? +(value * 100).toFixed(4) : value;
  const [text, setText] = useState(String(display));
  useEffect(() => {
    setText(String(display));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [display]);
  return (
    <label className="block">
      <span className="mb-1 block text-[13px] font-medium text-ink">{label}</span>
      <span className="flex items-center gap-2">
        <input
          type="number"
          inputMode="decimal"
          step={step}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            const n = parseFloat(e.target.value);
            if (!isNaN(n)) onChange(percent ? n / 100 : n);
          }}
          onBlur={() => {
            const n = parseFloat(text);
            if (isNaN(n)) setText(String(display));
          }}
          className="w-full rounded-lg border border-honey-line bg-honey-soft px-3 py-2 font-mono text-[14px] tabular-nums text-ink outline-none ring-honey/40 transition focus:ring-2"
        />
        {(suffix || percent) && (
          <span className="shrink-0 text-[12px] text-mist">{percent ? "%" : suffix}</span>
        )}
      </span>
      {note && <span className="mt-1 block text-[12px] leading-snug text-mist">{note}</span>}
    </label>
  );
}

export function Stat({
  label,
  value,
  note,
  tone = "neutral"
}: {
  label: string;
  value: React.ReactNode;
  note?: string;
  tone?: "neutral" | "good" | "bad";
}) {
  const toneCls = tone === "good" ? "text-cypress" : tone === "bad" ? "text-clay" : "text-ink";
  return (
    <div className="rounded-2xl border border-line bg-surface p-4 shadow-card">
      <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-mist">{label}</div>
      <div className={`mt-1 font-mono text-2xl tabular-nums ${toneCls}`}>{value}</div>
      {note && <div className="mt-1 text-[12px] leading-snug text-mist">{note}</div>}
    </div>
  );
}

export function CheckItem({
  id,
  children,
  checked,
  onToggle
}: {
  id: string;
  children: React.ReactNode;
  checked: boolean;
  onToggle: (id: string) => void;
}) {
  return (
    <button
      onClick={() => onToggle(id)}
      className="flex w-full items-start gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-limestone"
    >
      <span
        aria-hidden
        className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-md border text-[11px] ${
          checked ? "border-cypress bg-cypress text-white" : "border-line bg-surface"
        }`}
      >
        {checked ? "✓" : ""}
      </span>
      <span className={`text-[13.5px] leading-snug ${checked ? "text-mist line-through" : "text-ink"}`}>
        {children}
      </span>
    </button>
  );
}

export function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-2 mt-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-mist first:mt-0">
      {children}
    </div>
  );
}
