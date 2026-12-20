const assert=require('node:assert/strict');const p=require('../plot.js');
let a=p.axisBounds([3,56.85,-14.3]);assert(a.min<-14.3&&a.max>56.85);
a=p.axisBounds([-1000,2400]);assert(a.min<-1000&&a.max>2400);
a=p.axisBounds([]);assert(a.min===0&&a.max>0);
a=p.axisBounds([100,-50],{min:-10,max:20});assert.equal(a.outside,2);assert.equal(a.min,-10);assert.equal(a.max,20);
assert.deepEqual(p.ticks(-3,8,5),[0,5]);assert(p.nativeTicks(0,100000,20).major.length<=12);assert(!p.validManual(1,1));console.log('Plot tests passed');

const positions=p.spreadLabels([100,100,99,101,500],9,551,21);
assert(positions.every(y=>y>=9&&y<=551));
assert(Math.abs(positions[0]-positions[1])>=21);
assert.equal(positions[4],500);
