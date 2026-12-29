const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const files='algorithms cpp lessons labs linear strings trees graphs sorting'.split(' ')
const {groups,labs,cpp,headers,trace,catalog}=vm.runInNewContext(files.map(n=>fs.readFileSync('data-structures/'+n+'.js','utf8')).join('\n')+'\n;({groups,labs,cpp,headers,trace,catalog})')
const all=groups.flatMap(g=>g.slice(2))
assert.deepEqual([...all].sort(),Object.keys(catalog).sort())
console.log(groups.map(g=>g[0]+' '+(g.length-2)),all.length)
let count=0,steps=0
for(const [id,l] of Object.entries(labs)){
 for(const s of l.examples){
  count++
  let plan
  try{plan=trace(id,s)}catch(e){console.error(id,s);throw e}
  assert.equal(plan.at(-1).answer,null,id)
  for(const f of plan.slice(0,-1)){
   steps++
   assert.ok(f.tag&&cpp[id].split('\n').some(s=>s.split('@')[1]?.split(' ').includes(f.tag)),id+' '+f.tag)
   assert.ok(f.options.length?f.options[f.answer]:f.board.includes('data-i="'+f.answer+'"'),id+' '+f.prompt+' '+f.answer)
   assert.ok(!/undefined|NaN/.test(f.board),id)
  }
 }
}
console.log(Object.keys(labs).length+' labs, '+count+' examples, '+steps+' steps')
require('node:child_process').execFileSync('g++',['-std=c++17','-pedantic-errors','-fsyntax-only','-x','c++','-'],{input:headers+Object.keys(labs).map(k=>'namespace demo_'+k+' {\n'+cpp[k].replace(/@.*$/gm,'')+'\n}\n').join(''),stdio:['pipe','inherit','inherit']})
const values=board=>Array.from(board.matchAll(/<button[^>]*>(-?\d+)(?=<)/g),m=>Number(m[1]))
const last=(k,s)=>trace(k,s).at(-1)
for(const k of ['shell','binaryInsert','quick','radix','external']){
 for(let seed=0;seed<50;seed++){
  const a=Array.from({length:k==='external'?9:3+seed%7},(_,i)=>1+(seed*i*7+i*i)%13)
  const b=values(last(k,a.join(' ')).board).slice(-a.length)
  assert.deepEqual(b,a.sort((x,y)=>x-y),k)
 }
}
assert.deepEqual(values(last('next','ABABAC').board).slice(-6),[0,1,1,2,3,4])
assert.deepEqual(values(last('nextval','ABABAC').board).slice(-6),[0,1,0,1,0,4])
assert.ok(last('evaluate','7-(1+2)*3').prompt.includes('-2'))
for(const s of ['ABABABAC ABAC','AAAAAAA BA','ABC ABC','ABABA B','BAAABA AAB','BABAAB BAAB']){
 const [a,b]=s.split(' '),j=a.indexOf(b)
 for(const k of ['kmp','bf'])assert.ok(last(k,s).prompt.includes(j===-1?'没有匹配':'起点为 '+j+'。'))
}
for(const s of labs.prim.examples){
 const weight=k=>last(k,s).prompt.match(/总权值为 (\d+)/)[1]
 assert.equal(weight('prim'),weight('kruskal'))
}
for(const k of Object.keys(labs))assert.throws(()=>trace(k,'<img src=x>'),{name:'RangeError'})
console.log('C++17, sort, search, expression, MST, and invalid input tests OK')
