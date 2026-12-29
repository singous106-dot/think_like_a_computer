// Exercises share the existing timeline. Store each drawing before mutating the model.
const labs=Object.create(null)
groups.splice(0,0,chapter('intro','绪论','chart-no-axes-combined'))
groups.splice(groups.findIndex(g=>g.id==='tree'),0,chapter('string','串','text-cursor-input'))
groups.find(g=>g.id==='stack')[0]='栈、队列与数组'
// Keep related exercises side by side, even when registered by different files.
const lessonOrder={
 intro:'',
 list:'listInsert listDelete reverse headInsert tailInsert linkInsert linkDelete linkReverse doubleInsert doubleDelete ringList',
 stack:'push stack brackets postfix evaluate enqueue queue circular rowMajor columnMajor symmetric lower upper band',
 string:'bf prefix next nextval kmp',
 tree:'pre mid post level thread huffman union',
 graph:'adjMatrix adjList bfs dfs prim kruskal dijkstra floyd topo critical',
 search:'linear binary block bst avl btree bplus hash',
 sort:'insert binaryInsert shell bubble quick select heap merge radix external'
}
for(const row of groups){
 const order=lessonOrder[row.id]=lessonOrder[row.id].split(' ')
 if(order.length)row.splice(2,row.length-2,...row.slice(2).sort((a,b)=>order.indexOf(a)-order.indexOf(b)))
}
function lab(id,ch,title,en,time,space,summary,more,examples,code,run,format=''){
 const row=groups.find(g=>g.id===ch),order=lessonOrder[ch]
 const rank=k=>order.includes(k)?order.indexOf(k):Infinity
 const before=row.findIndex((k,i)=>i>=2&&rank(k)>rank(id))
 if(before===-1)row.push(id)
 else row.splice(before,0,id)
 catalog[id]=[title,en,time,space]
 lessons[id]=[summary,more]
 cpp[id]=code
 labs[id]={examples,run,format}
}
function requireInput(valid,message){
 if(!valid)throw new RangeError(message)
}
function nums(raw,min=3,max=9,limit=99){
 const a=raw.trim().split(/[,，\s]+/).map(Number)
 requireInput(a.length>=min&&a.length<=max&&a.every(v=>Number.isInteger(v)&&v>0&&v<=limit),
  '请输入 '+(min===max?min:min+' 至 '+max)+' 个 1 到 '+limit+' 的整数。')
 return a
}
function safeText(raw,re,warning){requireInput(re.test(raw),warning);return raw}
const indices=n=>Array.from({length:n},(_,i)=>i)
const cap=s=>'<div class="labCaption">'+s+'</div>'
const note=s=>'<div class="labNote">'+s+'</div>'
function cells(name,values,hot=[],marked=[],pick=false,labels=null){
 return '<div class="labRow"><b>'+name+'</b><div class="labCells">'+values.map((v,i)=>
  '<button type="button" '+(pick?'data-i="'+i+'"':'disabled')+' class="'+(hot.includes(i)?'focusCell':marked.includes(i)?'markedCell':v==null?'blankCell':'')+'">'+
  (v??'·')+(labels===false?'':'<small>'+(labels?labels[i]:i)+'</small>')+'</button>').join('')+'</div></div>'
}
function chain(name,a,arrow='→'){
 return '<div class="labRow"><b>'+name+'</b><div class="chain">'+(a.length?a.map(v=>'<span>'+v+'</span>').join('<i>'+arrow+'</i>'):'空')+'</div></div>'
}
const swapAt=(a,i,j)=>{[a[i],a[j]]=[a[j],a[i]]}
function trace(id,raw,choices={}){
 const list=[]
 let reason=''
 function record(tag,board,prompt,options,answer,why){
  list.push({board,tag,prompt,options,answer,why,reason,active:[],fixed:[],seq:[],a:[],phase:'练习'})
  reason=why
 }
 const api={
  branch(tag,board,prompt,allowed,explain){
   const saved=choices[list.length]
   const answer=allowed.includes(saved)?saved:allowed[0]
   record(tag,board,prompt,[],answer,explain(answer))
   list.at(-1).allowed=allowed
   return answer
  },
  ask(tag,board,prompt,options,answer,why){record(tag,board,prompt,options,answer,why)},
  number(tag,board,prompt,value,why,delta=1){
   const choices=[value,value+delta,value>=delta?value-delta:value+delta*2]
   const idx=(value+list.length+1)%3
   swapAt(choices,0,idx)
   record(tag,board,prompt,choices.map(String),idx,why)
  },
  click(tag,board,prompt,index,why){record(tag,board,prompt,[],index,why)},
  finish(board,msg){record('',board,msg,[],null,'')}
 }
 labs[id].run(raw.trim(),api)
 requireInput(list.length>1,'请换一组能演示操作的数据。')
 return list
}
function labView(f){
 $('#legend').innerHTML='<span><em class="hot"></em>当前</span><span><em class="choice"></em>相关位置</span>'
 const el=$('#visual')
 el.dataset.kind='exercise'
 el.innerHTML=f.board
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  for(const v of el.querySelectorAll('.focusCell,.labDot.activeNode'))v.animate([{scale:.92},{scale:1}],{duration:210})
 }
}
function labDialog(){
 const ex=labs[key]
 $('#body').innerHTML='<p id="formatHint"></p><input required id="values" maxlength="110" aria-label="实验数据"><p id="error"></p>'
 $('#formatHint').textContent=ex.format||'输入 3 至 9 个 1 到 99 的整数，以空格分隔。'
 $('#values').value=data
}
function labApply(){
 try{
  const raw=$('#values').value.trim()
  requireInput(raw,'请输入实验数据。')
  const plan=trace(key,raw)
  data=raw;modal.close();reset()
 }catch(e){if(!(e instanceof RangeError))throw e;$('#error').textContent=e.message}
}
function labStats(f){
 const ex=labs[key]
 return [['步骤',pos+' / '+(frames.length-1)],['示例',ex.examples.includes(data)?ex.examples.indexOf(data)+1:'自定'],['状态',f.answer===null?'完成':autoMode?'演示':'练习']]
}
const baseExamples=['48 19 63 25 37 12','25 16 25 32 41','38 76 18 42 51 21 13']
