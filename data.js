window.HENLEY_DATA = {
  "meta": {
    "title": "Henley Diagram MVP",
    "subtitle": "Energy-normalized commodity price diagram",
    "basis": "Historical reconstruction / nominal HHV",
    "y_min": -20,
    "y_max": 60,
    "y_major_step": 10,
    "y_minor_step": 2,
    "notes": [
      "Original commodity markers are historical reconstructions, not current prices; exact dates and heating-value conventions are not fully verified.",
      "Waste ranges are illustrative, not market quotations or statistical confidence intervals. Nominal rulers use the chosen heating value.",
      "Negative price means the processor receives money per unit of incoming material.",
      "Reference properties are representative grades. Market view also shows dated surveys, transaction averages, export unit values, posted references and modeled costs; none are interchangeable delivered quotations.",
      "Historical reconstruction is preserved. New benchmark columns appear in market-based views only. H₂ retail is optional by default to preserve useful axis resolution."
    ]
  },
  "commodities": [
    {
      "id": "natural_gas",
      "name": "Nat. Gas",
      "unit": "$/MMBtu",
      "mmbtu_per_unit": 1,
      "dollars_per_price_unit": 1,
      "major_tick": 10,
      "minor_tick": 2,
      "group": "fossil",
      "markers": [
        {
          "label": "US",
          "native_price": 4.5,
          "color": "#e6d95c"
        },
        {
          "label": "ME",
          "native_price": 2.2,
          "color": "#f2a15c"
        }
      ],
      "notes": "Quoted directly on an energy basis."
    },
    {
      "id": "ethane",
      "name": "Ethane",
      "unit": "$/gal",
      "mmbtu_per_unit": 0.0585,
      "dollars_per_price_unit": 1,
      "major_tick": 1,
      "minor_tick": 0.1,
      "group": "fossil",
      "markers": [
        {
          "label": "US",
          "native_price": 0.82,
          "color": "#e6d95c"
        },
        {
          "label": "ME",
          "native_price": 0.135,
          "color": "#f2a15c"
        }
      ],
      "notes": "Reconstructed liquid ethane volumetric basis."
    },
    {
      "id": "ethylene",
      "name": "Ethylene",
      "unit": "¢/lb",
      "mmbtu_per_unit": 0.0216,
      "dollars_per_price_unit": 0.01,
      "major_tick": 50,
      "minor_tick": 5,
      "group": "fossil",
      "markers": [
        {
          "label": "US",
          "native_price": 56.2,
          "color": "#e6d95c"
        }
      ],
      "notes": "Reconstructed chart slope."
    },
    {
      "id": "polyethylene",
      "name": "Poly-\nEthylene",
      "unit": "¢/lb",
      "mmbtu_per_unit": 0.02,
      "dollars_per_price_unit": 0.01,
      "major_tick": 20,
      "minor_tick": 4,
      "group": "fossil",
      "markers": [
        {
          "label": "US",
          "native_price": 75,
          "color": "#e6d95c"
        }
      ],
      "notes": "Reconstructed chart slope."
    },
    {
      "id": "coal",
      "name": "Coal",
      "unit": "$/tonne",
      "mmbtu_per_unit": 26.1,
      "dollars_per_price_unit": 1,
      "major_tick": 200,
      "minor_tick": 40,
      "group": "fossil",
      "markers": [
        {
          "label": "US",
          "native_price": 39,
          "color": "#e6d95c"
        }
      ],
      "notes": "Reconstructed chart slope; source chart appears to contain a 2000/1200 labeling inconsistency."
    },
    {
      "id": "coal_6000",
      "name": "Coal 6000",
      "unit": "$/tonne",
      "mmbtu_per_unit": 25.046316829837387,
      "dollars_per_price_unit": 1,
      "major_tick": 20,
      "minor_tick": 5,
      "group": "fossil",
      "markers": [],
      "notes": "Imported/export thermal coal benchmark quality 6000 kcal/kg NAR. Separate ruler from mixed US utility receipts.",
      "original": false
    },
    {
      "id": "crude_oil",
      "name": "Crude",
      "unit": "$/bbl",
      "mmbtu_per_unit": 5.83,
      "dollars_per_price_unit": 1,
      "major_tick": 100,
      "minor_tick": 10,
      "group": "fossil",
      "markers": [
        {
          "label": "US",
          "native_price": 99,
          "color": "#e6d95c"
        }
      ],
      "notes": "Reconstructed chart slope."
    },
    {
      "id": "naphtha",
      "name": "Naphtha",
      "unit": "$/bbl",
      "mmbtu_per_unit": 5.248,
      "dollars_per_price_unit": 1,
      "major_tick": 20,
      "minor_tick": 5,
      "group": "fossil",
      "markers": [],
      "notes": "Petrochemical naphtha, Japan CIF import benchmark; composition and energy vary.",
      "original": false
    },
    {
      "id": "gasoline",
      "name": "Gasoline",
      "unit": "$/gal",
      "mmbtu_per_unit": 0.125,
      "dollars_per_price_unit": 1,
      "major_tick": 1,
      "minor_tick": 0.1,
      "group": "fossil",
      "markers": [
        {
          "label": "US",
          "native_price": 3.19,
          "color": "#e6d95c"
        }
      ],
      "notes": "Reconstructed chart slope."
    },
    {
      "id": "biomass",
      "name": "Biomass",
      "unit": "$/tonne",
      "mmbtu_per_unit": 20,
      "dollars_per_price_unit": 1,
      "major_tick": 200,
      "minor_tick": 20,
      "group": "biomass",
      "markers": [
        {
          "label": "US",
          "native_price": 50,
          "color": "#e6d95c"
        }
      ],
      "notes": "Representative dry biomass."
    },
    {
      "id": "corn",
      "name": "Corn",
      "unit": "$/Bu",
      "mmbtu_per_unit": 0.4,
      "dollars_per_price_unit": 1,
      "major_tick": 10,
      "minor_tick": 1,
      "group": "corn",
      "markers": [
        {
          "label": "US",
          "native_price": 7.2,
          "color": "#e6d95c"
        }
      ],
      "notes": "56 lb bushel assumed."
    },
    {
      "id": "ethanol",
      "name": "Ethanol",
      "unit": "$/gal",
      "mmbtu_per_unit": 0.0835,
      "dollars_per_price_unit": 1,
      "major_tick": 1,
      "minor_tick": 0.1,
      "group": "biomass",
      "markers": [
        {
          "label": "US",
          "native_price": 2.67,
          "color": "#e6d95c"
        }
      ],
      "notes": "Reconstructed chart slope."
    },
    {
      "id": "electricity",
      "name": "Elec",
      "unit": "¢/kWh",
      "mmbtu_per_unit": 0.003412141633,
      "dollars_per_price_unit": 0.01,
      "major_tick": 5,
      "minor_tick": 1,
      "group": "electricity",
      "markers": [
        {
          "label": "US",
          "native_price": 9.73,
          "color": "#e6d95c"
        }
      ],
      "notes": "Direct energy equivalence; no generation losses."
    },
    {
      "id": "propane",
      "name": "Propane",
      "unit": "$/gal",
      "mmbtu_per_unit": 0.09142,
      "dollars_per_price_unit": 1,
      "major_tick": 1,
      "minor_tick": 0.2,
      "group": "fossil",
      "markers": [],
      "notes": "US Mont Belvieu spot, not delivered LPG.",
      "original": false
    },
    {
      "id": "diesel",
      "name": "Diesel",
      "unit": "$/gal",
      "mmbtu_per_unit": 0.13849,
      "dollars_per_price_unit": 1,
      "major_tick": 1,
      "minor_tick": 0.2,
      "group": "fossil",
      "markers": [],
      "notes": "US Gulf Coast ULSD wholesale spot.",
      "original": false
    },
    {
      "id": "methanol",
      "name": "Methanol",
      "unit": "$/gal",
      "mmbtu_per_unit": 0.0652,
      "dollars_per_price_unit": 1,
      "major_tick": 1,
      "minor_tick": 0.2,
      "group": "fossil",
      "markers": [],
      "notes": "Posted North America reference; negotiated discounts not included.",
      "original": false
    },
    {
      "id": "coke",
      "name": "Coal coke",
      "unit": "$/short ton",
      "mmbtu_per_unit": 24.8,
      "dollars_per_price_unit": 1,
      "major_tick": 100,
      "minor_tick": 20.0,
      "group": "fossil",
      "markers": [],
      "notes": "Coal coke exports; not metallurgical grade-specific delivered contract.",
      "original": false
    },
    {
      "id": "wood_pellets",
      "name": "Wood\npellets",
      "unit": "$/short ton",
      "mmbtu_per_unit": 16.0816,
      "dollars_per_price_unit": 1,
      "major_tick": 100,
      "minor_tick": 20.0,
      "group": "biomass",
      "markers": [],
      "notes": "Densified biomass domestic sales; representative as-received pellet energy estimate. Raw biomass remains separate.",
      "original": false
    },
    {
      "id": "biodiesel",
      "name": "Biodiesel",
      "unit": "$/gal",
      "mmbtu_per_unit": 0.12796,
      "dollars_per_price_unit": 1,
      "major_tick": 1,
      "minor_tick": 0.2,
      "group": "biomass",
      "markers": [],
      "notes": "DOE B99–B100 retail survey; B100 energy properties.",
      "original": false
    },
    {
      "id": "hydrogen",
      "name": "Hydrogen",
      "unit": "$/kg",
      "mmbtu_per_unit": 0.13451064002685936,
      "dollars_per_price_unit": 1,
      "major_tick": 2,
      "minor_tick": 0.4,
      "group": "fossil",
      "markers": [],
      "notes": "Modeled production cost references, not current hydrogen sale quotations.",
      "original": false
    },
    {
      "id": "hydrogen_retail",
      "name": "H₂ retail",
      "unit": "$/kg",
      "mmbtu_per_unit": 0.13451064002685936,
      "dollars_per_price_unit": 1,
      "major_tick": 5,
      "minor_tick": 1.0,
      "group": "fossil",
      "markers": [],
      "notes": "Dispensed hydrogen survey, separate column because it changes the common vertical scale substantially.",
      "original": false,
      "optional_by_default": true
    },
    {
      "id": "msw",
      "name": "MSW",
      "unit": "$/short ton",
      "mmbtu_per_unit": 10,
      "dollars_per_price_unit": 1,
      "major_tick": 20,
      "minor_tick": 5,
      "group": "waste",
      "markers": [
        {
          "label": "Nom",
          "native_price": -60,
          "color": "#8bd17c"
        }
      ],
      "band": {
        "price_native_nominal": -60,
        "price_native_low": -100,
        "price_native_high": -40,
        "mmbtu_per_unit_nominal": 10,
        "mmbtu_per_unit_low": 7,
        "mmbtu_per_unit_high": 13,
        "inner_label": "HHV only",
        "outer_label": "HHV + fee",
        "explanation": "Inner band uses the nominal net gate fee with low/high HHV. Outer band uses both the low/high net fee and low/high HHV envelope.",
        "moisture_wet": 0.25,
        "hydrogen_dry": 0.05
      },
      "notes": "As-received illustrative scenario, not a measured feed or quoted price. EPA regulatory design heating value: 9 MMBtu/US short ton; scenario nominal 10."
    },
    {
      "id": "rdf",
      "name": "RDF",
      "unit": "$/short ton",
      "mmbtu_per_unit": 11,
      "dollars_per_price_unit": 1,
      "major_tick": 20,
      "minor_tick": 5,
      "group": "waste",
      "markers": [
        {
          "label": "Nom",
          "native_price": 0,
          "color": "#8bd17c"
        }
      ],
      "band": {
        "price_native_nominal": 0,
        "price_native_low": -40,
        "price_native_high": 40,
        "mmbtu_per_unit_nominal": 11,
        "mmbtu_per_unit_low": 9,
        "mmbtu_per_unit_high": 15,
        "inner_label": "HHV only",
        "outer_label": "HHV + fee",
        "explanation": "Inner band uses the nominal net gate fee with low/high HHV. Outer band uses both the low/high net fee and low/high HHV envelope.",
        "moisture_wet": 0.15,
        "hydrogen_dry": 0.06
      },
      "notes": "Processed refuse-derived fuel. EPA regulatory design heating value: 11 MMBtu/US short ton. Price and range are illustrative only; zero is not a market estimate."
    }
  ]
};
