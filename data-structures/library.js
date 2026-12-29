// Only restore validated inputs. Frames and HTML are always regenerated locally.
function readSaved(name){
 try{const a=JSON.parse(localStorage.getItem('dics.'+name));return Array.isArray(a)?a:[]}catch{return []}
}
function saveLocal(name,a){
 try{localStorage.setItem('dics.'+name,JSON.stringify(a));return true}catch{return false}
}
const libraryCatalog={...catalog,pointerLab:['指针实验室'],treeLab:['树实验室']}
let bookmarks=readSaved('favorites').filter(x=>typeof x==='string'&&Object.hasOwn(libraryCatalog,x))
let recent=readSaved('recent').filter(x=>typeof x==='string'&&x.length<5000&&Object.hasOwn(libraryCatalog,x.split('?')[0]))
function replayKey(){
 if(key==='circular'||standalonePage())return key
 const qs=new URLSearchParams()
 if(isWalk()){
  qs.set('n',net.n);qs.set('edges',edgeText(net));qs.set('start',net.start)
  if(net.directed)qs.set('directed',1)
  if(net.desc)qs.set('desc',1)
  if(net.numbers)qs.set('ids',1)
  qs.set('xy',net.coords.flat().map(x=>x.toFixed(2)).join(','))
 }else qs.set('data',isTreeWalk()?treeRaw:Array.isArray(data)?data.join(','):data)
 if(['binary','linear'].includes(key))qs.set('target',target)
 if(key==='insert')qs.set('method',insertMode)
 if(frames.some(f=>f.allowed))qs.set('path',frames.flatMap((f,i)=>f.allowed?[i+'-'+f.answer]:[]).join(','))
 if(independent())qs.set('solo',1)
 qs.set('step',pos)
 return key+'?'+qs
}
function refreshLibrary(){
 const on=bookmarks.includes(key)
 $('#star').setAttribute('aria-pressed',String(on))
 $('#star').title=on?'取消收藏':'收藏当前实验'
 $('#share').hidden=key==='circular'||editing
 const hash=replayKey()
 recent=[hash,...recent.filter(item=>item.split('?')[0]!==key)].slice(0,12)
 saveLocal('recent',recent)
}
function restoreInput(query){
 const qs=new URLSearchParams(query),raw=qs.get('data')||''
 requireInput(query.length<=4000&&raw.length<=110,'数据长度超限。')
 difficulty=qs.has('solo')?'solo':'guided'
 if(isWalk()){
  const g=buildGraph(Number(qs.get('n')),qs.get('edges')||'',qs.has('directed'),Number(qs.get('start')),qs.has('desc'),qs.has('ids'))
  requireInput(Number.isInteger(g.start),'起点必须是整数。')
  const xy=(qs.get('xy')||'').split(',').map(Number)
  if(xy.length===2*g.n&&xy.every(v=>v>=5&&v<=95))g.coords=indices(g.n).map(i=>xy.slice(i*2,i*2+2))
  setShape(g,false)
 }else if(isTreeWalk())setShape(raw,false)
 else if(labs[key]){
  const answers={}
  for(const pair of (qs.get('path')||'').split(',')){
   if(!/^\d{1,3}-\d{1,2}$/.test(pair))continue
   const [i,v]=pair.split('-').map(Number);answers[i]=v
  }
  const plan=trace(key,raw,answers)
  data=raw;frames=plan
 }else{
  const a=nums(raw,3,12)
  if(key==='binary')a.sort((a,b)=>a-b)
  if(['binary','linear'].includes(key))target=nums(qs.get('target')||String(a[2]),1,1)[0]
  if(key==='insert')insertMode=['shift','sentinel'].includes(qs.get('method'))?qs.get('method'):'swap'
  data=a;reset()
 }
 const step=Number(qs.get('step'))
 go(Number.isInteger(step)?step:0)
}
function readRoute(first=false){
 const hash=location.hash.slice(1),split=hash.indexOf('?')
 const id=(split<0?hash:hash.slice(0,split))||'bubble'
 if(id==='pointerLab'||id==='treeLab'){
  openStudio(id,new URLSearchParams(hash.slice(split+1)).get('tree'));return
 }
 if(!Object.hasOwn(catalog,id)){if(first){directory();init()}return}
 if(!first&&key===id&&split<0&&!workActive)return
 key=id;open=group();$('#query').value='';directory()
 autoMode=false;stop()
 if(split<0||key==='circular'){init();return}
 if(hash.slice(split+1)==='mode=free'&&benchKey()){init();openFree(benchKey(),true);return}
 leaveWorkbench();editing=false;editLog=[];sourceNode=null
 try{restoreInput(hash.slice(split+1))}catch{
  init()
  if($('#feedback'))$('#feedback').textContent='链接中的数据无效，已载入默认示例。'
 }
}
function setupLibrary(){
 $('#star').onclick=()=>{
  bookmarks=bookmarks.includes(key)?bookmarks.filter(x=>x!==key):[key,...bookmarks]
  saveLocal('favorites',bookmarks);refreshLibrary()
 }
 $('#share').onclick=()=>{
  stop();draw()
  const link=location.href.split('#')[0]+'#'+replayKey()
  const local=location.protocol==='file:'
  $('h2').textContent=local?'保存本地练习进度':'分享实验进度'
  $('#apply').hidden=true
  $('#body').innerHTML='<p>'+(local?'这是本机文件地址，只能在相同文件路径下打开。上线后可复制网站链接。':'链接包含输入数据和当前步骤，发送前请检查内容。')+'</p><input readonly id="shareLink" aria-label="进度链接"><button type="button" id="copyLink">复制链接</button>'
  $('#shareLink').value=link
  $('#copyLink').onclick=async()=>{
   try{await navigator.clipboard.writeText(link);$('#copyLink').textContent='已复制'}
   catch{$('#shareLink').select();$('#copyLink').textContent='已选中，请手动复制'}
  }
  modal.showModal()
 }
 $('#library').onclick=()=>{
  stop();draw()
  $('h2').textContent='学习记录'
  $('#apply').hidden=true
  const list=items=>items.map((hash,i)=>{
   const k=hash.split('?')[0],step=Number(new URLSearchParams(hash.split('?')[1]).get('step'))
   return '<button type="button" data-open="'+(items===recent?'r':'b')+i+'">'+libraryCatalog[k][0]+(step>0?' · 第 '+step+' 步':'')+'</button>'
  }).join('')||'<small>暂无记录</small>'
  $('#body').innerHTML='<p>收藏的实验</p>'+list(bookmarks)+'<p>最近练习 · 仅保存在此浏览器</p>'+list(recent)+'<p>记录保存步骤回放的输入和进度。循环队列及自由操作只记录实验入口。</p>'
  $('#body').onclick=e=>{
   const code=e.target.closest('[data-open]')?.dataset.open
   if(!code)return
   const hash=(code[0]==='r'?recent:bookmarks)[+code.slice(1)]
   modal.close();document.body.classList.remove('show')
   if(location.hash.slice(1)===hash)readRoute(true)
   else location.hash=hash
  }
  modal.showModal()
 }
}
