const chapter=(id,...fields)=>Object.assign(fields,{id})
const groups=[
 chapter('list','线性表','between-horizontal-start','reverse'),
 chapter('stack','栈与队列','layers','stack','queue','circular'),
 chapter('tree','树与二叉树','network','pre','mid','post'),
 chapter('graph','图','waypoints','bfs','dfs'),
 chapter('search','查找','scan-search','binary','linear'),
 chapter('sort','排序','arrow-down-wide-narrow','bubble','select','insert','heap','merge')
]
// 名称、英文名、最坏时间、辅助空间
const catalog={
 heap:['堆排序','Heap Sort','n log n','1'],
 merge:['归并排序','Merge Sort','n log n','n'],
 circular:['循环队列','Circular Queue','1','1'],
 bubble:['冒泡排序','Bubble Sort','n²','1'],
 select:['简单选择排序','Selection Sort','n²','1'],
 insert:['直接插入排序','Insertion Sort','n²','1'],
 reverse:['顺序表逆置','Array Reversal','n','1'],
 stack:['顺序栈出栈','Stack Pop','n','1'],
 queue:['顺序队列出队','Queue Dequeue','n','1'],
 binary:['折半查找','Binary Search','log n','1'],
 linear:['顺序查找','Linear Search','n','1'],
 bfs:['广度优先遍历','BFS','V + E','V'],
 dfs:['深度优先遍历','DFS','V + E','V']
}
for(const [i,k] of ['pre','mid','post'].entries()){
 catalog[k]=[['先序遍历','中序遍历','后序遍历'][i],['Preorder','Inorder','Postorder'][i],'n','h']
}
function simulate(k,input,x,shape={}){
 const a=input.slice(),n=a.length,frames=[],seq=[],ids=a.map((_,i)=>i)
 let active=[],fixed=[],round=1,comp=0,swaps=0,detail={},why=''
 function step(prompt,options,answer,reason){
  frames.push({a:a.slice(),ids:ids.slice(),active:active.slice(),fixed:fixed.slice(),seq:seq.slice(),
   round,comp,swaps,prompt,options,answer,why:reason,reason:why,...detail})
  why=reason
 }
 function finish(msg){

  step(msg,[],null,'')
  return frames
 }
 function swap(i,j){
  for(const list of [a,ids])[list[i],list[j]]=[list[j],list[i]]
  swaps++
 }
 function pair(i,j){
  active=[i,j]
  const move=a[i]>a[j]
  step('按升序排列，'+a[i]+' 和 '+a[j]+' 要交换吗？',['保持','交换'],+move,
    move?a[i]+' > '+a[j]+'，较大的数应在右边。':a[i]+' ≤ '+a[j]+'，保留原顺序。')
  comp++
  if(move)swap(i,j)
  return move
 }
 if(k==='heap'){
  let size=n
  const first=Math.floor(n/2)-1
  function sift(p,building){
   const root=p,path=[p]
   while(2*p+1<size){
    const l=p*2+1,r=l+1,children=r<size?[l,r]:[l]
    const big=r<size&&a[r]>a[l]?r:l
    const tie=r<size&&a[l]===a[r],ok=a[p]>=a[big]
    active=[p,...children];
    detail={stage:building?'build':'sort',root,path:path.slice(),phase:building?'建大根堆':'向下调整',size,parent:p,children}
    const choice=children.length===1?'唯一的孩子':tie?'左孩子（同值时选左）':'较大的孩子'
    step('若 '+a[p]+' 小于孩子，点击'+choice+'，否则选「无需交换」。',[],ok?-1:big,
      ok?'父结点 '+a[p]+' 不小于每个孩子，当前子树已满足堆序。':
      a[p]+' < '+a[big]+'，与'+choice+'交换，让 '+a[big]+' 上移。')
    comp+=children.length
    if(ok)break
    swap(p,big);p=big;path.push(p)
    why+=2*p+1<size?' 继续检查下标 '+p+'。':' 已到叶子，本次调整结束。'
   }
  }
  for(let p=first;p>=0;p--){
   round=first-p+1
   sift(p,true)
  }
  active=[0];
  detail={stage:'ready',phase:'大根堆已建好',size}
  step('最大值 '+a[0]+' 已在堆顶。观察整棵树，再开始排序。',['开始排序'],0,
    '每个父结点都不小于它的孩子，因此堆顶是当前最大值。')
  while(size>1){
   active=[0,size-1];round=n-size+1
   detail={stage:'sort',phase:'取出最大值',size,extract:true}
   step('点击堆顶 '+a[0]+' 或堆尾 '+a[size-1]+'，交换两者。',[],0,'最大值 '+a[0]+' 放到下标 '+(size-1)+'，堆的范围缩小一格。')
   swap(0,--size);fixed.push(size)
   sift(0,false)
  }
  detail={stage:'done',size:0}
 }else if(k==='merge'){
  // 每趟使用独立的输出数组。以原始下标区分相等的值。
  let writes=0
  for(let width=1;width<n;width*=2,round++){
   const out=[]
   for(let start=0;start<n;start+=2*width){
    const mid=Math.min(start+width,n),end=Math.min(start+2*width,n)
    let i=start,j=mid
    while(i<mid||j<end){
     const both=i<mid&&j<end,left=j===end||(i<mid&&a[i]<=a[j]),pick=left?i:j
     active=[...(i<mid?[i]:[]),...(j<end?[j]:[])]

     detail={start,mid,end,width,i,j,out:out.slice(),writes,phase:'第 '+round+' 趟 · 段长 '+width}
     step(both?'点击较小的队首，相等时先取左侧。':'点击剩余段的队首，依次写入结果。',[],pick,
      !both?'只剩一段，按原顺序复制 '+a[pick]+'。':a[i]===a[j]?'两数相等，先取左侧，保持原有相对顺序。':
      a[pick]+' 较小，先写入结果区。')
     if(both)comp++
     out.push(ids[pick]);writes++
     if(left)i++;else j++
    }
   }
   out.forEach((id,i)=>{ids[i]=id;a[i]=input[id]})
   if(width*2<n){
    active=[]
    detail={out:out.slice(),writes,width,passEnd:true,phase:'第 '+round+' 趟完成'}
    step('本趟已写满结果区，下一趟将合并更长的有序段。',['进入下一趟'],0,
     '每段最多 '+(width*2)+' 项，按相邻两段继续合并。')
   }
  }
  detail={out:ids.slice(),writes}
 }else if(k==='bubble'){

  for(let r=n-1;r>0;r--){
   round=n-r
   for(let j=0;j<r;j++)pair(j,j+1)
   fixed.push(r)
  }
 }else if(k==='insert'){

  for(let i=1;i<n;i++){
   round=i
   for(let j=i;j>0;j--)if(!pair(j-1,j))break
   fixed=Array.from({length:i+1},(_,t)=>t)
  }
 }else if(k==='select'){
  for(let i=0;i<n-1;i++){
   round=i+1
   let m=i
   active=[i];detail={stage:'seed',i}
   step('点击未归位区的第一个数，把它设为本轮初始最小值。',[],i,
     '从下标 '+i+' 开始，先记住 '+a[i]+' 的位置。')
   for(let j=i+1;j<n;j++){
    active=[m,j];detail={stage:'compare',i,m,j}
    const smaller=a[j]<a[m]
    step('当前最小值是 '+a[m]+'，遇到 '+a[j]+'，要更新吗？',['保留 '+a[m],a[m]===a[j]?'更新到下标 '+j:'更新为 '+a[j]],+smaller,
      smaller?a[j]+' < '+a[m]+'，最小值下标改为 '+j+'，先不交换。':
       a[j]+' ≥ '+a[m]+'，保留下标 '+m+' 的候选值。')
    comp++
    if(smaller)m=j
   }
   active=[m];detail={stage:'place',i,m}
   step(m===i?'最小值已在首位，点击它确认归位。':'比较结束。点击本轮最小值，把它换到下标 '+i+'。',[],m,
    m===i?a[m]+' 已在下标 '+i+'，无需交换。':a[m]+' 是本轮最小值，与下标 '+i+' 的 '+a[i]+' 交换。')
   if(m!==i)swap(i,m)
   fixed.push(i)
  }
  detail={stage:'done'}
  why+=' 最后一个数自动归位。'
 }else if(k==='reverse'){
  for(let i=0;i<(n>>1);i++){
   round=i+1;active=[i,n-i-1]
   step('点击与左指针相对的右端元素。',[],n-i-1,'下标 '+i+' 和 '+(n-i-1)+' 的和为 '+(n-1)+'，交换后两端归位。')
   swap(i,n-i-1);fixed.push(i,n-i-1)
  }
  active=[]
  return finish(n%2?'逆置完成，中间元素 '+a[n>>1]+' 保持原位。':'逆置完成，两指针已交错。')
 }else if(k==='binary'||k==='linear'){
  let l=0,r=n-1
  const binary=k==='binary'
  while(l<=r){
   const m=binary?(l+r)>>1:l,hit=x===a[m],lower=x<a[m]
   detail={l,r,m};active=[m];round=comp+1
   const reason=hit?x+' 与当前值相等，查找成功。':binary?
    (lower?x+' < '+a[m]+'，high 移到 '+(m-1)+'。':x+' > '+a[m]+'，low 移到 '+(m+1)+'。'):
    x+' 与 '+a[m]+' 不相等，继续向右查找。'
   step('目标 '+x+'，'+(binary?'中间值':'当前值')+' '+a[m]+'。下一步怎么做？',
    binary?['保留左半','找到','保留右半']:['继续查找','找到'],hit?1:binary&&!lower?2:0,reason)
   comp++
   if(hit)return finish('找到 '+x+'，下标为 '+m+'。')
   if(binary&&lower)r=m-1;else l=m+1
   fixed=a.map((_,i)=>i).filter(i=>i<l||i>r)
  }
  detail={l,r};active=[]
  return finish((binary?'low > high，区间为空':'已检查全部元素')+'，未找到 '+x+'。')
 }else if(k==='stack'||k==='queue'){
  const stack=k==='stack'
  for(let t=0;t<n;t++){
   const i=stack?n-1-t:t
   active=[i];
   step(stack?'点击栈顶元素出栈。':'点击队首元素出队。',[],i,
    stack?'后进先出，取出栈顶 '+a[i]+'，top 减 1。':'先进先出，取出队首 '+a[i]+'，front 加 1。')
   seq.push(a[i]);fixed.push(i)
  }
  active=[]
  return finish(stack?'栈已空，top = −1。':'队列已空，front 与 rear 重合。')
 }else{
  const seen=new Set(),path=[],bfs=k==='bfs',dfs=k==='dfs',isGraph=bfs||dfs
  const start=shape.start??0,order=shape.desc?'降序':'升序'
  const rule=isGraph?'起点 '+a[start]+' · 邻点'+order+' · 未访问顶点按字母顺序接续':
   {pre:'先序 · 根 → 左 → 右',mid:'中序 · 左 → 根 → 右',post:'后序 · 左 → 右 → 根'}[k]
  const adj=a.map(()=>[])
  if(isGraph){
   const links=shape.links??a.slice(1).map((_,i)=>[i,i+1])
   for(const [u,v] of links){
    adj[u].push(v)
    if(!shape.directed)adj[v].push(u)
   }
   for(const row of adj)row.sort((u,v)=>shape.desc?v-u:u-v)
  }
  let trail=[]
  function visit(i,why,queue=[]){
   detail={path:path.slice(),trail,queue:queue.slice(),rule}
   step('点击下一个要访问的'+(isGraph?'顶点。':'结点。'),[],i,why)
   seq.push(a[i]);fixed.push(i);trail=[]
  }
  function walk(i){
   if(i==null||i>=n||seen.has(i))return
   seen.add(i);path.push(i);trail.push(i)
   if(dfs){
    visit(i,'访问 '+a[i]+'，先深入未访问的邻点，走不通再回退。')
    for(const j of adj[i])walk(j)
   }else{
    const [left,right]=shape.kids?shape.kids[i]:[2*i+1,2*i+2]
    if(k==='pre')visit(i,'先访问根 '+a[i]+'，再遍历左右子树。')
    walk(left)
    if(k==='mid')visit(i,'左子树已处理，访问根 '+a[i]+'。')
    walk(right)
    if(k==='post')visit(i,'子树都已处理，访问根 '+a[i]+'。')
   }
   path.pop();if(path.length)trail.push(path.at(-1))
  }
  for(const root of isGraph?[start,...ids]:[0]){
   if(seen.has(root))continue
   if(!bfs){walk(root);continue}
   seen.add(root)
   const q=[root]
   for(let head=0;head<q.length;head++){
    const i=q[head],next=adj[i].filter(j=>!seen.has(j))
    visit(i,'顶点 '+a[i]+' 出队，'+(next.length?next.map(v=>a[v]).join('、')+' 依次入队。':'没有新的邻接点。'),q.slice(head))
    for(const j of next){seen.add(j);q.push(j)}
   }
  }
  detail={path:[],trail,queue:[],rule}
  return finish('遍历完成，共访问 '+n+' 个'+(isGraph?'顶点。':'结点。'))
 }
 fixed=[...a.keys()];active=[]
 return finish('排序完成，所有元素已按升序排列。')
}
