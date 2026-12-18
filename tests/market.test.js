const assert=require('node:assert/strict');
const m=require('../market.js'),seed=require('../market.json'),specs=require('../market-series.json'),p=require('../properties.js'),data=require('../default_scenario.json');
assert(m.validate(seed));assert.deepEqual(m.config,specs);assert.deepEqual(m.seed,seed);
assert.equal(m.merge(seed).records.electricity.price,19.4);
assert(m.stale(seed.records.natural_gas,Date.parse('2027-01-01')));
assert(!m.stale(seed.records.hydrogen,Date.parse('2035-01-01')));
assert(!m.validate({}));assert.equal(m.merge({}).records.crude_oil.price,84.21);
assert.equal(m.forCommodity(seed,'electricity').length,2);
assert.equal(m.forCommodity(seed,'hydrogen').length,2);
assert.equal(m.forCommodity(seed,'ethane').length,0);
const coal=seed.records.coal;
assert(Math.abs(coal.price/coal.hhv-2.59)<0.01);
assert.equal(m.activeEnergy(seed,'coal','LHV',0),coal.lhv);
for(const [id,r] of Object.entries(seed.records)){
 const c=data.commodities.find(c=>c.id===r.commodity_id);
 assert(c,id+' has no column');
 const fallback=p.activeEnergy(c,'HHV');
 assert(Number.isFinite(r.price*c.dollars_per_price_unit/m.activeEnergy(seed,c.id,'HHV',fallback)));
}
const invalid=structuredClone(seed);delete invalid.records.coal.hhv;assert(!m.validate(invalid));
const older=structuredClone(seed);older.records.diesel.date='2026-11-01';older.records.diesel.price=1;assert.equal(m.merge(older).records.diesel.price,2.968);
console.log('Market tests passed');
