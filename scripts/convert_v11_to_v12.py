"""Convert the Paradeep report v1.1 JSON into schema v1.2 (adds ids, highlight, valuation, prompt_version)."""
import json, re, sys
src, dst = sys.argv[1], sys.argv[2]
d = json.load(open(src))
d["schema_version"] = "1.2"
d["prompt_version"] = "1.2"

def slug(s, n=4):
    w = re.findall(r"[a-z0-9]+", s.lower())
    return "_".join(w[:n]) or "x"

def ids(lst, prefix):
    for i, c in enumerate(lst, 1):
        c["id"] = f"{prefix}.{i}"

ids(d["market_data"]["notes"], "mkt.note")
s = d["summary"]
s["one_line_thesis"]["id"] = "sum.thesis"
ids(s["top_risks"], "sum.risk")
ids(s["what_would_change_the_thesis"], "sum.change")
for grp, pre in (("financials", "fin"), ("business_story", "biz")):
    for k, lst in d["sections"][grp].items():
        ids(lst, f"{pre}.{k}")
cr = d["sections"]["catalysts_and_risks"]
for i, c in enumerate(cr["catalysts"], 1): c["claim"]["id"] = f"cat.{i}"
for i, c in enumerate(cr["risks"], 1): c["claim"]["id"] = f"risk.{i}"
for name, sc in d["sections"]["scenarios"].items():
    sc["narrative"]["id"] = f"scn.{name}.narrative"
    ids(sc["assumptions"], f"scn.{name}.a")

highlight = {("Revenue from operations, consolidated", "Q2 FY27"), ("PAT, consolidated", "Q2 FY27"),
             ("EBITDA per tonne, company basis", "H1 FY27"), ("Net debt", "30 Sep 2026"),
             ("Subsidy receivable (approx.)", "30 Sep 2026"), ("ROE", "FY26")}
seen = set()
for k in s["key_numbers"]:
    base = f"kn.{slug(k['label'])}.{slug(k['period'], 6)}"
    kid, n = base, 2
    while kid in seen: kid, n = f"{base}_{n}", n + 1
    seen.add(kid); k["id"] = kid
    k["highlight"] = (k["label"], k["period"]) in highlight

d["valuation"] = {
    "price": 144.92, "eps_ttm": 8.19, "eps_basis": "consolidated basic",
    "pe": 17.7, "shares_cr": 103.9, "market_cap_cr": 15057,
    "book_value_cr": 6782.7, "pb": 2.2, "as_of": "2026-12-24",
    "source_ids": ["mkt", "news_fpj", "agg_screener", "ar26"], "tag": "estimate"}

# put keys in a readable order
order = ["schema_version", "prompt_version", "generated_at", "company", "market_data", "valuation", "summary",
         "sections", "charts", "conflicts", "data_gaps", "access_log", "sources", "stale_warning", "disclaimer"]
out = {k: d[k] for k in order if k in d}
out.update({k: v for k, v in d.items() if k not in out})
json.dump(out, open(dst, "w"), indent=2, ensure_ascii=False)
print("ok", len(seen), "key numbers;", sum(k["highlight"] for k in s["key_numbers"]), "highlighted")
