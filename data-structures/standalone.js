// Separate destinations for the editable models. Keep histories while moving between labs.
const treeTabs={binaryTree:'普通二叉树',bst:'二叉排序树',avl:'AVL 树',btree:'B 树'}
const independentStudios=[
 ['pointerLab','指针实验室','waypoints','pointer 链表 地址 next 指针'],
 ['treeLab','树实验室','network','binary tree bst avl b树 二叉树 平衡树']
]
const studioSessions=new Map()
const standalonePage=()=>key==='pointerLab'||key==='treeLab'
const studioLesson=id=>({pointer:'linkInsert',binaryTree:'mid',bst:'bst',avl:'avl',btree:'btree'})[id]
function standaloneDirectory(q){
 const links=independentStudios.filter(([,name,,terms])=>(name+terms).includes(q))
 $('#labLinks').innerHTML=links.length?'<h4>自由实验</h4>'+links.map(([id,title,ic])=>
  '<a href="#'+id+'" '+(key===id?'aria-current="page"':'')+'>'+icon(ic)+title+'</a>').join(''):''
}
function stashStudio(){
 if(!workActive)return
 studioSessions.set(workActive,{history:workHistory,index:workIndex,value:workValue,selection:workSelection})
}
function openFree(id,replace=false){
 if(id!=='pointer'&&!Object.hasOwn(treeTabs,id)){enterBench(id);return}
 const hash=id==='pointer'?'pointerLab':'treeLab?tree='+id
 if(replace){location.replace('#'+hash);return}
 location.hash=hash
}
function openStudio(page,tab){
 stop();leaveWorkbench()
 key=page;open=-1;editing=false;autoMode=false;difficulty='guided'
 const ptr=page==='pointerLab'
 const id=ptr?'pointer':Object.hasOwn(treeTabs,tab)?tab:'binaryTree'
 document.body.classList.remove('show','heap','circular','extra','editing','independent','focus')
 document.body.classList.add('standalone','working')
 document.body.classList.toggle('pointerPage',ptr)
 $('#query').value='';directory()
 $('#crumb').innerHTML='自由实验 '+icon('chevron-right')+(ptr?'链表':'树与二叉树')
 $('h1').innerHTML=ptr?'指针实验室 <span>Pointer Lab</span>':'树实验室 <span>Tree Lab</span>'
 if(!ptr){
  $('#workbench').insertAdjacentHTML('beforebegin','<div id="studioTabs">'+Object.entries(treeTabs).map(([k,title])=>
   '<a href="#treeLab?tree='+k+'" '+(k===id?'aria-current="page"':'')+'>'+title+'</a>').join('')+'</div>')
 }
 const session=studioSessions.get(id)
 if(session){
  workActive=id;workHistory=session.history;workIndex=session.index;workValue=session.value;workSelection=session.selection
  $('#workbench').hidden=false;drawBench()
 }else enterBench(id)
 refreshLibrary();icons()
 window.scrollTo(0,0)
}
function showStudioHelp(){
 $('h2').textContent=key==='pointerLab'?'使用指针实验室':'使用树实验室'
 $('#apply').hidden=true
 $('#body').innerHTML=key==='pointerLab'?
  '<p>点击结点，或在操作区按地址选择结点。可以修改它的模拟地址、值和 next，地址不能重复。修改地址时，仍指向同一结点的指针会一起更新。</p><p>head 决定从哪里开始遍历。p 是独立的工作指针。可以指定它的地址、让它回到 head，或执行 p = p->next。选择 p 作为操作对象时，修改的是它所指的结点。</p><p>拖动卡片改变摆放顺序，不会改写 next。也可以聚焦卡片后按左右方向键。代码中的 mem 把模拟地址映射到实际的 C++ 结点。</p>':
  '<p>选择树的类型，再点击结点或输入关键字。普通二叉树能直接添加孩子，修改结点并删除子树。AVL 树可选择手动旋转或自动平衡。三阶 B 树下溢时，可以选择借位或合并。</p><p>切换树形时，各自保留当前页中的操作历史，刷新后重新开始。</p>'
 modal.showModal()
}
workModels.binaryTree={
 title:'普通二叉树 · 结构编辑',value:'H',
 init:()=>({raw:'A B C D null E F null G',chosen:0,msg:'选择一个结点，输入新值后添加孩子或修改结点。'}),
 draw(s){
  const tree=parseTree(s.raw),p=tree.nodes[s.chosen]
  return drawTree(tree.nodes[0],[p],[],true)+workMsg('已选 '+p.v+'　·　'+s.msg)+
   '<div class="workTools"><input aria-label="新结点值" id="treeValue" maxlength="2" value="'+workValue+'">'+
   actionBtn('l','加左孩子',true,!!p.l)+actionBtn('r','加右孩子',true,!!p.r)+actionBtn('v','改值')+
   actionBtn('remove','删子树',false,!s.chosen)+actionBtn('root','只留根结点')+'</div>'+
   '<div class="workTools"><input class="wideField" aria-label="层序数据" id="treeRaw" maxlength="110" value="'+s.raw+'">'+actionBtn('load','按层创建')+'</div>'+
   note('层序输入中用 null 表示空孩子。树高 '+tree.depth+'，共 '+tree.nodes.length+' 个结点。')
 },
 act(s,op){
  const tree=parseTree(s.raw),p=tree.nodes[s.chosen]
  if(op.startsWith('pick:')){s.chosen=Number(op.slice(5));s.msg='可以编辑所选结点。';return}
  if(op==='load'){s.raw=treeText(parseTree($('#treeRaw').value).nodes[0]);s.chosen=0;s.msg='已按层创建。';return}
  if(op==='root'){s.raw=tree.nodes[0].v;s.chosen=0;s.msg='已保留根结点。';return}
  if(op==='remove'){
   requireInput(s.chosen,'不能删除根。')
   for(const parent of tree.nodes)for(const side of ['l','r'])if(parent[side]===p)delete parent[side]
   s.chosen=0;s.msg='已删除子树。'
  }else{
   const v=$('#treeValue').value.trim()
   requireInput(/^(?:[a-zA-Z]|\d{1,2})$/.test(v),'请输入单个字母或 0 到 99。')
   workValue=v
   if(op==='v')p.v=v
   else{requireInput(tree.nodes.length<12,'最多 12 个结点。');p[op]={v}}
   s.msg='已更新结点。'
  }
  s.raw=treeText(tree.nodes[0])
 }
}
benchEl.addEventListener('click',e=>{
 const b=e.target.closest('.labDot[data-i]')
 if(b&&workActive==='binaryTree')perform('pick:'+b.dataset.i)
})
document.querySelector('#labLinks').addEventListener('click',e=>{
 if(e.target.closest('a'))document.body.classList.remove('show')
})
