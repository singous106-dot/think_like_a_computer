// Match each visible element to its previous position, even when values repeat.
function positions(){
 const map=new Map()
 for(const el of $$('#visual [data-token]'))map.set(el.dataset.token,el.getBoundingClientRect())
 map.set('last',frames[previous.pos].answer)
 map.set('forward',pos>previous.pos)
 return map
}
function animateView(before,f){
 if(!before||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const items=[...$$('#visual [data-token]')].map(el=>[el,el.getBoundingClientRect()])
 for(const [el,to] of items){
  let from=before.get(el.dataset.token)
  if(!from&&key==='bfs'&&el.dataset.token.startsWith('path'))from=before.get('node'+el.dataset.token.slice(4))
  if(!from&&el.dataset.token.startsWith('visit'))from=before.get('node'+before.get('last'))
  if(!from)continue
  const x=from.left-to.left+(from.width-to.width)/2,y=from.top-to.top+(from.height-to.height)/2
  if(Math.abs(x)+Math.abs(y)<1)continue
  el.animate([{translate:x+'px '+y+'px'},{translate:x/2+'px '+(y/2+(x>0?-9:6))+'px'},{translate:'0px 0px'}],
    {duration:350,easing:'ease-in-out'})
 }
 if(before.get('forward')&&f.trail?.length){
  const duration=Math.min(170, (timer?360:650)/f.trail.length)
  f.trail.forEach((i,t)=>{
   const node=$('.network [data-i="'+i+'"]')
   const last=t?f.trail[t-1]:before.get('last')
   const line=$('[data-edge="'+Math.min(last,i)+'-'+Math.max(last,i)+'"]')
   line?.animate([{stroke:'#1764cb',strokeWidth:5},{stroke:'#1764cb',strokeWidth:3}],{duration,delay:t*duration})
   node?.animate([{boxShadow:'0 0 0 6px #4384df60'},{boxShadow:'0 0 0 1px #4384df00'}],{duration,delay:t*duration})
  })
 }
}
function renderView(f,done){
 const el=$('#visual'),n=data.length
 const has=i=>f.fixed.includes(i)
 const state=i=>has(i)?'settled':f.active.includes(i)?'hot':''
 const row=(content,cls='')=>'<div class="strip '+cls+'">'+content.join('')+'</div>'
 function tile(i,label,cls='',pointer='',token='',idx=true){
  const attrs=i===null?'disabled':'data-i="'+i+'"'
  return '<div class="unit '+cls+'">'+(pointer?'<span class="pointer">'+pointer+'</span>':'')+
   '<button '+attrs+(token?' data-token="'+token+'"':'')+'>'+label+'</button>'+(idx&&i!==null?'<small>'+i+'</small>':'')+'</div>'
 }
 function legend(...labels){
  $('#legend').innerHTML=labels.map(([c,v])=>'<span><em class="'+c+'"></em>'+v+'</span>').join('')
 }
 function stripLabel(label,values){
  return '<div class="rail"><strong>'+label+'</strong><div>'+values.join('')+'</div></div>'
 }
 const chip=(v,id='')=>'<span class="chip" '+(id?'data-token="'+id+'"':'')+'>'+v+'</span>'
 const base=['idle','待处理'],hot=['hot','当前'],choice=['choice','可选'],fixed=['settled','已归位']
 const network=tree()||graph(),heap=key==='heap'
 el.dataset.kind=key
 let html=''
 if(network||heap){
  const coords=graph()?net.coords:tree()?treeModel.coords:data.map((_,i)=>{
   const d=Math.floor(Math.log2(i+1)),width=2**d
   return [(i+1.5-width)*100/width,12+76*d/Math.floor(Math.log2(n))]
  })
  const links=graph()?net.links:tree()?treeModel.links:data.slice(1).map((_,i)=>[i>>1,i+1])
  const path=f.path||[],queue=f.queue||[]
  const style=i=>{
   if(has(i))return 'settled'
   if(heap)return f.active[0]===i?'hot':f.active.includes(i)?'choice':''
   if(key==='bfs')return queue[0]===i?'hot':queue.includes(i)?'choice':''
   return path.at(-1)===i?'hot':''
  }
  const lines=links.map(([i,j])=>{
   const active=heap?i===f.parent&&j<f.size:path.some((v,t)=>t&&[i,j].includes(v)&&[i,j].includes(path[t-1]))
   return '<line data-edge="'+i+'-'+j+'" class="'+(active?'on':heap&&j>=f.size?'off':'')+'" x1="'+coords[i][0]+'%" y1="'+coords[i][1]+'%" x2="'+coords[j][0]+'%" y2="'+coords[j][1]+'%"/>'
  }).join('')
  const nodes=coords.map(([x,y],i)=>'<div class="vertex '+style(i)+'" style="left:'+x+'%;top:'+y+'%"><button data-i="'+i+'" data-token="node'+f.ids[i]+'">'+f.a[i]+'</button>'+(!graph()||net.numbers?'<small>'+i+'</small>':'')+'</div>').join('')
  if(heap){
   if(done)legend(fixed)
   else if(f.stage==='ready')legend(['hot','堆顶最大值'],['idle','满足堆序'])
   else legend(['hot',f.extract?'堆顶':'当前父结点'],['choice',f.extract?'堆尾':'孩子'],...(f.stage==='sort'?[fixed]:[]))
   html='<div class="caption">'+(f.stage==='build'?'当前父结点 A['+f.parent+'] = '+f.a[f.parent]+'　·　'+(f.path.length===1?'从这里开始调整':'继续下沉'):done?'升序排列完成':f.phase+' · 堆内 '+f.size+' 项')+'</div>'
  }else{
   legend(['hot',key==='bfs'?'队首':'当前路径末端'],key==='bfs'?['choice','已发现']:['idle','未访问'],['settled','已访问'])
   html='<div class="caption">'+f.rule+'</div>'
  }
  html+='<div class="network '+(n>7?'deep':'')+'" '+(tree()?'style="height:'+Math.max(180,treeModel.depth*63)+'px"':'')+'><svg>'+lines+'</svg>'+nodes+'</div>'
  if(heap)html+=row(f.a.map((v,i)=>tile(i,v,style(i)+(i===f.size-1&&i<n-1?' boundary':''),'','cell'+f.ids[i])))
  else{
   const list=key==='bfs'?queue:path
   html+=stripLabel(key==='bfs'?'待访问队列':key==='dfs'?'递归栈':'当前路径',list.map(i=>chip(data[i],'path'+i)))
   html+=stripLabel('访问序列',f.seq.map((v,t)=>chip(v,key==='bfs'?'path'+f.fixed[t]:'visit'+t)))
  }
 }else if(key==='merge'){
  legend(['choice','段首可选'],['idle','待合并'],['hot','刚写入'])
  const mark=id=>data[id]+(data.indexOf(data[id])!==data.lastIndexOf(data[id])?'<sup>'+String.fromCharCode(65+id)+'</sup>':'')
  function run(start,end,p,name){
   const cells=[]
   for(let t=start;t<end;t++)cells.push(t<p?tile(null,'','hole'):tile(t,mark(f.ids[t]),t===p?'choice':'',t===p?'↓':'','item'+f.ids[t],false))
   return '<div class="run" style="flex:'+Math.max(end-start,1)+'"><b>'+name+'</b>'+(cells.length?row(cells):'空段')+'</div>'
  }
  html='<div class="caption">'+(f.phase||'合并完成')+' · 相等时左侧优先</div>'
  if(!done&&!f.passEnd)html+='<div class="runs">'+run(f.start,f.mid,f.i,'左段')+run(f.mid,f.end,f.j,'右段')+'</div>'
  html+='<div class="caption">结果区 · '+f.out.length+' / '+n+'</div>'+row(data.map((_,i)=>i<f.out.length?
    tile(null,mark(f.out[i]),(i===f.out.length-1?'hot':'written')+(f.passEnd&&(i+1)%(2*f.width)===0&&i<n-1?' divider':''),'','item'+f.out[i]):tile(null,'','hole')))
  if(new Set(data).size<n)html+='<div class="caption">字母代表原始位置，观察相同数字的先后顺序。</div>'
 }else if(key==='select'){
  const max=Math.max(...f.a)
  const start=f.stage==='seed',compare=f.stage==='compare'
  const locked=f.fixed.length
  legend(['locked','已归位'],['idle','未归位'],['candidate','当前最小'],['scanning','比较项'])
  const stage=start?'① 选初值':compare?'② 逐个比较':'③ 最小值归位'
  const instruction=start?'从下标 '+f.i+' 开始':compare?'已查看 '+(f.j-f.i)+' / '+(n-f.i)+' 项':'本轮已看完 '+(n-f.i)+' 项'
  html='<div class="selStep">'+(done?'全部归位':('第 '+f.round+' 轮　'+stage+'　'+instruction))+'</div>'
  html+='<div class="selectionBars">'+f.a.map((v,i)=>{
   const cur=i===f.m,scan=i===f.j,seed=start&&i===f.i
   const role=has(i)?'locked':cur?'candidate':scan?'scanning':seed?'seed':'idle'
   const label=has(i)?'✓':cur?'min':scan?'j':i===f.i?'i':''
   const hint=has(i)?'已归位':cur?'当前最小值':scan?'比较项':seed?'首项':'未归位'
   const allowed=!has(i)&&(!compare||cur||scan)
   return '<div class="selCol '+role+'"><strong>'+label+'</strong>'+
    '<button '+(!allowed?'disabled ':'')+'aria-label="下标 '+i+'，'+v+'，'+hint+'" data-i="'+i+'" data-token="bar'+f.ids[i]+'" style="height:'+Math.round(22+v/max*75)+'%">'+v+'</button><small>'+i+'</small></div>'
  }).join('')+'</div>'
  html+='<div class="selBands" style="--n:'+n+'">'+(locked?'<span style="grid-column:span '+locked+'">已归位 '+locked+'</span>':'')+
   (locked<n?'<b style="grid-column:span '+(n-locked)+'">未归位 '+(n-locked)+'</b>':'')+'</div>'
 }else if(category()==='sort'){
  const max=Math.max(...data)
  legend(base,['hot','比较中'],['settled',key==='insert'?'局部有序':'已排序'])
  html='<div class="bars">'+f.a.map((v,i)=>'<div class="col '+(f.active.includes(i)?'current':has(i)?'faded':'idle')+'"><button data-token="bar'+f.ids[i]+'" data-i="'+i+'" style="height:'+Math.round(v/max*74+20)+'%">'+v+'</button><small>'+i+'</small></div>').join('')+'</div>'
 }else if(key==='stack'||key==='queue'){
  const stack=key==='stack',p=stack?n-pos-1:pos
  legend(['hot',stack?'栈顶':'队首'],['idle','待取出'],['settled','已取出'])
  html='<div class="caption">'+(stack?'后进先出 · top = '+p:'先进先出 · front = '+p+'　rear = '+n)+'</div>'
  const cells=f.a.map((v,i)=>tile(i,has(i)?'':v,has(i)?'hole':state(i),i===p?(stack?'top':'front'):'',has(i)?'':'item'+i))
  if(!stack)cells.push(tile(n,'','hole',done?'front / rear':'rear'))
  html+=row(cells,'pointed')+'<div class="caption">输出区 · '+pos+' / '+n+'</div>'
  html+=row(data.map((_,t)=>t<pos?tile(null,f.seq[t],'','','item'+f.fixed[t]):tile(null,'','hole')))
 }else{
  const binary=key==='binary',rev=key==='reverse'
  legend(base,['hot',rev?'左端':'当前值'],rev?fixed:['settled','已排除'])
  const bounds=rev?[pos,n-1-pos]:[f.l,f.r]
  const [lo,hi]=bounds
  html='<div class="caption">'+(rev?'left = '+lo+'　right = '+hi:'目标 '+target+(binary?'　low = '+lo+'　high = '+hi+(f.m!=null?'　mid = '+f.m:''):''))+'</div>'
  html+=row(f.a.map((v,i)=>{
   const left=i===lo,right=i===hi
   const label=rev?(left&&right?'中间':done?'':left?'left':right?'right':''):binary&&lo<=hi?(left&&right?'low/high':left?'low':right?'high':''):''
   const cell=tile(i,v,rev&&right&&!done?'choice':state(i),label,'item'+f.ids[i])
   return binary&&f.m===i?cell.replace('</small>','</small><span class="mid">mid</span>'):cell
  }),'pointed')
 }
 el.innerHTML=html
 el.querySelectorAll('.pointer,.mid').forEach(label=>{
  label.dataset.token='pointer-'+(label.closest('.run')?.querySelector('b').textContent||label.textContent)
 })
 if($('.bars')&&f.active.length===2){
  const bars=$$('.col button'),[i,j]=f.active
  const a=bars[i],b=bars[j],top=Math.min(...Array.from(bars).slice(i,j+1).map(el=>el.offsetTop))-20
  $('.bars').insertAdjacentHTML('beforeend','<div class="pair" style="left:'+(a.offsetLeft+a.offsetWidth/2)+'px;top:'+top+'px;width:'+(b.offsetLeft-a.offsetLeft)+'px"></div>')
  $('.pair').dataset.token='pair'
 }
}
