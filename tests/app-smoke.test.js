const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
class Element {
 constructor(tag='div'){this.tag=tag;this.children=[];this.attrs={};this.dataset={};this.style={};this.listeners={};this.value='';this.textContent='';this.hidden=false;this.checked=false;}
 set innerHTML(x){this._html=x;this.children=[];}
 get innerHTML(){return this._html||'';}
 setAttribute(k,v){this.attrs[k]=String(v)}
 appendChild(el){this.children.push(el);return el}
 append(...els){els.forEach(el=>this.appendChild(el))}
 addEventListener(k,f){this.listeners[k]=f}
 fire(k,extra={}){this.listeners[k]?.({target:this,...extra})}
 focus(){this.focused=true;}
 querySelector(sel){return this.legacy??=new Element('option')}
 cloneNode(deep){const e=new Element(this.tag);e.attrs={...this.attrs};e.textContent=this.textContent;if(deep)e.children=this.children.map(c=>c.cloneNode(true));return e}
 scrollIntoView(){}
}
const elements={};
const el=id=>elements[id]??=new Element(id);
el('wasteSelect').value='msw';
const doc={getElementById:el,createElement:tag=>new Element(tag),createElementNS:(ns,tag)=>new Element(tag),querySelector:el,documentElement:new Element('html')};
const root={document:doc,localStorage:{getItem:()=>null,setItem(){}},matchMedia:()=>({matches:false,addEventListener(){}}),getComputedStyle:()=>({getPropertyValue:()=> '#fff'}),alert:msg=>{throw Error(msg)},AbortController,URL,Blob,fetch:async()=>({ok:true,json:async()=>JSON.parse(fs.readFileSync(__dirname+'/../market.json','utf8'))}),setTimeout,clearTimeout,console};
root.window=root;root.HENLEY_FEED_UI={mount:()=>({refresh(){},export(){return {}}})};
vm.createContext(root);
for(const file of ['data.js','properties.js','market.js','plot.js','app.js'])vm.runInContext(fs.readFileSync(__dirname+'/../'+file,'utf8'),root,{filename:file});
const text=e=>[e.textContent,...e.children.map(text)].join(' ');
const select=(id,v)=>{el(id).value=v;el(id).fire('change')};
assert.equal(el('columnCount').textContent,'22 / 23');
assert.equal(el('panel-diagram').hidden,false);
assert.equal(el('panel-feedstock').hidden,true);
assert.equal(el('panel-assumptions').hidden,true);
assert.equal(el('commodityDetails').children.length,23);
el('jumpWaste').fire('click');
assert.equal(el('panel-feedstock').hidden,false);
assert.equal(el('tab-feedstock').attrs['aria-selected'],'true');
assert.equal(el('tab-feedstock').focused,true);
const draft=el('msw_price_nominal').value;
el('msw_price_nominal').value='-55';
el('tab-assumptions').fire('click');
assert.equal(el('panel-feedstock').hidden,true);
assert.equal(el('panel-assumptions').hidden,false);
assert.equal(el('commodityDetails').children.length,23);
el('assumptionsPlottedOnly').checked=true;el('assumptionsPlottedOnly').fire('change');
assert.equal(el('commodityDetails').children.length,22);
el('tab-assumptions').fire('keydown',{key:'ArrowRight',preventDefault(){}});
assert.equal(el('panel-diagram').hidden,false);
assert.equal(el('tab-diagram').attrs['aria-selected'],'true');
assert.equal(el('tab-assumptions').tabIndex,-1);
el('tab-feedstock').fire('click');
assert.equal(el('msw_price_nominal').value,'-55');
el('msw_price_nominal').value=draft;
// Apply a changed gate price from the Feedstock tab and confirm the chart remains linked.
for(const id of ['msw_price_nominal','msw_price_low','msw_price_high','msw_hhv_nominal','msw_hhv_low','msw_hhv_high','wasteMoisture','wasteHydrogen'])el(id).value=String(el(id).value);
el('msw_price_nominal').value='-55';el('applyMswBtn').fire('click');
assert(el('mswSummary').innerHTML.includes('-5.50'));
el('tab-diagram').fire('click');
assert(text(el('chartSvg')).includes('-55'));
el('assumptionsPlottedOnly').checked=false;el('assumptionsPlottedOnly').fire('change');
assert.equal(el('commodityDetails').children.length,23);

assert(text(el('chartSvg')).includes('Hydrogen'));
assert(text(el('chartSvg')).includes('Industrial'));
assert(text(el('chartSvg')).includes('Brent'));
assert(text(el('chartSvg')).includes('Naphtha'));
assert(text(el('chartSvg')).includes('Saudi'));
const region=el('regionChecks').children.find(e=>e.children[0].value==='Europe').children[0];
region.checked=false;region.fire('change');
assert(!text(el('chartSvg')).includes('Brent'));
assert(el('commodityDetails').children.some(e=>e.innerHTML.includes('Europe Brent FOB spot')));
el('resetRegions').fire('click');
assert(text(el('chartSvg')).includes('Brent'));

assert(el('commodityDetails').children.some(e=>e.innerHTML.includes('Price-matched receipt heating value')));
select('basisSelect','LHV');
let box=el('columnChecks').children.find(e=>e.children[0].value==='hydrogen_retail').children[0];box.checked=true;box.fire('change');
assert(parseFloat(el('axisRange').textContent.split(' to ')[1])>=240);
const axis=el('axisRange').textContent;
el('tab-feedstock').fire('click');el('tab-diagram').fire('click');
assert.equal(el('basisSelect').value,'LHV');
assert.equal(el('columnCount').textContent,'23 / 23');
assert.equal(el('axisRange').textContent,axis);
box=el('columnChecks').children.find(e=>e.children[0].value==='hydrogen_retail').children[0];box.checked=false;box.fire('change');
let modeled=el('priceKindChecks').children.find(e=>text(e).includes('Modeled cost')).children[0];modeled.checked=false;modeled.fire('change');assert(text(el('chartSvg')).includes('Filtered'));
select('viewSelect','historical');assert.equal(el('columnCount').textContent,'11 / 11');assert(!text(el('chartSvg')).includes('Hydrogen'));
select('viewSelect','thermal');assert(text(el('chartSvg')).includes('Hydrogen'));
select('themeSelect','dark');assert.equal(doc.documentElement.dataset.theme,'dark');
select('viewSelect','market');assert(el('basisSelect').legacy.disabled);
console.log('App smoke test passed (simulated DOM)');
