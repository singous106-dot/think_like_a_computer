const circular=(()=>{
 const size=8
 let draft='68'
 let method=0
 const capacity=()=>method===0?7:8
 const length=f=>method===1?f.count:method===2&&f.front===f.rear&&f.tag===1?8:(f.rear-f.front+8)%8
 const names=['预留空位法','计数器法','标志位法']
 const rules=[
  ['front == rear','(rear + 1) % 8 == front','始终留一个空位。若 rear 再向前一步就会碰到 front，队列已满。空位随指针移动，并不固定在数组末尾。'],
  ['count == 0','count == 8','用 count 保存元素个数。入队加 1，出队减 1。两个指针重合时，count 为 0 表示队空，为 8 表示队满。'],
  ['front == rear && tag == 0','front == rear && tag == 1','初始 tag 为 0。入队后置 1，出队后置 0。只有两个指针重合时才看 tag，最后一次入队表示队满，最后一次出队表示队空。']
 ]
 function explain(f,n){
  if(method===0){
   if(!n)return 'front 和 rear 都指向 '+f.front+'，两个指针重合，队列为空。'
   const next=(f.rear+1)%8
   return 'rear 的下一格是 '+next+'，'+(next===f.front?'正好是队首，必须保留最后一格，队列已满。':'与队首 '+f.front+' 不同，还能放入 '+(capacity()-n)+' 个元素。')
  }
  if(method===1)return 'count = '+n+'，'+(n===8?'8 个位置全部占用，队列已满。':n?'还有 '+(8-n)+' 个空位，可以继续入队。':'没有元素，队列为空。')
  return 'tag = '+f.tag+'。'+(f.front!==f.rear?'指针没有重合，队列既不空也不满。':f.tag?'指针重合，最后一步是入队，因此队满。':'指针重合，处于空队列状态。')
 }
 function methods(f,n){
  if(!$('#methodBar')){
   $('.tools').insertAdjacentHTML('beforebegin','<div id="methodBar"></div>')
   $('.bottom').insertAdjacentHTML('afterend','<section id="queueNotes"></section>')
  }
  $('#methodBar').innerHTML='<strong>判满方法</strong>'+names.map((name,i)=>'<button data-method="'+i+'" aria-pressed="'+(i===method)+'">'+name+'</button>').join('')+'<small>'+(n===8?'先出队一次才能切换到预留空位法':'切换保留当前元素，重新记录步骤')+'</small>'
  $('#methodBar').onclick=e=>{
   const b=e.target.closest('button');if(!b)return
   const next=+b.dataset.method
   if(next===method)return
   stop()
   if(next===0&&n===8){draw(f,pos===frames.length-1);$('#feedback').textContent='已有 8 个元素，预留空位法最多放 7 个。请先出队一次。';return}
   data=values(f);method=next
   frames=[{...f,msg:'已切换到'+names[method]+'，保留了 '+n+' 个元素。',formula:'',op:''}]
   if(autoMode)extend(frames)
   go(0)
  }
  $('#queueNotes').innerHTML='<h3>为什么要区分队空和队满？</h3><p>front 指向下一次取出的元素，rear 指向下一次写入的位置。下标从 0 到 7，每移动一次都对 8 取余，所以从 7 再走一步会回到 0。若允许写满全部位置，写入第 8 个元素后 rear 会追上 front，看起来和空队列一样。</p><div class="comparisons">'+rules.map(([empty,full,desc],i)=>'<article class="'+(method===i?'chosen':'')+'"><strong>'+names[i]+' · 容量 '+(i?8:7)+'</strong><p>'+desc+'</p><div>队空 <code>'+empty+'</code></div><div>队满 <code>'+full+'</code></div></article>').join('')+'</div><p><b>试一试</b>　切到计数器法或标志位法，先清空，再连续入队 8 次。比较两次指针重合时的状态，再出队一次，观察哪个指针先移动。</p>'
 }
 const values=f=>Array.from({length:length(f)},(_,i)=>f.a[(f.front+i)%size])
 function start(input){
  draft='68'
  const a=Array(size).fill(null),front=3
  input.forEach((v,i)=>a[(front+i)%size]=v)
  const result=[{count:input.length,tag:input.length?1:0,front,rear:(front+input.length)%size,a,msg:'',op:''}]
  if(autoMode)extend(result)
  return result
 }
 function move(f,v){
  const push=v!==undefined
  if(push?length(f)===capacity():!length(f))return null
  const a=f.a.slice(),ptr=push?'rear':'front',i=f[ptr],next=(i+1)%size
  const action=push?'将 '+v+' 写入 A['+i+']':'从 A['+i+'] 取出 '+a[i]
  a[i]=push?v:null
  return {...f,count:f.count+(push?1:-1),tag:push?1:0,a,[ptr]:next,op:push?'入队':'出队',msg:action+'，'+ptr+(next?' 移到 ':' 绕回 ')+next+'。',formula:ptr+' = ('+i+' + 1) % 8 = '+next}
 }
 function extend(list){
  const add=v=>list.push(move(list.at(-1),v))
  // 非空时先展示一次先进先出，再填满并排空。
  if(length(list.at(-1)))add()
  for(const v of [68,79,85,24,36,49,52,61])if(length(list.at(-1))<capacity())add(v)
  while(length(list.at(-1)))add()
 }
 function plan(){
  frames=frames.slice(0,pos+1);extend(frames)
 }
 function act(id){
  if(autoMode||!['enqueue','dequeue','clearQueue'].includes(id))return
  if(id==='clearQueue'){
   frames=frames.slice(0,pos+1)
   frames.push({count:0,tag:0,front:0,rear:0,a:Array(8).fill(null),op:'清空',msg:'队列已清空，两个指针都回到 0。'})
   go(pos+1);return
  }
  if(id==='enqueue'&&!/^[1-9][0-9]?$/.test(draft)){
   $('#feedback').textContent='请输入 1 到 99 的整数。';$('#value').focus();return
  }
  const f=move(frames[pos],id==='enqueue'?Number(draft):undefined)
  if(!f)return
  if(id==='enqueue')draft=String(10+Math.floor(Math.random()*90))
  frames=frames.slice(0,pos+1);frames.push(f);go(pos+1)
 }
 function ring(f,n){
  const slots=f.a.map((v,i)=>{
   const angle=i*Math.PI/4,x=180+122*Math.sin(angle),y=180-122*Math.cos(angle)
   const front=i===f.front,rear=i===f.rear
   return '<div class="slot '+(front&&rear?'both':rear?'tail':front?'head':v===null?'vacant':'filled')+'" style="left:'+x/3.6+'%;top:'+y/3.6+'%">'+(front||rear?'<small>'+(front&&rear?'首 / 尾':front?'队首':'队尾')+'</small>':'')+(v??'·')+'</div>'+
   '<span class="index" style="left:'+(180+164*Math.sin(angle))/3.6+'%;top:'+(180-164*Math.cos(angle))/3.6+'%">'+i+'</span>'
  }).join('')
  return '<div class="ring" aria-label="循环队列，顺时针编号">'+slots+'<div class="hub"><small>'+(n===capacity()?'队满':n?'队列长度':'队空')+'</small><strong>'+n+' <small>/ '+capacity()+'</small></strong><span>顺时针 ↻</span></div></div>'
 }
 function draw(f,done){
  const n=length(f),full=n===capacity(),empty=!n
  methods(f,n)
  const status=full?'队满，先出队才能继续入队。':empty?'队空，请先入队。':''
  $('#legend').innerHTML='<span><em class="current"></em>队首 front</span><span><em class="done"></em>队尾 rear</span><span><em class="idle"></em>已入队</span>'
  $('#visual').inert=false
  $('#visual').classList.remove('pick')
  $('#visual').innerHTML=ring(f,n)+'<div class="queueInfo"><div class="ptr"><b>front</b><strong>'+f.front+'</strong><span>'+(empty?'与 rear 重合':'下一次取出 '+f.a[f.front])+'</span></div><div class="ptr rear"><b>rear</b><strong>'+f.rear+'</strong><span>'+(full?(method?'队满，禁止覆盖队首':'预留空位，禁止写入'):'下一次写入 A['+f.rear+']')+'</span></div><div class="order">出队顺序 · 从队头到队尾</div><div class="sequence">'+(values(f).join(' → ')||'暂无元素')+'</div><div class="rule"><b>当前判断</b>　'+explain(f,n)+'<br>'+rules[method][2]+'</div></div>'
  const label=autoMode?(done?'演示结束':timer?'自动演示':'演示已暂停'):'手动操作'
  $('#prompt').innerHTML='<div class="hint">'+icon('rotate-cw')+'</div><div><strong>'+label+(f.op?' · '+f.op:'')+'</strong><div id="message">'+(f.msg||(autoMode?'播放后观察指针绕回、队满和队空。':'输入数值入队，或取出队头元素。'))+'</div><div id="feedback">'+status+'</div></div>'
  $('#buttons').innerHTML=autoMode?'<label class="speed">速度<select aria-label="播放速度">'+[0.5,1,1.5,2,3].map(s=>'<option '+(s===speed?'selected':'')+' value="'+s+'">'+s+'×</option>').join('')+'</select></label><button class="primary" id="play">'+icon(timer?'pause':'play')+(timer?'暂停演示':done?'重新演示':pos?'继续播放':'开始播放')+'</button>':
   '<label class="entry">数值<input id="value" inputmode="numeric" maxlength="2" '+(full?'disabled':'')+'></label><button class="primary" id="enqueue" '+(full?'disabled':'')+'>'+icon('plus')+'入队</button><button id="dequeue" '+(empty?'disabled':'')+'>'+icon('minus')+'出队</button><button id="clearQueue" '+(empty?'disabled':'')+'>清空</button>'
  if(!autoMode){
   const input=$('#value');input.value=draft
   input.oninput=()=>draft=input.value
   input.onfocus=()=>input.select()
   input.onkeydown=e=>{if(e.key==='Enter')act('enqueue')}
  }
  for(const mode of ['auto','manual'])$('#'+mode).setAttribute('aria-pressed',String(mode==='auto'?autoMode:!autoMode))
  $('#prev').disabled=pos===0;$('#next').disabled=done;$('#next').title='下一步'
  $('#next').innerHTML='下一步'+icon('step-forward')
  $('#count').textContent='步骤 '+pos+' / '+(frames.length-1)
  const r=$('#range');r.disabled=frames.length===1;r.max=frames.length-1;r.value=pos;r.style.setProperty('--pc',pos/Math.max(1,frames.length-1)*100+'%')
  const [emptyRule,fullRule]=rules[method]
  const lines=['if not ('+fullRule+'):','    A[rear] = x','    rear = (rear + 1) % 8']
  if(method)lines.push(method===1?'    count += 1':'    tag = 1')
  const split=lines.length
  lines.push('if not ('+emptyRule+'):','    x = A[front]','    front = (front + 1) % 8')
  if(method)lines.push(method===1?'    count -= 1':'    tag = 0')
  lines.forEach((s,i)=>lines[i]=s.replaceAll('&&','and'))
  $('#code').innerHTML=lines.map((s,i)=>'<div class="'+((f.op==='入队'&&i<split)||(f.op==='出队'&&i>=split)?'highlight':'')+'"><small>'+(i+1)+'</small>'+s+'</div>').join('')
  $('#stats').innerHTML='<div>当前长度<strong>'+n+'</strong></div><div>剩余容量<strong>'+(capacity()-n)+'</strong></div><div>单次操作<strong>O(1)</strong></div>'
  const calc=method===1?'count = '+n:method===2&&f.front===f.rear?'tag = '+f.tag+' → '+n:'('+f.rear+' − '+f.front+' + 8) % 8 = '+n
  $('#complex').innerHTML='队长 <b>'+calc+'</b><br>队空 <b>'+emptyRule+'</b><br>队满 <b>'+fullRule+'</b>'+(f.formula?'<br>本步 <b>'+f.formula+'</b>':'')
  $('#complex').innerHTML=$('#complex').innerHTML.split('<br>').map(row=>'<div>'+row+'</div>').join('')
  icons()
 }
 function dialog(edit){
  $('#body').innerHTML=edit?'<p>从队头到队尾输入最多 '+capacity()+' 个整数（1 到 99），用空格或逗号分隔。留空可从空队列开始。</p><input id="values" value="'+values(frames[pos]).join(', ')+'"><p id="error"></p>':'<p>输入 1 到 99 的整数，点击「入队」或按回车。点击「出队」取出最早进入的元素。清空会把两个指针归零，重置则恢复初始数据。</p><p>front 指向队头，rear 指向下一次写入的位置。每次移动都对 8 取余，因此 7 的下一格是 0。'+rules[method][2]+'</p><p>自动演示会从当前位置继续，先演示出队（若非空），再填满并排空。回退后执行新操作会替换后续步骤。</p>'
 }
 function apply(){
  const s=$('#values').value.trim(),a=s?s.split(/[,，\s]+/).map(Number):[]
  if(a.length>capacity()||a.some(v=>!Number.isInteger(v)||v<1||v>99)){$('#error').textContent='最多输入 '+capacity()+' 个 1 到 99 的整数。';return}
  data=a;modal.close();reset()
 }
 return {start,draw,act,plan,dialog,apply}
})()
