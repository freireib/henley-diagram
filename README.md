# Henley Diagram MVP Web App

This is a static, phone-friendly MVP for a reusable **Henley Diagram** web tool.

## What it does

- Renders a common **$/MMBtu** vertical axis.
- Gives each commodity its own native commercial scale.
- Includes a provisional **MSW** commodity with:
  - a **nominal marker**
  - an **inner band** for **HHV uncertainty only**
  - an **outer band** for **combined HHV + fee uncertainty**
- Provides editable MSW inputs in the browser.
- Allows downloading the current scenario as JSON.

## Files

- `index.html` – app shell
- `style.css` – responsive styling
- `data.js` – editable commodity data and default MSW scenario
- `app.js` – SVG chart renderer and controls logic

## Running locally

Because the app uses local JavaScript files only, you can usually just open `index.html` directly in a browser.

If you prefer, you can also serve it locally:

```bash
python -m http.server 8000
```

and then open:

```text
http://localhost:8000/
```

## Provisional assumptions

### Historical commodities
Most historical commodity values in this MVP are reconstructed from the original chart image and should be treated as illustrative placeholders.

### MSW
The default MSW scenario is deliberately provisional and intended as a illustrative screening example:

- nominal net fee = **-60 $/ton**
- fee range = **-100 to -40 $/ton**
- nominal HHV = **10 MMBtu/ton**
- HHV range = **7 to 13 MMBtu/ton**

Negative native price means the processor is paid to accept the feed.

## Recommended next steps

1. Replace provisional MSW assumptions with adopted project-specific assumptions.
2. Decide whether the public-facing sign convention should remain **negative cost** or switch to **positive tipping fee revenue** with an explanatory conversion.
3. Add RDF as a distinct commodity.
4. Decide how current price refresh should work for public commodities.
5. Move this into a GitHub Pages repository once structure and assumptions are acceptable.

## Attribution
Based on the energy-normalized commodity price diagram developed by John Henley at The Dow Chemical Company. Public demonstration: reconstructed historical prices and illustrative MSW assumptions, not live prices or client-specific data.

## v0.2 — 2026-12-13
Historical, all-material and thermochemical views. MSW and RDF are independent editable scenarios, stored locally in the browser. Negative net gate price denotes revenue. Inner band varies energy at nominal price; price-only range varies price at nominal energy; outer band is the extrema of the four corner ratios for positive energy bounds. Not a probability interval. All waste values per US short ton. Reference: 40 CFR 60.1460 (https://www.law.cornell.edu/cfr/text/40/60.1460), regulatory nominal values 9 and 11 MMBtu/short ton for MSW/RDF respectively. Scenario defaults are illustrative, not measured or market data. Historical reconstruction is preserved unchanged; exact HHV/LHV basis remains unverified. No live data pipeline yet. Next: sourced benchmark schema, automated public price retrieval, composition model, and audited HHV/LHV properties.

## v0.3 — 2026-12-13: thermodynamic properties
`properties.json` is the reference dataset; `properties.js` is its static browser mirror plus pure conversion functions. All values are MMBtu per native physical unit, independent of dollar/cents multiplier. The original reconstruction remains available; historical view defaults to original factors; reference HHV defaults for other views. No price updates. Select LHV to compare on a net basis, without changing native market price. Natural gas quotation is assumed HHV; reference LHV uses AFDC CNG ratio. Electricity is direct energy. Explicit source, material basis, estimated-vs-published status, moisture where known and direct volumetric factors (no invented densities). Sources: EPA Table C-1, EIA, AFDC, NIST, Penn State and FAO (links per record). Waste HHV scenarios remain independent of reference HHV. At fixed as-received moisture fraction M and dry fuel hydrogen fraction H, estimated LHV = HHV - 2.442 [M + 9(1-M)H] MJ/kg on the same wet basis. Defaults MSW M=0.25,H=0.05; RDF M=0.15,H=0.06, illustrative only. All three HHV bounds shift by the same penalty; no moisture correlation modeled. If LHV is nonpositive or out of supported range, display falls back to HHV with warning. Local v0.2 scenario settings migrate by merging new default fields. Legacy prices not evidence of matching grade or state. Next: automated public price feed, then composition calculator. Tests: node tests/properties.test.js.

## v0.4 — Public benchmarks and dark mode
System/light/dark appearance persisted in browser. Current market view uses four public FRED series (EIA gas, WTI, US retail gasoline; BLS household electricity). Price levels include different market stages; not delivered industrial quotes. No historical substitution where benchmark unavailable. Seed observations verified 2026-12-13; each record has observation date, source, frequency, units and status. Daily scheduled workflow and manual dispatch refresh market.json without API key. Browser reads raw public GitHub snapshot directly because token-authored commits do not trigger branch Pages rebuild; bundled seed is fallback, stale data flagged. No user scenario data sent to market endpoint. Workflow needs repository Actions enabled and contents write; verify first run in Actions. Further sources, industrial electricity, history, MSW composition remain future work.

## v0.4.1 — Selectable columns and improved axes
The Columns disclosure provides checkboxes, All/None/With prices/Preset actions, with independent local selections per view. Historical view only permits original commodities; thermal view starts with its original preset but can select other materials. Auto axes include selected normalized markers and full uncertainty envelopes plus headroom, with adaptive major/minor ticks on both common and native rulers. Manual bounds are exact, stored by view, and show arrows/warnings when values are outside the interval; bands are clipped to the plot. Price tags display native numeric prices and expose normalized values in SVG titles. Missing market benchmarks are labeled No price. Tests: node tests/plot.test.js. No changes to market sources or properties.

## v0.5 — Waste composition and feedstock value
A separate composition/economics panel with independent MSW/RDF scenarios, editable dry fuel properties, metal inventories and recovery fractions, mineral categories, partial elemental inventory (unknown values tracked explicitly), local persistence and JSON export. Feed mass percentages include water as a separate category and must close to 100%; explicit normalization available. Apply transfers HHV/moisture/hydrogen and proportionally scales previous HHV bounds without changing gate price. The economics calculator uses the saved gate price, selectable HHV/LHV basis, assumed product recovery, recovered metal values, signed slag/residue net prices, other credits, auxiliary energy/oxygen/flux/processing costs, hourly contribution and break-even gate price. Zero-energy feeds are allowed for mass economics, not plotted as finite $/MMBtu. No reaction heat, slag chemistry or process balance inferred. See FEEDSTOCK_MODEL.md. Test with node tests/feedstock.test.js.
