// Keep the rule next to the experiment. The detailed example is optional.
const lessons={
 reverse:['首尾配对，交换后向中间靠拢。','长度为 n 的表中，下标 i 的对称位置是 n − 1 − i。左右指针相遇或交错时停止。奇数个元素的正中间无需移动。'],
 stack:['栈遵循后进先出。top 指向最后放入、最先取出的元素。','这里把数组右端当作栈顶。每次先读 A[top]，再让 top 减 1。top 等于 −1 时栈空。试着和顺序队列使用同一组数据，比较输出顺序。'],
 queue:['队列遵循先进先出。front 指向最早入队的元素。','rear 指向队尾元素之后的位置。每次先读 A[front]，再让 front 加 1。这里只演示出队，因此 rear 保持不变。两者重合时队空。'],
 pre:['先序先访问根，再走左子树，最后走右子树。','每进入一棵子树，先记录它的根。遇到空孩子就返回上层，寻找还没有走过的分支。观察当前路径和已经写出的序列。'],
 mid:['中序先走左子树，再访问根，最后走右子树。','先沿左孩子一路向下。遇到空结点后返回，记录刚返回的父结点，再进入右子树。只有二叉搜索树的中序序列才有相应的有序性保证。'],
 post:['后序先走完左右子树，再访问根。','从根进入左子树时暂不记录它。两个孩子都处理完才能输出父结点，所以整棵树的根最后出现。'],
 bfs:['广度优先按层展开。先发现的顶点先入队，也先访问。','从编号 0 开始，点击队首。将它尚未发现的邻点按编号从小到大入队，入队即标记，避免重复。小数字是顶点编号，队列也使用编号。'],
 dfs:['深度优先沿一条路走到底，走不通就回退。','从编号 0 开始，优先走编号最小的未访问邻点。若没有这样的邻点，就沿栈退回上一个仍有分支的顶点。圆旁小数字是编号。'],
 binary:['折半查找只在有序区间内进行，每次比较都能排除一侧。','区间含 low 和 high 两端，mid 取两者平均值向下取整。目标更小就令 high = mid − 1，更大就令 low = mid + 1。相等时命中。若 low > high，说明目标不存在。'],
 linear:['从左到右逐个比较，遇到第一个目标值就停止。','顺序查找无需事先排序。如果当前元素不相等，就向右移一格。检查完最后一项仍未命中，才能确定目标不存在。'],
 bubble:['每轮从左向右比较相邻两项，把最大值送到未排序区的最右端。','左边更大才交换，相等时保持原顺序。每轮结束后，右边多一个已归位的数，下一轮就少比较一对。'],
 select:['每轮找出未排序区的最小值，再把它放到这一段的首位。','先把首项当作候选值。看到更小的就更新候选位置，扫描结束后才交换。观察它和冒泡排序的交换次数有什么不同。'],
 insert:['左侧保持有序。把右边的下一项逐步向左移动，直到它找到合适的位置。','这里用相邻交换演示直接插入。左邻居更大时继续向左交换，否则本轮结束。有序区内的元素在下一轮仍可能移动。'],
 merge:['从长度为 1 的有序段开始，两两合并。每一趟结束后，段长翻倍。','每次只比较两个段首，取较小值写入结果区。相等时先取左段，这样原来靠前的元素仍在前面。某段先用完时，把另一段剩余元素依次写入。']
}
let currentLesson
function lesson(f){
 const intro=$('#intro'),coach=$('#coach')
 const heap=key==='heap'
 document.body.classList.toggle('heap',heap)
 intro.hidden=key==='circular'
 coach.hidden=!heap
 if(key!==currentLesson){
  currentLesson=key
  intro.innerHTML=''
  if(lessons[key]){
   const [rule,more]=lessons[key]
   intro.innerHTML='<details><summary>'+icon('book-open')+'<span>'+rule+'</span><b>原理</b></summary><p>'+more+'</p></details>'
  }
 }
 if(!heap)return
 const n=data.length,first=Math.floor(n/2)-1
 const build=f.stage==='build',ready=f.stage==='ready',done=f.stage==='done'
 const sortStart=frames.findIndex(s=>s.extract)
 const order=Array.from({length:first+1},(_,t)=>first-t)
 const tab=(name,step,selected)=>'<button data-step="'+step+'" aria-pressed="'+selected+'">'+name+'</button>'
 intro.innerHTML=tab('① 建大根堆',0,build||ready)+tab('② 逐轮排序',sortStart,!build&&!ready)+
  '<small>点击阶段可从该阶段起点练习</small>'
 intro.onclick=e=>{
  const button=e.target.closest('button[data-step]')
  if(button&&key==='heap')go(Number(button.dataset.step))
 }
 const rule='大根堆要求每个父结点都不小于它的孩子。'
 const title=t=>'<strong>'+t+'</strong>'
 const paragraph=t=>'<p>'+t+'</p>'
 const steps=order.map(i=>{
  const status=ready||i>f.root?'past':i===f.root?'here':''
  return '<span class="'+status+'">'+i+'</span>'
 }).join('<i>→</i>')
 if(build||ready){
  const start='<div class="startRule">'+title('从最后一个非叶结点开始')+
   paragraph('下标从 0 开始，起点是 <b style="white-space:nowrap">⌊'+n+' / 2⌋ − 1 = '+first+'</b>，初值为 <b>'+data[first]+'</b>。下标 '+(first+1)+' 到 '+(n-1)+' 都是叶子，无需调整。')+'</div>'
  const sequence=title('建堆顺序 · 按起始下标倒序')+'<div class="heapOrder">'+steps+'</div>'
  const explain=ready?title('建堆完成')+paragraph('堆顶 '+f.a[0]+' 是最大值。兄弟结点之间没有大小要求，数组还不一定有序。'):
    title(f.path.length===1?'本次从下标 '+f.root+' 开始':'本次下沉路径　'+f.path.join(' → '))+
    paragraph((f.path.length===1?'大根堆中，父结点要大于或等于每个孩子。':'跟着下沉的 '+f.a[f.parent]+' 继续往下看。')+
    '比较父结点 <b>'+f.a[f.parent]+'</b> 和'+(f.children.length===1?'左孩子':'两个孩子')+' <b>'+f.children.map(i=>f.a[i]).join('、')+'</b>。')
  coach.innerHTML='<div class="heapFull">'+start+sequence+explain+'</div>'+
    '<div class="heapBrief">'+(ready?explain:
      '叶子不用调整，从 <b>⌊'+n+'/2⌋ − 1 = '+first+'</b> 开始。'+
      '<div class="heapOrder">下标 '+steps+'</div>'+
      (f.path.length>1?'继续下沉 '+f.path.join(' → '):'当前 A['+f.parent+'] = '+f.a[f.parent])+' · 父结点应不小于孩子。')+'</div>'
 }else if(!done){
  coach.innerHTML=title('第 '+f.round+' 轮 · '+(f.extract?'取出最大值':'恢复堆序'))+
   paragraph(f.extract?'堆顶是当前最大值。把它和堆尾交换，再把堆缩小一格，右侧排好的数不再参与比较。':'换上来的数可能比孩子小。从根开始，每次让较大的孩子上移，直到父结点不小于孩子或到达叶子。')+
   title(f.extract?'交换下标 0 和 '+(f.size-1):'下沉路径　'+f.path.join(' → '))+
   paragraph(f.extract?'将 '+f.a[0]+' 放到下标 '+(f.size-1)+'，再从堆顶调整剩余元素。':'当前父结点为 '+f.a[f.parent]+'，孩子为 '+f.children.map(i=>f.a[i]).join('、')+'。只检查堆内元素。')+
   title('堆内 '+f.size+' 项 · 已归位 '+f.fixed.length+' 项')+paragraph('堆内下标为 0 到 '+(f.size-1)+'。只剩一项时，最后一个数自然归位。')
 }else{
  coach.innerHTML=title('升序排列完成')+paragraph('从下标 '+first+' 倒序建堆，再经过 '+(n-1)+' 轮取出最大值。最后剩下的就是最小值。')+
   title('回想一下')+paragraph('为什么每轮交换后只从根开始调整？因为除根以外，各个子树仍然满足堆序。')
 }
 if(!$('#heapNotes'))$('.bottom').insertAdjacentHTML('afterend','<section id="heapNotes"></section>')
 $('#heapNotes').innerHTML=title('为什么建堆要从后往前？')+
  paragraph(rule+'单独的叶子天然满足这个条件。按下标从大到小处理父结点时，它的左右子树就都已经是堆。每次只需把当前元素下沉到合适的位置。')+
  paragraph('数组从 0 编号时，下标 i 的左右孩子分别在 2i + 1 和 2i + 2。最后一个有孩子的位置满足 2i + 1 ≤ '+(n-1)+'，因此从下标 '+first+' 开始。若教材从 1 编号，同一个结点是第 ⌊'+n+' / 2⌋ = '+(first+1)+' 个。')+
  title('建堆和排序有什么区别？')+paragraph('建堆从最后一个父结点一路处理到根，用时 O(n)。排序每轮交换堆顶和堆尾、缩小堆，再从根向下调整，最坏用时 O(n log n)。')
}
