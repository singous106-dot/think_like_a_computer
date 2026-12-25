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
  key=b.dataset.key;open=group();$('#query').value='';document.body.classList.remove('show');init()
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
 if(key==='binary')data.sort((a,b)=>a-b)
 target=data[2];reset()
}
function reset(){stop();frames=key==='circular'?circular.start(data):simulate(key,data,target);pos=0;draw()}
function controls(f,done,sort){
 const pick=!done&&!f.options.length
 const values=f.active.map(i=>f.a[i])
 let question=f.prompt,labels=f.options
 if(!done){
  if(key==='bubble'||key==='insert'){
   question='按升序排列，'+values.join(' 和 ')+' 需要交换吗？'
   labels=['保留原顺序','交换两数']
  }else if(key==='select'&&!pick){
   question='当前最小值是 '+values[0]+'，要换成 '+values[1]+' 吗？'
   labels=['保留 '+values[0],'更新为 '+values[1]]
  }else if(key==='binary'){
   question='目标是 '+target+'，中间值是 '+values[0]+'。下一步怎么做？'
   labels=['查左半区','已找到','查右半区']
  }else if(key==='linear'){
   question='当前值 '+values[0]+' 是目标值 '+target+' 吗？'
   labels=['查下一个','已找到']
  }else if(key==='stack')question='栈顶在右侧，点击要出栈的元素。'
  else if(key==='queue')question='队头在左侧，点击要出队的元素。'
  else if(tree()||graph())question=f.prompt.replace('点击下一项。','点击下一个要访问的结点。')
 }
 const action=done?'已完成':autoMode?(timer?'演示中':'自动演示'):pick?'点击图中'+(tree()||graph()?'结点':'元素'):'选择操作'
 const step=done?action:action+' · '+(sort?'第 '+f.round+' 轮 · ':'')+'第 '+(pos+1)+' 步'
 if(autoMode&&!done){
  if(pick)question='下一步 · '+({stack:'出栈',queue:'出队',reverse:'交换至下标',select:'放入下标'}[key]||'访问结点')+' '+(tree()||graph()?f.answer+'（值 '+f.a[f.answer]+'）':group()===1?f.a[f.answer]:' '+f.answer)
  else question=(search()?'目标 '+target+'，当前 '+values[0]:'比较 '+values.join(' 和 '))+' → '+labels[f.answer]
 }
 $('#prompt').innerHTML='<div class="hint">'+icon(done?'circle-check':autoMode?'play':'mouse-pointer-click')+'</div><div><strong>'+step+'</strong><div id="message">'+question+'</div><div id="feedback"></div></div>'
 const symbols={bubble:['equal','arrow-left-right'],insert:['equal','arrow-left-right'],binary:['arrow-left','check','arrow-right'],linear:['arrow-right','check'],select:['equal','refresh-cw']}
 $('#buttons').innerHTML=autoMode?'<label class="speed">速度<select aria-label="播放速度">'+[.5,1,1.5,2,3].map(v=>'<option '+(v===speed?'selected':'')+' value="'+v+'">'+v+'×</option>').join('')+'</select></label><button class="primary" id="play">'+icon(timer?'pause':'play')+(timer?'暂停演示':done?'重新演示':pos?'继续播放':'开始播放')+'</button>':done?'<button class="primary" id="again">'+icon('rotate-ccw')+'重新练习</button>':pick?'<button id="tip">'+icon('lightbulb')+'查看提示</button>':labels.map((v,i)=>'<button data-answer="'+i+'">'+icon(symbols[key][i])+v+'</button>').join('')
 $('#next').innerHTML=(autoMode?'下一步':'演示这一步')+icon('step-forward')
 $('#next').title=autoMode?'前进一步':'自动完成当前操作'
 $('#visual').inert=autoMode||!pick
 $('#visual').classList.toggle('pick',pick&&!autoMode)
 $('#manual').setAttribute('aria-pressed',String(!autoMode))
 $('#auto').setAttribute('aria-pressed',String(autoMode))
}
let previous
function draw(){
 const f=frames[pos],done=pos===frames.length-1,[cn,en,time,space,code]=catalog[key],sort=group()===5
 $('#crumb').innerHTML='数据结构 '+icon('chevron-right')+groups[group()][0]
 $('h1').innerHTML=cn+' <span>'+en+'</span>'
 $('#manual').className=autoMode?'':'on';$('#auto').className=autoMode?'on':''
 document.body.classList.toggle('circular',key==='circular')
 if(key==='circular'){circular.draw(f,done);return}
 $('#range').disabled=false
 const state=i=>f.active.includes(i)?'current':f.fixed.includes(i)?'done':'idle'
 $('#legend').innerHTML=(sort?['待排序','比较中',key==='insert'?'局部有序':'已排序']:search()?['待查找','当前值','已排除']:key==='reverse'?['待交换','当前值','已归位']:['待操作','','已访问']).map((s,i)=>s?'<span><em class="'+['idle','current','done'][i]+'"></em>'+s+'</span>':'').join('')
 if(tree()||graph()){
  let coords=tree()?[[350,35],[184,125],[516,125],[100,218],[268,218],[432,218],[600,218]]:[[350,35],[182,105],[518,105],[70,219],[255,219],[445,219],[630,219]]
  $('#visual').innerHTML='<svg viewBox="0 0 700 258">'+edges.slice(0,graph()?8:6).map(([i,j])=>'<line x1="'+coords[i][0]+'" y1="'+coords[i][1]+'" x2="'+coords[j][0]+'" y2="'+coords[j][1]+'"/>').join('')+coords.map(([x,y],i)=>'<g role="button" tabindex="0" data-i="'+i+'" class="'+state(i)+'" transform="translate('+x+' '+y+')"><circle r="26"/><text y="6">'+f.a[i]+'</text><text class="id" x="36" y="5">'+i+'</text></g>').join('')+'</svg>'
 }else{
 const max=Math.max(...data)
 $('#visual').innerHTML='<div class="bars">'+f.a.map((v,i)=>'<div class="col '+state(i)+'"><button data-i="'+i+'" style="height:'+(sort?Math.round(v/max*80)+15:40)+'%">'+v+'</button><small>'+i+'</small></div>').join('')+'</div>'
 if(sort&&f.active.length===2){
  const bars=$$('.col button'),[i,j]=f.active
  let a=bars[i],b=bars[j],wrap=$('.bars'),top=Math.min(...Array.from(bars).slice(i,j+1).map(el=>el.offsetTop))-23
  wrap.insertAdjacentHTML('beforeend','<div class="pair" style="left:'+ (a.offsetLeft+a.offsetWidth/2)+'px;top:'+top+'px;width:'+(b.offsetLeft-a.offsetLeft)+'px"></div>')
 }
 }
 controls(f,done,sort)
 $('#range').max=frames.length-1;$('#range').value=pos;$('#range').style.setProperty('--pc',pos/(frames.length-1)*100+'%')
 $('#count').textContent='已完成 '+pos+' / '+(frames.length-1);$('#prev').disabled=!pos;$('#next').disabled=done
 $('#code').innerHTML=code.split('\n').map((s,i)=>'<div class="'+(i===f.line?'highlight':'')+'"><small>'+(i+1)+'</small>'+s.replaceAll('<','&lt;').replace(/\b(for|to|down|if|while|and|return|else|in|not)\b/g,'<b>$1</b>')+'</div>').join('')
 const stats=sort?[['比较次数',f.comp],['交换次数',f.swaps],['当前轮次',f.round]]:search()?[['目标值',target],['比较次数',f.comp]]:key==='reverse'?[['交换次数',f.swaps],['元素个数',data.length]]:[['输出序列',f.seq.join(' → ')||'—']]
 $('#stats').innerHTML=stats.map(([a,b])=>'<div>'+a+'<strong>'+b+'</strong></div>').join('')
 $('#complex').innerHTML='最坏时间复杂度 <b>O('+time+')</b><br>辅助空间复杂度 <b>O('+space+')</b>'
 if(previous && previous.frames===frames && Math.abs(previous.pos-pos)===1 && (sort||key==='reverse') && !matchMedia('(prefers-reduced-motion: reduce)').matches){
  const changed=f.a.map((v,i)=>v!==previous.a[i]?i:-1).filter(i=>i!==-1)
  const bars=$$('.col button')
  if(changed.length===2)for(const i of changed){
   const dx=bars[changed.find(j=>j!==i)].offsetLeft-bars[i].offsetLeft
   bars[i].animate([{transform:'translateX('+dx+'px)'},{transform:'translate('+dx/2+'px,'+(dx>0?-12:5)+'px)'},{transform:'none'}],{duration:320,easing:'ease-in-out'})
  }
 }
 previous={frames,pos,a:f.a}
 icons()
}
const $$=q=>document.querySelectorAll(q)
function stop(){clearInterval(timer);timer=null}
function go(p){stop();pos=Math.max(0,Math.min(frames.length-1,p));draw()}
function play(){
 if(timer){stop();draw();return}
 if(pos===frames.length-1)pos=0
 timer=setInterval(()=>{if(++pos>=frames.length-1)stop();draw()},1250/speed);draw()
}
function reply(i){
 const f=frames[pos]
 if(i===f.answer){go(pos+1);return}
 $('#feedback').textContent='再试一次。'+f.why
}
$('#buttons').onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 if(key==='circular'&&b.id!=='play'){circular.act(b.id);return}
 if(b.id==='play')play()
 else if(b.id==='again')reset()
 else if(b.id==='tip')$('#feedback').textContent=frames[pos].why
 else reply(+b.dataset.answer)
}
$('#buttons').onchange=e=>{speed=+e.target.value;if(timer){stop();play()}}
$('#visual').onclick=e=>{
 let b=e.target.closest('[data-i]'),f=frames[pos]
 if(!b||autoMode||pos===frames.length-1)return
 if(!f.options.length)reply(+b.dataset.i)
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
 $('#body').innerHTML=edit?'<p>输入 '+(graph()||tree()?'7':'3 至 12')+' 个 1 到 99 的整数，用空格或逗号分隔。'+(key==='binary'?'数组将自动升序排列。':'')+'</p><input required id="values" value="'+data.join(', ')+'">'+(search()?'<p>目标值</p><input required type="number" min="1" max="99" id="target" value="'+target+'">':'')+'<p id="error"></p>':'<p>从左侧目录选择实验。绿色标出当前操作对象，橙色表示已处理的元素。</p><p>手动操作时，看到「选择操作」时，点击下方操作按钮。看到「点击图中」时，直接点击元素或结点。答对后自动进入下一步。点击「演示这一步」可让系统代做一次。树和图中，圆内是数据，旁边的小数字是编号。</p><p>切换到自动演示后点击播放，可随时暂停。拖动进度条或用左右方向键回看步骤。重置保留当前数据。</p><p>按 / 搜索算法，按 Esc 退出专注模式。</p>'
 if(key==='circular')circular.dialog(edit)
 modal.showModal()
}
$('#edit').onclick=()=>dialog(true);$('#help').onclick=()=>dialog(false)
$('#cancel').onclick=()=>modal.close()
$('#form').onsubmit=e=>{
 e.preventDefault()
 if(key==='circular'){circular.apply();return}
 const a=$('#values').value.trim().split(/[,，\s]+/).map(Number)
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
if(location.hash==='#circular'){key='circular';open=group()}
window.addEventListener('hashchange',()=>{
 if(location.hash==='#circular'){key='circular';open=group();$('#query').value='';directory();init()}
})
directory();init()
