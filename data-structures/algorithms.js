const groups=[
 ['线性表','between-horizontal-start','reverse'],
 ['栈与队列','layers','stack','queue','circular'],
 ['树与二叉树','network','pre','mid','post'],
 ['图','waypoints','bfs','dfs'],
 ['查找','scan-search','binary','linear'],
 ['排序','arrow-down-wide-narrow','bubble','select','insert']
]
// 名称、英文名、最坏时间、辅助空间、伪代码
const catalog={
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
 const a=input.slice(),n=a.length,frames=[],seq=[]
 let active=[],fixed=[],line=0,round=1,comp=0,swaps=0,endText='操作完成',metric='交换次数'
 function step(prompt,options=[],answer=0,why=''){
  frames.push({a:[...a],active:[...active],fixed:[...fixed],seq:[...seq],line,round,comp,swaps,prompt,options,answer,why})
 }
 function swap(i,j){[a[i],a[j]]=[a[j],a[i]];swaps++}
 function pair(i,j){
  active=[i,j]
  step('比较 '+a[i]+' 和 '+a[j]+'，是否需要交换？',['保持不变','交换位置'],+(a[i]>a[j]),'升序排列时，只有左值大于右值才交换。')
  comp++
  if(a[i]>a[j]){swap(i,j);return true}
 }
 if(k==='bubble'){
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
    step('当前最小值为 '+a[m]+'，要更新为 '+a[j]+' 吗？',['保持不变','更新最小值'],+(a[j]<a[m]),'只有更小时才更新最小值。')
    comp++;if(a[j]<a[m])m=j
   }
   if(m!==i){active=[i,m];line=4;step('点击最小值应放入的位置。',[],i,'放到未排序部分的首位。');swap(i,m)}
   fixed.push(i)
  }
 }else if(k==='reverse'){
  for(let i=0;i<n>>1;i++){
   line=2;round=i+1;active=[i];let j=n-i-1
   step('点击与下标 '+i+' 对称的元素。',[],j,'对称位置的下标之和为 n − 1。')
   swap(i,j);fixed.push(i,j)
  }
 }else if(k==='binary'||k==='linear'){
  let l=0,r=n-1;endText='查找结束，未找到 '+x
  while(l<=r){
   let m=k==='binary'?(l+r)>>1:l
   active=[m];line=k==='binary'?3:1;round=comp+1
   step('目标值为 '+x+'，当前值为 '+a[m]+'。',k==='binary'?['向左查找','找到目标','向右查找']:['继续查找','找到目标'],a[m]===x?1:k==='binary'&&a[m]<x?2:0,k==='binary'?'目标更小就向左，更大就向右，相等则命中。':'比较当前值和目标值是否相等。')
   comp++
   if(a[m]===x){endText='找到 '+x+'，下标为 '+m;break}
   if(k==='binary'&&x<a[m])r=m-1;else l=m+1
   fixed=a.map((_,i)=>i).filter(i=>i<l||i>r)
  }
  if(l>r)active=[]
  return finish()
 }else{
  const order=[],seen=new Set()
  function walk(i){
   if(i>=n)return
   if(k==='pre')order.push(i)
   walk(2*i+1)
   if(k==='mid')order.push(i)
   walk(2*i+2)
   if(k==='post')order.push(i)
  }
  function dfs(i){seen.add(i);order.push(i);for(let j of adjacent(i))if(!seen.has(j))dfs(j)}
  function adjacent(i){return edges.filter(e=>e.includes(i)).map(e=>e[0]+e[1]-i).sort((a,b)=>a-b)}
  if(k==='dfs')dfs(0)
  else if(k==='bfs'){
   order.push(0);seen.add(0)
   for(let i of order)for(let j of adjacent(i))if(!seen.has(j)){order.push(j);seen.add(j)}
  }else if(['stack','queue'].includes(k)){
   order.push(...a.keys());if(k==='stack')order.reverse()
  }else walk(0)
  const tips={pre:'根 → 左 → 右',mid:'左 → 根 → 右',post:'左 → 右 → 根',bfs:'从顶点 0 开始，按编号升序访问邻接点，逐层遍历',dfs:'从顶点 0 开始，优先深入编号较小的未访问邻接点',stack:'右端为栈顶，后进先出',queue:'左端为队头，先进先出'}
  for(let i of order){
   round=seq.length+1;line={pre:2,mid:3,post:4,bfs:2}[k]??1
   step(tips[k]+'。点击下一项。',[],i,'下一项的编号或下标是 '+i+'。')
   seq.push(a[i]);fixed.push(i)
  }
 }
 fixed=[...a.keys()];active=[]
 function finish(){line=-1;step(endText);return frames}
 return finish()
}
