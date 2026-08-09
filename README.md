# Christias Family Plan — personal finance tracker

Your V7 financial workbook as a web app: dashboard with charts, editable assumptions,
the tax & withholding engine, the 3-year and 25-year proformas, and QuickBooks uploads
for actuals vs. plan.

---

## 1. Run it on your computer (first time)

1. **Install Node.js** (one time): go to <https://nodejs.org>, download the **LTS** version,
   run the installer, accept all defaults.
2. **Open a terminal** in this folder:
   - Windows: open the folder in File Explorer, click the address bar, type `cmd`, press Enter.
   - Mac: right-click the folder in Finder → Services → "New Terminal at Folder".
3. Type these two commands, pressing Enter after each (the first one takes a few minutes):

   ```
   npm install
   npm run dev
   ```

4. Open your browser at **http://localhost:3000**. That's the app.
   Leave the terminal window open while you use it; press `Ctrl+C` there to stop.

## 2. Put it on GitHub

1. Create a free account at <https://github.com> and install **GitHub Desktop** (<https://desktop.github.com>).
2. In GitHub Desktop: **File → Add local repository** → choose this folder.
   If it says the folder isn't a repository, click "create a repository" — accept defaults.
3. Click **Publish repository**. Keep **"Keep this code private"** checked (recommended).

## 3. Host it on Vercel (free)

1. Go to <https://vercel.com> and sign up **with your GitHub account**.
2. Click **Add New → Project**, pick the repository you just published, click **Deploy**.
   Vercel detects Next.js automatically — no settings needed.
3. In a minute you'll get a link like `christias-finance.vercel.app`. Open it on any device.

Whenever I give you updated code later: replace the files, then in GitHub Desktop write a
short summary and click **Commit** → **Push origin**. Vercel redeploys automatically.

## 4. Where your data lives (important)

- Everything you type or upload is saved **in the browser you're using** (localStorage) —
  it is *not* sent to a server, and it does *not* sync between your laptop and phone.
- Use **Assumptions → Export backup** now and then; it downloads a small JSON file.
  **Import** restores it on any device. That's also how you move data laptop → phone.
- **Reset** on the Assumptions page returns everything to the workbook defaults.

## 5. Monthly rhythm

1. In QuickBooks, run **Profit and Loss** for the month → Export to Excel → upload it on
   the **Actuals** page (type: Profit & Loss). Check the parsed numbers, save.
2. Run **Balance Sheet** as of month-end → export → upload (type: Balance Sheet). Save.
   The latest balance sheet becomes the **anchor**: real cash and card balances replace the
   plan's guess and every later month re-projects from reality.
3. Glance at the dashboard: actual vs. planned net, the payoff dates, and the 2051 number.

## What's inside (for reference)

- `lib/engine.ts` — every formula from the workbook (tax, AIDMW, 3-yr waterfall, 25-yr model)
- `lib/defaults.ts` — the numbers from your V7 file, including your August budget edits
- `app/` — the pages: Dashboard, Actuals, Assumptions, Income & Tax, Proforma, Playbook

Educational planning model — not financial, tax, or legal advice. Confirm tax items with your CPA.
