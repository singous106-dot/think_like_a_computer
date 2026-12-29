// Interactive models own their state. Each successful mutation creates an undo point.
const workModels={}
let workActive='',workHistory=[],workIndex=0,workSelection=null,workValue=15
const workState=()=>workHistory[workIndex]
const actionBtn=(name,title,accent=false,disabled=false)=>'<button data-do="'+name+'" '+(disabled?'disabled':'')+' class="'+(accent?'primary':'')+'">'+title+'</button>'
const numberField=()=>'<input id="workValue" aria-label="关键字" type="number" min="1" max="99" value="'+workValue+'">'
const workMsg=(msg,bad=false)=>'<div class="workMsg '+(bad?'warning':'')+'">'+msg+'</div>'
const workCode=code=>'<pre class="workCode">'+code.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')+'</pre>'
function workNumber(){
 const v=Number(workValue)
 requireInput(Number.isInteger(v)&&v>=1&&v<=99,'请输入 1 到 99 的整数。')
 return v
}
function leaveWorkbench(){
 if(document.body.classList.contains('standalone')){
  stashStudio()
  document.body.classList.remove('standalone','pointerPage')
  $('#studioTabs')?.remove()
  $('#workbench').innerHTML=''
 }
 workActive='';$('#workbench').hidden=true
 document.body.classList.remove('working')
}
function enterBench(id){
 stop();editing=false;autoMode=false;workSelection=null
 workActive=id;workIndex=0;workValue=workModels[id].value??15
 workHistory=[workModels[id].init()]
 document.body.classList.add('working')
 $('#workbench').hidden=false;drawBench()
}
function drawBench(){
 if(workActive==='pointer'){drawPointerBench();return}
 const model=workModels[workActive],s=workState()
 const history=model.static?'':actionBtn('undo','撤销',false,!workIndex)+actionBtn('redo','重做',false,workIndex+1>=workHistory.length)
 $('#workbench').innerHTML='<div class="workHead"><strong>'+model.title+'</strong>'+history+actionBtn('restart','重新开始')+actionBtn('exit',standalonePage()?'对应练习':'返回练习')+'</div>'+
  '<div class="workBody">'+model.draw(s)+'</div><div id="workError" role="alert"></div>'
}
function perform(action){
 try{
  if(action==='exit'){
   if(standalonePage()){location.hash=studioLesson(workActive);return}
   leaveWorkbench();draw();return
  }
  if(action==='restart'){
   if(workActive==='pointer'){pointerUI=initialPointerUI()}
   enterBench(workActive);return
  }
  if(action==='undo'||action==='redo'){
   workIndex=Math.max(0,Math.min(workHistory.length-1,workIndex+(action==='undo'?-1:1)))
  }else{
   const model=workModels[workActive],s=structuredClone(workState())
   const result=model.act(s,action)
   if(result==='select'){drawBench();return}
   if(result==='stay')return
   if(model.static)workHistory[0]=s
   else{
    workHistory.length=workIndex+1;workHistory.push(s);workIndex++
   }
  }
  workSelection=null;drawBench()
 }catch(e){
  if(!(e instanceof RangeError))throw e
  $('#workError').textContent=e.message
 }
}
const benchEl=document.querySelector('#workbench')
benchEl.addEventListener('input',e=>{if(e.target.id==='workValue')workValue=e.target.value})
benchEl.onclick=e=>{
 const b=e.target.closest('[data-do]')
 if(b)perform(b.dataset.do)
}
for(const stack of [true,false]){
 const put=stack?'入栈':'入队',take=stack?'出栈':'出队'
 workModels[stack?'stack':'queue']={
  title:stack?'自由操作 · 顺序栈':'自由操作 · 顺序队列',
  init(){
   const a=(Array.isArray(data)?data:nums(data)).slice()
   return {a,front:0,capacity:Math.max(8,a.length+2),out:[],msg:'可以交替'+put+'、'+take+'，撤销后可尝试另一种操作。',log:''}
  },
  draw(s){
   const {a,front,capacity}=s
   return cap(stack?'top = '+(a.length-1):'front = '+front+'　rear = '+a.length)+
    cells('容量 '+capacity,indices(capacity).map(i=>a[i]),[stack?a.length-1:front],stack?[]:[a.length])+
    chain('取出顺序',s.out)+
    '<div class="workTools">'+numberField()+actionBtn('put',put,true)+actionBtn('take',take)+actionBtn('clear','清空')+'</div>'+
    workMsg(s.msg)+note('单次'+put+'、'+take+' 均为 O(1)。'+(stack?'从右端读写。':'普通顺序队列不能回绕。尝试让 rear 到达末端，再出队观察假溢出。'))+(s.log?workCode(s.log):'')
  },
  act(s,op){
   if(op==='clear'){s.a=[];s.front=0;s.out=[];s.log=stack?'top = -1;':'front = rear = 0;';s.msg='已清空。';return}
   if(op==='put'){
    requireInput(s.a.length<s.capacity,stack?'栈满，无法继续入栈。':s.front?'假溢出。前面有空格，但 rear 已经到达数组末尾。':'队列已满。')
    const v=workNumber();s.a.push(v);s.msg=v+' 已'+put+'。';s.log=stack?'a[++top] = x;':'a[rear++] = x;'
   }else{
    requireInput(s.front<s.a.length,'结构已空，无法'+take+'。')
    const v=stack?s.a.pop():s.a[s.front]
    if(!stack)s.a[s.front++]=null
    s.out.push(v);s.msg='取出 '+v+'。';s.log=stack?'x = a[top--];':'x = a[front++];'
   }
  }
 }
}
