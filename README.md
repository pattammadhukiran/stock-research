# Stock Research (phase 1)

Mobile-first reading app for fundamental research reports on Indian stocks.
Phase 1: no login, no backend, no live generation. Reports are local JSON files.

## Run
    npm install
    npm run dev            # http://localhost:5173
    npm test               # schema + formatting tests
    npm run build          # static site in dist/ (any static host)
    npm run build:preview  # one self-contained HTML file in dist-single/

## Add a report
1. Save the report JSON as src/data/reports/<file> using the file name in
   src/data/reports/index.json (cohance.json, hdfcbank.json).
2. Rebuild. The watchlist card switches from "Report not added yet" to the report.
   If the file fails the schema check, the card shows the first failing path.
3. A new stock: add a row to index.json (symbol in upper case, no .NS).

Reports must follow schema v1.2 (src/schema/report.ts; JSON Schema in
src/schema/report.schema.json, regenerate with `npm run schema`).
A v1.1 report can be upgraded with scripts/convert_v11_to_v12.py
(adds claim ids, key-number ids, highlight flags; valuation block values are
Paradeep-specific in that script and must be edited per stock).

## Structure
- src/components/report/ReportView.tsx  takes the report JSON as a prop
  (also onReportClaim, updatedNote, readOnly for later phases)
- src/schema/report.ts                  zod schema, types, parseReport()
- src/data/reports.ts                   loads and validates every JSON at build time
- src/pages/                            Home (search + watchlist), StockPage
- src/components/ui/                    shadcn/ui-style components

Educational research only. Not investment advice.
