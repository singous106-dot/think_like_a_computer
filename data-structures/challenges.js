function examAvailable(){return ['heap','bfs','dfs','pre','mid','post','stack','queue'].includes(key)}
function examFigure(s){
 if(isTreeWalk())return drawTree(treeModel.nodes[0],[],s.order.map(i=>treeModel.nodes[i]),true)
 if(isWalk()){
  const lines=net.links.map(([i,j])=>{
   const [a,b]=net.coords[i],[c,d]=net.coords[j]
   const x=(c-a)*5,y=(d-b)*2.6,u=Math.hypot(x,y)
   return '<line x1="'+a*5+'" y1="'+b*2.6+'" x2="'+c*5+'" y2="'+d*2.6+'"/>'+
    (net.directed?'<path transform="translate('+c*5+','+d*2.6+') rotate('+Math.atan2(y,x)*180/Math.PI+')" d="M-24 0l-15 -7v14Z" fill="#47776a"/>':'')
  }).join('')
  return note(frames[0].rule)+'<div class="labTree weighted" style="aspect-ratio:500/260"><svg viewBox="0 0 500 260">'+lines+'</svg>'+
   net.coords.map(([x,y],i)=>'<button class="labDot '+(s.order.includes(i)?'nearNode':'')+'" data-i="'+i+'" style="left:'+x+'%;top:'+y+'%">'+data[i]+'</button>').join('')+'</div>'
 }
 return cells(key==='heap'?'工作数组':'初始序列',s.a,workSelection==null?[]:[workSelection],s.order,true)
}
workModels.exam={
 title:'考研挑战 · 提交后判分',
 init(){return {a:data.slice(),order:[],grade:null,count:''}},
 draw(s){
  const heap=key==='heap'
  const instructions=heap?'按教材从最后一个非叶结点向前建大根堆，相等时优先左孩子。依次点击两个位置交换，再填建堆的关键字比较次数。':
   '按「'+catalog[key][0]+'」依次点击所有位置，每个位置只能用一次。提交前可以撤销。'
  return note(instructions)+examFigure(s)+(heap?
   '<label>关键字比较次数　<input id="examCount" type="number" min="0" value="'+s.count+'"></label>':
   chain('你的作答',s.order.map(i=>data[i])))+
   '<div class="workTools">'+actionBtn('grade','提交判分',true,!!s.grade)+'</div>'+(s.grade?workMsg(s.grade):'')
 },
 act(s,op){
  requireInput(!s.grade,'已交卷，重新开始可再次作答。')
  const heap=key==='heap'
  if(op==='grade'){
   if(heap){
    requireInput(/^\d+$/.test(s.count),'请填写关键字比较次数。')
    const goal=frames.find(f=>f.stage==='ready')
    const ok=s.a.every((x,i)=>x===goal.a[i]),count=Number(s.count)===goal.comp
    const valid=s.a.every((x,i)=>!i||s.a[(i-1)>>1]>=x)
    s.grade=((ok?70:0)+(count?30:0))+' / 100。'+(ok?'建堆结果正确。':valid?'满足堆序，但不符合本题指定的建堆过程。':'仍有孩子大于父结点。')+' 参考结果 '+goal.a.join('、')+'，关键字比较 '+goal.comp+' 次。'
   }else{
    requireInput(s.order.length===data.length,'请完成全部位置后提交。')
    const wrong=s.order.findIndex((i,j)=>frames[j].answer!==i)
    const score=Math.round(100*s.order.filter((i,j)=>i===frames[j].answer).length/data.length)
    s.grade=score+' / 100。'+(wrong<0?'顺序全部正确。':'第 '+(wrong+1)+' 步开始偏离。参考顺序 '+frames.at(-1).seq.join(' → ')+'。')
   }
   return
  }
  const i=+op
  if(heap){
   if(workSelection==null){workSelection=i;return 'select'}
   swapAt(s.a,workSelection,i)
  }else{
   requireInput(!s.order.includes(i),'该位置已经选过。')
   s.order.push(i)
  }
 }
}
benchEl.addEventListener('input',e=>{
 if(e.target.id==='examCount')workState().count=e.target.value
})
benchEl.addEventListener('click',e=>{
 const b=e.target.closest('[data-i]')
 if(b&&workActive==='exam')perform(b.dataset.i)
})
function compareMatching(raw){
 const [text,pattern]=safeText(raw.trim(),/^[a-zA-Z]{2,20} +[a-zA-Z]{1,10}$/,'请用空格分隔主串（2～20 个字母）和模式串（1～10 个字母）。').split(/ +/)
 requireInput(pattern.length<=text.length,'模式串不能长于主串。')
 const pi=prefixTable([...pattern]),shift=pi.map((_,i)=>i?pi[i-1]:-1)
 const solve=fast=>{
  let i=0,j=0,steps=[]
  while(i<text.length&&j<pattern.length){
   const same=text[i]===pattern[j]
   steps.push([i,j,same])
   if(same){i++;j++}
   else if(!fast){i=i-j+1;j=0}
   else if(j)j=pi[j-1]
   else i++
  }
  return {steps,hit:j===pattern.length?i-j:-1}
 }
 return {text,pattern,pi,shift,bf:solve(false),kmp:solve(true),t:0}
}
workModels.compareText={
 title:'同串对照 · BF 与 KMP',
 init(){return compareMatching(['bf','kmp'].includes(key)?data:'AAAAAAB AAAB')},
 draw(s){
  const {bf,kmp,t,pattern,text}=s
  const line=(name,a)=>'<tr><th>'+name+'</th>'+a.map(v=>'<td>'+v+'</td>').join('')+'</tr>'
  const tables='<div class="btScroll"><table style="margin:auto">'+line('模式串',[...pattern])+line('π[i]',s.pi)+line('next₀[i]',s.shift)+line('next₁[i+1]',s.shift.map(x=>x+1))+'</table></div>'
  const panel=(name,v)=>{
   if(t>=v.steps.length)return workMsg(name+' 共比较 '+v.steps.length+' 次，'+(v.hit<0?'未命中':'起始下标 '+v.hit)+'。')
   const [i,j,same]=v.steps[t]
   return '<div class="compareLine"><b>'+name+'　i = '+i+'　j = '+j+'　'+(same?'相等':'失配')+'</b><br>'+
    [text,' '.repeat(i-j)+pattern].map(row=>[...row].map((c,k)=>k===i?'<mark>'+c+'</mark>':c).join('')).join('<br>')+'</div>'
  }
  return '<div class="workTools"><input id="cmpInput" class="wideField" aria-label="主串和模式串" value="'+text+' '+pattern+'">'+actionBtn('apply','应用',true)+actionBtn('case','重复前缀示例')+'</div>'+
   tables+note('零基 next 的首项为 −1，其余项取前一列的 π。改用一基时每项加 1。')+
   panel('BF',bf)+panel('KMP',kmp)+
   '<div class="workTools">'+actionBtn('step','比较一次',true,t>=Math.max(bf.steps.length,kmp.steps.length))+actionBtn('end','查看结果')+'</div>'+
   note('只统计匹配阶段的字符比较，不计构表。')
 },
 act(s,op){
  if(op==='apply'||op==='case')Object.assign(s,compareMatching(op==='case'?'AAAAAAAAAAB AAAAB':$('#cmpInput').value))
  else s.t=op==='end'?Math.max(s.bf.steps.length,s.kmp.steps.length):s.t+1
 }
}
function partitionPlan(values,method,strategy){
 const a=values.slice(),rows=[],fixed=[]
 function sort(l,r,depth){
  if(l>r)return
  if(l===r){fixed.push(l);return {v:a[l],leaf:true}}
  const pick=strategy==='middle'?(l+r)>>1:strategy==='last'?r:l
  const initial=a.slice()
  swapAt(a,l,pick)
  let i=l,j=r
  const x=a[l]
  if(method==='hole'){
   while(i<j){
    while(i<j&&a[j]>=x)j--
    a[i]=a[j]
    while(i<j&&a[i]<=x)i++
    a[j]=a[i]
   }
   a[i]=x
  }else{
   while(i<j){
    while(i<j&&a[j]>=x)j--
    while(i<j&&a[i]<=x)i++
    if(i<j)swapAt(a,i,j)
   }
   swapAt(a,l,i)
  }
  const row={l,r,depth,x,i,pick,initial,before:fixed.slice(),a:a.slice()}
  rows.push(row);fixed.push(i)
  const node={v:x,id:rows.length-1}
  row.node=node
  node.l=sort(l,i-1,depth+1);node.r=sort(i+1,r,depth+1)
  return node
 }
 const tree=sort(0,a.length-1,1)
 return {rows,tree,a}
}
function partialTree(p,step){
 if(!p||p.leaf||p.id>=step)return null
 return {v:p.v,l:partialTree(p.l,step),r:partialTree(p.r,step)}
}
workModels.partition={
 title:'快速排序 · 一趟划分与递归层次',
 init(){return {input:nums(data),method:'hole',strategy:'first',step:0}},
 draw(s){
  const {rows,tree,a}=partitionPlan(s.input,s.method,s.strategy),row=rows[s.step]
  const config='<div class="workTools">'+choices('partKind',[['hole','挖坑法'],['swap','双指针交换法']],s.method)+choices('pivotKind',[['first','首项枢轴'],['middle','中间项枢轴'],['last','末项枢轴']],s.strategy)+'</div>'
  if(!row)return config+cells('有序结果',a,[rows.at(-1).i],indices(a.length))+drawTree(tree,[rows.at(-1).node])+workMsg('共 '+rows.length+' 趟划分，涉及 '+Math.max(...rows.map(x=>x.depth))+' 个划分层。'+(rows.every(x=>x.i===x.l||x.i===x.r)?'每次都有一边为空，出现最坏划分。':'同一层可以有多个递归调用。'))
  const side=(l,r)=>l<=r?'['+l+', '+r+']':'空'
  return config+cap('第 '+(s.step+1)+' 趟　·　第 '+row.depth+' 层　·　区间 '+side(row.l,row.r))+
   cells('划分前 · 枢轴 '+row.x,row.initial,[row.pick],row.before)+
   cells('点击本趟划分后枢轴所在的下标',row.initial.map((x,k)=>k>=row.l&&k<=row.r?'?':x),[],row.before,true)+
   (s.step?workMsg('上一趟的两个子区间　'+side(rows[s.step-1].l,rows[s.step-1].i-1)+' 和 '+side(rows[s.step-1].i+1,rows[s.step-1].r)):'')+
   (s.step?drawTree(partialTree(tree,s.step),[],[]):'')+
   note('先把枢轴换到首位。从右找严格更小、从左找严格更大。只有长度大于 1 的区间需要划分。')+
   '<div class="workTools">'+actionBtn('show','演示本趟')+actionBtn('worst','试试有序输入')+'</div>'
 },
 act(s,op){
  if(op==='worst'){s.input.sort((a,b)=>a-b);s.step=0;return}
  if(op.startsWith('config:')){const [,field,value]=op.split(':');s[field]=value;s.step=0;return}
  const r=partitionPlan(s.input,s.method,s.strategy).rows[s.step]
  requireInput(op==='show'||+op===r.i,'检查左右扫描的停止条件，注意相等元素。')
  s.step++
 }
}
benchEl.addEventListener('click',e=>{
 const b=e.target.closest('[data-i]')
 if(b&&workActive==='partition')perform(b.dataset.i)
})
benchEl.addEventListener('change',e=>{
 if(workActive==='partition')perform('config:'+(e.target.id==='partKind'?'method':'strategy')+':'+e.target.value)
})
