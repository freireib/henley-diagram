(function(root){
const components=[{"id":"water","name":"Water (all free moisture)","kind":"water","hhv":0,"h":0,"ash":0},{"id":"food","name":"Food / yard organics (dry)","kind":"fuel","hhv":18,"h":6.4,"ash":5,"c":48},{"id":"paper","name":"Paper / cardboard (dry)","kind":"fuel","hhv":16,"h":6,"ash":6,"c":44},{"id":"plastic","name":"Mixed plastics (dry)","kind":"fuel","hhv":32,"h":8,"ash":8,"c":65},{"id":"wood","name":"Wood (dry)","kind":"fuel","hhv":19,"h":6,"ash":2,"c":50},{"id":"textile","name":"Textiles / rubber (dry)","kind":"fuel","hhv":22,"h":7,"ash":5,"c":56},{"id":"ferrous","name":"Ferrous metal","kind":"metal","hhv":0,"h":0,"ash":0,"recovery":80,"price":150},{"id":"aluminum","name":"Aluminum","kind":"metal","hhv":0,"h":0,"ash":0,"recovery":60,"price":1000},{"id":"nonferrous","name":"Copper / other nonferrous","kind":"metal","hhv":0,"h":0,"ash":0,"recovery":65,"price":1800},{"id":"glass","name":"Glass / silicate minerals","kind":"mineral","hhv":0,"h":0,"ash":100},{"id":"carbonate","name":"Carbonate-bearing minerals","kind":"mineral","hhv":0,"h":0,"ash":100},{"id":"other","name":"Other dry mineral / inert solids","kind":"mineral","hhv":0,"h":0,"ash":100}];
const defaults={"msw":[25,12,22,14,8,4,4,1,0.5,5,2,2.5],"rdf":[15,5,32,25,10,5,1,0.3,0.2,3,1,2.5]};
const params={"basis":"HHV","efficiency":70,"energyPrice":10,"slagYield":20,"slagPrice":-20,"auxiliary":15,"oxygen":10,"flux":5,"processing":70,"otherResidueYield":0,"otherResiduePrice":-30,"otherCredit":0,"throughput":100};
function initial(id){return {rows:components.map((c,i)=>({...c,mass:defaults[id][i],c:c.c??null,o:null,n:null,s:null,cl:null,note:""})),econ:{...params}}}
function calculate(rows){
  const total=rows.reduce((s,r)=>s+r.mass,0);
  const finite=rows.every(r=>Number.isFinite(r.mass)&&r.mass>=0&&r.mass<=100&&Number.isFinite(r.hhv)&&r.hhv>=0&&r.hhv<=100&&Number.isFinite(r.h)&&r.h>=0&&r.h<=20&&Number.isFinite(r.ash)&&r.ash>=0&&r.ash<=100&&["c","o","n","s","cl"].every(k=>r[k]===null||Number.isFinite(r[k])&&r[k]>=0&&r[k]<=100)&&(!["fuel"].includes(r.kind)||r.ash+r.h+["c","o","n","s","cl"].reduce((a,k)=>a+(r[k]??0),0)<=100.000001)&& (r.kind!=="metal"||Number.isFinite(r.recovery)&&r.recovery>=0&&r.recovery<=100&&Number.isFinite(r.price)&&Math.abs(r.price)<=1e7));
  if(!finite||Math.abs(total-100)>1e-6)return {ok:false,total,reason:finite?"Mass fractions must sum to 100%.":"Check component properties, metal recovery and partial dry elemental/ash closure (must not exceed 100%)."};
  const frac=r=>r.mass/100;
  const water=rows.filter(r=>r.kind==="water").reduce((s,r)=>s+frac(r),0);
  const hWet=rows.reduce((s,r)=>s+(r.kind==="fuel"?frac(r)*r.h/100:0),0);
  const hDry=water<1?hWet/(1-water):0;
  const hhvMJ=rows.reduce((s,r)=>s+(r.kind==="fuel"?frac(r)*r.hhv:0),0);
  const lhvMJ=hhvMJ-2.442*(water+9*hWet);
  const conv=907.18474/1055.05585262;
  const minerals=rows.filter(r=>r.kind==="mineral").reduce((s,r)=>s+frac(r),0);
  const fuelAsh=rows.filter(r=>r.kind==="fuel").reduce((s,r)=>s+frac(r)*r.ash/100,0);
  const fuel=rows.filter(r=>r.kind==="fuel").reduce((s,r)=>s+frac(r),0);
  const metals=rows.filter(r=>r.kind==="metal").map(r=>({id:r.id,name:r.name,inventory:frac(r),yield:frac(r)*r.recovery/100,price:r.price,value:frac(r)*r.recovery/100*r.price}));
  const elements={};for(const k of ["c","h","o","n","s","cl"]){const fuels=rows.filter(r=>r.kind==="fuel"&&r[k]!==null);elements[k]={knownMassPct:fuels.reduce((s,r)=>s+frac(r)*r[k],0),coveragePct:fuel?100*fuels.reduce((s,r)=>s+frac(r),0)/fuel:0}}
  return {ok:true,total,water,hWet,hDry,hhvMJ,lhvMJ,hhv:hhvMJ*conv,lhv:lhvMJ*conv,minerals,fuelAsh,fuel,metals,elements,metalInventory:metals.reduce((s,r)=>s+r.inventory,0),recovered:metals.reduce((s,r)=>s+r.yield,0)};
}
function economics(c,e,gate){
  if(!c.ok)return {ok:false,reason:c.reason};
  const keys=["efficiency","energyPrice","slagYield","slagPrice","auxiliary","oxygen","flux","processing","otherResidueYield","otherResiduePrice","otherCredit","throughput"];
  if(!keys.every(k=>Number.isFinite(e[k])&&Math.abs(e[k])<=1e7)||!Number.isFinite(gate)||!["HHV","LHV"].includes(e.basis)||e.efficiency<0||e.efficiency>100||["slagYield","otherResidueYield","auxiliary","oxygen","flux","processing","throughput"].some(k=>e[k]<0))return {ok:false,reason:"Enter finite economic inputs, nonnegative costs/yields/throughput and recovery efficiency from 0 to 100%."};
  const available=e.basis==="LHV"?c.lhv:c.hhv;
  const energyOut=Math.max(0,available)*e.efficiency/100;
  const lines=[{name:"Gate revenue (− acquisition price)",value:-gate},{name:"Saleable energy",value:energyOut*e.energyPrice},...c.metals.map(m=>({name:m.name+" recovery",value:m.value})),{name:"Net slag realization",value:e.slagYield/100*e.slagPrice},{name:"Other solid residues",value:e.otherResidueYield/100*e.otherResiduePrice},{name:"Other coproduct credit / debit",value:e.otherCredit},{name:"Auxiliary energy",value:-e.auxiliary},{name:"Oxygen / gas supply",value:-e.oxygen},{name:"Flux / additives",value:-e.flux},{name:"Other variable processing",value:-e.processing}];
  const margin=lines.reduce((s,r)=>s+r.value,0);
  return {ok:true,lines,margin,perHour:margin*e.throughput,energyOut,available,slag:e.slagYield/100,otherResidue:e.otherResidueYield/100,breakEvenGate:margin+gate};
}
const api={components,defaults,params,initial,calculate,economics};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HENLEY_FEED=api;
})(typeof window!=='undefined'?window:globalThis);
