const assert=require('node:assert/strict');
const {calculate,defaults}=require('./model');
let n=0;
function near(x,y,eps=1e-8){assert(Math.abs(x-y)<eps,[x,y].join(' ≠ '));}
function run(changes={}){
 const m=calculate({...defaults,...changes});n++;
 for(const p of m.pipes)if(p.valid){
   const t=2*Math.sqrt(p.hk*(p.d-p.hk));
   near(9.81*p.area**3/(1.1*m.values.q**2*t),1,1e-7);
   near(p.ic,100*(m.values.q*m.values.n/p.area)**2/(p.area/(p.d*p.ang))**(4/3),1e-7);
   near(m.values.m*p.b*Math.sqrt(2*9.81)*p.head**1.5,m.values.q);
 }
 assert.equal(m.values.best,m.pipes.find(p=>p.pass)?.d??0);
 for(const [name,rs] of Object.entries(m.rows))for(const r of rs){
   assert((r.formula||'').length<8192);
   assert(Number.isFinite(r.val),name+' '+r.key);
 }
 return m.values;
}
const r=run({f:5,i:1}),s=run({p:.3,lake:20,bog:3.5});
console.log('Rain, %',100*(r.rainAuto/24.8-1),'Snow, %',100*(s.snowAuto/1.6-1));
near(run({f:5,i:1,rainRead:24.8}).rain,26.04);
near(run({p:.3,lake:20,bog:3.5,snowRead:1.6}).snow,2.192);
near(run({lake:10}).delta,.5);
near(run({lake:20,loc:2}).delta,.55);
near(run({phiMode:2,lambda:1,ratio:10**((727-668)/391)}).phiv,.5);
assert.equal(run({phiMode:2,lambda:1,ratio:100}).range,0);
assert.throws(()=>run({f:0}));assert.throws(()=>run({p:.33}));
assert.equal(run({height:.6}).best,0);
for(let zone=1;zone<=10;zone++)for(let p of [.3,1,2]){
 let last=0;
 for(let f of [.1,.25,.5,1,1.5,2,4,5,8,10]){
  const v=run({zone,p,f});assert(v.rain>last);last=v.rain;
 }
}
console.log(n,'valid runs completed');
