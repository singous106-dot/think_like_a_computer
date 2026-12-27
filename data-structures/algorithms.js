const groups=[
 ['线性表','between-horizontal-start','reverse'],
 ['栈与队列','layers','stack','queue','circular'],
 ['树与二叉树','network','pre','mid','post'],
 ['图','waypoints','bfs','dfs'],
 ['查找','scan-search','binary','linear'],
 ['排序','arrow-down-wide-narrow','bubble','select','insert','heap','merge']
]
// 名称、英文名、最坏时间、辅助空间、伪代码
const catalog={
 heap:['堆排序','Heap Sort','n log n','1','for p = n // 2 − 1 down to 0\n    siftDown(A, p, n)\nfor end = n − 1 down to 1\n    swap(A[0], A[end])\n    siftDown(A, 0, end)'],
 merge:['归并排序','Merge Sort','n log n','n','for width = 1, 2, 4, … while width < n\n    for each pair of runs L, R\n        while L and R are nonempty\n            if L[0] ≤ R[0]: take(L)\n            else: take(R)\n        append remaining elements\n    A = result'],
 circular:['循环队列','Circular Queue','1','1',''],
 bubble:['冒泡排序','Bubble Sort','n²','1','for end = n − 1 down to 1\n    for j = 0 to end − 1\n        if A[j] > A[j + 1]\n            swap(A[j], A[j + 1])'],
 select:['简单选择排序','Selection Sort','n²','1','for i = 0 to n − 2\n    min = i\n    for j = i + 1 to n − 1\n        if A[j] < A[min]: min = j\n    swap(A[i], A[min])'],
 insert:['直接插入排序','Insertion Sort','n²','1','for i = 1 to n − 1\n    j = i\n    while j > 0 and A[j − 1] > A[j]\n        swap(A[j − 1], A[j])\n        j = j − 1'],
 reverse:['顺序表逆置','Array Reversal','n','1','left = 0, right = n − 1\nwhile left < right\n    swap(A[left], A[right])\n    left++, right--'],
 stack:['顺序栈出栈','Stack Pop','n','1','while top ≥ 0\n    output(A[top])\n    top = top − 1'],
 queue:['顺序队列出队','Queue Dequeue','n','1','while front < rear\n    output(A[front])\n    front = front + 1'],
 binary:['折半查找','Binary Search','log n','1','low = 0, high = n − 1\nwhile low ≤ high\n    mid = floor((low + high) / 2)\n    if A[mid] == x: return mid\n    if A[mid] < x: low = mid + 1\n    else: high = mid − 1\nreturn −1'],
 linear:['顺序查找','Linear Search','n','1','for i = 0 to n − 1\n    if A[i] == x: return i\nreturn −1'],
 bfs:['广度优先遍历','BFS','V + E','V','mark(start), enqueue(start)\nwhile queue is not empty\n    v = dequeue(), visit(v)\n    for w in neighbors(v)\n        if unseen(w): mark(w), enqueue(w)'],
 dfs:['深度优先遍历','DFS','V + E','V','DFS(v):\n    mark(v), visit(v)\n    for w in neighbors(v)\n        if unseen(w): DFS(w)']
}
for(const [i,k] of ['pre','mid','post'].entries()){
 let body=['    traverse(v.left)','    traverse(v.right)']
 body.splice(i,0,'    visit(v)')
 catalog[k]=[['先序遍历','中序遍历','后序遍历'][i],['Preorder','Inorder','Postorder'][i],'n','h',['traverse(v):','    if v == null: return',...body].join('\n')]
}
const edges=[[0,1],[0,2],[1,3],[1,4],[2,5],[2,6],[4,5],[5,6]]
function simulate(k,input,x){
 const a=input.slice(),n=a.length,frames=[],seq=[],ids=a.map((_,i)=>i)
 let active=[],fixed=[],line=0,round=1,comp=0,swaps=0,detail={},why=''
 function step(prompt,options,answer,reason){
  frames.push({a:a.slice(),ids:ids.slice(),active:active.slice(),fixed:fixed.slice(),seq:seq.slice(),
   line,round,comp,swaps,prompt,options,answer,why:reason,reason:why,...detail})
  why=reason
 }
 function finish(msg){
  line=-1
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
    active=[p,...children];line=building?1:4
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
  active=[0];line=-1
  detail={stage:'ready',phase:'大根堆已建好',size}
  step('最大值 '+a[0]+' 已在堆顶。观察整棵树，再开始排序。',['开始排序'],0,
    '每个父结点都不小于它的孩子，因此堆顶是当前最大值。')
  while(size>1){
   active=[0,size-1];line=3;round=n-size+1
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
     line=both?3:5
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
    line=6;active=[]
    detail={out:out.slice(),writes,width,passEnd:true,phase:'第 '+round+' 趟完成'}
    step('本趟已写满结果区，下一趟将合并更长的有序段。',['进入下一趟'],0,
     '每段最多 '+(width*2)+' 项，按相邻两段继续合并。')
   }
  }
  detail={out:ids.slice(),writes}
 }else if(k==='bubble'){
  line=2
  for(let r=n-1;r>0;r--){
   round=n-r
   for(let j=0;j<r;j++)pair(j,j+1)
   fixed.push(r)
  }
 }else if(k==='insert'){
  line=2
  for(let i=1;i<n;i++){
   round=i
   for(let j=i;j>0;j--)if(!pair(j-1,j))break
   fixed=Array.from({length:i+1},(_,t)=>t)
  }
 }else if(k==='select'){
  for(let i=0;i<n-1;i++){
   round=i+1
   let m=i
   for(let j=i+1;j<n;j++){
    active=[m,j];line=3
    step('当前最小值为 '+a[m]+'，要更新为 '+a[j]+' 吗？',['保持不变','更新最小值'],+(a[j]<a[m]),
     a[j]<a[m]?a[j]+' 更小，更新最小值。':a[j]+' 不小于 '+a[m]+'，保留原最小值。')
    comp++;if(a[j]<a[m])m=j
   }
   if(m!==i){active=[m];line=4;step('点击未排序区的首位，放入 '+a[m]+'。',[],i,'本轮最小值应放到下标 '+i+'。');swap(i,m)}
   fixed.push(i)
  }
 }else if(k==='reverse'){
  for(let i=0;i<(n>>1);i++){
   line=2;round=i+1;active=[i,n-i-1]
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
   detail={l,r,m};active=[m];line=binary?3:1;round=comp+1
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
   active=[i];line=1
   step(stack?'点击栈顶元素出栈。':'点击队首元素出队。',[],i,
    stack?'后进先出，取出栈顶 '+a[i]+'，top 减 1。':'先进先出，取出队首 '+a[i]+'，front 加 1。')
   seq.push(a[i]);fixed.push(i)
  }
  active=[]
  return finish(stack?'栈已空，top = −1。':'队列已空，front 与 rear 重合。')
 }else{
  const seen=new Set(),path=[],queue=[0],bfs=k==='bfs',dfs=k==='dfs'
  const rule={pre:'先序 · 根 → 左 → 右',mid:'中序 · 左 → 根 → 右',post:'后序 · 左 → 右 → 根',
    bfs:'广度优先 · 邻接点按编号升序入队',dfs:'深度优先 · 优先走编号较小的未发现邻点'}[k]
  const adjacent=i=>edges.filter(e=>e.includes(i)).map(e=>e[0]+e[1]-i).sort((a,b)=>a-b)
  let trail=[]
  function visit(i,reason){
   line={pre:2,mid:3,post:4,bfs:2,dfs:1}[k]
   detail={path:path.slice(),trail,queue:bfs?queue.slice():[],rule}
   if(!bfs&&trail.length&&fixed.length){
    const back=trail.filter(v=>!path.includes(v)||fixed.includes(v))
    if(back.length&&dfs)why+=' 回退到顶点 '+back.at(-1)+'。'
   }
   step('点击下一个要访问的'+(bfs||dfs?'顶点。':'结点。'),[],i,reason)
   trail=[];seq.push(a[i]);fixed.push(i)
  }
  function walk(i){
   if(i>=n||seen.has(i))return
   seen.add(i);path.push(i);trail.push(i)
   if(dfs){
    visit(i,'沿未访问的邻点深入到 '+i+'，已访问的顶点不再入栈。')
    for(const j of adjacent(i))walk(j)
   }else{
    if(k==='pre')visit(i,'先访问根 '+a[i]+'，再遍历左右子树。')
    walk(2*i+1)
    if(k==='mid')visit(i,'左子树已处理，访问根 '+a[i]+'。')
    walk(2*i+2)
    if(k==='post')visit(i,'两棵子树都已处理，访问根 '+a[i]+'。')
   }
   path.pop();if(path.length)trail.push(path.at(-1))
  }
  if(bfs){
   seen.add(0)
   while(queue.length){
    const i=queue[0],next=adjacent(i).filter(j=>!seen.has(j))
    visit(i,'顶点 '+i+' 出队，'+(next.length?'新发现的 '+next.join('、')+' 依次入队。':'没有新的邻接点需要入队。'))
    queue.shift();for(const j of next){seen.add(j);queue.push(j)}
   }
  }else walk(0)
  detail={path:[],trail,queue:[],rule}
  return finish('遍历完成，共访问 '+n+' 个'+(bfs||dfs?'顶点。':'结点。'))
 }
 fixed=[...a.keys()];active=[]
 return finish('排序完成，所有元素已按升序排列。')
}
