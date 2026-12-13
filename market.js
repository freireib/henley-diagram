(function(root){
const seed={"schema":1,"checked_at":"2026-12-13","records":{"natural_gas":{"series":"DHHNGSP","name":"Henry Hub spot","source":"EIA via FRED","frequency":"daily","unit":"$/MMBtu (gross quotation)","multiplier":1,"max_age_days":14,"price":3.09,"date":"2026-12-08","url":"https://fred.stlouisfed.org/series/DHHNGSP","status":"verified initial snapshot"},"crude_oil":{"series":"DCOILWTICO","name":"WTI Cushing spot","source":"EIA via FRED","frequency":"daily","unit":"$/bbl","multiplier":1,"max_age_days":14,"price":84.21,"date":"2026-12-08","url":"https://fred.stlouisfed.org/series/DCOILWTICO","status":"verified initial snapshot"},"gasoline":{"series":"GASREGW","name":"US regular retail, taxes included","source":"EIA via FRED","frequency":"weekly","unit":"$/gal","multiplier":1,"max_age_days":21,"price":3.464,"date":"2026-12-07","url":"https://fred.stlouisfed.org/series/GASREGW","status":"verified initial snapshot"},"electricity":{"series":"APU000072610","name":"US urban household retail, taxes included","source":"BLS via FRED","frequency":"monthly","unit":"¢/kWh","multiplier":100,"max_age_days":75,"price":19.4,"date":"2026-11-01","url":"https://fred.stlouisfed.org/series/APU000072610","status":"verified initial snapshot"}}};
const config=[{"id":"natural_gas","series":"DHHNGSP","name":"Henry Hub spot","source":"EIA via FRED","frequency":"daily","unit":"$/MMBtu (gross quotation)","multiplier":1,"max_age_days":14},{"id":"crude_oil","series":"DCOILWTICO","name":"WTI Cushing spot","source":"EIA via FRED","frequency":"daily","unit":"$/bbl","multiplier":1,"max_age_days":14},{"id":"gasoline","series":"GASREGW","name":"US regular retail, taxes included","source":"EIA via FRED","frequency":"weekly","unit":"$/gal","multiplier":1,"max_age_days":21},{"id":"electricity","series":"APU000072610","name":"US urban household retail, taxes included","source":"BLS via FRED","frequency":"monthly","unit":"¢/kWh","multiplier":100,"max_age_days":75}];
function validate(snapshot){
  if(!snapshot||snapshot.schema!==1||!snapshot.records||!/^\d{4}-\d{2}-\d{2}/.test(snapshot.checked_at))return false;
  return config.every(s=>{const r=snapshot.records[s.id];return r&&r.series===s.series&&r.unit===s.unit&&Number.isFinite(r.price)&&Math.abs(r.price)<1e6&&/^\d{4}-\d{2}-\d{2}$/.test(r.date)&&Number.isFinite(Date.parse(r.date))});
}
function stale(r,now=Date.now()){return now-Date.parse(r.date)>r.max_age_days*86400000||r.status==='fetch failed';}
function merge(snapshot){
  const out=JSON.parse(JSON.stringify(seed));
  if(!validate(snapshot))return out;
  out.checked_at=snapshot.checked_at;
  for(const s of config){const r=snapshot.records[s.id];if(r.date>=out.records[s.id].date)out.records[s.id]={...out.records[s.id],price:r.price,date:r.date,status:r.status};}
  return out;
}
const api={seed,config,validate,stale,merge};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HENLEY_MARKET=api;
})(typeof window!=='undefined'?window:globalThis);
