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
function spreadLabels(ys,min,max,gap){
  if(!ys.length)return [];
  const targets=ys.map((y,i)=>({y:Math.max(min,Math.min(max,y)),i})).sort((a,b)=>a.y-b.y||a.i-b.i);
  const step=Math.min(gap,(max-min)/Math.max(1,targets.length-1));
  // Isotonic regression of y[j] - j*step centers each collision cluster
  // around its actual prices while ensuring the label gaps and plot bounds.
  const blocks=[];
  for(let j=0;j<targets.length;j++){
    blocks.push({first:j,last:j,sum:targets[j].y-j*step,n:1});
    while(blocks.length>1){
      const b=blocks[blocks.length-1],a=blocks[blocks.length-2];
      if(a.sum/a.n<=b.sum/b.n)break;
      blocks.pop();a.last=b.last;a.sum+=b.sum;a.n+=b.n;
    }
  }
  const result=[],upper=max-(targets.length-1)*step;
  for(const b of blocks){
    const base=Math.max(min,Math.min(upper,b.sum/b.n));
    for(let j=b.first;j<=b.last;j++)result[targets[j].i]=base+j*step;
  }
  return result;
}
const api={niceStep,axisBounds,ticks,nativeTicks,validManual,spreadLabels};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HENLEY_PLOT=api;
})(typeof window!=='undefined'?window:globalThis);
