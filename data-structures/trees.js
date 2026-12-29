// Compact level order. Only nonempty parents consume the next two tokens.
function parseTree(raw){
 const tokens=raw.trim().split(/[,，\s]+/).map(x=>/^(null|#|∅)$/i.test(x)?null:x)
 requireInput(tokens[0]&&tokens.every(x=>x==null||/^(?:[a-zA-Z]|\d{1,2})$/.test(x)),'根不能为空。请输入单个字母、0 到 99 或 null。')
 const nodes=[{v:tokens[0],id:0}],kids=[],links=[]
 let j=1
 for(const p of nodes){
  kids[p.id]=[null,null]
  for(let side=0;side<2;side++){
   const v=tokens[j++]
   if(v==null)continue
   const id=nodes.length
   const child={id,v}
   p[side?'r':'l']=child;nodes.push(child);kids[p.id][side]=id;links.push([p.id,id])
  }
 }
 requireInput(nodes.length<=12,'最多放置 12 个结点。')
 requireInput(!tokens.slice(j).some(Boolean),'存在没有父结点的数据，请检查 null 的位置。')
 const coords=[]
 let x=0,max=0
 function layout(p,y){
  if(!p)return
  layout(p.l,y+1)
  coords[p.id]=[x++,y];max=Math.max(max,y)
  layout(p.r,y+1)
 }
 layout(nodes[0],0)
 const depth=max+1
 return {nodes,kids,links,depth,coords:coords.map(([a,b])=>[8+84*a/Math.max(1,x-1)+(x===1?42:0),100*(b+.5)/depth])}
}
function treeText(root){
 const out=[],q=[root]
 for(const p of q){
  out.push(p?.v??'null')
  if(p)q.push(p.l,p.r)
 }
 while(out.at(-1)==='null')out.pop()
 return out.join(' ')
}
function drawTree(root,active=[],related=[],click=false){
 if(!root)return cap('空树')
 const nodes=[],links=[]
 let height=0
 function walk(p,d){
  if(!p)return
  walk(p.l,d+1)
  p.x=nodes.length;p.y=d;nodes.push(p);height=Math.max(height,d)
  walk(p.r,d+1)
  for(const q of [p.l,p.r])if(q)links.push([p,q])
 }
 walk(root,0)
 const X=p=>100*(p.x+.5)/nodes.length,Y=p=>100*(p.y+.5)/(height+1)
 return '<div class="labTree" style="height:'+Math.max(100,Math.min(390,65*(height+1)))+'px"><svg>'+links.map(([p,q])=>'<line x1="'+X(p)+'%" x2="'+X(q)+'%" y1="'+Y(p)+'%" y2="'+Y(q)+'%"/>').join('')+'</svg>'+
  nodes.map(p=>'<button '+(click?'data-i="'+p.id+'"':'disabled')+' class="labDot '+(active.includes(p)?'activeNode':related.includes(p)?'nearNode':'')+'" style="left:'+X(p)+'%;top:'+Y(p)+'%">'+p.v+'</button>').join('')+'</div>'
}
const bstSample=['50 30 70 20 40 10','30 10 20 40 50','30 50 40 20 10','20 40 60 80']
const nodeDef=`struct Node {
    int v;
    Node *l = nullptr, *r = nullptr;
    int h = 1;
};`
const avlOps=`
int h(Node* p) { return p ? p->h : 0; }
void fix(Node* p) {
    p->h = 1 + std::max(h(p->l), h(p->r));
}
Node* left(Node* p) {
    Node* q = p->r;
    p->r = q->l; q->l = p;
    fix(p); fix(q);
    return q;
}
Node* right(Node* p) {
    Node* q = p->l;
    p->l = q->r; q->r = p;
    fix(p); fix(q);
    return q;
}`
for(const avl of [false,true]){
 lab(avl?'avl':'bst','search',avl?'AVL 插入与旋转':'二叉排序树插入',avl?'AVL Tree':'Binary Search Tree',avl?'n log n':'n²',avl?'log n':'n',
 avl?'先按二叉排序树插入，再从新结点向上检查平衡。':'小于当前结点就向左，大于就向右。找到空位置后插入。',
 avl?'平衡因子为左高减右高。LL 右旋，RR 左旋，LR 先左后右，RL 先右后左。每次旋转保持中序次序。切换示例可以练习四种情况。':'本例使用互不相同的关键字。按升序尝试插入，观察它如何退化为链表。',bstSample,nodeDef+(avl?avlOps:'')+`
Node* insert(Node* p, int x) {
    if (!p) return new Node{x};@add
    if (x < p->v) p->l = insert(p->l, x);@walk
    else if (x > p->v) p->r = insert(p->r, x);@walk
    else return p;
${avl?`    fix(p);
    int b = h(p->l) - h(p->r);
    if (b > 1) {
        if (x > p->l->v) p->l = left(p->l);@LR
        return right(p);@LL LR
    }
    if (b < -1) {
        if (x < p->r->v) p->r = right(p->r);@RL
        return left(p);@RR RL
    }`:''}
    return p;
}`,(raw,t)=>{
  const a=nums(raw,3,8)
  requireInput(new Set(a).size===a.length,'请输入互不相同的关键字。')
  const root={},h=p=>p?Math.max(h(p.l),h(p.r))+1:0
  function rotate(p,d){
   const other=d==='l'?'r':'l',q=p[other];p[other]=q[d];q[d]=p;return q
  }
  for(const [i,x] of a.entries()){
   let parent=root,d='tree'
   const stack=[],view=p=>cells('插入顺序',a,[i],indices(i))+drawTree(root.tree,[p],[p?.l,p?.r])
   while(parent[d]){
    const p=parent[d],left=x<p.v
    t.ask('walk',view(p),'插入 '+x+'，在 '+p.v+' 处向哪边走？',['左子树','右子树'],+!left,x+(left?' < ':' > ')+p.v+'，进入'+(left?'左':'右')+'子树。')
    stack.push([parent,d]);parent=p;d=left?'l':'r'
   }
   if(!i)t.ask('add',view(null),'空树如何放置 '+x+'？',['作为根','作为左孩子'],0,'首个结点就是根。')
   parent[d]={v:x}
   if(!avl)continue
   for(const [owner,side] of stack.reverse()){
    let p=owner[side],b=h(p.l)-h(p.r)
    if(Math.abs(b)<=1)continue
    const type=(b>0?'L':'R')+(x<(b>0?p.l:p.r).v?'L':'R')
    t.ask(type,view(p)+note('最小失衡子树根 '+p.v+'　·　左高 '+h(p.l)+'　右高 '+h(p.r)+'　平衡因子 '+b),'应采用哪种调整？',['LL 右旋','RR 左旋','LR 左右','RL 右左'],['LL','RR','LR','RL'].indexOf(type),'沿插入路径判断为 '+type+' 型，旋转后恢复平衡。')
    if(type==='LR')p.l=rotate(p.l,'l')
    if(type==='RL')p.r=rotate(p.r,'r')
    owner[side]=rotate(p,b>0?'r':'l')
   }
  }
  t.finish(drawTree(root.tree)+chain('中序序列',a.slice().sort((a,b)=>a-b)),'构建完成，树高 '+h(root.tree)+'。')
 },'输入 3 至 8 个互不相同的整数，范围 1 到 99。')
}
lab('level','tree','层序遍历','Level Order','n','n','先将根入队。每访问一个结点，把左、右孩子依次入队。','队列从左到右依次为队首到队尾。按层输入，空孩子用 null 表示。',['A B C D null E F null G','A B null C','A null B C D'],nodeDef.replace('int v','std::string v')+`
void level(Node* root) {
    if (!root) return;
    std::queue<Node*> q;
    q.push(root);
    while (!q.empty()) {
        auto p = q.front(); q.pop();@take
        std::cout << p->v << ' ';
        if (p->l) q.push(p->l);
        if (p->r) q.push(p->r);
    }
}`,(raw,t)=>{
 const a=parseTree(raw).nodes

 const q=[a[0]],seq=[]
 while(q.length){
  const p=q[0]
  t.click('take',drawTree(a[0],[p],q.slice(1),true)+chain('队列',q.map(x=>x.v))+chain('已访问',seq),'点击应该出队的结点。',p.id,'访问队首 '+p.v+'，有孩子就依次入队。')
  q.shift();seq.push(p.v);if(p.l)q.push(p.l);if(p.r)q.push(p.r)
 }
 t.finish(drawTree(a[0])+chain('层序',seq),'队列已空，遍历完成。')
},'输入 1 至 12 个结点，空孩子用 null 表示。')
lab('huffman','tree','哈夫曼树与 WPL','Huffman Tree','n log n','n','反复合并两个最小权值，每次的合并权值都计入 WPL。','每个叶子参与合并的次数等于它的深度。所有合并权值之和等于带权路径长度。相同权值按进入顺序优先。',['5 9 12 13 16 45','2 3 4 5','7 7 8 9 10'],`int wpl(const std::vector<int>& a) {
    std::priority_queue<int, std::vector<int>,
                        std::greater<int>> q(a.begin(), a.end());
    int total = 0;
    while (q.size() > 1) {
        int x = q.top(); q.pop();@first
        int y = q.top(); q.pop();@second
        q.push(x + y);
        total += x + y;
    }
    return total;
}`,(raw,t)=>{
 const q=nums(raw,3,6).map(v=>({v}))
 let cost=0,last=null
 while(q.length>1){
  const sorted=indices(q.length).sort((i,j)=>q[i].v-q[j].v)
  const [a,b]=sorted
  const v=(selected=[])=>cap('累计 WPL = '+cost)+cells('森林中的根权值',q.map(p=>p.v),selected,[],true)+(last?drawTree(last):note('点击最小的权值开始合并。'))
  t.click('first',v(),'先选权值最小的根，相同选最左。',a,'最小权值是 '+q[a].v+'。')
  t.click('second',v([a]),'再选剩余权值中最小的根。',b,'合并权值 '+q[a].v+' 和 '+q[b].v+'。')
  last={v:q[a].v+q[b].v,l:q[a],r:q[b]};cost+=last.v
  q.splice(Math.max(a,b),1);q.splice(Math.min(a,b),1);q.push(last)
 }
 t.finish(drawTree(q[0])+note('内部结点权值之和 = '+cost),'合并完成，WPL = '+cost+'。')
},'输入 3 至 6 个 1 到 99 的权值。')
lab('union','tree','并查集与路径压缩','Union–Find','n','1','沿 parent 向上寻找根，再把整条路径直接连到根。','输入是一条从叶到根的父指针链，根指向自身。这里展示一次查找和第二遍路径压缩。',['1 2 3 4 5 6','7 3 4 9','2 1 8 4 3'],`int find(int parent[], int x) {
    int root = x;
    while (parent[root] != root)
        root = parent[root];@up
    while (x != root) {
        int next = parent[x];
        parent[x] = root;@short
        x = next;
    }
    return root;
}`,(raw,t)=>{
 const a=nums(raw,3,8),root=a.at(-1),p=a.slice(1).concat(root)
 requireInput(new Set(a).size===a.length,'结点编号不能重复。')
 const v=i=>cells('结点',a,[i],[],true,false)+cells('parent',p,[i],[],false,false)+note('根的 parent 指向自身。')
 for(let i=0;i<a.length-1;i++)t.click('up',v(i),'点击当前结点的双亲。',i+1,'沿 parent 走到 '+p[i]+'。')
 for(let i=0;i<a.length-1;i++){
  t.click('short',v(i),'路径压缩时应让 '+a[i]+' 指向谁？',a.length-1,'直接指向根 '+root+'。')
  p[i]=root
 }
 t.finish(v(a.length-1),'查找完成，路径上的结点都已指向根。')
},'按从叶到根的顺序输入 3 到 8 个不同的正整数，最大 99。')
lab('thread','tree','中序线索化','Inorder Threading','n','h','按左、根、右访问，把空左指针指向前驱，把空右指针指向后继。','用 pre 记住刚访问的结点。当前结点无左孩子时补前驱，上一结点无右孩子时补后继。首尾的空线索用 ∅ 表示。h 为树高。',['A B C D null E F null G','A B null C','A null B C D'],
`struct Node {
    std::string v;
    Node *l, *r;
    bool ltag = false, rtag = false;
};
void thread(Node* p, Node*& pre) {
    if (!p) return;
    thread(p->l, pre);
    if (!p->l) {
        p->l = pre; p->ltag = true;@prev
    }
    if (pre && !pre->r) {
        pre->r = p; pre->rtag = true;@next
    }
    pre = p;
    thread(p->r, pre);
}
void build(Node* root) {
    Node* pre = nullptr;
    thread(root, pre);
    if (pre) pre->rtag = true;@last
}`,(raw,t)=>{
 const a=parseTree(raw).nodes
 requireInput(new Set(a.map(n=>n.v)).size===a.length,'请使用不同的结点值。')

 const order=[],threads=[]
 function walk(p){if(p){walk(p.l);order.push(p);walk(p.r)}}
 walk(a[0])
 let pre=null
 const view=p=>drawTree(a[0],[p],[pre],true)+cells('中序序列',order.map(n=>n.v),[order.indexOf(p)],[order.indexOf(pre)],false,false)+note(threads.join('　·　')||'当前还没有线索')
 for(const p of order){
  if(!p.l){
   if(pre)t.click('prev',view(p),'点击 '+p.v+' 的中序前驱。',pre.id,'前一个访问的结点为 '+pre.v+'。')
   else t.ask('prev',view(p),'第一个访问的结点有前驱吗？',['有','没有'],1,'第一个结点的前驱为 ∅。')
   threads.push(p.v+' 左 → '+(pre?.v??'∅'))
  }
  if(pre&&!pre.r){
   t.click('next',view(p),'点击 '+pre.v+' 的中序后继。',p.id,'当前访问的 '+p.v+' 就是后继。')
   threads.push(pre.v+' 右 → '+p.v)
  }
  pre=p
 }
 t.ask('last',view(null),'最后一个结点的右线索指向哪里？',['根','∅'],1,'中序序列已经结束，没有后继。')
 threads.push(pre.v+' 右 → ∅')
 t.finish(view(null),'线索化完成，原有孩子指针均保留。')
},'按层输入 1 到 12 个不同的结点，空孩子用 null 表示。')
