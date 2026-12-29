// Tags following @ bind a statement to an interaction, independently of line numbers.
const cpp={
 select:`void selectionSort(int a[], int n) {
    for (int i = 0; i < n - 1; ++i) {
        int minIndex = i;@seed
        for (int j = i + 1; j < n; ++j) {
            if (a[j] < a[minIndex])@compare
                minIndex = j;@update
        }
        if (minIndex != i)@place
            std::swap(a[i], a[minIndex]);@exchange
    }
}`,
 bubble:`void bubbleSort(int a[], int n) {
    for (int end = n - 1; end > 0; --end)
        for (int j = 0; j < end; ++j)
            if (a[j] > a[j + 1])@compare
                std::swap(a[j], a[j + 1]);@exchange
}`,
 insert:`void insertionSort(int a[], int n) {
    for (int i = 1; i < n; ++i) {
        int j = i;
        while (j > 0 && a[j - 1] > a[j]) {@compare
            std::swap(a[j - 1], a[j]);@exchange
            --j;@exchange
        }
    }
}`,
 reverse:`void reverseList(int a[], int n) {
    int left = 0, right = n - 1;
    while (left < right) {
        std::swap(a[left], a[right]);@swap
        ++left;@move
        --right;@move
    }
}`,
 stack:`void popAll(const int a[], int n) {
    int top = n - 1;
    while (top >= 0) {
        std::cout << a[top] << ' ';@take
        --top;@move
    }
}`,
 queue:`void dequeueAll(const int a[], int n) {
    int front = 0, rear = n;
    while (front < rear) {
        std::cout << a[front] << ' ';@take
        ++front;@move
    }
}`,
 binary:`int binarySearch(const int a[], int n, int x) {
    int low = 0, high = n - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;@compare
        if (a[mid] == x) return mid;@compare hit
        if (x < a[mid]) high = mid - 1;@left
        else low = mid + 1;@right
    }
    return -1;@miss
}`,
 linear:`int linearSearch(const int a[], int n, int x) {
    for (int i = 0; i < n; ++i) {@advance
        if (a[i] == x) return i;@compare hit
    }
    return -1;@miss
}`,
 heap:`void siftDown(int a[], int p, int size) {
    while (2 * p + 1 < size) {
        int child = 2 * p + 1;@choose
        if (child + 1 < size &&@choose
            a[child + 1] > a[child])@choose
            ++child;
        if (a[p] >= a[child]) break;@choose stop
        std::swap(a[p], a[child]);@sink
        p = child;@sink
    }
}

void heapSort(int a[], int n) {
    // 从最后一个非叶结点开始建堆
    for (int i = n / 2 - 1; i >= 0; --i)
        siftDown(a, i, n);@build
    // 每轮取出当前最大值
    for (int end = n - 1; end > 0; --end) {@ready
        std::swap(a[0], a[end]);@extract
        siftDown(a, 0, end);@restore
    }
}`,
 merge:`void mergeSort(int a[], int n) {
    std::vector<int> out(n);
    for (int w = 1; w < n; w *= 2) {
        for (int l = 0; l < n; l += 2 * w) {
            int m = std::min(l + w, n);
            int r = std::min(l + 2 * w, n);
            int i = l, j = m, k = l;
            while (i < m && j < r) {
                if (a[i] <= a[j])@compare
                    out[k++] = a[i++];@left
                else
                    out[k++] = a[j++];@right
            }
            while (i < m) out[k++] = a[i++];@restL
            while (j < r) out[k++] = a[j++];@restR
        }
        std::copy(out.begin(), out.end(), a);@pass
    }
}`,
 bfs:`// g 为按选定顺序排列的邻接表
void bfs(const std::vector<std::vector<int>>& g, int start) {
    std::vector<bool> seen(g.size());
    for (int i = -1; i < int(g.size()); ++i) {
        int root = i < 0 ? start : i;
        if (seen[root]) continue;
        std::queue<int> q;
        seen[root] = true;
        q.push(root);
        while (!q.empty()) {
            int v = q.front(); q.pop();@take
            std::cout << char('A' + v) << ' ';@take
            for (int w : g[v]) {@scan
                if (seen[w]) continue;
                seen[w] = true;@push
                q.push(w);@push
            }
        }
    }
}`,
 dfs:`// g 为按选定顺序排列的邻接表
void dfs(const std::vector<std::vector<int>>& g, int start) {
    std::vector<bool> seen(g.size());
    std::function<void(int)> visit = [&](int v) {
        seen[v] = true;@visit
        std::cout << char('A' + v) << ' ';@visit
        for (int w : g[v])@scan
            if (!seen[w]) visit(w);@scan
    };
    visit(start);
    for (int i = 0; i < int(g.size()); ++i)
        if (!seen[i]) visit(i);
}`
}
for(const [position,name] of ['pre','mid','post'].entries()){
 const lines=['    '+name+'(p->left);','    '+name+'(p->right);']
 lines.splice(position,0,"    std::cout << p->value << ' ';@visit")
 cpp[name]=['struct Node { std::string value; Node *left, *right; };',
   'void '+name+'(const Node* p) {','    if (!p) return;',...lines,'}'].join('\n')
}
function circularCpp(method,empty,full){
 const count=method===1,field=count?'count':'tag'
 const extra=(op,tag)=>method?'\n        '+field+op+';@'+tag:''
 return `struct CircularQueue {
    int a[8]{}, front = 0, rear = 0;${method?'\n    int '+field+' = 0;':''}
    bool enqueue(int x) {
        if (${full}) return false;@put
        a[rear] = x;@put
        rear = (rear + 1) % 8;@put${extra(count?'++':' = 1','put')}
        return true;
    }
    bool dequeue(int& x) {
        if (${empty}) return false;@pop
        x = a[front];@pop
        front = (front + 1) % 8;@pop${extra(count?'--':' = 0','pop')}
        return true;
    }
    void clear() {
        front = rear = 0;@clear${extra(' = 0','clear')}
    }
};`
}
const headers='#include <string>\n#include <stack>\n#include <utility>\n#include <functional>\n#include <algorithm>\n#include <iostream>\n#include <queue>\n#include <vector>\n\n'
function cppTags(k,f,after){
 if(!f)return ''
 if(f.tag!==undefined)return f.tag
 if(f.answer===null)return search()&&!f.active.length?'miss':''
 if(k==='select'){
  if(after&&f.stage==='compare'&&f.answer)return 'update'
  if(after&&f.stage==='place'&&f.i!==f.m)return 'exchange'
  return f.stage
 }
 if(k==='bubble'||k==='insert')return after&&f.answer?'exchange':'compare'
 if(k==='reverse')return after?'swap move':'swap'
 if(k==='queue'||k==='stack')return after?'take move':'take'
 if(k==='heap'){
  if(f.stage==='ready')return 'ready'
  if(f.extract)return 'extract'
  if(after)return f.answer===-1?'stop':'sink'
  return (f.stage==='build'?'build':'restore')+' choose'
 }
 if(k==='merge'){
  if(f.passEnd)return 'pass'
  if(f.i>=f.mid)return 'restR'
  if(f.j>=f.end)return 'restL'
  return after?(f.answer===f.i?'left':'right'):'compare'
 }
 if(k==='binary'||k==='linear')return !after?'compare':f.answer===1?'hit':k==='linear'?'advance':f.answer===0?'left':'right'
 if(k==='bfs')return !after?'take':frames[pos].queue.length>=f.queue.length?'take scan push':'take scan'
 if(k==='dfs'&&after)return 'visit scan'
 return 'visit'
}
function showCpp(source,now,last,caption){
 const rows=source.split('\n').map(s=>s.split('@'))
 const panel=$('#code')
 const marked=(marks,tags)=>tags&&tags.split(' ').some(t=>marks.includes(t))
 const show=(text)=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  .replace(/\b(void|int|bool|const|struct|return|if|while|for|else|break|true|false)\b/g,'<b>$1</b>')
 const current=now.split(' '),prior=last.split(' ')
 panel.innerHTML=rows.map(([s,tags],i)=>{
  const style=(marked(current,tags)?'highlight':'')+(marked(prior,tags)?' executed':'')
  return '<div class="'+style+'"><small>'+(i+1)+'</small>'+show(s)+'</div>'
 }).join('')
 // The inline statement is the same source line as the highlighted block.
 const inline=$('#liveCpp')
 if(inline){
  const focus=now.includes('choose')?'choose':current[0]
  const selected=rows.filter(([,tags])=>marked([focus],tags))
  const statement=selected[focus==='choose'?selected.length-1:0]
  inline.textContent=statement?statement[0].trim():''
 }
 const full=headers+rows.map(([s])=>s).join('\n')
 $('#cppNote').textContent=caption
 $('#copyCpp').innerHTML=icon('copy')+'复制代码'
 $('#copyCpp').onclick=async e=>{
  const button=e.currentTarget
  try{await navigator.clipboard.writeText(full);button.textContent='已复制'}
  catch{window.prompt('请复制 C++ 代码',full)}
 }
}
