// Order 3 B-tree. Allow a single pending underflow so the learner chooses the repair.
function bnode(keys=[],children=[]){return {keys,children}}
function bKeys(p){
 const a=[]
 for(let i=0;i<=p.keys.length;i++){
  if(p.children.length)a.push(...bKeys(p.children[i]))
  if(i<p.keys.length)a.push(p.keys[i])
 }
 return a
}
function bInsert(root,x,events=[]){
 function put(p){
  let i=0
  while(i<p.keys.length&&p.keys[i]<x)i++
  requireInput(p.keys[i]!==x,'关键字已经存在。')
  if(p.children.length){
   const pair=put(p.children[i])
   if(!pair)return
   p.children.splice(i,1,...pair.children)
   p.keys.splice(i,0,pair.keys[0])
  }else p.keys.splice(i,0,x)
  if(p.keys.length<3)return
  events.push(p.keys.join('、')+' 溢出，提升 '+p.keys[1]+'。')
  return bnode([p.keys[1]],[bnode(p.keys.slice(0,1),p.children.slice(0,2)),bnode(p.keys.slice(2),p.children.slice(2))])
 }
 return put(root)||root
}
function bBuild(a){return a.reduce((p,x)=>bInsert(p,x),bnode())}
function bRemove(root,x){
 let p=root,i
 for(;;){
  i=p.keys.filter(v=>v<x).length
  if(p.keys[i]===x)break
  requireInput(p.children[i],'树中找不到这个关键字。')
  p=p.children[i]
 }
 if(!p.children.length){p.keys.splice(i,1);return '已从叶结点删除 '+x+'。'}
 let q=p.children[i]
 while(q.children.length)q=q.children.at(-1)
 const pred=q.keys.pop()
 p.keys[i]=pred
 return '内部关键字 '+x+' 被前驱 '+pred+' 替换，再从叶结点删除前驱。'
}
function bUnder(root){
 if(!root.keys.length&&root.children.length)return {root:true}
 function visit(p){
  for(const [i,q] of p.children.entries()){
   if(!q.keys.length)return {p,i,q}
   const r=visit(q)
   if(r)return r
  }
 }
 return visit(root)
}
function bRepair(s,op){
 const u=bUnder(s.root)
 requireInput(u,'没有需要修复的结点。')
 if(u.root){
  requireInput(op==='lower','根没有兄弟，应当降低树高。')
  s.root=s.root.children[0];s.msg='根中已无关键字，唯一的孩子成为新根。树高减 1，所有子树都保留。';return
 }
 const {p,i,q}=u,left=op.endsWith('L'),sib=p.children[i+(left?-1:1)],k=left?i-1:i
 requireInput(sib,'这个方向没有同一双亲下的兄弟。')
 const separator=p.keys[k]
 if(op.startsWith('borrow')){
  requireInput(sib.keys.length>1,'兄弟只剩一个关键字。借走后它也会下溢，试试另一侧或合并。')
  const up=left?sib.keys.pop():sib.keys.shift()
  q.keys.push(separator);p.keys[k]=up
  if(sib.children.length){
   if(left)q.children.unshift(sib.children.pop())
   else q.children.push(sib.children.shift())
  }
  s.msg='父关键字 '+separator+' 下移，'+(left?'左':'右')+'兄弟的 '+up+' 上移。'+(q.children.length?'边界子树也一同转移。':'')
 }else{
  requireInput(sib.keys.length===1,'此时合并会产生 3 个关键字，超过三阶结点上限。可以向这个兄弟借。')
  const [a,b]=p.children.splice(k,2)
  p.keys.splice(k,1)
  p.children.splice(k,0,bnode([...a.keys,separator,...b.keys],[...a.children,...b.children]))
  s.msg='把父关键字 '+separator+' 下移，与两个孩子合并。'
 }
}
function bView(root){
 const nodes=[],lines=[]
 let x=0,depth=0
 function visit(p,y){
  const kids=p.children.map(q=>visit(q,y+1))
  const center=kids.length?(kids[0]+kids.at(-1))/2:x++*105+54
  nodes.push([p,center,y]);depth=Math.max(y,depth)
  for(const child of kids)lines.push('<line x1="'+center+'" x2="'+child+'" y1="'+(y*90+48)+'" y2="'+(y*90+118)+'"/>')
  return center
 }
 visit(root,0)
 return '<div class="btScroll"><div class="btMap" style="width:'+(x*105+4)+'px;height:'+(depth*90+80)+'px"><svg>'+lines.join('')+'</svg>'+
  nodes.map(([p,a,y])=>'<div class="btNode '+(!p.keys.length?'empty':'')+'" style="left:'+a+'px;top:'+(y*90+40)+'px">'+
    (p.keys.length?p.keys.map(k=>actionBtn('choose:'+k,k)).join(''):p===root&&!p.children.length?'空树':'下溢')+'</div>').join('')+'</div></div>'
}
workModels.btree={
 title:'三阶 B 树 · 插入与删除',value:40,
 init:()=>({root:bnode([30,60],[bnode([10,20]),bnode([40]),bnode([70,80])]),msg:'先删除 40。左右兄弟都能借，试着分别借一次，再对比结果。'}),
 draw(s){
  const u=bUnder(s.root)
  const tip=u?.root?'根没有关键字，但还有一个孩子。这个孩子保存着哪些子树？':u?'出现下溢。三阶 B 树的非根结点至少有 1 个关键字。':'单击关键字可选中，结点最多容纳 2 个关键字。'
  const options=u?(u.root?actionBtn('lower','让唯一孩子成为根',true):actionBtn('borrowL','向左借')+actionBtn('borrowR','向右借')+actionBtn('mergeL','与左合并')+actionBtn('mergeR','与右合并')):
    numberField()+actionBtn('add','插入',true)+actionBtn('del','删除')+actionBtn('empty','从空树开始')
  return '<div class="workTools">'+actionBtn('borrowCase','左右都能借')+actionBtn('rootCase','根变空与降高')+actionBtn('cascade','连续合并')+'</div>'+
   bView(s.root)+workMsg(s.msg)+note(tip)+'<div class="workTools">'+options+'</div>'+chain('中序关键字',bKeys(s.root))
 },
 act(s,op){
  if(op.startsWith('choose:')){workValue=+op.slice(7);return 'select'}
  if(op==='empty'){s.root=bnode();s.msg='空树已就绪。试着依次插入 10、20、30，观察根的分裂。'}
  else if(op==='borrowCase'){Object.assign(s,this.init());workValue=40}
  else if(op==='rootCase'){s.root=bBuild([10,20,30]);s.msg='删除 10，再与右兄弟合并，观察空根。';workValue=10}
  else if(op==='cascade'){s.root=bBuild([10,20,30,40,50,60,70]);s.msg='删除 10，向右合并，然后继续检查上层。';workValue=10}
  else if(op==='add'){
   const x=workNumber(),events=[]
   requireInput(bKeys(s.root).length<24,'画布最多保留 24 个关键字。')
   s.root=bInsert(s.root,x,events);s.msg='插入 '+x+'。'+events.join(' ')
  }else if(op==='del')s.msg=bRemove(s.root,workNumber())
  else bRepair(s,op)
 }
}
function heightOf(p){return p?1+Math.max(heightOf(p.l),heightOf(p.r)):0}
const balanceOf=p=>heightOf(p.l)-heightOf(p.r)
function keyOrder(p){return p?[...keyOrder(p.l),p.v,...keyOrder(p.r)]:[]}
function imbalance(p){
 if(p)return imbalance(p.l)||imbalance(p.r)||(Math.abs(balanceOf(p))>1?p:null)
}
function rotateAt(p,dir){
 const side=dir==='左'?'r':'l',back=side==='r'?'l':'r',q=p[side]
 requireInput(q,dir+'旋要求存在'+(side==='r'?'右':'左')+'孩子。')
 p[side]=q[back];q[back]=p
 return q
}
function updateTree(p,x,op,avl,log){
 if(!p){
  requireInput(op==='add','没有找到这个关键字。')
  return {v:x}
 }
 if(x!==p.v){
  const k=x<p.v?'l':'r'
  p[k]=updateTree(p[k],x,op,avl,log)
 }else{
  if(op==='left'||op==='right')return rotateAt(p,op==='left'?'左':'右')
  requireInput(op==='del','关键字已存在。')
  if(!p.l||!p.r)return p.l||p.r
  let q=p.r
  while(q.l)q=q.l
  p.v=q.v;p.r=updateTree(p.r,q.v,'del',avl,log)
 }
 if(!avl||Math.abs(balanceOf(p))<2)return p
 const left=balanceOf(p)>0,side=left?'l':'r',dir=left?'右':'左',other=left?'左':'右'
 const twice=left?balanceOf(p.l)<0:balanceOf(p.r)>0
 log.push('以 '+p.v+' 为根的子树'+(twice?'先对孩子'+other+'旋，再':'')+dir+'旋。')
 if(twice)p[side]=rotateAt(p[side],other)
 return rotateAt(p,dir)
}
for(const avl of [true,false]){
 workModels[avl?'avl':'bst']={
  title:avl?'AVL · 手动旋转与诊断':'二叉排序树 · 自由操作',value:10,
  init:()=>({root:[50,30,70,20,40].reduce((p,x)=>updateTree(p,x,'add',avl,[]),null),auto:false,msg:'试着插入 10，观察树高和各结点的左右子树。'}),
  draw(s){
   const bad=imbalance(s.root),v=keyOrder(s.root)
   function number(p){if(p){p.id=p.v;number(p.l);number(p.r)}}
   number(s.root)
   return note('点击结点选择关键字，也可直接输入。'+(avl?'平衡因子 = 左子树高度 − 右子树高度。':''))+
    drawTree(s.root,bad?[bad]:[],[],true)+chain('中序序列',v)+
    '<div class="workTools">'+numberField()+actionBtn('add','插入',true)+actionBtn('del','删除')+actionBtn('left','左旋')+actionBtn('right','右旋')+actionBtn('empty','清空')+(avl?actionBtn('auto',s.auto?'切换为手动调整':'切换为自动调整'):'')+'</div>'+
    workMsg(s.msg)+workMsg('树高 '+heightOf(s.root)+'，中序有序。'+(avl?(s.auto?'自动调整。':'手动调整。')+(bad?'结点 '+bad.v+' 的平衡因子为 '+balanceOf(bad)+'，仍需调整。':'所有结点均平衡。'):''),avl&&bad)
  },
  act(s,op){
   if(op==='empty'){s.root=null;s.msg='从空树开始插入。';return}
   const bad=imbalance(s.root)
   if(op==='auto'){
    requireInput(s.auto||!bad,'请先修复失衡或撤销上一步。')
    s.auto=!s.auto;s.msg=s.auto?'插入和删除时从下向上自动调整。':'请手动选择旋转结点及方向。';return
   }
   const x=workNumber(),log=[]
   if(op==='add')requireInput(keyOrder(s.root).length<12,'最多保留 12 个结点。')
   const rotation=op==='left'||op==='right'
   requireInput(!avl||!bad||rotation,'请先旋转修复当前失衡，也可以撤销。')
   s.root=updateTree(s.root,x,op,avl&&s.auto&&!rotation,log)
   s.msg=({add:'插入',del:'删除',left:'左旋',right:'右旋'})[op]+' '+x+'。'+log.join(' ')
   if(avl&&s.auto&&!rotation)s.msg+=' 共调整 '+log.length+' 棵失衡子树。'
  }
 }
}
benchEl.addEventListener('click',e=>{
 const b=e.target.closest('.labDot[data-i]')
 if(b&&['avl','bst'].includes(workActive)){workValue=+b.dataset.i;document.querySelector('#workValue').value=workValue}
})
