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

## v0.6 — More public benchmarks (2026-12-17)

Two market-based views (all public benchmarks and a thermochemical preset) use the same dated observations. Original materials + scenarios and historical reconstruction preserve the original prices and rulers; added columns are not invented for the historical chart. Default market selection includes the new materials except dispensed hydrogen, whose unusually high energy-normalized price expands the common axis. Enable it in Columns. Price-type checkboxes independently filter spots, reported averages, quote midpoints, export values, posted references, retail prices and modeled costs. The details cards retain source, observation date, market stage, refresh capability, and range/method where applicable. A tilde and dashed marker outline indicate stale or failed refresh. Old custom column choices are preserved; select Preset for new default columns.

- **Automated adapters:** existing four FRED series plus propane (DPROPANEMBTX) and ULSD diesel (DDFUELUSGULF), with direct EIA spot-history fallbacks for the two new series. The EIA monthly tables provide matched utility coal receipt price and gross heat content (Table 4.2), industrial electricity (ES1.A), and domestic densified biomass sales average. No API key needed. The monthly parsers have fixture tests; upstream availability has not yet been verified by a successful live workflow. Earlier FRED refreshes had been failing; do not interpret the repository update timestamp alone as a new market observation.
- **Dated public snapshots:** USDA NASS corn ($4.47/bu, Oct 2026); Iowa ethanol ($1.80–1.89/gal, week ending Nov 13, range midpoint shown); Methanex North America posted reference ($4.56/gal, Dec 2026); EIA coal coke exports ($275.94/short ton, Q2 2026); DOE retail B99–B100 ($5.42/gal, Jul 2026) and hydrogen ($27.44/GGE ≈ $/kg, Jul 2026; 18 observations). Snapshots are not automatically refreshed; source URLs and stale flags are shown.
- **Modeled H₂ production cost:** NETL 2021 SMR without CCS study ($1.06/kg) and DOE 2024 plan documenting 2023 electrolytic production cost ($5–7/kg, midpoint displayed). These are dated study references, not current transactions. H₂ physical energy per kg from DOE AFDC. Separate optional dispensed H₂ column uses the same physical energy.
- **Heat-content matching:** EIA coal price/short ton and gross energy/short ton converted to $/metric tonne and MMBtu/metric tonne, preserving the directly reported $/MMBtu. LHV is an explicit 95% of HHV screening estimate. Historical bituminous properties retained for the original views. Densified biomass prices are as-received USD/short ton, not raw dry biomass prices; pellet HHV estimated from dry wood at 8% moisture and LHV estimated with 6% dry hydrogen. EIA domestic price combines densified products and wholesale/retail. Raw biomass is left unpriced pending wet/dry basis matching.
- **Deferred:** proprietary ethane/ethylene/polyethylene benchmarks, Census unit values, raw biomass feedstocks, LNG, ammonia. Census and USDA API access need keys; IMF/FRED requires separate permission for systematic republication; do not scrape commercial price services. No new historical markers.

Machine-readable configuration and observations are `market-series.json` and `market.json`; browser static mirror is `market.js`. Schema 2 preserves manual/reference records in automated updates. Refresh errors retain last good records with explicit stale status. `properties.json` / `properties.js` carry v0.6 properties. Tests: `node tests/properties.test.js`, `node tests/market.test.js`, `node tests/plot.test.js`, `node tests/feedstock.test.js`, `node tests/app-smoke.test.js`, `python tests/test_market_update.py`.

## v0.7 — Tabbed workspace

The default Diagram tab is full-width, with chart view, basis, column/price filters and axis controls grouped above the chart. Feedstock contains waste scenario controls, the current band summary, and the composition and economics model. Assumptions & sources contains interpretation, model limitations, and the commodity/property and benchmark provenance cards. References show every eligible material in the current diagram view by default, with an optional plotted-only filter. Tabs keep the same DOM and shared state, including unsubmitted input; applying scenario changes updates the diagram as before. Navigation supports arrow keys, Home and End. Dark/light mode, existing saved scenarios and chart preferences, price data, conversion factors and calculation models are unchanged.

## v0.8 — Regional benchmarks (2026-12-20)

47 benchmark observations (previously 17) across 23 commodity columns, including new naphtha and 6000 kcal/kg thermal-coal columns. Original and historical views remain unchanged. Use **Prices & regions** to filter price type and benchmark region, including a distinct import/landed-price type; waste scenarios are independent of those filters. The Assumptions & sources cards identify the actual origin or market, date, stage, unit, price source and conversion notes. Close price labels are separated by a constrained isotonic layout; dots and leader lines remain anchored at their exact $/MMBtu coordinates. The axis still uses actual marker values, not label positions.

- **Crude:** WTI Cushing and Brent Europe (Dec 17 daily EIA spot), Dubai Fateh (Nov monthly World Bank Pink Sheet), Texas first-purchase (Sep EIA), and origin-specific US landed import costs for Saudi Arabia, Colombia, Venezuela, Canada and Mexico (EIA; Saudi Aug because Sep was withheld). Import prices include delivery costs; not Saudi official selling prices or local spot quotations. Generic crude energy factor retained, not grade-specific assays.
- **Gas:** Henry Hub updated to Dec 15; added Netherlands TTF, Japanese LNG CIF (World Bank; latest two months estimated), and Alberta reference royalty netback (CAD 1.42/GJ converted using October Bank of Canada average CAD/USD). All use gross-quoted energy as a screening assumption. LNG import cost includes shipping/insurance and is not pipeline-gas spot.
- **Naphtha:** Japan October import CIF, JPY 96,686/kL converted to $97.40/bbl using reported exchange rate, Shikyo Research citing MOF customs; JPY value corroborated by PlaBase. Generic EIA petrochemical naphtha HHV 5.248 MMBtu/bbl; estimated LHV = 94% of HHV. No unlicensed continuous commercial naphtha feed.
- **Coal:** separate 6000 kcal/kg thermal benchmark quality ruler (Newcastle and Richards Bay, World Bank November). Assumed NAR for Newcastle; explicit NAR for Richards Bay. HHV estimated with LHV/HHV 0.95. Do not normalize these using mixed US utility receipt heat content.
- **Other benchmarks:** EIA NY Harbor, Gulf Coast, and Los Angeles gasoline spot (LA RBOB blendstock); regional ULSD (NY and LA), US diesel retail; Texas, Illinois and California industrial electricity; US pellet export revenue. Methanex Asia-Pacific, China and Europe regional postings use supplier's 332.6 US gal/t conversion; Europe uses ECB Dec 17 USD/EUR. USDA AMS ethanol quotes now include Iowa, Nebraska and Eastern Cornbelt (Dec 11), with midpoint only where range reported. World Bank US Gulf FOB corn price converted from USD/tonne to USD/56-lb bushel.

EIA monthly country/state row, daily spot history, and pellet export adapters are fixture-tested. WTI/Brent/Henry Hub auto-refresh use EIA direct histories as well as FRED. World Bank, Alberta, Japan naphtha, USDA and Methanex observations are dated manually verified snapshots, not a live service; their source links and stale status are retained. Scheduled retrieval had been failing before this release (last attempt Dec 20); fresh observed values are seeded, and no live automated run has been verified. Withheld observations are not zero. Historical price comparability and all physical assumptions remain explicit. No new ethane, ethylene, polyethylene, raw biomass or industrial H₂ transaction quotes without defensible sources. Test suites: JS app, property, market, plot and feedstock tests; Python updater tests.
