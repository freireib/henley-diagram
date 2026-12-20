(function(root){
const db={
  "version": "0.8",
  "reviewed": "2026-12-20",
  "energy_unit": "MMBtu per native physical unit (not per cent or dollar)",
  "properties": {
    "natural_gas": {
      "hhv": 1,
      "lhv": 0.8978755622856633,
      "unit": "HHV-quoted MMBtu",
      "basis": "US-style gas price assumed quoted on gross energy; CNG used as composition proxy.",
      "status": "LHV estimate",
      "method": "DOE AFDC CNG net/gross mass-energy ratio. Price itself remains on its original gross quotation basis.",
      "sources": [
        "https://afdc.energy.gov/fuels/properties",
        "https://www.eia.gov/totalenergy/conversion/factors/"
      ]
    },
    "ethane": {
      "hhv": 0.06626190476190476,
      "lhv": 0.06065636924212883,
      "unit": "US gal",
      "basis": "EIA liquid-volume reporting factor; exact historical volume convention unknown.",
      "status": "LHV estimate",
      "method": "EIA gross 2.783 MMBtu/bbl / 42; approximate LHV/HHV ratio from gaseous ethane combustion (1560.7 kJ/mol and 3 mol water), neglects liquid-state correction.",
      "sources": [
        "https://www.eia.gov/totalenergy/conversion/factors/",
        "https://webbook.nist.gov/cgi/cbook.cgi?Name=ethane&cTG=on"
      ],
      "density_note": "No independent density required; volume conversion directly sourced. EPA alternative: 0.068 MMBtu/gal at 60°F, saturation pressure."
    },
    "ethylene": {
      "hhv": 0.021627008426036962,
      "lhv": 0.02027807894640277,
      "unit": "lb",
      "basis": "Pure ethylene gas, standard-state combustion.",
      "status": "Calculated from thermochemistry",
      "method": "NIST 1411.2 kJ/mol; molar mass 28.0532 g/mol; 2 mol water at 44.01 kJ/mol.",
      "sources": [
        "https://webbook.nist.gov/cgi/cbook.cgi?ID=C74851&Mask=3"
      ]
    },
    "polyethylene": {
      "hhv": 0.01994840928632846,
      "lhv": 0.01861564918314703,
      "unit": "lb",
      "basis": "Unfilled polyethylene; no ash or moisture allowance.",
      "status": "Published gross and net",
      "method": "NBSIR 85-3223, Gross (1985), table 7: 46.4 and 43.3 MJ/kg.",
      "sources": [
        "https://tsapps.nist.gov/publication/get_pdf.cfm?pub_id=101567#page=40"
      ]
    },
    "coal": {
      "hhv": 27.480620981344988,
      "lhv": 26.10658993227774,
      "unit": "metric tonne",
      "basis": "EPA bituminous coal default; grade-dependent moisture/ash not specified.",
      "status": "LHV estimate",
      "method": "24.93 MMBtu/US short ton, converted to metric tonne; assumed net/gross ratio 0.95 for screening.",
      "sources": [
        "https://www.law.cornell.edu/cfr/text/40/appendix-Table_C-1_to_subpart_C_of_part_98",
        "https://www.eia.gov/totalenergy/conversion/factors/"
      ]
    },
    "crude_oil": {
      "hhv": 5.796,
      "lhv": 5.5062,
      "unit": "42 US gal barrel",
      "basis": "Generic EPA crude oil; density/API gravity not specified.",
      "status": "LHV estimate",
      "method": "EPA gross 0.138 MMBtu/gal times 42; screening net/gross ratio 0.95.",
      "sources": [
        "https://www.law.cornell.edu/cfr/text/40/appendix-Table_C-1_to_subpart_C_of_part_98",
        "https://www.eia.gov/totalenergy/conversion/factors/"
      ]
    },
    "gasoline": {
      "hhv": 0.122364,
      "lhv": 0.114102,
      "unit": "US gal",
      "basis": "DOE gasoline/E10 category, not necessarily historical unblended gasoline.",
      "status": "Published ranges, midpoint",
      "method": "Midpoints of DOE gross and net volume-energy ranges; no density conversion required.",
      "sources": [
        "https://afdc.energy.gov/fuels/properties"
      ],
      "hhv_range": [
        0.120388,
        0.12434
      ],
      "lhv_range": [
        0.112114,
        0.11609
      ]
    },
    "biomass": {
      "hhv": 19.2684017149583,
      "lhv": 18.018534234743537,
      "unit": "metric tonne dry",
      "basis": "Dry wood/residuals, not wet chips or all biomass.",
      "status": "LHV estimate",
      "method": "EPA dry gross 17.48 MMBtu/short ton; assume 6% dry hydrogen (FAO wood composition proxy), no moisture.",
      "sources": [
        "https://www.law.cornell.edu/cfr/text/40/appendix-Table_C-1_to_subpart_C_of_part_98",
        "https://www.fao.org/sustainable-forest-management/toolbox/modules/wood-energy/in-more-depth/en/"
      ],
      "moisture_wet": 0,
      "hydrogen_dry": 0.06
    },
    "corn": {
      "hhv": 0.39039,
      "lhv": 0.35444997523645744,
      "unit": "56 lb bushel",
      "basis": "Shelled corn, 15.5% moisture wet basis.",
      "status": "LHV estimate",
      "method": "Penn State dry energy 8250 Btu/lb × dry fraction 0.845 × 56 lb/bu; assumed 6% H in dry matter. Net calculated including combustion water, not merely feed drying.",
      "sources": [
        "https://extension.psu.edu/burning-shelled-corn"
      ],
      "moisture_wet": 0.155,
      "hydrogen_dry": 0.06,
      "mass_kg": 25.40117272
    },
    "ethanol": {
      "hhv": 0.08453,
      "lhv": 0.07633,
      "unit": "US gal",
      "basis": "DOE E100 fuel ethanol; direct volumetric basis.",
      "status": "Published gross and net",
      "method": "DOE AFDC E100: 84,530 and 76,330 Btu/gal.",
      "sources": [
        "https://afdc.energy.gov/fuels/properties"
      ]
    },
    "electricity": {
      "hhv": 0.003412141633,
      "lhv": 0.003412141633,
      "unit": "kWh",
      "basis": "Direct electrical energy; neither HHV nor LHV.",
      "status": "Exact unit conversion",
      "method": "1 kWh = 3.6 MJ; no generation efficiency.",
      "sources": [
        "https://www.eia.gov/totalenergy/conversion/factors/"
      ]
    },
    "msw": {
      "hhv": 9.95,
      "lhv": null,
      "unit": "US short ton as received",
      "basis": "Heterogeneous waste; reference HHV only, live scenario overrides this.",
      "status": "Reference plus scenario",
      "method": "EPA inventory default 9.95; separate regulatory design value 9. Scenario LHV uses editable moisture and dry hydrogen.",
      "sources": [
        "https://www.law.cornell.edu/cfr/text/40/appendix-Table_C-1_to_subpart_C_of_part_98",
        "https://www.law.cornell.edu/cfr/text/40/60.1460"
      ],
      "regulatory_design": 9,
      "default_moisture_wet": 0.25,
      "default_hydrogen_dry": 0.05
    },
    "rdf": {
      "hhv": null,
      "lhv": null,
      "unit": "US short ton as received",
      "basis": "Processed RDF; no independently established HHV default; scenario nominal 11.",
      "status": "Regulatory design reference plus scenario",
      "method": "EPA design value 11 MMBtu/short ton, regulation does not explicitly label HHV/LHV. Scenario HHV 11 is an assumption; LHV uses editable composition inputs.",
      "sources": [
        "https://www.law.cornell.edu/cfr/text/40/60.1460"
      ],
      "regulatory_design": 11,
      "default_moisture_wet": 0.15,
      "default_hydrogen_dry": 0.06
    },
    "propane": {
      "hhv": 0.09142,
      "lhv": 0.08425,
      "unit": "US gal",
      "basis": "Representative liquid LPG propane.",
      "status": "Published gross and net",
      "method": "DOE AFDC: 91,420 and 84,250 Btu/gal.",
      "sources": [
        "https://afdc.energy.gov/fuels/properties"
      ]
    },
    "diesel": {
      "hhv": 0.13849,
      "lhv": 0.128488,
      "unit": "US gal",
      "basis": "Representative low-sulfur petroleum diesel.",
      "status": "Published gross and net",
      "method": "DOE AFDC: 138,490 and 128,488 Btu/gal.",
      "sources": [
        "https://afdc.energy.gov/fuels/properties"
      ]
    },
    "methanol": {
      "hhv": 0.0652,
      "lhv": 0.05725,
      "unit": "US gal",
      "basis": "Pure liquid methanol.",
      "status": "Published gross and net",
      "method": "DOE AFDC: 65,200 and 57,250 Btu/gal.",
      "sources": [
        "https://afdc.energy.gov/fuels/properties"
      ]
    },
    "hydrogen": {
      "hhv": 0.13451064002685936,
      "lhv": 0.11372545794806908,
      "unit": "kg",
      "basis": "Pure H2; combustion heat only, excludes compression, liquefaction and delivery.",
      "status": "Published gross and net",
      "method": "DOE AFDC 61,013 and 51,585 Btu/lb; converted to MMBtu/kg.",
      "sources": [
        "https://afdc.energy.gov/fuels/properties"
      ]
    },
    "hydrogen_retail": {
      "hhv": 0.13451064002685936,
      "lhv": 0.11372545794806908,
      "unit": "kg",
      "basis": "Pure H2; combustion heat only, excludes compression, liquefaction and delivery.",
      "status": "Published gross and net",
      "method": "DOE AFDC 61,013 and 51,585 Btu/lb; converted to MMBtu/kg.",
      "sources": [
        "https://afdc.energy.gov/fuels/properties"
      ]
    },
    "wood_pellets": {
      "hhv": 16.0816,
      "lhv": 14.870468787618229,
      "unit": "US short ton as received",
      "basis": "Representative wood pellets: 8% moisture, 6% dry hydrogen; not measured for the monthly sales mix.",
      "status": "Estimated gross and net",
      "method": "EPA dry wood reference 17.48 MMBtu/short ton adjusted for 8% moisture; net also deducts vaporization of feed and combustion water.",
      "sources": [
        "https://www.law.cornell.edu/cfr/text/40/appendix-Table_C-1_to_subpart_C_of_part_98",
        "https://www.pelletheat.org/assets/docs/2022/2022_PFI_Standard_Specification.pdf",
        "https://www.eia.gov/biofuels/biomass/"
      ]
    },
    "coke": {
      "hhv": 24.8,
      "lhv": 24.304,
      "unit": "US short ton",
      "basis": "Coal-derived coke; not petroleum coke.",
      "status": "LHV estimate",
      "method": "EIA coal coke imports/exports 24.8 MMBtu/short ton. Assumed 0.98 net/gross ratio for screening.",
      "sources": [
        "https://www.eia.gov/totalenergy/conversion/factors/"
      ]
    },
    "biodiesel": {
      "hhv": 0.12796,
      "lhv": 0.11955,
      "unit": "US gal",
      "basis": "B100 properties used as proxy for B99–B100 retail category.",
      "status": "Published B100 gross and net",
      "method": "DOE AFDC: 127,960 and 119,550 Btu/gal.",
      "sources": [
        "https://afdc.energy.gov/fuels/properties"
      ]
    },
    "naphtha": {
      "hhv": 5.248,
      "lhv": 4.93312,
      "unit": "42 US gal barrel",
      "basis": "EIA petrochemical feedstock naphtha; variable hydrocarbon mix.",
      "status": "LHV estimate",
      "method": "EIA gross 5.248 MMBtu/bbl; net/gross assumed 0.94 (screening, not grade-specific).",
      "sources": [
        "https://www.eia.gov/totalenergy/conversion/factors/"
      ]
    },
    "coal_6000": {
      "hhv": 25.046316829837387,
      "lhv": 23.794000988345516,
      "unit": "metric tonne",
      "basis": "6000 kcal/kg net as received (NAR); Australian series assumed NAR, South African definition explicit.",
      "status": "HHV estimate",
      "method": "6000 kcal/kg × 4.184 kJ/kcal = 25.104 MJ/kg; HHV inferred using LHV/HHV=0.95. Separate from US utility coal.",
      "sources": [
        "https://thedocs.worldbank.org/en/doc/74e8be41ceb20fa0da750cda2f6b9e4e-0050012026/related/CMO-Pink-Sheet-December-2026.pdf#page=3"
      ]
    }
  }
};
function waterLoss(kg,moisture,hydrogenDry){return kg*2.442*(moisture+9*(1-moisture)*hydrogenDry)/1055.05585262}
function activeBand(c,basis,db){const b={...c.band};if(basis!=="LHV")return b;const p=db[c.id];const m=b.moisture_wet??p.default_moisture_wet;const h=b.hydrogen_dry??p.default_hydrogen_dry;const d=waterLoss(907.18474,m,h);for(const k of ["low","nominal","high"])b["mmbtu_per_unit_"+k]-=d;return b}
function activeEnergy(c,basis,db){if(c.band)return activeBand(c,basis,db).mmbtu_per_unit_nominal;return basis==="legacy"?c.mmbtu_per_unit:db[c.id][basis.toLowerCase()]}
const api={...db,waterLoss,activeBand:(c,b)=>activeBand(c,b,db.properties),activeEnergy:(c,b)=>activeEnergy(c,b,db.properties)};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HENLEY_PROPERTIES=api;
})(typeof window!=='undefined'?window:globalThis);
