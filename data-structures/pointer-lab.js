// Zero is nullptr. A node's id follows it even when its simulated address changes.
const initialPointerUI=()=>({create:false,byP:true,id:1,full:false,scroll:0})
let pointerUI=initialPointerUI()
const nodeAt=(s,a)=>s.nodes.find(n=>n.address===a)
const ptrLabel=a=>a||'NULL'
const ptrRef=a=>a?'mem['+a+']':'nullptr'
const focusedNode=s=>(pointerUI.byP?nodeAt(s,s.p):s.nodes.find(n=>n.id===pointerUI.id))||s.nodes[0]
function pointerStatus(s){
 const map=new Map(s.nodes.map(n=>[n.address,n.next]))
 const marked=new Set(),loops=new Set(),path=[]
 let repeat=0
 for(const start of [s.head,...map.keys()]){
  if(!start||marked.has(start))continue
  const route=new Set()
  let a=start
  while(a&&!marked.has(a)){
   route.add(a);marked.add(a);a=map.get(a)
  }
  if(start===s.head){path.push(...route);repeat=a}
  if(route.has(a)){
   let v=a
   do{loops.add(v);v=map.get(v)}while(v!==a)
  }
 }
 const lost=s.nodes.filter(n=>!path.includes(n.address)).map(n=>n.address)
 const issues=[]
 if(loops.size===1)issues.push('地址 '+[...loops][0]+' 指向自己，形成自环。')
 else if(loops.size)issues.push('成环的结点地址为 '+[...loops].join('、')+'。')
 if(lost.length)issues.push('从 head 无法到达 '+lost.join('、')+'。')
 return {path,repeat,loops,lost,issues}
}
function pointerTarget(s,token,own){
 if(token==='self')return [own,ptrRef(own)]
 if(token==='p')return [s.p,'p']
 if(token==='pnext'){
  requireInput(s.p,'p 为空，不能读取 p->next。')
  return [nodeAt(s,s.p).next,'p->next']
 }
 const a=Number(token)
 requireInput(a===0||nodeAt(s,a),'请选择已存在的目标地址。')
 return [a,ptrRef(a)]
}
function changeNode(s,id,address,value,target,byP=false){
 requireInput(Number.isInteger(address)&&address>0&&address<=9999,'地址请输入 1 到 9999 的整数。')
 requireInput(Number.isInteger(value)&&Math.abs(value)<=9999,'值请输入 −9999 到 9999 的整数。')
 const node=s.nodes.find(n=>n.id===id)
 requireInput(!s.nodes.some(n=>n.address===address&&n!==node),'地址 '+address+' 已被占用，请换一个地址。')
 const [next,code]=pointerTarget(s,target,node?.address??address)
 const edits=[]
 if(!node){
  const n={id:s.serial++,address,value,next}
  s.nodes.push(n)
  edits.push(ptrRef(address)+' = new Node{'+value+', nullptr};')
  if(next)edits.push(ptrRef(address)+'->next = '+code+';')
  s.message='已创建结点 #'+n.id+'，地址 '+address+'。'
  s.lines=edits;return n
 }
 const old=node.address,L=byP?'p':ptrRef(old)
 if(node.value!==value){node.value=value;edits.push(L+'->data = '+value+';')}
 if(node.next!==next||target==='p'||target==='pnext'){
  node.next=next;edits.push(L+'->next = '+code+';')
 }
 if(old!==address){
  node.address=address
  for(const n of s.nodes)if(n.next===old)n.next=address
  if(s.head===old)s.head=address
  if(s.p===old)s.p=address
  edits.push(ptrRef(address)+' = '+ptrRef(old)+';','mem.erase('+old+');')
 }
 requireInput(edits.length,'请先修改地址、值或 next。')
 s.message=old!==address?'地址 '+old+' 已改为 '+address+'，原有指针已同步。':'已更新地址 '+address+' 的结点。'
 s.lines=edits;return node
}
function reorderMemory(id,to){
 // Reordering must not discard unsaved edits or move the simulated pointers.
 const fields=['nodeAddress','nodeData','nodeNext']
 const draft=fields.map(k=>$('#'+k).value)
 perform('move:'+id+':'+to)
 fields.forEach((k,i)=>$('#'+k).value=draft[i])
}
function movePointerCard(s,id,to){
 const from=s.nodes.findIndex(n=>n.id===id)
 requireInput(from>=0&&to>=0&&to<s.nodes.length,'超出可移动范围。')
 s.nodes.splice(to,0,s.nodes.splice(from,1)[0])
 s.lines=[];s.message='已调整显示顺序，地址和 next 均未改变。'
}
workModels.pointer={
 init(){
  const nodes=[{id:1,address:100,value:10,next:200},{id:2,address:200,value:20,next:300},{id:3,address:300,value:30,next:0}]
  return {nodes,head:100,p:100,serial:4,message:'点击结点编辑，拖动结点调整显示顺序。',lines:[
   ...nodes.map(n=>ptrRef(n.address)+' = new Node{'+n.value+', nullptr};'),
   'mem[100]->next = mem[200];','mem[200]->next = mem[300];','Node* head = mem[100];','Node* p = head;'
  ]}
 },
 act(s,op){
  const [cmd,token,to]=op.split(':')
  if(cmd==='move'){movePointerCard(s,+token,+to);return}
  if(['p','head','home','advance'].includes(cmd)){
   if(cmd==='advance')requireInput(s.p,'p 为空，请先给 p 指定地址。')
   const name=cmd==='head'?'head':'p'
   const a=cmd==='home'?s.head:cmd==='advance'?nodeAt(s,s.p).next:+token
   requireInput(a===0||nodeAt(s,a),'目标地址不存在。')
   s[name]=a;s.lines=[name+' = '+(cmd==='home'?'head':cmd==='advance'?'p->next':ptrRef(a))+';']
   s.message=name+' 现在指向 '+ptrLabel(a)+'。'
   if(name==='p'&&a){pointerUI.byP=true;pointerUI.create=false;pointerUI.id=nodeAt(s,a).id}
   if(!s.p)pointerUI.byP=false
   return
  }
  if(cmd==='apply'){
   const byP=pointerUI.byP&&!!s.p&&!pointerUI.create
   const n=changeNode(s,pointerUI.create?null:focusedNode(s).id,$('#nodeAddress').valueAsNumber,$('#nodeData').valueAsNumber,$('#nodeNext').value,byP)
   pointerUI.id=n.id;pointerUI.byP=byP;pointerUI.create=false
  }
 }
}
function pointerCpp(all=true){
 const steps=workHistory.slice(0,workIndex+1),latest=steps.at(-1)
 if(!all)return latest.lines.length?latest.lines.join('\n'):'// 仅改变结点的显示顺序，不需要改写指针。'
 return [
  '#include <map>','#include <iostream>','',
  'struct Node { int data; Node* next; };','',
  'int main() {','    // 用整数标记模拟地址。','    std::map<int, Node*> mem;',
  ...steps.flatMap(s=>s.lines.map(line=>'    '+line)),
  '    if (head) std::cout << "head->data = " << head->data << "\\n";',
  '    if (p) std::cout << "p->data = " << p->data << "\\n";',
  '    for (auto entry : mem) delete entry.second;','}'
 ].join('\n')
}
function pointerSelect(id,list,current,title){
 return '<select id="'+id+'" aria-label="'+title+'">'+list.map(([v,t])=>'<option value="'+v+'" '+(String(current)===String(v)?'selected':'')+'>'+t+'</option>').join('')+'</select>'
}
function ptrButton(op,ic,title,disabled=false){
 return '<button type="button" data-do="'+op+'" '+(disabled?'disabled':'')+'>'+icon(ic)+title+'</button>'
}
function pointerCard(s,n,focus,info){
 const a=n.address,active=!pointerUI.create&&n===focus
 const tag=name=>'<span class="flag-'+name+'">'+name+'</span>'
 const flags=(s.head===a?tag('head'):'')+(s.p===a?tag('p'):'')
 return `<button type="button" data-card="${n.id}" class="memCard ${info.loops.has(a)?'cyclic':info.lost.includes(a)?'loose':''}" aria-pressed="${active}" aria-label="结点 ${n.id}，地址 ${a}，值 ${n.value}，指向 ${ptrLabel(n.next)}">
 <span class="memFlags">${flags}</span>
 <span class="addrBar">${icon('grip-vertical')}地址 <b>${a}</b><small>#${String(n.id).padStart(2,'0')}</small></span>
 <span class="memFields"><span>值 <b>${n.value}</b></span><span>next <b>${ptrLabel(n.next)}</b></span></span>
 </button>`
}
function pointerEditor(s,focus,sorted){
 const create=pointerUI.create
 let fresh=100
 while(nodeAt(s,fresh))fresh+=100
 if(fresh>9999){fresh=1;while(nodeAt(s,fresh))fresh++}
 const sourceOptions=sorted.map(n=>[n.address,n.address+'  ·  #'+n.id])
 if(s.p)sourceOptions.unshift(['p','p → '+s.p])
 const targets=[[0,'NULL'],...sorted.map(n=>[n.address,n.address]),['self','自身']]
 if(s.p)targets.push(['p','p → '+s.p],['pnext','p->next → '+ptrLabel(nodeAt(s,s.p).next)])
 return `<form class="memEditor" id="memEditor" novalidate>
  ${create?'<strong class="createLabel">新建结点</strong>':'<label>按地址选择结点'+pointerSelect('nodeSource',sourceOptions,pointerUI.byP&&s.p?'p':focus.address,'按地址选择结点')+'</label>'}
  <label>自身地址<input id="nodeAddress" type="number" inputmode="numeric" value="${create?fresh:focus.address}" min="1" max="9999" required></label>
  <label>值 · data<input id="nodeData" type="number" placeholder="输入值" value="${create?'':focus.value}" min="-9999" max="9999" required></label>
  <label>指向地址 · next${pointerSelect('nodeNext',targets,create?0:focus.next,'指向地址')}</label>
  <div class="saveNode"><button class="primary" type="submit">${icon(create?'plus':'check')}${create?'创建结点':'保存修改'}</button>${create?'<button type="button" data-ui="cancel">取消</button>':''}</div>
 </form>`
}
function drawPointerBench(){
 const s=workState(),p=nodeAt(s,s.p),focus=focusedNode(s)
 const info=pointerStatus(s),sorted=[...s.nodes].sort((u,v)=>u.address-v.address)
 const options=[[0,'NULL'],...sorted.map(n=>[n.address,n.address])]
 const path=[...info.path,info.repeat?'↩ '+info.repeat:'NULL']
 const scroll=$('#memoryScroll')?.scrollLeft??pointerUI.scroll
 benchEl.innerHTML=`<div class="memory">
  <div class="memBar">
   <strong>${icon('boxes')}结点区 <span>${s.nodes.length}</span></strong>
   <div class="memHistory">
    ${ptrButton('undo','undo-2','撤销',!workIndex)}
    ${ptrButton('redo','redo-2','重做',workIndex===workHistory.length-1)}
    ${ptrButton('restart','rotate-ccw','重置')}
   </div>
   <button class="primary" data-ui="create">${icon('plus')}新建结点</button>
  </div>
  <div class="memDesk">
   <div class="registers">
    <label><b class="headLabel">head</b>${pointerSelect('headRegister',options,s.head,'head 指向地址')}</label>
    <label><b class="pLabel">p</b>${pointerSelect('pRegister',options,s.p,'p 指向地址')}</label>
    ${ptrButton('home','corner-up-left','p = head',!s.head&&s.head===s.p)}
    ${ptrButton('advance','arrow-right','p = p->next',!s.p)}
    <span class="deref">${p?'p->data = '+p.value:'p 为空指针'}</span>
   </div>
   <div id="memoryScroll"><div id="memoryRow">
    <svg id="wires" aria-hidden="true"></svg>
    ${s.nodes.map(n=>pointerCard(s,n,focus,info)).join('')}
   </div></div>
   <div class="pathStrip"><strong>从 head 出发</strong><div>${path.map(a=>'<span>'+a+'</span>').join(icon('arrow-right'))}</div></div>
  </div>
  <div class="memDetails">
   ${pointerEditor(s,focus,sorted)}
   <div id="workError" role="alert"></div>
   <div class="memNotice" aria-live="polite">${icon('info')}<span>${pointerUI.create?'新结点不会自动接入链表。创建后，修改前驱的 next 即可接入。':s.message}</span></div>
   ${info.issues.length?'<div class="memNotice warn">'+icon('triangle-alert')+'<span>'+info.issues.join(' ')+'</span></div>':''}
  </div>
 </div>
 <section class="memCpp">
  <div class="memBar">
   <strong>${icon('code-xml')}C++ 代码</strong>
   <div class="cppTabs">
    <button data-ui="latest" aria-pressed="${!pointerUI.full}">本次操作</button>
    <button data-ui="full" aria-pressed="${pointerUI.full}">完整程序</button>
   </div>
   <button data-ui="copy">${icon('copy')}复制代码</button>
  </div>
  <pre id="pointerCode"></pre>
  <p>mem 用数字标记模拟地址。拖动只调整布局，修改 next 才会改变链表连接。</p>
 </section>`
 $('#pointerCode').textContent=pointerCpp(pointerUI.full)
 $('#memEditor').onsubmit=e=>{e.preventDefault();perform('apply')}
 const port=$('#memoryScroll')
 port.scrollLeft=scroll
 port.onscroll=()=>{pointerUI.scroll=port.scrollLeft}
 icons()
 connectMemory()
 const selection=$('.memCard[aria-pressed=true]')
 if(selection){
  const left=selection.offsetLeft,right=left+selection.offsetWidth
  if(left<port.scrollLeft)port.scrollLeft=Math.max(0,left-24)
  if(right>port.scrollLeft+port.clientWidth)port.scrollLeft=right-port.clientWidth+24
 }
}
// Backward edges run below the row and long forward edges above.
function connectMemory(){
 const row=$('#memoryRow')
 if(!row||workActive!=='pointer')return
 const s=workState(),info=pointerStatus(s),cards=[...row.querySelectorAll('.memCard')]
 const points=cards.map(b=>({x:b.offsetLeft,y:b.offsetTop,w:b.offsetWidth,h:b.offsetHeight}))
 const marks=['#198667','#be7027','#ce4949']
 const defs=marks.map((col,i)=>`<marker id="ma${i}" markerWidth="9" markerHeight="9" refX="7.8" refY="4.5" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L9 4.5L0 9Z" fill="${col}"/></marker>`).join('')
 const links=s.nodes.map((n,i)=>{
  if(!n.next)return ''
  const j=s.nodes.findIndex(t=>t.address===n.next),a=points[i],b=points[j]
  const style=info.loops.has(n.address)?2:info.lost.includes(n.address)?1:0
  let d
  if(j===i+1){
   d='M'+(a.x+a.w)+' '+(a.y+a.h*.64)+' H'+(b.x-4)
  }else if(j===i){
   const size=Math.min(72,a.w*.5)
   d=`M${a.x+a.w*.75} ${a.y+a.h} c0 48 -${size} 48 -${size} 3`
  }else{
   const top=i<j,y=top?a.y:a.y+a.h,step=top?-1:1
   const x=a.x+a.w*.8,t=b.x+b.w*(top ? .82 : .22)
   const height=step*(top?Math.min(a.y-5,38+6*(i%4)):22+5*(i%5))
   const turn=Math.sign(t-x)*12
   d=`M${x} ${y} V${y+height-12*step} q0 ${12*step} ${turn} ${12*step} H${t-turn} q${turn} 0 ${turn} ${-12*step} V${y+3*step}`
  }
  return `<path d="${d}" fill="none" stroke="${marks[style]}" stroke-width="2" marker-end="url(#ma${style})"/>`
 }).join('')
 $('#wires').innerHTML='<defs>'+defs+'</defs>'+links
}
window.addEventListener('resize',connectMemory)
function selectPointerUI(id){
 pointerUI.create=false;pointerUI.byP=id==='p'
 pointerUI.id=pointerUI.byP?nodeAt(workState(),workState().p).id:Number(id)
 drawPointerBench()
}
benchEl.addEventListener('change',e=>{
 if(workActive!=='pointer')return
 const v=e.target.value
 if(e.target.id==='pRegister')perform('p:'+v)
 if(e.target.id==='headRegister')perform('head:'+v)
 if(e.target.id==='nodeSource')selectPointerUI(v==='p'?v:nodeAt(workState(),+v).id)
})
benchEl.addEventListener('click',async e=>{
 if(workActive!=='pointer')return
 const card=e.target.closest('[data-card]'),cmd=e.target.closest('[data-ui]')?.dataset.ui
 if(card){selectPointerUI(card.dataset.card);return}
 if(!cmd)return
 if(cmd==='copy'){
  const b=e.target.closest('button'),code=$('#pointerCode').textContent
  try{await navigator.clipboard.writeText(code);b.textContent='已复制'}
  catch{
   const selection=window.getSelection(),range=document.createRange()
   range.selectNodeContents($('#pointerCode'));selection.removeAllRanges();selection.addRange(range)
   b.textContent='已选中'
  }
  return
 }
 if(cmd==='full'||cmd==='latest'){
  pointerUI.full=cmd==='full'
  $('#pointerCode').textContent=pointerCpp(pointerUI.full)
  for(const b of benchEl.querySelectorAll('.cppTabs button'))b.setAttribute('aria-pressed',String(b.dataset.ui===cmd))
  return
 }
 pointerUI.create=cmd==='create';drawPointerBench()
 if(pointerUI.create){$('#nodeAddress').focus();$('#nodeAddress').select()}
})
let memoryDrag=null
benchEl.addEventListener('pointerdown',e=>{
 const b=e.target.closest('.memCard')
 if(!b||!e.isPrimary||e.button!==0)return
 const start=[...$('#memoryRow').querySelectorAll('.memCard')].indexOf(b)
 memoryDrag={b,start,to:start,x:e.clientX,y:e.clientY,pointer:e.pointerId,active:false}
 b.setPointerCapture(e.pointerId)
})
benchEl.addEventListener('pointermove',e=>{
 const d=memoryDrag
 if(!d||d.pointer!==e.pointerId)return
 if(!d.active&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<6)return
 if(!d.active){
  d.active=true;d.b.classList.add('dragging')
  d.startScroll=$('#memoryScroll').scrollLeft
 }
 const port=$('#memoryScroll'),rect=port.getBoundingClientRect()
 if(e.clientX>rect.right-32)port.scrollLeft+=15
 if(e.clientX<rect.left+32)port.scrollLeft-=15
 const gap=parseFloat(getComputedStyle($('#memoryRow')).columnGap)
 const dx=e.clientX-d.x+port.scrollLeft-d.startScroll
 const cards=[...port.querySelectorAll('.memCard')],stride=d.b.offsetWidth+gap
 d.to=Math.max(0,Math.min(cards.length-1,d.start+Math.round(dx/stride)))
 cards.forEach((card,i)=>{
  const shift=i===d.start?dx:i>d.start&&i<=d.to?-stride:i<d.start&&i>=d.to?stride:0
  card.style.transform='translateX('+shift+'px)'
 })
})
function finishMemoryDrag(e){
 const d=memoryDrag
 if(!d||d.pointer!==e.pointerId)return
 memoryDrag=null
 if(!d.active)return
 d.b.classList.remove('dragging')
 for(const card of benchEl.querySelectorAll('.memCard'))card.style.transform=''
 if(e.type!=='pointerup'||d.start===d.to)return
 reorderMemory(d.b.dataset.card,d.to)
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])benchEl.addEventListener(type,finishMemoryDrag)
benchEl.addEventListener('keydown',e=>{
 const b=e.target.closest('.memCard')
 if(!b||!['ArrowLeft','ArrowRight'].includes(e.key))return
 e.preventDefault()
 const id=Number(b.dataset.card),i=workState().nodes.findIndex(n=>n.id===id)
 const to=i+(e.key==='ArrowLeft'?-1:1)
 if(to<0||to>=workState().nodes.length)return
 reorderMemory(id,to)
 benchEl.querySelector('[data-card="'+id+'"]').focus()
})
