const $=q=>document.querySelector(q), icon=name=>'<i data-lucide="'+name+'"></i>'
let key='bubble',data,target,frames,pos=0,autoMode=false,timer,speed=1,open=5
const group=()=>groups.findIndex(g=>g.slice(2).includes(key)),graph=()=>group()===3,tree=()=>group()===2,search=()=>group()===4
function icons(){lucide.createIcons()}
function directory(){
 const q=$('#query').value.trim().toLowerCase()
 $('nav').innerHTML=groups.map(([name,ic,...ids],i)=>{
 const matches=ids.filter(k=>(name+catalog[k].slice(0,2).join('')).toLowerCase().includes(q))
 const expanded=q||i===open
 return matches.length?'<button class="group" data-group="'+i+'">'+icon(ic)+name+icon(expanded?'chevron-down':'chevron-right')+'</button>'+(expanded?'<div class="list">'+matches.map(k=>'<button class="'+(k===key?'selected':'')+'" data-key="'+k+'">'+catalog[k][0]+'</button>').join('')+'</div>':''):''
 }).join('')||'<p>没有匹配的算法</p>'
 icons()
}
$('nav').onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.dataset.key){
  key=b.dataset.key;location.hash=key;open=group();$('#query').value='';document.body.classList.remove('show');init()
 }else{open=open===+b.dataset.group?-1:+b.dataset.group;$('#query').value=''}
 directory()
}
$('#query').oninput=directory
function init(random=false){
 if(key==='circular'){
  data=random?Array.from({length:4},()=>Math.floor(Math.random()*90)+10):[18,32,46,57]
  reset();return
 }
 data=random?Array.from({length:tree()||graph()?7:9},()=>10+Math.floor(Math.random()*89)):[64,38,82,47,26,73,52,91,33].slice(0,tree()||graph()?7:9)
 if(key==='merge'&&!random)data=[38,17,46,25,38,12,52,31]
 if(key==='binary')data.sort((a,b)=>a-b)
 target=data[2];reset()
}
function reset(){stop();frames=key==='circular'?circular.start(data):simulate(key,data,target);pos=0;draw()}
function controls(f,done,sort){
 const pick=!done&&!f.options.length
 const question=f.stage==='ready'&&autoMode?'大根堆已建好。点击「开始排序」继续演示。':f.prompt,labels=f.options
 const action=done?'已完成':autoMode?(timer?'演示中':'自动演示'):pick?'点击图中'+(tree()||graph()||key==='heap'?'结点':'元素'):'选择操作'
 const step=done?action:action+' · '+(sort&&!f.phase?'第 '+f.round+' 轮 · ':'')+'第 '+(pos+1)+' 步'
 $('#prompt').innerHTML='<div class="hint">'+icon(done?'circle-check':autoMode?'play':'mouse-pointer-click')+'</div><div><strong>'+step+'</strong><div id="message">'+question+'</div><code id="liveCpp"></code><div id="feedback" class="reason">'+(f.reason?'上一步 · '+f.reason:'')+'</div></div>'
 const symbols={heap:['arrow-right'],merge:['arrow-right'],bubble:['equal','arrow-left-right'],insert:['equal','arrow-left-right'],binary:['arrow-left','check','arrow-right'],linear:['arrow-right','check'],select:['equal','refresh-cw']}
 $('#buttons').innerHTML=autoMode?'<label class="speed">速度<select aria-label="播放速度">'+[.5,1,1.5,2,3].map(v=>'<option '+(v===speed?'selected':'')+' value="'+v+'">'+v+'×</option>').join('')+'</select></label><button class="primary" id="play">'+icon(timer?'pause':'play')+(timer?'暂停演示':done?'重新演示':pos?'继续播放':'开始播放')+'</button>':done?'<button class="primary" id="again">'+icon('rotate-ccw')+'重新练习</button>':pick?(key==='heap'&&!f.extract?'<button data-answer="-1">无需交换</button>':'')+'<button id="tip">'+icon('lightbulb')+'查看提示</button>':labels.map((v,i)=>'<button data-answer="'+i+'">'+icon(symbols[key][i])+v+'</button>').join('')
 if(f.stage==='ready'&&autoMode&&!timer)$('#play').innerHTML=icon('play')+'开始排序'
 $('#next').innerHTML=(autoMode?'下一步':'演示这一步')+icon('step-forward')
 $('#next').title=autoMode?'前进一步':'自动完成当前操作'
 if(key==='binary'&&!autoMode)$('#buttons').insertAdjacentHTML('beforeend','<button id="miss">试试未命中</button>')
 $('#visual').inert=autoMode||(!pick&&!(key==='select'&&!done))
 $('#visual').classList.toggle('pick',pick&&!autoMode)
 $('#manual').setAttribute('aria-pressed',String(!autoMode))
 $('#auto').setAttribute('aria-pressed',String(autoMode))
}
let previous
function draw(){
 const f=frames[pos],done=pos===frames.length-1,[cn,en,time,space]=catalog[key],sort=group()===5
 $('#crumb').innerHTML='数据结构 '+icon('chevron-right')+groups[group()][0]
 $('h1').innerHTML=cn+' <span>'+en+'</span>'
 $('#manual').className=autoMode?'':'on';$('#auto').className=autoMode?'on':''
 document.body.classList.toggle('circular',key==='circular')
 lesson(f)
 if(key==='circular'){circular.draw(f,done);return}
 $('#range').disabled=false
 const before=previous?.frames===frames&&Math.abs(previous.pos-pos)===1?positions():null
 renderView(f,done)
 controls(f,done,sort)
 animateView(before,f)
 $('#range').max=frames.length-1;$('#range').value=pos;$('#range').style.setProperty('--pc',pos/(frames.length-1)*100+'%')
 $('#count').textContent='已完成 '+pos+' / '+(frames.length-1);$('#prev').disabled=!pos;$('#next').disabled=done
 const note=key==='select'&&!done?'i = '+f.i+(f.m!=null?'　minIndex = '+f.m:'')+(f.j!=null?'　j = '+f.j:''):done?'执行结束':'第 '+(pos+1)+' 步 · '+f.prompt
 showCpp(cpp[key],cppTags(key,f,false),cppTags(key,frames[pos-1],true),note)
 const stats=key==='merge'?[['比较次数',f.comp],['写入次数',f.writes],['当前趟数',Math.min(f.round,Math.ceil(Math.log2(data.length)))]]:sort?[['比较次数',f.comp],['交换次数',f.swaps],['当前轮次',f.round]]:search()?[['目标值',target],['比较次数',f.comp]]:key==='reverse'?[['交换次数',f.swaps],['元素个数',data.length]]:[['输出序列',f.seq.join(' → ')||'—']]
 if(key==='heap')stats[2]=['已归位',f.fixed.length]
 $('#stats').innerHTML=stats.map(([a,b])=>'<div>'+a+'<strong>'+b+'</strong></div>').join('')
 $('#complex').innerHTML='最坏时间复杂度 <b>O('+time+')</b><br>辅助空间复杂度 <b>O('+space+')</b>'
 previous={frames,pos}
 icons()
}
const $$=q=>document.querySelectorAll(q)
function stop(){clearInterval(timer);timer=null}
function go(p){stop();pos=Math.max(0,Math.min(frames.length-1,p));draw()}
function play(){
 if(timer){stop();draw();return}
 if(pos===frames.length-1)pos=0
 if(frames[pos].stage==='ready')pos++
 timer=setInterval(()=>{if(++pos>=frames.length-1||frames[pos].stage==='ready')stop();draw()},(key==='heap'?2300:key==='select'?1900:1250)/speed);draw()
}
function reply(i){
 const f=frames[pos]
 if(i===f.answer||(f.extract&&i===f.size-1)){go(pos+1);return}
 const feedback=$('#feedback')
 feedback.classList.remove('reason')
 const repeated=f.fixed.includes(i)&&!f.options.length
 const wrongHead=key==='merge'&&!f.active.includes(i)
 const hint=tree()?'按'+f.rule+'，下一项是 '+data[f.answer]+'。':graph()?
  (key==='bfs'?'按队首顺序访问顶点 ':'沿当前路径访问下一个未发现的顶点 ')+f.answer+'。':f.why
 feedback.textContent='再试一次。'+(repeated?'该位置已经处理过。':wrongHead?'只能选择每段尚未取出的第一项。':hint)
}
$('#buttons').onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 if(key==='circular'&&b.id!=='play'){circular.act(b.id);return}
 if(b.id==='play')play()
 else if(b.id==='again')reset()
 else if(b.id==='miss'){
  target=Array.from({length:99},(_,i)=>i+1).find(v=>v>data[0]&&!data.includes(v))||1
  reset()
 }
 else if(b.id==='tip')$('#feedback').textContent='提示 · '+frames[pos].why
 else reply(+b.dataset.answer)
}
$('#buttons').onchange=e=>{speed=+e.target.value;if(timer){stop();play()}}
$('#visual').onclick=e=>{
 let b=e.target.closest('[data-i]'),f=frames[pos]
 if(!b||autoMode||pos===frames.length-1)return
 if(key==='select'&&f.stage==='compare'){
  const i=+b.dataset.i
  if(i===f.m||i===f.j)reply(+(i===f.j))
  else $('#feedback').textContent='只比较橙色和蓝色两项。'
 }else if(!f.options.length)reply(+b.dataset.i)
}
$('#prev').onclick=()=>go(pos-1);$('#next').onclick=()=>go(pos+1)
$('#range').oninput=e=>go(+e.target.value)
$('#auto').onclick=()=>{if(!autoMode&&key==='circular')circular.plan();autoMode=true;draw()}
$('#manual').onclick=()=>{autoMode=false;stop();draw()}
$('#reset').onclick=reset;$('#random').onclick=()=>init(true)
$('#menu').onclick=()=>document.body.classList.toggle('show')
$('#expand').onclick=()=>{document.body.classList.toggle('focus');draw()}
window.onresize=draw
const modal=$('dialog')
function dialog(edit){
 stop();draw()
 $('h2').textContent=edit?'自定义数据':'使用指南'
 $('#apply').hidden=!edit
 $('#body').innerHTML=edit?'<p>输入 '+(graph()||tree()?'7':'3 至 12')+' 个 1 到 99 的整数，用空格或逗号分隔。'+(key==='binary'?'数组将自动升序排列。':'')+'</p><input required id="values" value="'+data.join(', ')+'">'+(search()?'<p>目标值</p><input required type="number" min="1" max="99" id="target" value="'+target+'">':'')+'<p id="error"></p>':'<p>从左侧目录选择实验。画布上方的图例说明当前操作对象、可选项和已完成项。</p><p>手动操作时，看到「选择操作」时，点击下方操作按钮。看到「点击图中」时，直接点击元素或结点。答对后自动进入下一步。点击「演示这一步」可让系统代做一次。树和图中，圆内是数据，旁边的小数字是编号。图的队列、路径和访问序列按编号显示。</p><p>切换到自动演示后点击播放，可随时暂停。拖动进度条或用左右方向键回看步骤。重置保留当前数据。</p><p>按 / 搜索算法，按 Esc 退出专注模式。</p>'
 if(key==='circular')circular.dialog(edit)
 else if(edit)$('#values').required=false
 modal.showModal()
}
$('#edit').onclick=()=>dialog(true);$('#help').onclick=()=>dialog(false)
$('#cancel').onclick=()=>modal.close()
$('#form').onsubmit=e=>{
 e.preventDefault()
 if(key==='circular'){circular.apply();return}
 const raw=$('#values').value.trim()
 if(!raw){$('#error').textContent='数据不能为空，请输入整数。';return}
 const a=raw.split(/[,，\s]+/).map(Number)
 if(((graph()||tree())?a.length!==7:a.length<3||a.length>12)||a.some(v=>!Number.isInteger(v)||v<1||v>99)){$('#error').textContent='请检查数字的个数和范围。';return}
 data=key==='binary'?a.sort((a,b)=>a-b):a
 target=search()?+$('#target').value:a[2];modal.close();reset()
}
document.onkeydown=e=>{
 if(modal.open)return
 if(e.key==='Escape'){document.body.classList.remove('focus','show');$('#query').blur();draw()}
 if(e.target.matches('input,select'))return
 if(e.key==='/'){e.preventDefault();document.body.classList.remove('focus');document.body.classList.add('show');$('#query').focus()}
 if(e.key==='ArrowLeft')go(pos-1)
 if(e.key==='ArrowRight')go(pos+1)
 if(e.key==='Enter'&&e.target.matches('g'))e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))
}
function loadExperiment(){
 const id=location.hash.slice(1)||'bubble'
 if(!Object.hasOwn(catalog,id)||id===key)return
 key=id;open=group();$('#query').value='';directory();init()
}
window.addEventListener('hashchange',loadExperiment)
if(Object.hasOwn(catalog,location.hash.slice(1))){key=location.hash.slice(1);open=group()}
directory();init()
