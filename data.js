window.HENLEY_DATA = {
  meta: {
    title: "Henley Diagram MVP",
    subtitle: "Energy-normalized commodity price diagram",
    basis: "HHV",
    y_min: -20,
    y_max: 60,
    y_major_step: 10,
    y_minor_step: 2,
    notes: [
      "Historical commodity values are illustrative and largely reconstructed from the original Henley/Banholzer-style chart.",
      "MSW values are provisional scenario values for illustrative screening, not benchmark market data.",
      "Negative native price means the processor is paid to accept the material."
    ]
  },
  commodities: [
    {
      id: "natural_gas",
      name: "Nat. Gas",
      unit: "$/MMBtu",
      mmbtu_per_unit: 1.0,
      dollars_per_price_unit: 1.0,
      major_tick: 10,
      minor_tick: 2,
      group: "fossil",
      markers: [
        { label: "US", native_price: 4.5, color: "#e6d95c" },
        { label: "ME", native_price: 2.2, color: "#f2a15c" }
      ],
      notes: "Quoted directly on an energy basis."
    },
    {
      id: "ethane",
      name: "Ethane",
      unit: "$/gal",
      mmbtu_per_unit: 0.0585,
      dollars_per_price_unit: 1.0,
      major_tick: 1.0,
      minor_tick: 0.1,
      group: "fossil",
      markers: [
        { label: "US", native_price: 0.82, color: "#e6d95c" },
        { label: "ME", native_price: 0.135, color: "#f2a15c" }
      ],
      notes: "Reconstructed liquid ethane volumetric basis."
    },
    {
      id: "ethylene",
      name: "Ethylene",
      unit: "¢/lb",
      mmbtu_per_unit: 0.0216,
      dollars_per_price_unit: 0.01,
      major_tick: 50,
      minor_tick: 5,
      group: "fossil",
      markers: [
        { label: "US", native_price: 56.2, color: "#e6d95c" }
      ],
      notes: "Reconstructed chart slope."
    },
    {
      id: "polyethylene",
      name: "Poly-\nEthylene",
      unit: "¢/lb",
      mmbtu_per_unit: 0.0200,
      dollars_per_price_unit: 0.01,
      major_tick: 20,
      minor_tick: 4,
      group: "fossil",
      markers: [
        { label: "US", native_price: 75.0, color: "#e6d95c" }
      ],
      notes: "Reconstructed chart slope."
    },
    {
      id: "coal",
      name: "Coal",
      unit: "$/tonne",
      mmbtu_per_unit: 26.1,
      dollars_per_price_unit: 1.0,
      major_tick: 200,
      minor_tick: 40,
      group: "fossil",
      markers: [
        { label: "US", native_price: 39.0, color: "#e6d95c" }
      ],
      notes: "Reconstructed chart slope; source chart appears to contain a 2000/1200 labeling inconsistency."
    },
    {
      id: "crude_oil",
      name: "Crude",
      unit: "$/bbl",
      mmbtu_per_unit: 5.83,
      dollars_per_price_unit: 1.0,
      major_tick: 100,
      minor_tick: 10,
      group: "fossil",
      markers: [
        { label: "US", native_price: 99.0, color: "#e6d95c" }
      ],
      notes: "Reconstructed chart slope."
    },
    {
      id: "gasoline",
      name: "Gasoline",
      unit: "$/gal",
      mmbtu_per_unit: 0.125,
      dollars_per_price_unit: 1.0,
      major_tick: 1.0,
      minor_tick: 0.1,
      group: "fossil",
      markers: [
        { label: "US", native_price: 3.19, color: "#e6d95c" }
      ],
      notes: "Reconstructed chart slope."
    },
    {
      id: "biomass",
      name: "Biomass",
      unit: "$/tonne",
      mmbtu_per_unit: 20.0,
      dollars_per_price_unit: 1.0,
      major_tick: 200,
      minor_tick: 20,
      group: "biomass",
      markers: [
        { label: "US", native_price: 50.0, color: "#e6d95c" }
      ],
      notes: "Representative dry biomass."
    },
    {
      id: "corn",
      name: "Corn",
      unit: "$/Bu",
      mmbtu_per_unit: 0.400,
      dollars_per_price_unit: 1.0,
      major_tick: 10,
      minor_tick: 1,
      group: "corn",
      markers: [
        { label: "US", native_price: 7.2, color: "#e6d95c" }
      ],
      notes: "56 lb bushel assumed."
    },
    {
      id: "ethanol",
      name: "Ethanol",
      unit: "$/gal",
      mmbtu_per_unit: 0.0835,
      dollars_per_price_unit: 1.0,
      major_tick: 1.0,
      minor_tick: 0.1,
      group: "biomass",
      markers: [
        { label: "US", native_price: 2.67, color: "#e6d95c" }
      ],
      notes: "Reconstructed chart slope."
    },
    {
      id: "electricity",
      name: "Elec",
      unit: "¢/kWh",
      mmbtu_per_unit: 0.003412141633,
      dollars_per_price_unit: 0.01,
      major_tick: 5,
      minor_tick: 1,
      group: "electricity",
      markers: [
        { label: "US", native_price: 9.73, color: "#e6d95c" }
      ],
      notes: "Direct energy equivalence; no generation losses."
    },
    {
      id: "msw",
      name: "MSW",
      unit: "$/short ton",
      mmbtu_per_unit: 10.0,
      dollars_per_price_unit: 1.0,
      major_tick: 20,
      minor_tick: 5,
      group: "waste",
      markers: [
        { label: "Nom", native_price: -60.0, color: "#8bd17c" }
      ],
      band: {
        price_native_nominal: -60.0,
        price_native_low: -100.0,
        price_native_high: -40.0,
        mmbtu_per_unit_nominal: 10.0,
        mmbtu_per_unit_low: 7.0,
        mmbtu_per_unit_high: 13.0,
        inner_label: "HHV only",
        outer_label: "HHV + fee",
        explanation: "Inner band uses the nominal net gate fee with low/high HHV. Outer band uses both the low/high net fee and low/high HHV envelope."
      },
      notes: "Provisional illustrative MSW scenario; negative price means the processor is paid to accept the waste."
    }
  ]
};
