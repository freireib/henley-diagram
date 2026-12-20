(function () {
  const data = JSON.parse(JSON.stringify(window.HENLEY_DATA));
  const originalData = JSON.parse(JSON.stringify(window.HENLEY_DATA));

  const svg = document.getElementById('chartSvg');
  const fixedAxis = document.getElementById('fixedAxis');
  const storageKey = 'henley-waste-v02';
  let view = 'market';
  let feedUI=null;
  const plot=window.HENLEY_PLOT;
  const prefsKey='henley-chart-options-v1';
  let prefs={columns:{},axes:{},priceKinds:null,regions:null};
  try {const saved=JSON.parse(localStorage.getItem(prefsKey)||'null');if(saved&&typeof saved==='object'){prefs.columns=saved.columns&&typeof saved.columns==='object'?saved.columns:{};prefs.axes=saved.axes&&typeof saved.axes==='object'?saved.axes:{};prefs.priceKinds=Array.isArray(saved.priceKinds)?saved.priceKinds:null;prefs.regions=Array.isArray(saved.regions)?saved.regions:null;}}catch(e){}
  function savePrefs(){try{localStorage.setItem(prefsKey,JSON.stringify(prefs))}catch(e){}}
  const thermalIds=['natural_gas','coal','crude_oil','biomass','electricity','msw','rdf','propane','diesel','methanol','coke','wood_pellets','hydrogen','naphtha','coal_6000'];
  function isBenchmarkView(){return view==='market'||view==='thermal';}
  function candidates(){return data.commodities.filter(c=>isBenchmarkView()||(c.original!==false&&(view!=='historical'||c.group!=='waste')));}
  function preset(){return candidates().filter(c=>!c.optional_by_default&&(view!=='thermal'||thermalIds.includes(c.id))).map(c=>c.id);}
  // If a saved market selection was the full old default, add the new default columns.
  const oldIds=data.commodities.filter(c=>c.original!==false).map(c=>c.id);
  if(Array.isArray(prefs.columns.market)&&oldIds.every(id=>prefs.columns.market.includes(id))&&!prefs.columns.market.some(id=>!oldIds.includes(id))){
    prefs.columns.market=preset();savePrefs();
  }
  // Existing full v0.6/0.7 presets receive new columns; custom selections stay custom.
  const newColumns=['naphtha','coal_6000'];
  for(const key of ['market','thermal']){
    const prev=data.commodities.filter(c=>!c.optional_by_default&&!newColumns.includes(c.id)&&(key==='market'||thermalIds.includes(c.id))).map(c=>c.id);
    if(Array.isArray(prefs.columns[key])&&prefs.columns[key].length===prev.length&&prev.every(id=>prefs.columns[key].includes(id))){
      prefs.columns[key]=[...prefs.columns[key],...newColumns];savePrefs();
    }
  }
  if(Array.isArray(prefs.priceKinds)&&['spot','transaction','quote','export','posted','retail','modeled'].every(k=>prefs.priceKinds.includes(k))&&!prefs.priceKinds.includes('import')){prefs.priceKinds.push('import');savePrefs();}
  function selected(){return new Set(Array.isArray(prefs.columns[view])?prefs.columns[view]:preset());}
  function setSelected(ids){prefs.columns[view]=Array.from(ids);savePrefs();render();}
  function manualAxis(){const a=prefs.axes[view];return a&&plot.validManual(a.min,a.max)?a:null;}
  function refreshColumnControls(){
    const cs=candidates(),chosen=selected(),list=document.getElementById('columnChecks');
    list.innerHTML='';
    for(const c of cs){
      const label=document.createElement('label');label.className='column-choice';
      const box=document.createElement('input');box.type='checkbox';box.checked=chosen.has(c.id);box.value=c.id;
      box.addEventListener('change',()=>{const next=selected();if(box.checked)next.add(c.id);else next.delete(c.id);setSelected(next)});
      const name=document.createElement('span');name.textContent=c.name.replace(/\n/g,' ');
      label.appendChild(box);label.appendChild(name);
      if(isBenchmarkView()&&!c.band&&!recordsFor(c).length){const note=document.createElement('small');note.textContent='No price';note.className='muted';label.appendChild(note)}
      list.appendChild(label);
    }
    document.getElementById('columnCount').textContent=cs.filter(c=>chosen.has(c.id)).length+' / '+cs.length;
  }
  function syncAxisControls(){
    const a=manualAxis();
    document.getElementById('axisMode').value=a?'manual':'auto';
    document.getElementById('manualAxisFields').hidden=!a;
    document.getElementById('axisMin').value=a?a.min:data.meta.y_min;
    document.getElementById('axisMax').value=a?a.max:data.meta.y_max;
  }
  const marketAPI=window.HENLEY_MARKET;
  let market=marketAPI.seed, marketState='Bundled dated observations';
  const recordsFor=c=>marketAPI.forCommodity(market,c.id);
  const chosenKinds=()=>new Set(prefs.priceKinds??Object.keys(marketAPI.kinds));
  const regions=[...new Set(marketAPI.config.map(s=>s.region))].sort();
  const chosenRegions=()=>new Set(prefs.regions??regions);
  function refreshRegionControls(){
    const list=document.getElementById('regionChecks');list.innerHTML='';
    const selected=chosenRegions();
    for(const region of regions){
      const row=document.createElement('label');row.className='column-choice';
      const box=document.createElement('input');box.type='checkbox';box.value=region;box.checked=selected.has(region);
      box.addEventListener('change',()=>{const next=chosenRegions();if(box.checked)next.add(region);else next.delete(region);prefs.regions=[...next];savePrefs();render()});
      const name=document.createElement('span');name.textContent=region;row.append(box,name);list.appendChild(row);
    }
  }
  const escapeHTML=value=>String(value??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  const safeURL=value=>{try{const u=new URL(value);return u.protocol==='https:'?escapeHTML(u.href):'#';}catch(e){return '#';}};
  function refreshKindControls(){
    const el=document.getElementById('priceKindOptions');el.hidden=!isBenchmarkView();
    const list=document.getElementById('priceKindChecks');list.innerHTML='';
    const chosen=chosenKinds();
    for(const [id,k] of Object.entries(marketAPI.kinds)){
      const row=document.createElement('label');row.className='column-choice';
      const box=document.createElement('input');box.type='checkbox';box.checked=chosen.has(id);
      box.addEventListener('change',()=>{const next=chosenKinds();if(box.checked)next.add(id);else next.delete(id);prefs.priceKinds=[...next];savePrefs();render()});
      const sw=document.createElement('span');sw.className='price-kind-swatch';sw.style.background=k.color;
      const name=document.createElement('span');name.textContent=k.name;
      row.append(box,sw,name);list.appendChild(row);
    }
  }
  const themeSelect=document.getElementById('themeSelect');
  const themeMedia=window.matchMedia('(prefers-color-scheme: dark)');
  let themeChoice='system';
  try{const t=localStorage.getItem('henley-theme');if(['system','light','dark'].includes(t))themeChoice=t}catch(e){}
  function theme(){document.documentElement.dataset.theme=themeChoice==='system'?(themeMedia.matches?'dark':'light'):themeChoice;themeSelect.value=themeChoice;}
  theme();
  function marketMarkers(c){
    if(c.band||!isBenchmarkView())return c.markers;
    return recordsFor(c).filter(r=>chosenKinds().has(r.kind)&&chosenRegions().has(r.region)).map(r=>({
      label:r.label+' · '+r.name+' · '+r.location+' · '+r.date+' · '+marketAPI.statusText(r),
      short:r.label==='Electrolysis midpoint'?'Electrol.':r.label==='Iowa midpoint'?'Iowa mid':r.label==='Utility receipts'?'Utility':r.label==='Domestic sales'?'Domestic':r.label,
      native_price:r.price,color:marketAPI.kinds[r.kind].color,kind:r.kind,stale:marketAPI.stale(r)
    }));
  }
  async function refreshMarket(){
    marketState='Checking public benchmark snapshot…';render();
    const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),10000);
    try{
      const response=await fetch('https://raw.githubusercontent.com/freireib/henley-diagram/main/market.json',{cache:'no-store',signal:controller.signal});
      if(!response.ok)throw Error('HTTP '+response.status);
      const next=await response.json();
      if(!marketAPI.validate(next))throw Error('Invalid market snapshot');
      market=marketAPI.merge(next);marketState='Repository snapshot';
    }catch(e){marketState='Refresh unavailable; showing last loaded snapshot';}
    finally{clearTimeout(timer);render();}
  }
  let basis = 'HHV';
  const properties=window.HENLEY_PROPERTIES;
  const energy=c=>{
    const fallback=properties.activeEnergy(c,basis);
    return isBenchmarkView()&&!c.band?marketAPI.activeEnergy(market,c.id,basis,fallback):fallback;
  };
  function canUseLHV(){
    return data.commodities.filter(c=>c.band).every(c=>{
      const b=properties.activeBand(c,'LHV');
      return b.mmbtu_per_unit_low>0 && Math.max(Math.abs(b.price_native_low),Math.abs(b.price_native_high))/b.mmbtu_per_unit_low<=10000;
    });
  }
  function setBasis(value){
    if(value==='legacy'&&isBenchmarkView())value='HHV';
    document.getElementById('basisSelect').querySelector('option[value=legacy]').disabled=isBenchmarkView();
    if(value==='LHV'&&!canUseLHV()){alert('LHV is nonpositive or outside the display limit for a saved waste scenario. Adjust HHV, moisture or hydrogen first.');value='HHV';}
    basis=value;document.getElementById('basisSelect').value=basis;
  }
  const waste = () => data.commodities.find(c=>c.id===document.getElementById('wasteSelect').value);
  function shown() {
    const chosen=selected();
    return candidates().filter(c=>chosen.has(c.id)).map(c=>isBenchmarkView()?({...c,markers:marketMarkers(c)}):c);
  }
  function valid(b) {
    return ['price_native_low','price_native_nominal','price_native_high','mmbtu_per_unit_low','mmbtu_per_unit_nominal','mmbtu_per_unit_high'].every(k=>Number.isFinite(b[k])) &&
      b.mmbtu_per_unit_low>0 && b.mmbtu_per_unit_low<=b.mmbtu_per_unit_nominal && b.mmbtu_per_unit_nominal<=b.mmbtu_per_unit_high &&
      b.price_native_low<=b.price_native_nominal && b.price_native_nominal<=b.price_native_high &&
      Math.max(Math.abs(b.price_native_low),Math.abs(b.price_native_high))/b.mmbtu_per_unit_low<=10000 &&
      b.mmbtu_per_unit_high<=1000 && Number.isFinite(b.moisture_wet) && b.moisture_wet>=0 && b.moisture_wet<1 && Number.isFinite(b.hydrogen_dry) && b.hydrogen_dry>=0 && b.hydrogen_dry<=.2;
  }
  function setBand(c,b){Object.assign(c.band,b);c.mmbtu_per_unit=c.band.mmbtu_per_unit_nominal;c.markers[0].native_price=c.band.price_native_nominal;}
  try {
    const saved=JSON.parse(localStorage.getItem(storageKey)||'{}');
    data.commodities.filter(c=>c.band).forEach(c=>{const b=saved?.[c.id];if(b&&valid({...c.band,...b}))setBand(c,{...c.band,...b})});
  } catch(e) {}
  function saveLocal(){try{localStorage.setItem(storageKey,JSON.stringify(Object.fromEntries(data.commodities.filter(c=>c.band).map(c=>[c.id,c.band]))))}catch(e){}}
  function adjustAxis(cs){
    const points=[];
    for(const c of cs){
      for(const p of c.markers||[])points.push(nativeToEnergy(p.native_price,c));
      if(c.band){const r=calculateMswRanges(c);points.push(r.outerMin,r.outerMax);}
    }
    const a=plot.axisBounds(points,manualAxis());
    data.meta.y_min=a.min;data.meta.y_max=a.max;
    data.meta.y_major_step=a.step;data.meta.y_minor_step=a.minor;
    document.getElementById('axisRange').textContent=a.min+' to '+a.max+' $/MMBtu';
    document.getElementById('axisWarning').textContent=a.outside?'Some selected values are off scale. Use Automatic to show all prices and bands.':'';
    document.getElementById('noColumns').hidden=cs.length!==0;
    document.querySelector('.chart-shell').hidden=cs.length===0;
  }
  const notesList = document.getElementById('notesList');
  const details = document.getElementById('commodityDetails');
  const basisLabel = document.getElementById('basisLabel');
  const mswSummary = document.getElementById('mswSummary');

  let groupFill = {
    fossil: getCssVar('--fossil'),
    biomass: getCssVar('--biomass'),
    corn: getCssVar('--corn'),
    electricity: getCssVar('--electricity'),
    waste: getCssVar('--waste')
  };

  function getCssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  function nativeToEnergy(nativeValue, c) {
    return nativeValue * c.dollars_per_price_unit / energy(c);
  }

  function energyToNative(energyValue, c) {
    return energyValue * energy(c) / c.dollars_per_price_unit;
  }

  function formatAxis(value){const a=Math.abs(value);return a>=100000?value.toExponential(1):Number(value.toPrecision(8)).toString();}
  function formatNative(value, c) {
    const av = Math.abs(value);
    if (av >= 100000) return value.toExponential(1);
    if (av >= 100) return value.toFixed(0);
    if (av >= 10) return value.toFixed(0);
    if (av >= 1) return value.toFixed(3).replace(/0+$/, '').replace(/\.$/, '');
    return value.toFixed(3).replace(/0+$/, '').replace(/\.$/, '');
  }

  function formatMarketPrice(value){return Number(value.toFixed(3)).toString();}

  function formatEnergy(value) {
    return `${value.toFixed(2).replace(/\.00$/, '')} $/MMBtu`;
  }

  function ranges(b,k=1){const calc=(p,h)=>k*p/h;const inner=[calc(b.price_native_nominal,b.mmbtu_per_unit_low),calc(b.price_native_nominal,b.mmbtu_per_unit_high)];const price=[calc(b.price_native_low,b.mmbtu_per_unit_nominal),calc(b.price_native_high,b.mmbtu_per_unit_nominal)];const all=[b.price_native_low,b.price_native_high].flatMap(p=>[b.mmbtu_per_unit_low,b.mmbtu_per_unit_high].map(h=>calc(p,h)));return {nominal:calc(b.price_native_nominal,b.mmbtu_per_unit_nominal),innerMin:Math.min(...inner),innerMax:Math.max(...inner),priceMin:Math.min(...price),priceMax:Math.max(...price),outerMin:Math.min(...all),outerMax:Math.max(...all)}}
  function calculateMswRanges(c){return ranges(properties.activeBand(c,basis),c.dollars_per_price_unit);}

  function yScaleFactory(meta, top, plotHeight) {
    return function (value) {
      const frac = (meta.y_max - value) / (meta.y_max - meta.y_min);
      return top + frac * plotHeight;
    };
  }

  function makeSvg(tag, attrs = {}) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, v);
    }
    return el;
  }

  function addText(parent, x, y, text, attrs = {}) {
    const t = makeSvg('text', { x, y, ...attrs });
    const lines = String(text).split('\n');
    if (lines.length === 1) {
      t.textContent = text;
    } else {
      lines.forEach((line, idx) => {
        const tsp = makeSvg('tspan', { x, dy: idx === 0 ? 0 : 14 });
        tsp.textContent = line;
        t.appendChild(tsp);
      });
    }
    parent.appendChild(t);
    return t;
  }

  function render() {
    groupFill=Object.fromEntries(['fossil','biomass','corn','electricity','waste'].map(k=>[k,getCssVar('--'+k)]));
    const isMarket=isBenchmarkView();
    document.getElementById('refreshMarket').hidden=!isMarket;
    document.getElementById('marketDisclaimer').hidden=!isMarket;
    document.getElementById('marketStatus').textContent=isMarket?marketState+' · checked '+market.checked_at.split('T')[0]+' · dates and market stages in Assumptions & sources. Manual observations are not automatically refreshed.':'Historical prices + illustrative waste scenarios · scroll horizontally';
    basisLabel.textContent = basis==='legacy'?'Original factors (waste HHV)':basis+(basis==='LHV'?' · estimates included':' · reference');
    data.meta.basis=basis;
    notesList.innerHTML = '';
    data.meta.notes.forEach(note => {
      const li = document.createElement('li');
      li.textContent = note;
      notesList.appendChild(li);
    });

    const commodities = shown(); adjustAxis(commodities);
    refreshColumnControls();refreshKindControls();refreshRegionControls();
    const W_LEFT = 78;
    const W_COL = 118;
    const W_RIGHT = 40;
    const TOP = 44;
    const PLOT_H = 560;
    const BOTTOM = 84;
    const H = TOP + PLOT_H + BOTTOM;
    const W = W_LEFT + commodities.length * W_COL + W_RIGHT;
    svg.setAttribute('width', W);
    svg.setAttribute('height', H);
    svg.innerHTML = '';

    const y = yScaleFactory(data.meta, TOP, PLOT_H);

    const bg = makeSvg('rect', { x: 0, y: 0, width: W, height: H, fill: getCssVar('--panel') });
    svg.appendChild(bg);

    // backgrounds per commodity
    commodities.forEach((c, i) => {
      const x = W_LEFT + i * W_COL;
      const rect = makeSvg('rect', {
        x,
        y: TOP,
        width: W_COL,
        height: PLOT_H,
        fill: groupFill[c.group] || getCssVar('--fossil'),
        stroke: getCssVar('--chart-border'),
        'stroke-width': 1
      });
      svg.appendChild(rect);
    });

    // axis grid
    for (const v of plot.ticks(data.meta.y_min,data.meta.y_max,data.meta.y_minor_step)) {
      const isMajor = Math.abs(v / data.meta.y_major_step - Math.round(v / data.meta.y_major_step)) < 1e-9;
      const yy = y(v);
      const line = makeSvg('line', {
        x1: W_LEFT,
        x2: W - W_RIGHT + 4,
        y1: yy,
        y2: yy,
        stroke: v===0?getCssVar('--chart-axis'):(isMajor ? getCssVar('--chart-major') : getCssVar('--chart-minor')),
        'stroke-width': v===0?1.7:(isMajor ? 1.0 : 0.7)
      });
      svg.appendChild(line);
    }

    // left axis
    fixedAxis.setAttribute('width',W_LEFT); fixedAxis.setAttribute('height',H); fixedAxis.innerHTML='';
    const axisStart=svg.children.length;
    const axis = makeSvg('line', { x1: W_LEFT, x2: W_LEFT, y1: TOP, y2: TOP + PLOT_H, stroke: getCssVar('--chart-axis'), 'stroke-width': 1.4 });
    svg.appendChild(axis);
    for (const v of plot.ticks(data.meta.y_min,data.meta.y_max,data.meta.y_major_step)) {
      const yy = y(v);
      svg.appendChild(makeSvg('line', { x1: W_LEFT - 8, x2: W_LEFT, y1: yy, y2: yy, stroke: getCssVar('--chart-axis'), 'stroke-width': 1.2 }));
      addText(svg, W_LEFT - 12, yy + 4, formatAxis(v), { 'text-anchor': 'end', 'font-size': 12, fill: getCssVar('--chart-text') });
    }
    addText(svg, 18, TOP + PLOT_H / 2, '$/MM. BTU', {
      transform: `rotate(-90 18 ${TOP + PLOT_H / 2})`,
      'text-anchor': 'middle',
      'font-size': 18,
      fill: getCssVar('--chart-text')
    });

    // Copy just the common axis into a fixed overlay.
    const axisElements=Array.from(svg.children).slice(axisStart);
    fixedAxis.appendChild(makeSvg('rect',{x:0,y:0,width:W_LEFT,height:H,fill:getCssVar('--panel')}));
    axisElements.forEach(el=>fixedAxis.appendChild(el.cloneNode(true)));
    // commodity columns
    commodities.forEach((c, i) => {
      const x = W_LEFT + i * W_COL;
      const cx = x + W_COL / 2;

      // column-specific ruler ticks
      const nativeMinEnergyBound = data.meta.y_min;
      const nativeMaxEnergyBound = data.meta.y_max;
      let nativeMin = energyToNative(nativeMinEnergyBound, c);
      let nativeMax = energyToNative(nativeMaxEnergyBound, c);
      if (!(c.group === 'waste' || (c.markers || []).some(m => m.native_price < 0))) {
        nativeMin = Math.max(0, nativeMin);
      }
      const nt=plot.nativeTicks(nativeMin,nativeMax,c.major_tick);
      const majorKeys=new Set(nt.major.map(n=>Number(n.toPrecision(10))));
      for (const nv of nt.minor) {
        const yy = y(nativeToEnergy(nv, c));
        const isMajor=majorKeys.has(Number(nv.toPrecision(10)));
        if (yy < TOP - 0.5 || yy > TOP + PLOT_H + 0.5) continue;
        const tickLen = isMajor ? 18 : 10;
        svg.appendChild(makeSvg('line', {
          x1: cx - tickLen / 2,
          x2: cx + tickLen / 2,
          y1: yy,
          y2: yy,
          stroke: getCssVar('--chart-axis'),
          'stroke-width': isMajor ? 1.0 : 0.8
        }));
        if (isMajor) {
          addText(svg, cx + 15, yy + 4, formatNative(nv, c), { 'font-size': 11, fill: getCssVar('--chart-text') });
        }
      }

      // Draw only the visible portion of the envelope; identify clipped endpoints.
      if(c.band){
        const r=calculateMswRanges(c);
        function band(lo,hi,inset,fill){
          const low=Math.max(lo,data.meta.y_min),high=Math.min(hi,data.meta.y_max);
          if(low<=high){
            const yy=y(high),height=y(low)-yy;
            svg.appendChild(makeSvg('rect',{x:x+inset,y:yy,width:W_COL-2*inset,height:Math.max(1,height),fill,rx:4}));
          }
        }
        band(r.outerMin,r.outerMax,12,getCssVar('--band-outer'));
        band(r.innerMin,r.innerMax,28,getCssVar('--band-inner'));
        if(r.outerMax>data.meta.y_max)addText(svg,x+W_COL-8,TOP+12,'↑',{fill:getCssVar('--chart-text'),'text-anchor':'end','font-size':15});
        if(r.outerMin<data.meta.y_min)addText(svg,x+W_COL-8,TOP+PLOT_H-3,'↓',{fill:getCssVar('--chart-text'),'text-anchor':'end','font-size':15});
      }
      if(isBenchmarkView()&&!c.band&&!(c.markers||[]).length){
        addText(svg,cx,TOP+PLOT_H/2,recordsFor(c).length?'Filtered':'No price',{'text-anchor':'middle','font-size':11,fill:getCssVar('--chart-text')});
      }

      // unit label top
      addText(svg, cx, TOP - 12, c.unit, { 'font-size': 12, 'font-weight': 600, 'text-anchor': 'middle', fill: getCssVar('--chart-text') });
      // commodity label bottom
      addText(svg, cx, TOP + PLOT_H + 28, c.name, { 'font-size': 12, 'text-anchor': 'middle', fill: getCssVar('--chart-text') });

      // markers
      const markerPrices=c.markers||[];
      // Keep exact price anchors on the axis; distribute only the label positions.
      const markerYs=markerPrices.map(m=>Math.max(TOP,Math.min(TOP+PLOT_H,y(nativeToEnergy(m.native_price,c)))));
      const labelYs=isBenchmarkView()&&!c.band?plot.spreadLabels(markerYs,TOP+9,TOP+PLOT_H-9,21):markerYs;
      markerPrices.forEach((m, idx) => {
        const val=nativeToEnergy(m.native_price,c);
        const above=val>data.meta.y_max,below=val<data.meta.y_min;
        const anchorY=markerYs[idx],yy=labelYs[idx];
        const mx = x + 4;
        const priceText=isBenchmarkView()&&!c.band?formatMarketPrice(m.native_price):formatNative(m.native_price,c);
        const longLabel=(m.short?m.short+' ':'')+priceText;
        const safeLabel=isBenchmarkView()?longLabel:(longLabel.length>15?formatNative(m.native_price,c):longLabel);
        const label=(above?'↑ ':below?'↓ ':'')+(m.stale?'~':'')+safeLabel;
        const tagW = Math.max(39,Math.min(W_COL-9, label.length*6.6+15));
        const tagH = 18;
        if(Math.abs(anchorY-yy)>1){
          svg.appendChild(makeSvg('line',{x1:mx,y1:anchorY,x2:mx+10,y2:yy,stroke:getCssVar('--chart-text'),'stroke-width':1,'stroke-opacity':.7}));
          svg.appendChild(makeSvg('circle',{cx:mx,cy:anchorY,r:2.2,fill:getCssVar('--chart-text')}));
        }
        const points = [
          [mx+ (Math.abs(anchorY-yy)>1?10:0), yy],
          [mx + 10, yy - tagH / 2],
          [mx + tagW, yy - tagH / 2],
          [mx + tagW, yy + tagH / 2],
          [mx + 10, yy + tagH / 2]
        ].map(p => p.join(',')).join(' ');
        const marker=makeSvg('polygon',{points,fill:m.color||'#e6d95c',stroke:'#7f7f5e','stroke-width':0.9,...(m.stale?{'stroke-dasharray':'3 2'}:{})});
        const title=makeSvg('title');title.textContent=m.label+': '+priceText+' '+c.unit+' · '+formatEnergy(val)+(above||below?' · off scale':'');marker.appendChild(title);svg.appendChild(marker);
        addText(svg, mx+(tagW+10)/2, yy+4, label, {'font-size':10.5,'font-weight':700,'text-anchor':'middle',fill:'#2c2c2c',...(label.length>14?{'font-size':Math.max(8,Math.min(10.5,(W_COL-20)/(label.length*.59)))}:{})});
      });
    });

    renderDetails();
    renderMswSummary();
    if(feedUI)feedUI.refresh();
  }

  function renderDetails() {
    details.innerHTML = '';
    const plottedOnly=document.getElementById('assumptionsPlottedOnly').checked;
    const available=candidates();
    const items=plottedOnly?shown():available.map(c=>isBenchmarkView()?({...c,markers:marketMarkers(c)}):c);
    const viewNames={market:'Latest public benchmarks',all:'Original materials + scenarios',historical:'Historical reconstruction',thermal:'Thermochemical benchmarks'};
    document.getElementById('assumptionsContext').textContent=viewNames[view]+' · '+(basis==='legacy'?'Original factors':basis)+' · '+items.length+' of '+available.length+' materials. Source records remain visible when price types or regions are filtered.';
    if(!items.length){const message=document.createElement('p');message.className='small muted';message.textContent='No plotted columns. Uncheck Only plotted columns to see all materials in this view.';details.appendChild(message);}
    items.forEach(c => {
      const card = document.createElement('div');
      card.className = 'detail-card';
      const records=isBenchmarkView()&&!c.band?recordsFor(c):[];
      const nominalMarkers = (c.markers || []).map(m => `${m.label}: ${formatEnergy(nativeToEnergy(m.native_price, c))}`).join(' · ');
      const p=properties.properties[c.id];
      const hh=c.band?c.band.mmbtu_per_unit_nominal:isBenchmarkView()?marketAPI.activeEnergy(market,c.id,'HHV',p.hhv):p.hhv;
      const ll=c.band?properties.activeBand(c,'LHV').mmbtu_per_unit_nominal:isBenchmarkView()?marketAPI.activeEnergy(market,c.id,'LHV',p.lhv):p.lhv;
      const observedBasis=records.find(r=>Number.isFinite(r.hhv));
      const fmt=n=>Number.isFinite(n)&&n>0?Number(n.toPrecision(5)).toString():'not available';
      const original=c.band||c.original===false?'not in original':fmt(c.mmbtu_per_unit);
      const links=p.sources.map((u,i)=>'<a href="'+u+'" target="_blank" rel="noopener">Source '+(i+1)+'</a>').join(' · ');
      card.innerHTML = `
        <h3>${c.name.replace(/\n/g, ' ')}</h3>
        <p><strong>Quoted unit:</strong> ${c.unit}</p>
        <p><strong>Active energy:</strong> ${fmt(energy(c))} MMBtu / ${p.unit}</p>
        <p>Original: ${original} · HHV: ${fmt(hh)} · LHV: ${fmt(ll)}</p>
        <p><strong>Basis:</strong> ${observedBasis?'Price-matched receipt heating value; see benchmark notes below.':p.basis}</p>
        <p><strong>${observedBasis?'Historical/reference property (not active in benchmark view)':p.status}:</strong> ${p.method}</p>
        <p>${p.density_note||''} ${links}</p>
        <p><strong>Markers:</strong>  ${escapeHTML(nominalMarkers || (isBenchmarkView()?(records.length?'Prices filtered':'No public benchmark configured'):'—'))}</p>
        ${records.map(r=>'<div class="benchmark-detail"><p><strong>'+escapeHTML(r.name)+'</strong>: '+formatMarketPrice(r.price)+' '+escapeHTML(r.unit)+(r.low!=null?' (range '+formatMarketPrice(r.low)+'–'+formatMarketPrice(r.high)+')':'')+' · '+escapeHTML(r.date)+' ('+escapeHTML(r.frequency)+')</p><p><strong>Market:</strong> '+escapeHTML(r.location)+' · '+escapeHTML(r.region)+'</p><p><span class="price-kind-swatch" style="background:'+marketAPI.kinds[r.kind].color+'"></span> '+marketAPI.kinds[r.kind].name+' · '+escapeHTML(marketAPI.statusText(r))+' · <a href="'+safeURL(r.url)+'" target="_blank" rel="noopener">'+escapeHTML(r.source)+'</a></p>'+(r.note?'<p>'+escapeHTML(r.note)+'</p>':'')+(r.reference_url?'<p><a href="'+safeURL(r.reference_url)+'" target="_blank" rel="noopener">Conversion / corroborating source</a></p>':'')+'</div>').join('')}
        <p><strong>Notes:</strong> ${c.notes || '—'}</p>
      `;
      details.appendChild(card);
    });
  }

  function renderMswSummary() {
    const msw = waste();
    const r = calculateMswRanges(msw);
    mswSummary.innerHTML = `
      <div><strong>Nominal:</strong> ${formatEnergy(r.nominal)}</div>
      <div><strong>Inner band:</strong> ${formatEnergy(r.innerMin)} to ${formatEnergy(r.innerMax)}</div>
      <div><strong>Price-only:</strong> ${formatEnergy(r.priceMin)} to ${formatEnergy(r.priceMax)}</div>
      <div><strong>Outer band:</strong> ${formatEnergy(r.outerMin)} to ${formatEnergy(r.outerMax)}</div>
      <div class="muted" style="margin-top:0.4rem;">${basis==='LHV'?'LHV envelope at fixed scenario moisture and hydrogen; HHV bounds converted without changing price.':'HHV envelope at entered HHV bounds.'}</div>
    `;
  }

  // Panels stay mounted so tab navigation never discards input or chart state.
  const tabs=['diagram','feedstock','assumptions'];
  function showTab(name, focus=false){
    for(const id of tabs){
      const active=id===name, tab=document.getElementById('tab-'+id);
      tab.setAttribute('aria-selected',String(active));
      tab.tabIndex=active?0:-1;
      document.getElementById('panel-'+id).hidden=!active;
    }
    if(focus)document.getElementById('tab-'+name).focus();
    window.scrollTo?.({top:0,behavior:'instant'});
  }
  function bindControls() {
    for(const [i,name] of tabs.entries()){
      const tab=document.getElementById('tab-'+name);
      tab.addEventListener('click',()=>showTab(name));
      tab.addEventListener('keydown',e=>{
        const next=e.key==='ArrowRight'?(i+1)%tabs.length:e.key==='ArrowLeft'?(i+tabs.length-1)%tabs.length:e.key==='Home'?0:e.key==='End'?tabs.length-1:null;
        if(next!==null){e.preventDefault();showTab(tabs[next],true);}
      });
    }
    showTab('diagram');
    document.getElementById('resetRegions').addEventListener('click',()=>{prefs.regions=null;savePrefs();render()});
    document.getElementById('assumptionsPlottedOnly').addEventListener('change',renderDetails);
    document.getElementById('viewSelect').value=view;
    document.getElementById('selectAllColumns').addEventListener('click',()=>setSelected(candidates().map(c=>c.id)));
    document.getElementById('selectNoColumns').addEventListener('click',()=>setSelected([]));
    document.getElementById('selectPricedColumns').addEventListener('click',()=>setSelected(candidates().filter(c=>isBenchmarkView()?marketMarkers(c).length:(c.markers||[]).length).map(c=>c.id)));
    document.getElementById('resetColumns').addEventListener('click',()=>{delete prefs.columns[view];savePrefs();render()});
    document.getElementById('axisMode').addEventListener('change',e=>{
      if(e.target.value==='auto'){delete prefs.axes[view];savePrefs();render();syncAxisControls();}
      else{prefs.axes[view]={min:data.meta.y_min,max:data.meta.y_max};savePrefs();syncAxisControls();render();}
    });
    document.getElementById('applyAxis').addEventListener('click',()=>{
      const lo=document.getElementById('axisMin').value,hi=document.getElementById('axisMax').value;
      if(!lo.trim()||!hi.trim()||!plot.validManual(Number(lo),Number(hi))){alert('Enter finite minimum and maximum limits, with maximum at least 0.01 above minimum.');return;}
      prefs.axes[view]={min:Number(lo),max:Number(hi)};savePrefs();render();syncAxisControls();
    });
    themeSelect.addEventListener('change',()=>{themeChoice=themeSelect.value;try{localStorage.setItem('henley-theme',themeChoice)}catch(e){}theme();render();});
    const themeChanged=()=>{if(themeChoice==='system'){theme();render();}};
    if(themeMedia.addEventListener)themeMedia.addEventListener('change',themeChanged);else themeMedia.addListener(themeChanged);
    document.getElementById('refreshMarket').addEventListener('click',refreshMarket);
    let msw = waste();
    document.getElementById('wasteSelect').addEventListener('change',()=>{msw=waste();loadValues(msw);renderMswSummary()});
    document.getElementById('viewSelect').addEventListener('change',e=>{view=e.target.value;setBasis(view==='historical'?'legacy':'HHV');render();syncAxisControls()});
    document.getElementById('basisSelect').addEventListener('change',e=>{setBasis(e.target.value);render()});
    document.getElementById('jumpWaste').addEventListener('click',()=>showTab('feedstock',true));
    const ids = {
      msw_price_nominal: 'price_native_nominal',
      msw_price_low: 'price_native_low',
      msw_price_high: 'price_native_high',
      msw_hhv_nominal: 'mmbtu_per_unit_nominal',
      msw_hhv_low: 'mmbtu_per_unit_low',
      msw_hhv_high: 'mmbtu_per_unit_high'
    };

    function loadValues(source) {
      document.getElementById('msw_price_nominal').value = source.band.price_native_nominal;
      document.getElementById('msw_price_low').value = source.band.price_native_low;
      document.getElementById('msw_price_high').value = source.band.price_native_high;
      document.getElementById('msw_hhv_nominal').value = source.band.mmbtu_per_unit_nominal;
      document.getElementById('msw_hhv_low').value = source.band.mmbtu_per_unit_low;
      document.getElementById('msw_hhv_high').value = source.band.mmbtu_per_unit_high;
      document.getElementById('wasteMoisture').value=Number((source.band.moisture_wet*100).toFixed(4));
      document.getElementById('wasteHydrogen').value=Number((source.band.hydrogen_dry*100).toFixed(4));
    }

    loadValues(msw);
    feedUI=window.HENLEY_FEED_UI.mount({
      gate:id=>data.commodities.find(c=>c.id===id).band.price_native_nominal,
      apply:(id,c)=>{
        const target=data.commodities.find(x=>x.id===id),old=target.band,scale=c.hhv/old.mmbtu_per_unit_nominal;
        const next={...old,mmbtu_per_unit_nominal:c.hhv,mmbtu_per_unit_low:old.mmbtu_per_unit_low*scale,mmbtu_per_unit_high:old.mmbtu_per_unit_high*scale,moisture_wet:c.water,hydrogen_dry:c.hDry};
        if(!valid(next))return 'Not applied: composition is outside the current ruler validation limits. Economics remains available.';
        setBand(target,next);document.getElementById('wasteSelect').value=id;msw=target;loadValues(target);saveLocal();setBasis(basis);
        if(view==='historical'){view='all';document.getElementById('viewSelect').value=view;setBasis('HHV');}
        const nextSelected=selected();nextSelected.add(id);prefs.columns[view]=[...nextSelected];savePrefs();render();syncAxisControls();
        return 'Applied to '+id.toUpperCase()+': HHV '+c.hhv.toFixed(3)+' MMBtu/short ton. Gate price unchanged; relative HHV bounds retained.';
      }
    });

    document.getElementById('applyMswBtn').addEventListener('click', () => {
      const next = {};
      for (const [id, field] of Object.entries(ids)) {
        const raw = document.getElementById(id).value;
        if (raw.trim() === '' || !Number.isFinite(Number(raw))) {
          alert('Enter a finite number in every MSW field.'); return;
        }
        next[field] = Number(raw);
      }
      const moisture=document.getElementById('wasteMoisture').value, hydrogen=document.getElementById('wasteHydrogen').value;
      if(moisture.trim()===''||hydrogen.trim()===''){alert('Enter moisture and dry hydrogen.');return;}
      next.moisture_wet=Number(moisture)/100;next.hydrogen_dry=Number(hydrogen)/100;
      if (!valid(next)) {
        alert('Use positive heating values and ordered low, nominal and high bounds within the display range.'); return;
      }
      Object.assign(msw.band, next);
      msw.mmbtu_per_unit = msw.band.mmbtu_per_unit_nominal;
      if (msw.markers && msw.markers[0]) {
        msw.markers[0].native_price = msw.band.price_native_nominal;
      }
      saveLocal(); setBasis(basis); render();
    });

    document.getElementById('resetMswBtn').addEventListener('click', () => {
      const msw0=originalData.commodities.find(c=>c.id===msw.id);
      msw.band = JSON.parse(JSON.stringify(msw0.band));
      msw.mmbtu_per_unit = msw0.mmbtu_per_unit;
      msw.markers = JSON.parse(JSON.stringify(msw0.markers));
      loadValues(msw0);
      saveLocal(); render();
    });

    document.getElementById('downloadJsonBtn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify({...data,property_database_version:properties.version,feedstock_scenarios:feedUI?feedUI.export():null,display_basis:basis,display_view:view,selected_commodity_ids:[...selected()],axis_limits:{min:data.meta.y_min,max:data.meta.y_max,mode:manualAxis()?'manual':'auto'},market_snapshot:market,active_energy_by_commodity:Object.fromEntries(data.commodities.map(c=>[c.id,energy(c)]))}, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'henley-diagram-scenario.json';
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  bindControls();
  setBasis(basis);
  render();
  syncAxisControls();
  refreshMarket();
})();
