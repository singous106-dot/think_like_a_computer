const isWalk=()=>['bfs','dfs'].includes(key)
const isTreeWalk=()=>['pre','mid','post','level','thread'].includes(key)
const letters='ABCDEFGHIJKL'
const treeSamples={
 '普通二叉树':'A B C D null E F null G',
 '完全二叉树':'A B C D E F G H I',
 '满二叉树':'A B C D E F G',
 '左斜树':'A B null C null D null E',
 '右斜树':'A null B null C null D null E',
 '稀疏二叉树':'A B C null D null E F null G'
}
function randomTree(){
 const r={v:'A'},free=[[r,'l'],[r,'r']],n=5+Math.floor(Math.random()*6)
 for(let i=1;i<n;i++){
  const [p,k]=free.splice(Math.floor(Math.random()*free.length),1)[0]
  const c=p[k]={v:letters[i]}
  free.push([c,'l'],[c,'r'])
 }
 return treeText(r)
}
function circularLayout(n){
 return indices(n).map(i=>[50+42*Math.sin(i*2*Math.PI/n),50-40*Math.cos(i*2*Math.PI/n)])
}
function buildGraph(n,raw,directed=false,start=0,desc=false,numbers=false){
 requireInput(Number.isInteger(n)&&n>=2&&n<=12,'顶点数为 2 到 12。')
 requireInput(start>=0&&start<n,'起点需在图中。')
 const links=[],used=new Set()
 for(const pair of raw.trim().toUpperCase().split(/[,，\s]+/).filter(Boolean)){
  const [a,b]=[...pair].map(c=>letters.indexOf(c))
  requireInput(pair.length===2&&a>=0&&b>=0&&a<n&&b<n&&a!==b,'每条边用两个不同的顶点字母表示，例如 AB。')
  if(used.has(pair)||(!directed&&used.has(pair[1]+pair[0])))continue
  links.push([a,b]);used.add(pair)
 }
 return {n,links,start,directed,desc,numbers,coords:circularLayout(n)}
}
let treeRaw=treeSamples['普通二叉树'],treeModel=parseTree(treeRaw)
let net=buildGraph(7,'AB AC BD BE CF CG EF FG')
net.coords=[[50,12],[25,46],[75,46],[9,87],[36,87],[64,87],[91,87]]
let editing=false,sourceNode=null,editLog=[]
const edgeText=g=>g.links.map(([a,b])=>letters[a]+letters[b]).join(' ')
function newGraph(){
 const n=net.n===8?6:8,links=[]
 const pool=indices(n-1).map(i=>i+1)
 for(let i=pool.length-1;i>0;i--)swapAt(pool,i,Math.floor(Math.random()*(i+1)))
 pool.unshift(0)
 for(let i=1;i<n;i++)links.push(letters[pool[Math.floor(Math.random()*i)]]+letters[pool[i]])
 return buildGraph(n,links.join(' '),net.directed,0,net.desc,net.numbers)
}
function setShape(value,remember=true){
 const old=isWalk()?structuredClone(net):treeRaw
 if(isWalk()){net=value;data=[...letters.slice(0,net.n)]}
 else{
  const parsed=parseTree(value)
  if(key==='thread')requireInput(new Set(parsed.nodes.map(p=>p.v)).size===parsed.nodes.length,'线索化练习请使用不同的结点值。')
  treeRaw=value;treeModel=parsed
  data=labs[key]?value:parsed.nodes.map(p=>p.v)
 }
 if(remember)editLog.push(old)
 sourceNode=null;reset()
}
function startShape(random){
 editing=false;editLog=[]
 if(isWalk())setShape(random?newGraph():net,false)
 else{
  let raw=treeRaw
  if(random){
   raw=randomTree()
   if(JSON.stringify(parseTree(raw).kids)===JSON.stringify(treeModel.kids))raw=treeSamples[treeModel.depth===5?'满二叉树':'左斜树']
  }
  if(key==='thread'&&new Set(treeModel.nodes.map(p=>p.v)).size!==treeModel.nodes.length&&!random)raw=treeSamples['普通二叉树']
  setShape(raw,false)
 }
}
function shapeDialog(){
 $('h2').textContent=isWalk()?'设置图结构':'按层创建二叉树'
 $('#body').innerHTML=(isWalk()?
  '<div class="graphFields"><label>顶点数<input type="number" min="2" max="12" id="sizeG" value="'+net.n+'"></label><label>起点<input maxlength="1" id="startG" value="'+letters[net.start]+'"></label></div><p>边用字母对表示，如 AB BC。留空允许孤立顶点。</p>':
  '<p>按层输入字母或 0～99，每个非空结点依次提供左、右孩子。空位写 null，末尾空位可省略。</p><p>示例　A B C D null E F null G</p>')+
  '<input id="values" maxlength="420" aria-label="结构数据"><p id="error"></p>'
 $('#values').value=isWalk()?edgeText(net):treeRaw
}
function applyShape(){
 try{
  const raw=$('#values').value
  const value=isWalk()?buildGraph(+$('#sizeG').value,raw,net.directed,letters.indexOf($('#startG').value.toUpperCase()||'!'),net.desc,net.numbers):raw
  setShape(value);modal.close()
 }catch(e){$('#error').textContent=e.message}
}
const choices=(id,options,chosen)=>'<select id="'+id+'">'+options.map(([v,s])=>'<option value="'+v+'" '+(String(chosen)===String(v)?'selected':'')+'>'+s+'</option>').join('')+'</select>'
function shapeBar(){
 if(!isWalk()&&!isTreeWalk())return ''
 const g=isWalk()
 return (g?choices('direction',[[0,'无向图'],[1,'有向图']],+net.directed)+
  choices('originV',data.map((v,i)=>[i,'起点 '+v]),net.start)+
  choices('ordering',[[0,'邻点升序'],[1,'邻点降序']],+net.desc)+
  '<label><input id="nodeIds" type="checkbox" '+(net.numbers?'checked':'')+'> 编号</label>':
  choices('shapeType',[['','选择树形'],...Object.keys(treeSamples).map(s=>[s,s])],''))+
  (!autoMode?'<button id="build" class="'+(editing?'primary':'')+'">'+(editing?'完成编辑':g?'编辑边':'编辑结点')+'</button>':'')+
  (editLog.length?'<button id="undoEdit">撤销编辑</button>':'')+
  (editing&&!g?'<input id="nodeValue" maxlength="2" placeholder="值" aria-label="结点值"><button data-mutate="l">加左孩子</button><button data-mutate="r">加右孩子</button><button data-mutate="v">改值</button><button data-mutate="remove">删子树</button>':'')
}
function changeShape(id,value,el){
 if(id==='shapeType'&&value)setShape(treeSamples[value])
 if(id==='direction'||id==='originV'||id==='ordering'||id==='nodeIds'){
  const g=buildGraph(net.n,edgeText(net),id==='direction'?!!+value:net.directed,id==='originV'?+value:net.start,id==='ordering'?!!+value:net.desc,id==='nodeIds'?el.checked:net.numbers)
  g.coords=net.coords;setShape(g)
 }
}
function editTree(action){
 const {nodes}=parseTree(treeRaw),p=nodes[sourceNode]
 requireInput(p,'请先点击一个结点。')
 if(action==='remove'){
  requireInput(p.id,'不能移除整棵树，请用自定义数据更换根。')
  for(const parent of nodes)for(const k of ['l','r'])if(parent[k]===p)delete parent[k]
 }else{
  const v=$('#nodeValue').value.trim()
  requireInput(/^(?:[A-Za-z]|\d{1,2})$/.test(v),'请输入一个字母或 0～99。')
  if(action==='v')p.v=v
  else{requireInput(!p[action],'这个位置已有孩子。');p[action]={v}}
 }
 setShape(treeText(nodes[0]))
}
function editVertex(i){
 if(isWalk()&&sourceNode!=null&&sourceNode!==i){
  const a=sourceNode,g=structuredClone(net)
  const k=g.links.findIndex(([x,y])=>x===a&&y===i||!g.directed&&x===i&&y===a)
  if(k<0)g.links.push([a,i]);else g.links.splice(k,1)
  setShape(g);return
 }
 sourceNode=i===sourceNode?null:i
 const old=$('#nodeValue')?.value
 draw()
 if(old)$('#nodeValue').value=old
}
function paintEditor(){
 const el=$('#visual')
 el.inert=false;el.classList.add('pick')
 for(const b of el.querySelectorAll('.labTree .labDot')){
  b.disabled=false
  if(!b.dataset.i)b.dataset.i=treeModel.nodes.find(p=>p.v===b.textContent)?.id
 }
 for(const b of el.querySelectorAll('[data-i]'))b.classList.toggle('editingNode',+b.dataset.i===sourceNode)
 $('#prompt').innerHTML='<strong id="feedback">'+(isWalk()?'依次点击两个顶点添加或删除边，拖动顶点调整布局。':'选择结点，输入新值后添加孩子或修改结点，也可以删除子树。')+(sourceNode==null?'':' 已选 '+(isWalk()?data[sourceNode]:treeModel.nodes[sourceNode].v))+'</strong>'
 $('#buttons').innerHTML='<button class="primary" id="finishEdit">开始遍历</button>'
}
function graphArrows(){
 if(!isWalk()||!net.directed)return
 const svg=$('.network svg')
 svg.insertAdjacentHTML('afterbegin','<defs><marker id="headG" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="12" orient="auto" refX="11" refY="6"><path d="M0 0L12 6L0 12Z" fill="#488774"/></marker></defs>')
 const w=svg.clientWidth,h=svg.clientHeight,r=$('.vertex').offsetWidth/2+1
 Array.from(svg.querySelectorAll('line')).forEach((line,k)=>{
  const [a,b]=net.links[k],p=net.coords[a],q=net.coords[b]
  const dx=(q[0]-p[0])*w/100,dy=(q[1]-p[1])*h/100,len=Math.hypot(dx,dy)||1
  line.setAttribute('x2',q[0]*w/100-dx*r/len)
  line.setAttribute('y2',q[1]*h/100-dy*r/len)
  line.setAttribute('marker-end','url(#headG)')
 })
}
function setupDragging(){
 const root=$('#visual')
 let drag,block=false
 root.addEventListener('click',e=>{if(block){e.stopImmediatePropagation();block=false}},true)
 root.onpointerdown=e=>{
  block=false
  const b=e.target.closest('[data-i]')
  if(!editing||!isWalk()||!b)return
  drag={i:+b.dataset.i,x:e.clientX,y:e.clientY,box:$('.network').getBoundingClientRect(),start:structuredClone(net)}
 }
 root.onpointermove=e=>{
  if(!drag||!editing||!isWalk())return
  if(!block&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return
  block=true;root.setPointerCapture(e.pointerId)
  const {i,box}=drag
  const x=Math.min(92,Math.max(8,(e.clientX-box.left)/box.width*100)),y=Math.min(89,Math.max(11,(e.clientY-box.top)/box.height*100))
  if(net.coords.some(([u,v],j)=>i!==j&&Math.hypot((x-u)*box.width,(y-v)*box.height)<4400))return
  net.coords[i]=[x,y];renderView(frames[pos],false);graphArrows();paintEditor()
 }
 root.onpointerup=root.onpointercancel=()=>{if(drag&&block){editLog.push(drag.start);draw()}drag=null}
}
