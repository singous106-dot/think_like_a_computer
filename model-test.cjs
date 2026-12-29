const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const scope=vm.createContext({document:{querySelector:()=>({addEventListener(){}})}})
const source='cpp algorithms lessons labs linear strings trees graphs sorting structures practice workbench search-trees challenges'.split(' ').map(name=>fs.readFileSync('data-structures/'+name+'.js','utf8')).join('\n')
const {indices,bnode,bInsert,bKeys,bUnder,bRemove,bRepair,updateTree,imbalance,keyOrder,insertionSteps,partitionPlan,compareMatching,simulate,buildGraph,parseTree,randomTree,insertCpp,headers}=vm.runInContext(source+'\n;({indices,bnode,bInsert,bKeys,bUnder,bRemove,bRepair,updateTree,imbalance,keyOrder,insertionSteps,partitionPlan,compareMatching,simulate,buildGraph,parseTree,randomTree,insertCpp,headers})',scope)
let seed=43
const rng=n=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)%n
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=rng(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function checkB(p,depth=0,levels=new Set()){
 assert(p.keys.length<=2&&(!depth||p.keys.length>0))
 if(!p.children.length)levels.add(depth)
 else{assert.equal(p.children.length,p.keys.length+1);for(const q of p.children)checkB(q,depth+1,levels)}
 assert.equal(levels.size,1)
}
for(let run=0;run<200;run++){
 const s={root:bnode()},a=shuffle(indices(24).map(i=>i+1)),keys=new Set()
 let avl=null
 for(const op of ['add','del'])for(const x of shuffle(a)){
  if(op==='add'){keys.add(x);s.root=bInsert(s.root,x)}
  else{
   keys.delete(x);bRemove(s.root,x)
   for(let j=0;bUnder(s.root);j++){
    assert(j<10)
    const u=bUnder(s.root)
    if(u.root)bRepair(s,'lower')
    else{
     const side=u.i&&(!u.p.children[u.i+1]||rng(2))?'L':'R'
     bRepair(s,(u.p.children[u.i+(side==='L'?-1:1)].keys.length>1?'borrow':'merge')+side)
    }
   }
  }
  avl=updateTree(avl,x,op,true,[])
  const expected=Array.from(keys).sort((x,y)=>x-y)
  assert(!imbalance(avl));assert.deepEqual([...keyOrder(avl)],expected)
  checkB(s.root);assert.deepEqual([...bKeys(s.root)],expected)
 }
 const values=Array.from({length:8},()=>rng(8)),sorted=values.slice().sort((a,b)=>a-b)
 for(const method of ['hole','swap'])for(const strategy of ['middle','first','last'])
  assert.deepEqual([...partitionPlan(values,method,strategy).a],sorted)
 for(const sentinel of [true,false])assert.deepEqual([...insertionSteps(values,sentinel).at(-1).a],sorted)
 const text=Array.from({length:14},()=>rng(2)?'B':'A').join(''),pat=text.slice(4,8)
 const cmp=compareMatching(text+' '+pat)
 for(const name of ['bf','kmp'])assert.equal(cmp[name].hit,text.indexOf(pat))
 const tree=parseTree(randomTree()),v=tree.nodes.map(n=>n.v)
 for(const key of ['pre','mid','post']){
  const stack=[[0,false]],out=[]
  while(stack.length){
   const [i,take]=stack.pop()
   if(i==null)continue
   if(take)out.push(v[i])
   else{
    const next=tree.kids[i].map(id=>[id,false])
    next.splice(['pre','mid','post'].indexOf(key),0,[i,true])
    stack.push(...next.reverse())
   }
  }
  assert.deepEqual([...simulate(key,v,null,tree).at(-1).seq],out)
 }
}
const names=[...'ABCDEF']
for(const k of ['bfs','dfs'])for(const directed of [true,false])for(const desc of [true,false]){
 const graph=buildGraph(6,'AB AC CD EF',directed,2,desc)
 const seq=simulate(k,names,null,graph).at(-1).seq
 assert.equal(seq[0],'C');assert.equal(new Set(seq).size,6)
}
const unit=headers+[true,false].map(s=>'namespace demo'+s+' {\n'+insertCpp(s).replace(/@.*$/gm,'')+'\n}\n').join('')
require('node:child_process').execFileSync('g++',['-std=c++17','-pedantic-errors','-fsyntax-only','-x','c++','-'],{input:unit})
console.log('200 rounds, 9600 B-tree and AVL updates each, traversal, sort, string and C++ syntax passed')
