(function(root){
function niceStep(raw){
  if(!(raw>0)||!Number.isFinite(raw))return 1;
  const base=10**Math.floor(Math.log10(raw));
  const ratio=raw/base;
  return ([1,2,2.5,5,10].find(x=>x>=ratio-1e-12)||10)*base;
}
function axisBounds(values, manual=null){
  const points=values.filter(Number.isFinite);
  const lo=Math.min(0,...points),hi=Math.max(0,...points);
  const span=Math.max(hi-lo,10);
  let min,max,step;
  if(manual){
    min=manual.min;max=manual.max;step=niceStep((max-min)/8);
  }else{
    const pad=span*.08;
    const lower=lo<0?lo-pad:0;
    const upper=Math.max(hi+pad,10);
    step=niceStep((upper-lower)/8);
    min=Math.floor(lower/step+1e-12)*step;
    max=Math.ceil(upper/step-1e-12)*step;
  }
  return {min,max,step,minor:step/5, outside:points.filter(v=>v<min||v>max).length};
}
function ticks(min,max,step){
  const first=Math.ceil(min/step-1e-9),last=Math.floor(max/step+1e-9);
  const result=[];
  for(let i=first;i<=last&&result.length<501;i++)result.push(i===0?0:Number((i*step).toPrecision(12)));
  return result;
}
function nativeTicks(min,max,preferred){
  const range=max-min;
  if(!(range>=0))return {major:[],minor:[]};
  const major=niceStep(Math.max(range/9, Math.min(preferred,range/3)));
  return {major:ticks(min,max,major),minor:ticks(min,max,major/5)};
}
function validManual(min,max){return Number.isFinite(min)&&Number.isFinite(max)&&Math.abs(min)<=1e12&&Math.abs(max)<=1e12&&max-min>=.01;}
const api={niceStep,axisBounds,ticks,nativeTicks,validManual};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HENLEY_PLOT=api;
})(typeof window!=='undefined'?window:globalThis);
