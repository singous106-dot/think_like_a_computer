// Keep ink independent of the model, the step player and the editable form fields.
;(()=>{
 const layer=$('#inkLayer'), canvas=$('#inkCanvas'), ctx=canvas.getContext('2d')
 const tools=$('#inkTools'), cursor=$('#inkCursor'), picker=$('#inkColor')
 const main=$('main'), header=$('header'), aside=$('aside')
 const pens={pen:$('#inkPen'),eraser:$('#inkEraser'),hand:$('#inkHand')}
 const colors=[['墨黑','#213a38'],['红色','#e44948'],['橙色','#ea8a16'],['绿色','#008763'],['蓝色','#3372ed'],['紫色','#9053d9']]
 const widths={pen:[2,3.5,6],eraser:[14,30,54]}, size={pen:1,eraser:1}
 const boards=new Map()
 let active=false, blank=false, tool='pen', color=picker.value, gesture=null, repaint=0
 const scene=()=>key+'/'+workActive
 const paper=()=>({past:[],future:[],visible:true})
 function board(isBlank=blank){
  const id=scene()+(isBlank?'/blank':'/page')
  if(!boards.has(id))boards.set(id,paper())
  return boards.get(id)
 }
 const pressed=(el,value)=>el.setAttribute('aria-pressed',String(value))
 const hasInk=b=>b.past.length>0&&!b.past.at(-1).clear
 const diameter=()=>tool==='hand'?0:widths[tool][size[tool]]
 const swatches=colors.map(([name,hex])=>{
  const b=document.createElement('button')
  b.title=name;b.setAttribute('aria-label',name)
  b.dataset.color=hex;b.style.setProperty('--swatch',hex)
  b.onclick=()=>{color=hex;choose('pen')}
  picker.before(b)
  return b
 })
 const weights=tools.querySelectorAll('[data-weight]')
 picker.oninput=()=>{color=picker.value;choose('pen')}
 picker.onchange=picker.oninput
 function choose(which){
  tool=which
  layer.dataset.tool=tool
  cursor.hidden=true
  cursor.style.setProperty('--nib',color)
  cursor.style.setProperty('--diameter',diameter()+'px')
  for(const [type,button] of Object.entries(pens))pressed(button,tool===type)
  for(const b of swatches)pressed(b,b.dataset.color===color)
  picker.value=color
  picker.classList.toggle('custom',!colors.some(([,hex])=>hex===color))
  picker.style.setProperty('--custom',color)
  weights.forEach(b=>{
   b.disabled=tool==='hand'
   pressed(b,+b.dataset.weight===size[tool])
  })
 }
 for(const [name,button] of Object.entries(pens))button.onclick=()=>choose(name)
 weights.forEach(b=>b.onclick=()=>{size[tool]=+b.dataset.weight;choose(tool)})
 function controls(){
  const b=board(), page=board(false)
  $('#inkUndo').disabled=!b.past.length
  $('#inkRedo').disabled=!b.future.length
  $('#inkClear').disabled=!hasInk(b)
  pressed($('#inkPage'),!blank)
  pressed($('#inkBlank'),blank)
  pens.hand.disabled=blank
  const eye=$('#showInk')
  eye.hidden=!hasInk(page)
  pressed(eye,page.visible)
  eye.title=page.visible?'隐藏批注':'显示批注'
  eye.setAttribute('aria-label',eye.title)
 }
 // Store CSS coordinates relative to the part of the lesson that was marked.
 // The canvas itself only covers the viewport, even on very long code examples.
 const anchors=['#memoryScroll','#pointerCode','#memEditor','#visual','#code','.workBody']
 function anchorAt(x,y){
  if(blank)return ''
  return anchors.find(selector=>{
   const r=$(selector)?.getBoundingClientRect()
   return r&&x>=r.left&&x<r.right&&y>=r.top&&y<r.bottom
  })||'main'
 }
 function origin(anchor){
  const el=anchor?$(anchor):canvas
  if(!el||!el.getClientRects().length)return null
  const rect=el.getBoundingClientRect()
  const scroll=el.scrollWidth>el.clientWidth||el.scrollHeight>el.clientHeight
  return {x:rect.left-el.scrollLeft,y:rect.top-el.scrollTop,clip:scroll?rect:null}
 }
 function layout(){
  const top=header.offsetHeight
  const toolbar=active?tools.offsetHeight:top
  if(active)document.body.style.setProperty('--ink-offset',Math.max(0,toolbar-top)+'px')
  layer.hidden=!active&&(!hasInk(board())||!board().visible)
  if(layer.hidden)return
  layer.style.top=toolbar+'px'
  layer.style.left=(blank?0:Math.max(0,main.getBoundingClientRect().left))+'px'
  const rect=canvas.getBoundingClientRect()
  const ratio=Math.min(devicePixelRatio||1,3)
  const w=Math.round(rect.width*ratio),h=Math.round(rect.height*ratio)
  if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h}
  ctx.setTransform(ratio,0,0,ratio,-rect.left*ratio,-rect.top*ratio)
  redraw(rect)
 }
 function schedule(){
  if(!repaint&&(active||!layer.hidden))repaint=requestAnimationFrame(()=>{repaint=0;layout()})
 }
 // Paint only the newly collected points while writing. Replay the same curves
 // on undo, scroll and resize. Erasing removes ink pixels, never page content.
 function paint(line,at,start=0,finish=true){
  const p=line.points
  if(!at||!p.length)return
  ctx.save()
  if(at.clip){
   const {left,top,width,height}=at.clip
   ctx.beginPath();ctx.rect(left,top,width,height);ctx.clip()
  }
  ctx.translate(at.x,at.y)
  ctx.globalCompositeOperation=line.erase?'destination-out':'source-over'
  ctx.strokeStyle=ctx.fillStyle=line.color
  ctx.lineWidth=line.width;ctx.lineJoin=ctx.lineCap='round'
  ctx.beginPath()
  if(!start){
   ctx.arc(p[0].x,p[0].y,line.width/2,0,Math.PI*2);ctx.fill();ctx.beginPath()
  }
  const middle=(a,b)=>[(a.x+b.x)/2,(a.y+b.y)/2]
  if(start<2)ctx.moveTo(p[0].x,p[0].y)
  else ctx.moveTo(...middle(p[start-2],p[start-1]))
  for(let i=Math.max(start,1);i<p.length;i++){
   const prev=p[i-1]
   ctx.quadraticCurveTo(prev.x,prev.y,...middle(prev,p[i]))
  }
  if(finish)ctx.lineTo(p.at(-1).x,p.at(-1).y)
  ctx.stroke()
  ctx.restore()
 }
 function redraw(rect){
  ctx.clearRect(rect.left,rect.top,rect.width,rect.height)
  const history=board().past, positions=new Map()
  let start=history.length
  while(start&&!history[start-1].clear)start--
  for(const line of history.slice(start)){
   if(!positions.has(line.anchor))positions.set(line.anchor,origin(line.anchor))
   paint(line,positions.get(line.anchor))
  }
  if(gesture?.line){
   gesture.at=origin(gesture.line.anchor)
   paint(gesture.line,gesture.at,0,false)
  }
 }
 function record(action){
  const b=board()
  b.past.push(action)
  b.future.length=0
  controls()
 }
 function edit(action){
  if(gesture)return
  const b=board()
  if(action==='clear'&&hasInk(b))record({clear:true})
  if(action==='undo'&&b.past.length)b.future.push(b.past.pop())
  if(action==='redo'&&b.future.length)b.past.push(b.future.pop())
  controls();layout()
 }
 $('#inkUndo').onclick=()=>edit('undo')
 $('#inkRedo').onclick=()=>edit('redo')
 $('#inkClear').onclick=()=>edit('clear')
 $('#showInk').onclick=()=>{
  const b=board(false)
  b.visible=!b.visible;controls();layout()
 }
 function hover(e){
  cursor.hidden=e.pointerType==='touch'||tool==='hand'
  cursor.style.left=e.clientX+'px';cursor.style.top=e.clientY+'px'
 }
 function collect(e,finish=false){
  const {line,at}=gesture
  if(!line||!at)return
  const start=line.points.length
  const events=e?.getCoalescedEvents?.()||[]
  if(e&&!events.length)events.push(e)
  for(const ev of events){
   const x=ev.clientX-at.x,y=ev.clientY-at.y,last=line.points.at(-1)
   if(!last||Math.hypot(x-last.x,y-last.y)>.35)line.points.push({x,y})
  }
  paint(line,at,start,finish)
 }
 function end(e){
  if(!gesture||e&&gesture.id!==e.pointerId)return
  const {id,line}=gesture
  if(line){
   collect(e?.type==='pointerup'?e:null,true)
   if(line.points.length)record(line)
  }
  gesture=null
  if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id)
 }
 canvas.onpointerdown=e=>{
  if(!active||gesture||e.button!==0||!e.isPrimary)return
  if(tool==='eraser'&&!hasInk(board()))return
  e.preventDefault();hover(e)
  canvas.setPointerCapture(e.pointerId)
  const anchor=anchorAt(e.clientX,e.clientY)
  gesture={id:e.pointerId,at:origin(anchor)}
  if(tool==='hand'){
   gesture.x=e.clientX;gesture.y=e.clientY
   gesture.scroll=$(anchor)
  }else{
   gesture.line={anchor,erase:tool==='eraser',width:diameter(),color,points:[]}
   collect(e)
  }
 }
 canvas.onpointermove=e=>{
  if(gesture&&e.pointerId!==gesture.id)return
  hover(e)
  if(!gesture)return
  if(gesture.line)collect(e)
  else{
   const {scroll,x,y}=gesture,dy=y-e.clientY
   const before=scroll.scrollTop
   scroll.scrollBy(x-e.clientX,dy)
   window.scrollBy(0,dy-(scroll.scrollTop-before))
   gesture.x=e.clientX;gesture.y=e.clientY
  }
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=end
 canvas.onpointerleave=()=>{cursor.hidden=true}
 canvas.oncontextmenu=e=>e.preventDefault()
 window.addEventListener('wheel',e=>{
  if(!active||e.ctrlKey)return
  if(blank||gesture){e.preventDefault();return}
  const el=$(anchorAt(e.clientX,e.clientY))
  if(el&&el!==main){
   const before=el.scrollTop
   el.scrollBy(e.deltaX,e.deltaY)
   if(el.scrollTop!==before||e.deltaX)e.preventDefault()
  }
 },{passive:false})
 function switchPaper(toBlank){
  end();blank=toBlank;layer.classList.toggle('blank',blank)
  board().visible=true
  choose(blank&&tool==='hand'?'pen':tool)
  controls();layout()
 }
 function writing(on){
  if(active===on||on&&modal.open)return
  end()
  if(on){
   if(timer){stop();draw()}
   document.body.classList.remove('show')
   tool='pen'
  }
  active=on
  tools.hidden=!on
  for(const el of [header,aside,main])el.inert=on
  document.body.classList.toggle('inking',on)
  if(!on)document.body.style.removeProperty('--ink-offset')
  switchPaper(false)
  if(on)pens.pen.focus({preventScroll:true})
  else $(document.body.classList.contains('focus')?'#focusWrite':'#write').focus({preventScroll:true})
 }
 $('#write').onclick=$('#focusWrite').onclick=()=>writing(true)
 $('#inkDone').onclick=()=>writing(false)
 $('#inkPage').onclick=()=>switchPaper(false)
 $('#inkBlank').onclick=()=>switchPaper(true)
 window.addEventListener('keydown',e=>{
  const k=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey
  if(!active){
   if(k==='b'&&!mod&&!e.altKey&&!e.repeat&&!e.isComposing&&!e.target.matches('input,textarea,select,[contenteditable]'))writing(true)
   return
  }
  e.stopPropagation()
  if(k==='escape')writing(false)
  else if(mod&&k==='z')edit(e.shiftKey?'redo':'undo')
  else if(mod&&k==='y')edit('redo')
  else if(!mod&&k==='e')choose('eraser')
  else if(!mod&&k==='p')choose('pen')
  else if(!['arrowleft','arrowright','arrowup','arrowdown','pagedown','pageup','home','end'].includes(k))return
  e.preventDefault()
 },true)
 window.addEventListener('scroll',schedule,true)
 window.addEventListener('resize',schedule)
 new ResizeObserver(schedule).observe(main)
 let last=scene()
 const pageChanged=()=>{
  if(last!==scene()){
   if(active)writing(false)
   last=scene()
   controls();layout()
  }else schedule()
 }
 window.addEventListener('hashchange',pageChanged)
 const watch=new MutationObserver(pageChanged)
 watch.observe($('#workbench'),{childList:true,attributes:true,attributeFilter:['hidden']})
 watch.observe($('h1'),{childList:true})
})()
