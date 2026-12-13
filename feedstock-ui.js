(function(root){
const model=root.HENLEY_FEED;
root.HENLEY_FEED_UI={mount:function(bridge){
const $=id=>document.getElementById(id);
const key='henley-feedstock-v1';
let scenarios={msw:model.initial('msw'),rdf:model.initial('rdf')};
try{
 const saved=JSON.parse(localStorage.getItem(key)||'null');
 for(const id of ['msw','rdf']){
  const old=saved?.[id];if(!old||!Array.isArray(old.rows))continue;
  const current=scenarios[id];
  current.rows=current.rows.map(r=>{const s=old.rows.find(x=>x.id===r.id);if(!s)return r;for(const k of ['mass','hhv','h','ash','c','o','n','s','cl','recovery','price'])if(typeof s[k]==='number'&&Number.isFinite(s[k])||s[k]===null&&['c','o','n','s','cl'].includes(k))r[k]=s[k];if(typeof s.note==='string')r.note=s.note.slice(0,1000);return r});
  for(const k of Object.keys(current.econ)){const v=old.econ?.[k];if(k==='basis'?['HHV','LHV'].includes(v):typeof v==='number'&&Number.isFinite(v))current.econ[k]=v}
 }
}catch(e){}
const selected=()=>scenarios[$('feedMaterial').value];
const id=()=>$('feedMaterial').value;
const save=()=>{try{localStorage.setItem(key,JSON.stringify(scenarios))}catch(e){}};
const f=(n,d=2)=>Number.isFinite(n)?n.toFixed(d):'—';
const money=n=>(n<0?'−$':'$')+f(Math.abs(n));
const fields=[['efficiency','Saleable energy recovery (%)'],['energyPrice','Product price ($/MMBtu)'],['slagYield','Slag yield (% of feed mass)'],['slagPrice','Net slag realization ($/ton slag; signed)'],['otherResidueYield','Other solid residue yield (% of feed)'],['otherResiduePrice','Net other residue price ($/ton residue; signed)'],['otherCredit','Other coproduct credit/debit ($/ton feed)'],['auxiliary','Auxiliary energy cost ($/ton feed)'],['oxygen','Oxygen / gas supply ($/ton feed)'],['flux','Flux / additives ($/ton feed)'],['processing','Other variable processing ($/ton feed)'],['throughput','Feed throughput (short ton/hr)']];
function element(tag,text){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;}
function input(label,value,handler,optional=false){
 const wrap=element('label',label),x=element('input');x.type='number';x.step='any';x.value=value??'';if(optional)x.placeholder='unknown';
 x.addEventListener('input',()=>{const v=x.value.trim();handler(v===''?(optional?null:NaN):Number(v));update();});wrap.appendChild(x);return wrap;
}
function noteInput(row){
 const label=element('label','Material / mineral chemistry notes (optional)'),x=element('textarea');x.rows=2;x.value=row.note;x.addEventListener('input',()=>{row.note=x.value.slice(0,1000);save()});label.appendChild(x);return label;
}
function drawInputs(){
 const s=selected(),list=$('feedRows');list.innerHTML='';
 for(const row of s.rows){
  const div=element('div');div.className='feed-row';
  const top=element('div');top.className='feed-row-top';top.appendChild(element('strong',row.name));
  top.appendChild(input('Feed mass %',row.mass,v=>row.mass=v));div.appendChild(top);
  if(row.kind!=='water'){
   const detail=element('details');detail.className='feed-properties';detail.appendChild(element('summary',row.kind==='metal'?'Recovery & price':row.kind==='fuel'?'Dry properties / ultimate analysis':'Mineral description'));
   const g=element('div');g.className='feed-grid';
   if(row.kind==='fuel'){
    for(const [k,l] of [['hhv','Dry HHV (MJ/kg)'],['h','H (% dry)'],['ash','Ash (% dry)'],['c','C (% dry)'],['o','O (% dry)'],['n','N (% dry)'],['s','S (% dry)'],['cl','Cl (% dry)']])g.appendChild(input(l,row[k],v=>row[k]=v,['c','o','n','s','cl'].includes(k)));
   }
   if(row.kind==='metal'){g.appendChild(input('Recovery (%)',row.recovery,v=>row.recovery=v));g.appendChild(input('Net price ($/short ton recovered)',row.price,v=>row.price=v))}
   g.appendChild(noteInput(row));detail.appendChild(g);div.appendChild(detail);
  }
  list.appendChild(div);
 }
 const econ=$('feedEconFields');econ.innerHTML='';
 const basis=element('label','Product energy accounting basis'),sel=element('select');
 for(const v of ['HHV','LHV']){const o=element('option',v);o.value=v;sel.appendChild(o)}
 sel.value=s.econ.basis;sel.addEventListener('change',()=>{s.econ.basis=sel.value;update()});basis.appendChild(sel);econ.appendChild(basis);
 for(const [k,l] of fields)econ.appendChild(input(l,s.econ[k],v=>s.econ[k]=v));
 update();
}
function line(container,label,value){const r=element('div');r.className='feed-result-line';r.appendChild(element('span',label));r.appendChild(element('strong',value));container.appendChild(r);}
function update(){
 const s=selected(),c=model.calculate(s.rows),gate=bridge.gate(id()),e=model.economics(c,s.econ,gate);
 $('feedMass').textContent='Mass closure: '+f(c.total,3)+'%'+(c.ok?' · valid':' · check inputs');
 $('feedError').textContent=c.ok?'':c.reason;
 $('feedApply').disabled=!c.ok||!(c.hhv>0)||c.water>=1;
 const out=$('feedResults'),econ=$('feedEconResults');out.innerHTML='';econ.innerHTML='';
 $('feedGate').textContent='Uses the selected material’s saved chart gate price: '+money(gate)+'/short ton feed. Edit gate price in Waste controls.';
 if(c.ok){
  line(out,'As-received HHV',f(c.hhv)+' MMBtu/short ton');line(out,'As-received LHV',f(c.lhv)+' MMBtu/short ton');
  line(out,'Water / hydrogen (dry)',f(100*c.water,1)+'% / '+f(100*c.hDry,2)+'%');
  line(out,'Dry combustible-category mass',f(100*c.fuel,1)+'%');
  line(out,'Incoming mineral solids + fuel ash proxy',f(100*(c.minerals+c.fuelAsh),2)+'%');
  line(out,'Incoming / recovered metal',f(100*c.metalInventory,2)+'% / '+f(100*c.recovered,2)+'%');
  for(const m of c.metals)line(out,m.name+' recovered',f(1000*m.yield,1)+' lb per 1,000 lb feed');
  const caption=element('p','Partial elemental inventory (% of received feed from dry combustible categories only; excludes water, minerals and metals). Coverage is the % of combustible-category mass with a supplied value. Unknown is not zero.');caption.className='small muted';out.appendChild(caption);
  for(const [k,v] of Object.entries(c.elements))line(out,k.toUpperCase(),v.coveragePct>0?f(v.knownMassPct,3)+'% · '+f(v.coveragePct,0)+'% coverage':'unknown');
  if(c.hhv>0)line(out,'HHV-normalized acquisition price',money(gate/c.hhv)+'/MMBtu');else line(out,'HHV-normalized acquisition price','Undefined (zero HHV)');
  if(c.lhv>0)line(out,'LHV-normalized acquisition price',money(gate/c.lhv)+'/MMBtu');else line(out,'LHV-normalized acquisition price','Not meaningful at nonpositive LHV');
 }
 if(e.ok){
  line(econ,'Saleable energy ('+s.econ.basis+')',f(e.energyOut)+' MMBtu/short ton feed');
  if(e.available<=0){const w=element('p','Nonpositive energy basis: energy sales set to zero; enter any additional heat demand as auxiliary cost.');w.className='small muted';econ.appendChild(w)}
  const max=Math.max(1,...e.lines.map(r=>Math.abs(r.value)));
  for(const r of e.lines){line(econ,r.name,money(r.value));const track=element('div');track.className='feed-bar';const bar=element('i');bar.style.width=(100*Math.abs(r.value)/max/2)+'%';bar.style.left=(r.value<0?50-100*Math.abs(r.value)/max/2:50)+'%';bar.className=r.value<0?'negative':'positive';track.appendChild(bar);econ.appendChild(track)}
  const total=element('div');total.className='feed-margin';line(total,'Contribution margin / short ton feed',money(e.margin));line(total,'Contribution margin / hour',money(e.perHour));line(total,'Break-even signed gate acquisition price',money(e.breakEvenGate)+'/short ton');econ.appendChild(total);
 }else econ.textContent=e.reason;
 if(c.ok&&e.ok)save();
}
$('feedMaterial').addEventListener('change',drawInputs);
$('feedNormalize').addEventListener('click',()=>{const rows=selected().rows,t=rows.reduce((s,r)=>s+r.mass,0);if(!(t>0)||rows.some(r=>!Number.isFinite(r.mass)||r.mass<0)){alert('Enter nonnegative mass percentages before normalizing.');return;}for(const r of rows)r.mass=r.mass*100/t;drawInputs()});
$('feedReset').addEventListener('click',()=>{scenarios[id()]=model.initial(id());drawInputs();save();$('feedMessage').textContent='Illustrative defaults restored.'});
$('feedApply').addEventListener('click',()=>{const c=model.calculate(selected().rows);if(!c.ok||!(c.hhv>0)||c.water>=1)return;const msg=bridge.apply(id(),c);$('feedMessage').textContent=msg;update()});
$('feedDownload').addEventListener('click',()=>{const payload={schema:1,units:'USD and US short ton as received',scenarios,selected:id(),results:Object.fromEntries(['msw','rdf'].map(k=>{const c=model.calculate(scenarios[k].rows);return [k,{composition:c,economics:model.economics(c,scenarios[k].econ,bridge.gate(k))}]}))};const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));const a=element('a');a.href=url;a.download='henley-feedstock-scenarios.json';a.click();URL.revokeObjectURL(url)});
drawInputs();
return {refresh:update,export:()=>JSON.parse(JSON.stringify(scenarios))};
}};
})(window);
