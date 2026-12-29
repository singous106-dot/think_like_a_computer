const aliases={avl:'平衡树 平衡二叉树 左右旋 右左旋',btree:'b树 b-tree 借位 合并',bplus:'b+树',linkInsert:'指针实验室 连线 断链 自环',bfs:'广搜 宽搜 图编辑',dfs:'深搜 图编辑',insert:'哨兵 暂存 后移',kmp:'串匹配 模式匹配',dijkstra:'迪杰斯特拉',prim:'普里姆',kruskal:'克鲁斯卡尔'}
let difficulty='guided',insertMode='swap'
const independent=()=>difficulty==='solo'&&!autoMode&&!editing
const variantActive=()=>key==='insert'&&insertMode!=='swap'
const benchKey=()=>({
 linkInsert:'pointer',linkDelete:'pointer',headInsert:'pointer',tailInsert:'pointer',linkReverse:'pointer',
 stack:'stack',push:'stack',queue:'queue',enqueue:'queue',bst:'bst',avl:'avl',btree:'btree'
})[key]
function settingsBar(){
 const manual=!autoMode&&key!=='circular'
 const chip=(id,label,on)=>'<button id="'+id+'" aria-pressed="'+!!on+'">'+label+'</button>'
 const modes=manual&&!editing?'<div class="studyModes">'+chip('guided','引导学习',!independent())+chip('solo','独立练习',independent())+
 (examAvailable()?chip('exam','考研挑战',false):'')+'</div>':''
 $('#settings').innerHTML=modes+(manual&&benchKey()?'<button id="free" class="portal">'+icon('blocks')+(benchKey()==='pointer'?'打开指针实验室':treeTabs[benchKey()]?'打开树实验室':'自由操作')+'</button>':'')+
 (['dijkstra','kruskal','prim','critical'].includes(key)?'<button id="oneWeight" class="portal">修改边权</button>':'')+
 (key==='insert'?choices('method',[['swap','相邻交换法'],['shift','暂存后移法'],['sentinel','带哨兵法']],insertMode):'')+shapeBar()+
 (manual&&key==='quick'?'<button id="partition" class="portal">划分与递归树</button>':'')+
 (manual&&['kmp','bf','next','nextval','prefix'].includes(key)?'<button id="compareText" class="portal">BF 与 KMP 对照</button>':'')
 document.body.classList.toggle('editing',editing)
 document.body.classList.toggle('independent',independent())
}
function setupPractice(){
 $('#settings').onclick=e=>{
  const b=e.target.closest('button');if(!b)return
  try{
   if(b.id==='free'){openFree(benchKey());return}
   if(b.id==='exam'||b.id==='partition'||b.id==='compareText'){enterBench(b.id);return}
   if(b.id==='oneWeight'){
    stop();draw()
    $('h2').textContent='修改边权并重新推演'
    const a=nums(data,8,8)
    $('#body').innerHTML='<div class="weights">'+links408.map(([u,v],i)=>'<label>'+u+(key==='critical'?' → ':' — ')+v+'<input type="number" required min="1" max="99" value="'+a[i]+'"></label>').join('')+'</div><input id="values" type="hidden" value="'+a.join(' ')+'"><p id="error"></p>'
    $('.weights').oninput=()=>$('#values').value=[...document.querySelectorAll('.weights input')].map(el=>el.value).join(' ')
    $('#apply').hidden=false;modal.showModal();return
   }
   if(b.id==='build'){editing=!editing;sourceNode=null;goStart();return}
   if(b.id==='undoEdit'){setShape(editLog.pop(),false);return}
   if(b.dataset.mutate){editTree(b.dataset.mutate);return}
   difficulty=b.id;draw()
  }catch(err){$('#feedback').textContent=err.message}
 }
 $('#settings').onchange=e=>{
  const {id,value}=e.target
  if(id==='method'){insertMode=value;reset();return}
  if(id!=='nodeValue')changeShape(id,value,e.target)
 }
}
function goStart(){stop();pos=0;draw()}
function updatePractice(f,done){
 if(['stack','queue','push','enqueue'].includes(key))$('#complex').innerHTML='单次操作 <b>O(1)</b>　处理全部元素 <b>O(n)</b><br>辅助空间 <b>O(1)</b>，不含输出'
 if(isWalk()){
  $('#complex').innerHTML='本例使用邻接表 <b>O(V + E)</b><br>邻接矩阵 <b>O(V²)</b>　辅助空间 <b>O(V)</b><br>不含构建与排列邻接表的开销。'
  $('#stats div').firstChild.textContent='顶点访问顺序'
 }
 if(key==='insert'){
  if(variantActive()){
   $('#complex').innerHTML+=' <br>暂存、后移和写回各计一次移动。'+(insertMode==='sentinel'?'与哨兵比较计入关键字比较次数。':'')
   $('#intro summary span').textContent=insertMode==='sentinel'?'下标从 1 开始，A[0] 暂存待插入元素并阻止越界。':'先暂存待插入元素，再逐个后移更大的元素。'
   $('#intro p').textContent='遇到相等关键字时停止，插入在相等项后面，保持原来的相对次序。绿色标出当前比较位置。'
  }else{
   $('#intro summary span').textContent=lessons.insert[0];$('#intro p').textContent=lessons.insert[1]
   $('#complex').innerHTML+='<br>相邻交换一次按三次关键字移动计算。累计移动 '+3*f.swaps+' 次。'
  }
 }
 if(!independent()||done)return
 if(key==='select'&&f.stage==='compare')$('#message').textContent='比较候选值与扫描项，是否更新？'
 const simple={
  stack:'依次完成出栈。',queue:'依次完成出队。',merge:'选择下一项写入结果区。',reverse:'完成本轮对称交换。',
  heap:f.extract?'完成本轮取出最大值。':f.stage==='ready'?'建堆阶段结束。':'调整当前子树，父结点下标为 '+f.parent+'。',
  select:f.stage==='seed'?'选择初始候选。':f.stage==='place'?'完成本轮归位。':null
 }
 if(simple[key]&&!(key==='merge'&&f.options.length))$('#message').textContent=simple[key]
 if(isTreeWalk()||isWalk())$('#message').textContent=key==='thread'?f.prompt:'选择下一个访问对象。'
 if(isWalk())$('#visual .caption').textContent=f.rule
 if(['pre','mid','post'].includes(key))$('#visual .caption').textContent='已访问 '+pos+' 个结点'
 if(!f.options.length){
  $('#visual').querySelectorAll('.vertex.hot,.unit.hot,.unit.choice,.labDot.activeNode,.seed,.candidate,line.on').forEach(el=>el.classList.remove('hot','choice','activeNode','seed','candidate','on'))
  if(key==='select')for(const el of document.querySelectorAll('#visual .selCol:not(.locked) strong'))el.textContent=''
  if(key==='dfs'||key==='bfs')for(const el of document.querySelectorAll('.network .vertex.choice'))el.classList.remove('choice')
  if(key==='level'||key==='thread')for(const el of document.querySelectorAll('#visual .labRow'))el.hidden=true
  if(key==='level'||key==='thread'||key==='ringList'||key==='union')$('#visual').querySelectorAll('.nearNode,.focusCell').forEach(el=>el.classList.remove('nearNode','focusCell'))
 }
 $('#feedback').textContent=''
}
function insertCpp(sentinel){
 const temp=sentinel?'a[0]':'temp'
 return `// ${sentinel?'数组下标 1..n，另留 a[0] 作为哨兵':'数组下标 0..n-1'}
void insertSort(int a[], int n) {
    for (int i = ${sentinel?'2; i <= n':'1; i < n'}; ++i) {
        ${sentinel?'a[0]':'int temp'} = a[i];@save
        int j = i - 1;
        while (${sentinel?'':'j >= 0 && '}a[j] > ${temp}) {@test
            a[j+1] = a[j];@shift
            --j;
        }
        a[j+1] = ${temp};@write
    }
}`
}
function insertionSteps(input,sentinel){
 const a=[...input],out=[],label=sentinel?'A[0]':'temp',base=+sentinel
 let comp=0,moves=0,reason='',x=null
 function add(tag,i,j,prompt,options,answer,why){
  const board=cap(label+' = '+(x??'空')+(tag?'　i = '+(i+base)+'　j = '+(j+base):''))+
   cells('有序前缀用蓝色表示',a,[j],indices(i),false,a.map((_,k)=>k+base))+
   note('比较 '+comp+' 次　移动 '+moves+' 次'+(sentinel&&j<0&&tag?'　正在比较哨兵':''))
  out.push({board,tag,a:a.slice(),prompt,options,answer,why,reason,comp,moves,round:i,phase:'插入',fixed:[],active:[],seq:[]})
  reason=why
 }
 for(let i=1;i<a.length;i++){
  let j=i-1
  add('save',i,j,'怎样保留本轮待插入的值？',['暂存 '+a[i],'直接覆盖'],0,'先保存 '+a[i]+'，为前面的元素腾出空位。')
  x=a[i];a[i]=null;moves++
  while(j>=0||sentinel){
   const v=j<0?x:a[j],shift=v>x
   add('test',i,j,'比较 '+v+' 与 '+x+'，是否后移？',['继续后移','停止比较'],+!shift,shift?'左侧元素更大，向后移一格。':'遇到不大于暂存值的元素，停止移动。')
   comp++
   if(!shift)break
   a[j+1]=a[j];a[j--]=null;moves++
  }
  add('write',i,j,'写回哪个下标？',['下标 '+(j+base),'下标 '+(j+1+base)],1,'写入 j + 1 的空位。')
  a[j+1]=x;moves++
 }
 add('',a.length,-1,'插入完成。',[],null,'')
 return out
}
