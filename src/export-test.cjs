const fs=require('node:fs'),path=require('node:path');
const {calculate,defaults,fields}=require('./model');
const makeXlsx=Function('fields',fs.readFileSync(path.join(__dirname,'excel.js'),'utf8')+';return makeXlsx')(fields);
const cases=[{}, {f:5,i:1,rainRead:24.8},{p:.3,lake:20,bog:3.5,c:2.5},{method:2,phiMode:2,p:2,zone:2,c:1.75,soil:3,loc:2,studentR:3.6,studentS:1.2}];
(async()=>{for(const [i,extra] of cases.entries()){
 let m=calculate({...defaults,...extra});console.log(i,m.values.rain,m.values.snow,m.values.vsn,m.values.best);
 fs.writeFileSync('test'+i+'.xlsx',Buffer.from(await makeXlsx(m).arrayBuffer()));
}})();
