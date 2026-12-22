process.chdir(__dirname);
const fs=require('fs'),vm=require('vm');
let clock=100,storage={},canvas={getContext:()=>new Proxy({},{get:(o,k)=>o[k]??(()=>{})}),getBoundingClientRect:()=>({left:0,top:0})}
let tasks=[];const env={setTimeout:(f,ms)=>tasks.push([clock+ms,f]),pending:()=>tasks.length,window:{devicePixelRatio:1,addEventListener(){}},innerWidth:1200,innerHeight:675,devicePixelRatio:1,Image:class{},document:{fonts:{},getElementById:()=>canvas,addEventListener(){}},requestAnimationFrame(){},localStorage:{removeItem:k=>delete storage[k],getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v},performance:{now:()=>clock},tick:()=>{clock+=50;while(tasks.length&&tasks[0][0]<=clock)tasks.shift()[1]();return clock},log:console.log,processArgs:process.argv.slice(2)}
vm.createContext(env);
for(const [,src] of fs.readFileSync('../index.html','utf8').matchAll(/script src="([^"]+)"/g))vm.runInContext(fs.readFileSync('../'+src,'utf8'),env,{filename:src})
vm.runInContext(fs.readFileSync('cases.js','utf8'),env,{filename:'cases.js'})
