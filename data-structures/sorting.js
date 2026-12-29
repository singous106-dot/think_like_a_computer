lab('hash','search','散列表线性探测','Linear Probing','m','1','用关键字除以 7 的余数作为初始地址。','本表长度 m = 7。遇到冲突就向右试一格，越过末尾时回到 0。这里演示单次插入的探查过程，重复键保留一份。',['13 20 6 21 5','7 1 15 8 9','9 16 2 9 12'],
`int insert(int table[], int key) {
    int i = key % 7;@start
    for (int j = 0; j < 7; ++j) {
        if (!table[i] || table[i] == key) {
            table[i] = key;
            return i;
        }
        i = (i + 1) % 7;@probe
    }
    return -1;
}`,(raw,t)=>{
 const a=nums(raw,3,7),table=Array(7).fill(null)
 for(const [j,x] of a.entries()){
  const view=i=>cells('关键字',a,[j],indices(j))+cells('散列表',table,[i],[],true)
  let i=x%7
  t.click('start',view(-1),'点击 '+x+' 的初始地址。',i,x+' % 7 = '+i+'。')
  while(table[i]&&table[i]!==x){
   t.click('probe',view(i),'发生冲突，点击下一格。',(i+1)%7,'从 '+i+' 向右探测一格，越界时回到 0。')
   i=(i+1)%7
  }
  table[i]=x
 }
 t.finish(cells('散列表',table),'插入完成，空格表示尚未使用。')
},'输入 3 到 7 个 1 到 99 的整数。')
lab('block','search','分块查找','Indexed Sequential Search','b + s','1','先找最大值不小于目标的第一个块，再在块内顺序查找。','按值域分块，块内可以无序。这里每块有 3 个元素，b 表示块数，s 表示块长。最后一个输入是查找目标。',['12 5 9 32 17 21 41 53 42 21','2 8 3 16 25 14 32 42 37 18','8 2 5 15 19 21 25 30 38 50'],
`int search(int a[], int mx[], int x) {
    int i = 0;
    while (i < 3 && mx[i] < x) ++i;@block
    if (i == 3) return -1;
    for (int j = 3*i; j < 3*i+3; ++j)
        if (a[j] == x) return j;@check
    return -1;
}`,(raw,t)=>{
 const a=nums(raw,10,10),x=a.pop(),blocks=indices(3).map(i=>a.slice(i*3,i*3+3)),mx=blocks.map(v=>Math.max(...v))
 requireInput(blocks.slice(1).every((v,i)=>Math.min(...v)>mx[i]),'每块 3 个数，后一块的最小值要大于前一块的最大值。')
 let i=0,j=-1
 const view=()=>cap('查找 '+x)+cells('块最大值',mx,[i])+cells('数据',a,[j],i<3?indices(3).map(k=>i*3+k):[])
 for(;i<3;i++){
  const found=mx[i]>=x
  t.ask('block',view(),'目标可能在这块里吗？',['进入块内','继续向右'],+!found,found?'这是最大值不小于目标的第一个块。':'块内所有数都小于目标。')
  if(found)break
 }
 if(i<3)for(j=i*3;j<i*3+3;j++){
  t.ask('check',view(),'当前位置命中目标了吗？',['命中','未命中'],+(a[j]!==x),'比较 '+a[j]+' 和 '+x+'。')
  if(a[j]===x)return t.finish(view(),'找到目标，下标为 '+j+'。')
 }
 j=-1;t.finish(view(),'没有找到目标。')
},'每块 3 个正整数，共 3 块，块间有序。最后再输入目标值。数字均在 1 到 99 之间。')
lab('quick','sort','快速排序','Quick Sort','n²','n','以区间首元素为枢轴，先从右侧找小值，再从左侧找大值。','把找到的数填入空位，空位随之换边。指针相遇时放回枢轴，递归处理左右区间。蓝色位置已归位。',baseExamples,
`void quickSort(int a[], int l, int r) {
    if (l >= r) return;
    int i = l, j = r, pivot = a[l];
    while (i < j) {
        while (i < j && a[j] >= pivot) --j;@right
        a[i] = a[j];
        while (i < j && a[i] <= pivot) ++i;@left
        a[j] = a[i];
    }
    a[i] = pivot;@place
    quickSort(a, l, i - 1);
    quickSort(a, i + 1, r);
}`,(raw,t)=>{
 const a=nums(raw),fixed=[]
 function sort(l,r){
  if(l>=r){if(l===r)fixed.push(l);return}
  let i=l,j=r
  const p=a[l];a[l]=null
  const view=()=>cap('划分 ['+l+', '+r+']　枢轴 '+p)+cells('待划分',a,[i,j],fixed,true,indices(a.length).map(k=>i===k&&j===k?'i=j':i===k?'i':j===k?'j':k))+note('· 表示空位　蓝色表示已经归位')
  while(i<j){
   while(i<j){
    t.ask('right',view(),'右侧的 '+a[j]+' 如何处理？',['左移 j','填入左侧'],+(a[j]<p),a[j]<p?'小于枢轴，填入左边。':'大于等于枢轴，继续向左。')
    if(a[j]<p){a[i]=a[j];a[j]=null;break}
    j--
   }
   while(i<j){
    t.ask('left',view(),'左侧的 '+a[i]+' 如何处理？',['右移 i','填入右侧'],+(a[i]>p),a[i]>p?'大于枢轴，填入右边。':'小于等于枢轴，继续向右。')
    if(a[i]>p){a[j]=a[i];a[i]=null;break}
    i++
   }
  }
  t.click('place',view(),'指针相遇，点击空位放回枢轴。',i,'枢轴 '+p+' 在下标 '+i+' 归位。')
  a[i]=p;fixed.push(i);sort(l,i-1);sort(i+1,r)
 }
 sort(0,a.length-1);t.finish(cells('排序结果',a,[],fixed),'全部区间处理完毕。')
})
lab('shell','sort','希尔排序','Shell Sort','n²','1','按相同间隔分组，对每组做直接插入排序。','本例增量从 ⌊n/2⌋ 开始，每趟减半，最后一趟为 1。蓝色是同组位置。',baseExamples,
`void shellSort(int a[], int n) {
    for (int gap = n/2; gap; gap /= 2)
        for (int i = gap; i < n; ++i)
            for (int j = i; j >= gap; j -= gap) {
                if (a[j-gap] <= a[j]) break;@cmp
                std::swap(a[j], a[j-gap]);
            }
}`,(raw,t)=>{
 const a=nums(raw)
 for(let g=a.length>>1;g;g>>=1)for(let i=g;i<a.length;i++)for(let j=i;j>=g;j-=g){
  const move=a[j]<a[j-g]
  t.ask('cmp',cap('增量 gap = '+g)+cells('分组插入',a,[j-g,j],indices(a.length).filter(k=>k%g===j%g)),'组内相距 '+g+' 的两个数怎么处理？',['交换','结束本次插入'],+!move,move?'左大右小，向前交换。':'组内前面已排好，停止前移。')
  if(!move)break
  swapAt(a,j,j-g)
 }
 t.finish(cells('排序结果',a,[],indices(a.length)),'增量为 1 的插入排序已完成。')
})
lab('binaryInsert','sort','折半插入排序','Binary Insertion Sort','n²','1','在已排序前缀中折半查找插入点。','查找区间是左闭右开 [lo, hi)。相等时新元素放在旧元素之后，因此相对次序不变。',baseExamples,
`void binaryInsert(int a[], int n) {
    for (int i = 1; i < n; ++i) {
        int x = a[i], lo = 0, hi = i;
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (a[mid] <= x) lo = mid + 1;@cmp
            else hi = mid;
        }
        for (int j = i; j > lo; --j)
            a[j] = a[j-1];
        a[lo] = x;@place
    }
}`,(raw,t)=>{
 const a=nums(raw)
 for(let i=1;i<a.length;i++){
  let l=0,h=i
  const x=a[i],v=m=>cap('待插入 '+x+'　lo = '+l+'　hi = '+h)+cells('已排好前缀为蓝色',a,[i,m],indices(i),true)
  while(l<h){
   const m=(l+h)>>1
   t.ask('cmp',v(m),'mid = '+m+'，如何缩小范围？',['hi = mid','lo = mid + 1'],+(a[m]<=x),a[m]<=x?'中点不大于待插入值，去右侧。':'中点更大，插入点在中点或其左侧。')
   if(a[m]<=x)l=m+1;else h=m
  }
  t.click('place',v(-1),'点击插入下标，后面的元素会依次右移。',l,'在下标 '+l+' 放入 '+x+'。')
  a.splice(i,1);a.splice(l,0,x)
 }
 t.finish(cells('排序结果',a,[],indices(a.length)),'插入完成。')
})
lab('radix','sort','基数排序','LSD Radix Sort','d(n + r)','n + r','先按个位分桶，再按十位分桶。','每趟按桶号从小到大收集。桶内先进先出，保留上一趟的相对顺序。d 是位数，r 是桶数。',baseExamples,
`void radix(std::vector<int>& a) {
    for (int p : {1, 10}) {
        std::vector<int> buckets[10];
        for (int x : a)
            buckets[x / p % 10].push_back(x);@put
        a.clear();
        for (auto& bucket : buckets)
            for (int x : bucket) a.push_back(x);@collect
    }
}`,(raw,t)=>{
 let a=nums(raw)
 for(const p of [1,10]){
  const name=p===1?'个位':'十位',b=indices(10).map(()=>[])
  const v=i=>cap('按'+name+'分配')+cells('输入',a,[i],indices(i))+cells('桶号',indices(10),[],[],true,false)+note(b.map((q,k)=>q.length?k+' 号桶　'+q.join(' → '):'').filter(Boolean).join('　｜　')||'所有桶均为空')
  a.forEach((x,i)=>{
   const k=Math.floor(x/p)%10
   t.click('put',v(i),'点击 '+x+' 按'+name+'应进入的桶。',k,x+' 的'+name+'是 '+k+'。')
   b[k].push(x)
  })
  t.ask('collect',v(a.length),'这一趟分配完毕，如何收集？',['按桶号升序','按桶号降序'],0,'按桶号升序，桶内按进入顺序。')
  a=b.flat()
 }
 t.finish(cells('排序结果',a,[],indices(a.length)),'两趟收集完成。')
})
lab('external','sort','外部排序与三路归并','External Merge','n','1','内存每次只能为每一路保留一条候选记录。比较三个段首，输出最小值，再从该段读下一条。','本例演示已有三个有序段之后的一趟归并。每段的首条未输出记录在缓冲区中。固定三路时，每输出一条最多比较两次。相等时先取编号小的段。',['12 36 52 8 32 63 17 21 39','1 4 9 2 5 8 3 6 7','5 9 12 5 7 17 5 14 18'],
`void mergeRuns(std::istream* in[3], std::ostream& out) {
    int head[3];
    bool ready[3];
    for (int i = 0; i < 3; ++i)
        ready[i] = bool(*in[i] >> head[i]);
    while (true) {
        int k = -1;
        for (int i = 0; i < 3; ++i)
            if (ready[i] && (k < 0 || head[i] < head[k])) k = i;@pick
        if (k < 0) break;
        out << head[k] << ' ';
        ready[k] = bool(*in[k] >> head[k]);@read
    }
}`,(raw,t)=>{
 const a=nums(raw,9,9),runs=indices(3).map(i=>a.slice(i*3,i*3+3).sort((a,b)=>a-b)),out=[]
 const head=runs.map(r=>r.shift())
 const view=()=>cells('输入缓冲区 · 下标为段号',head,[],[],true)+note(runs.map((r,i)=>i+' 段剩余　'+(r.join(' · ')||'空')).join('　｜　'))+cells('输出文件',out,[],[],false,false)
 while(out.length<a.length){
  const k=indices(3).filter(i=>head[i]!=null).sort((i,j)=>head[i]-head[j])[0]
  t.click('pick',view(),'点击应写入输出文件的记录，同值优先小段号。',k,'当前最小记录为 '+head[k]+'，来自 '+k+' 段。')
  out.push(head[k]);head[k]=null
  t.ask('read',view(),'接下来从哪一路尝试补充记录？',['0 段','1 段','2 段'],k,'从刚才取走记录的 '+k+' 段读取，读到文件末尾就停用该段。')
  head[k]=runs[k].shift()??null
 }
 t.finish(view(),'三个有序段已经合成一个有序文件。')
},'输入 9 个 1 到 99 的整数，每 3 个为一段。程序会先排好各段内部顺序。')
for(const plus of [false,true]){
 lab(plus?'bplus':'btree','search',plus?'B+ 树查找':'B 树查找',plus?'B+ Tree Search':'B-Tree Search','log n','1',
 plus?'内部关键字是各孩子的最大值。沿第一个不小于目标的关键字向下，到叶子确认。':'在结点内从左到右查找。相等就命中，否则沿夹住目标值的区间向下。',
 plus?'采用三阶 B+ 树。内部关键字只做索引，全部记录在叶子层，叶子之间按序连接。':'采用三阶 B 树，一个结点最多有两个关键字和三个孩子。根结点也可以直接命中。',['5 12 21 26 35 43 51 60 21','1 4 7 9 10 14 18 22 13','3 6 8 11 13 17 20 25 25'],
 `struct Node {
    std::vector<int> keys;
    std::vector<Node*> children;
};
bool contains(Node* p, int x) {
    while (p) {
        int i = 0;
        while (i < (int)p->keys.size() && p->keys[i] < x) ++i;@scan
        bool hit = i < (int)p->keys.size() && p->keys[i] == x;
        ${plus?'if (p->children.empty()) return hit;@leaf\n        if (i == (int)p->keys.size()) return false;@scan':'if (hit) return true;@scan leaf\n        if (p->children.empty()) return false;@leaf'}
        p = p->children[i];@scan
    }
    return false;
}`,(raw,t)=>{
  const a=nums(raw,9,9),x=a.pop()
  requireInput(a.every((v,i)=>!i||v>a[i-1]),'前 8 个关键字必须严格递增。')
  const root=plus?[a[2],a[5],a[7]]:[a[2],a[5]],leaves=[a.slice(0,plus?3:2),a.slice(3,plus?6:5),a.slice(6)]
  const i=root.findIndex(y=>y>=x),slot=i<0?root.length:i
  const stop=plus?i<0:root.includes(x)
  const view=(k=-1)=>cap('目标 '+x)+cells('根结点',root,k<0?indices(root.length):[],[],false,false)+
    '<div class="labBranches">'+leaves.map((v,j)=>'<div class="'+(j===k?'here':'')+'"><small>孩子 '+j+'</small>'+v.join(' · ')+'</div>').join(plus?'→':'')+'</div>'
  t.ask('scan',view(),'在根结点如何继续？',['孩子 0','孩子 1','孩子 2',plus?'超出范围':'根命中'],stop?3:slot,stop?(plus?'超过最大索引。':'根中已有目标，可以结束。'):'目标应进入第 '+slot+' 号孩子。')
  const hit=stop?!plus:leaves[slot].includes(x)
  if(!stop)t.ask('leaf',view(slot),'叶子中存在目标吗？',['存在','不存在'],+!hit,hit?'叶中找到了相同的关键字。':'已经到达叶子，目标不存在。')
  t.finish(view(stop?-1:slot),hit?'查找成功。':'查找失败。')
 },'先输入 8 个严格递增的 1 到 99 的整数，最后输入查找目标。')
}
