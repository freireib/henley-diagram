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
