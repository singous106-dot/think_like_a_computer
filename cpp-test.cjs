const fs=require('node:fs')
const vm=require('node:vm')
const {execFileSync}=require('node:child_process')
const assert=require('node:assert/strict')
const context=vm.createContext({})
const read=file=>fs.readFileSync(__dirname+'/data-structures/'+file,'utf8')
const {cpp,headers,simulate,cppTags,catalog}=vm.runInContext(
 read('cpp.js')+'\n'+read('algorithms.js')+'\n'+read('circular.js').replace('return {start,draw,act,plan,dialog,apply}', 'return {rules}')+
 '\ncircular.rules.forEach(([empty,full],i)=>cpp["ring"+i]=circularCpp(i,empty,full)); ({cpp,headers,simulate,cppTags,catalog})',context)
let unit=headers
for(const [key,code] of Object.entries(cpp)){
 unit+='namespace demo_'+key+' {\n'+code.replace(/@.*$/gm,'')+'\n}\n'
}
execFileSync('g++',['-std=c++17','-Wall','-Wextra','-pedantic-errors','-fsyntax-only','-x','c++','-'],{input:unit,stdio:['pipe','inherit','inherit']})
console.log('C++17 compilation OK:',Object.keys(cpp).length)
for(const k in catalog){
 if(k==='circular')continue
 const tags=cpp[k].split('\n').flatMap(s=>(s.split('@')[1]||'').split(' '))
 for(const x of [3,99]){
  const frames=simulate(k,[1,2,3,4,7,8,9],x)
  context.frames=frames
  context.search=()=>k==='binary'||k==='linear'
  frames.forEach((f,i)=>{
   context.pos=i
   const current=cppTags(k,f,false),last=cppTags(k,frames[i-1],true)
   if(i<frames.length-1)assert(current,k)
   for(const t of (current+' '+last).split(' ').filter(Boolean))assert(tags.includes(t),k+' '+t)
  })
 }
}
for(let n=3;n<=12;n++)for(let t=0;t<50;t++){
 const a=Array.from({length:n},()=>1+Math.floor(Math.random()*9))
 const frames=simulate('select',a)
 const sorted=a.slice().sort((a,b)=>a-b)
 for(const [p,f] of frames.entries()){
  assert.deepEqual([...f.a].slice(0,f.fixed.length),sorted.slice(0,f.fixed.length))
  if(f.stage==='compare'){
   assert.equal(f.a[f.m],Math.min(...f.a.slice(f.i,f.j)))
   assert.deepEqual([...frames[p+1].a],[...f.a])
  }
 }
 assert.equal(frames.at(-1).comp,n*(n-1)/2)
}
console.log('All event tags and 500 selection runs OK')
