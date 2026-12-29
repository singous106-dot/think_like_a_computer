// The same weighted network makes the difference between path and edge costs visible.
const links408=[[0,1],[0,2],[1,2],[1,3],[2,4],[3,4],[3,5],[4,5]]
const weightExamples=['4 2 1 5 8 2 6 3','2 5 4 3 1 6 7 2','1 1 2 4 3 2 1 5']
const weightHint='按 01、02、12、13、24、34、35、45 的顺序输入 8 条边的权值，范围 1 到 99。'
function network408(w,chosen=[],current=[],marked=[],directed=false,pick=false){
 const xy=[[32,112],[162,32],[162,192],[318,32],[318,192],[448,112]]
 const line=links408.map(([a,b],k)=>{
  if(directed&&!w[k])return ''
  const [x,y]=xy[a],[u,v]=xy[b],angle=Math.atan2(v-y,u-x)*180/Math.PI
  return `<g class="${current.includes(k)?'nowEdge':chosen.includes(k)?'usedEdge':''}"><line x1="${x}" y1="${y}" x2="${u}" y2="${v}"/>${directed?`<path transform="translate(${u},${v}) rotate(${angle})" d="M-28 0l-13 -7v14Z"/>`:''}<rect opacity="${directed===true?0:1}" x="${(x+u)/2-15}" y="${(y+v)/2-13}" width="30" height="26" rx="8"/><text x="${(x+u)/2}" y="${(y+v)/2+6}">${directed===true?'':w[k]}</text></g>`
 }).join('')
 return '<div class="labTree weighted"><svg viewBox="0 0 480 224">'+line+'</svg>'+xy.map(([x,y],i)=>
  `<button class="labDot ${marked.includes(i)?'nearNode':''}" style="left:${x/4.8}%;top:${y/2.24}%" ${pick?'data-i="'+i+'"':'disabled'}>${i}</button>`).join('')+'</div>'
}
for(const prim of [false,true]){
 const score=prim?'w[u][v]':'d[u] + w[u][v]'
 lab(prim?'prim':'dijkstra','graph',prim?'Prim 最小生成树':'Dijkstra 最短路径',prim?'Prim':'Dijkstra','V²','V',
 prim?'从 0 出发，每次用最轻的跨界边接入一个新顶点。':'从 0 出发，每次确定暂定距离最短的顶点，再尝试缩短邻点距离。',
 (prim?'表中记录加入树所需的最小边权，不累加路径长度。':'只处理非负边。表中记录从源点出发的累计距离。')+'蓝色顶点已确定，绿色边已选中。并列最小时可任选，自动演示优先较小编号。',
 weightExamples,`std::vector<int> solve(const std::vector<std::vector<int>>& w) {
    int n = w.size();
    std::vector<int> d(n, 1000000000), parent(n, -1);
    std::vector<bool> used(n);
    d[0] = 0;
    for (int i = 0; i < n; ++i) {
        int u = -1;
        for (int v = 0; v < n; ++v)
            if (!used[v] && (u < 0 || d[v] < d[u])) u = v;@pick
        if (u < 0 || d[u] == 1000000000) break;
        used[u] = true;
        for (int v = 0; v < n; ++v) {
            if (used[v] || w[u][v] < 0) continue;
            int cost = ${score};
            if (cost < d[v]) {@relax
                d[v] = cost;
                parent[v] = u;
            }
        }
    }
    return ${prim?'parent':'d'};
}`,(raw,t)=>{
  const w=nums(raw,8,8),d=[0,...Array(5).fill(Infinity)],parent=[],chosen=[],seen=[]
  const view=(k=-1,u=-1,v=-1)=>network408(w,chosen,[k],seen,false,k===-1)+cells(prim?'最小接入边权':'从 0 出发的距离',d.map(x=>isFinite(x)?x:'∞'),[u,v],seen)
  for(let i=0;i<6;i++){
   const remaining=indices(6).filter(x=>!seen.includes(x)),min=Math.min(...remaining.map(x=>d[x]))
   const u=t.branch('pick',view(),i?'点击尚未确定且'+(prim?'接入边权':'暂定距离')+'最小的顶点，并列任选。':'点击起点 0。',remaining.filter(x=>d[x]===min),u=>'选顶点 '+u+'，当前值为 '+d[u]+'。')
   seen.push(u)
   if(i)chosen.push(parent[u])
   links408.forEach(([a,b],k)=>{
    if(a!==u&&b!==u)return
    const v=a===u?b:a
    if(seen.includes(v))return
    const cost=(prim?0:d[u])+w[k],better=cost<d[v]
    t.ask('relax',view(k,u,v),'经过 '+u+' 接入 '+v+'，是否更新 '+v+' 的值？',['更新为 '+cost,'保持原值'],better?0:1,
     (prim?'边权为 '+cost:d[u]+' + '+w[k]+' = '+cost)+(better?'，比原值小。':'，没有更小。'))
    if(better){d[v]=cost;parent[v]=k}
   })
  }
  t.finish(view(),prim?'已选 5 条边，总权值为 '+d.reduce((a,b)=>a+b)+'。':'各点最短距离已确定，绿色边构成最短路径树。')
 },weightHint)
}
lab('kruskal','graph','Kruskal 最小生成树','Kruskal','E log E','V + E','按边权从小到大尝试连边。','两端属于同一分量时，加边会成环。下方显示各顶点所属分量的代表元。',weightExamples,
`struct Edge { int a, b, w; };
int mst(int n, std::vector<Edge> edges) {
    std::stable_sort(edges.begin(), edges.end(),
        [](Edge a, Edge b){ return a.w < b.w; });
    std::vector<int> p(n), size(n, 1);
    for (int i = 0; i < n; ++i) p[i] = i;
    auto root = [&](int i) {
        while (i != p[i]) i = p[i];
        return i;
    };
    int total = 0;
    for (auto e : edges) {
        int a = root(e.a), b = root(e.b);
        if (a == b) continue;@cycle
        if (size[a] < size[b]) std::swap(a, b);
        p[b] = a;
        size[a] += size[b];
        total += e.w;
        if (size[a] == n) break;
    }
    return total;
}`,(raw,t)=>{
 const w=nums(raw,8,8),p=indices(6),used=[]
 const view=k=>network408(w,used,[k])+cells('分量代表元',p,links408[k]||[])
 for(const k of indices(8).sort((a,b)=>w[a]-w[b])){
  const [i,j]=links408[k]
  let a=p[i],b=p[j]
  t.ask('cycle',view(k),'考虑边 '+i+' — '+j+'，权值 '+w[k]+'。',['加入','跳过'],+(a===b),a===b?'同一分量，加边会成环。':'连接两个不同的分量。')
  if(a===b)continue
  if(p.filter(x=>x===a).length<p.filter(x=>x===b).length)[a,b]=[b,a]
  p.forEach((x,i)=>{if(x===b)p[i]=a})
  used.push(k)
  if(used.length===5)break
 }
 t.finish(view(-1),'生成树总权值为 '+used.reduce((s,k)=>s+w[k],0)+'。')
},weightHint)
lab('topo','graph','拓扑排序','Topological Sort','V²','V','每次选入度为 0 的顶点，并删除它的出边。','蓝色表示已经输出，绿色表示出边已删除。任一入度为零的顶点都可以选，自动演示优先小编号。若仍有顶点且找不到入度为 0 的点，图中有环。',['1 1 0 1 1 0 1 1','0 1 1 1 0 1 0 1','1 0 0 1 1 1 1 0'],
`std::vector<int> topo(const std::vector<std::vector<int>>& g) {
    int n = g.size();
    std::vector<int> in(n), order;
    for (auto& row : g)
        for (int i = 0; i < n; ++i) in[i] += row[i];
    while ((int)order.size() < n) {
        int u = 0; // 手动时可任选入度为零的未输出顶点
        while (u < n && in[u] != 0) ++u;@pick
        if (u == n) return {};
        order.push_back(u);
        in[u] = -1;
        for (int v = 0; v < n; ++v)
            if (g[u][v]) --in[v];@remove
    }
    return order;
}`,(raw,t)=>{
 const w=raw.split(/[,，\s]+/)
 requireInput(w.length===8&&w.every(v=>/^[01]$/.test(v)),'请按顺序输入 8 个 0 或 1。')
 const enabled=w.map(Number),d=Array(6).fill(0),out=[],used=[]
 links408.forEach(([,b],k)=>d[b]+=enabled[k])
 const view=(k=-1)=>network408(enabled,used,[k],out,true,k===-1)+cells('入度',d.map(x=>x<0?'—':x),[],out)+chain('输出',out)
 while(out.length<6){
  const u=t.branch('pick',view(),'任选一个入度为 0 的未输出顶点。',indices(6).filter(v=>d[v]===0),v=>'顶点 '+v+' 没有未完成的前驱。')
  out.push(u);d[u]=-1
  links408.forEach(([a,b],k)=>{
   if(enabled[k]&&a===u){
    t.number('remove',view(k),'删去 '+a+' → '+b+' 后，顶点 '+b+' 的入度是多少？',d[b]-1,'每删除一条入边，入度减 1。')
    d[b]--;used.push(k)
   }
  })
 }
 t.finish(view(),'全部顶点已输出，得到一个拓扑序列。')
},'用 8 个 0 或 1 表示是否存在 01、02、12、13、24、34、35、45 这八条有向边。')
lab('floyd','graph','Floyd 最短路径','Floyd–Warshall','V³','1','依次允许顶点 0、1、2 作为中转点，更新所有点对的距离。','绿色表示待更新距离，蓝色是经中转点的两段距离。行是起点，列是终点。∞ 表示当前不可达。本例跳过起点、终点和中转点重合的情况。',['4 10 2 3 0 1','2 0 0 3 4 0','6 1 5 9 2 2'],
`void floyd(int d[3][3]) {
    const int INF = 1000000000;
    for (int k = 0; k < 3; ++k)
        for (int i = 0; i < 3; ++i)
            for (int j = 0; j < 3; ++j) {
                if (i == j || k == i || k == j) continue;
                if (d[i][k] < INF && d[k][j] < INF)@via
                    d[i][j] = std::min(d[i][j], d[i][k] + d[k][j]);@via
            }
}`,(raw,t)=>{
 const a=raw.split(/[,，\s]+/)
 requireInput(a.length===6&&a.every(n=>/^\d{1,2}$/.test(n)),'请输入 6 个 0 到 99 的整数。')
 const d=indices(3).map(i=>indices(3).map(j=>i===j?0:+a.shift()||Infinity))
 const fmt=x=>isFinite(x)?x:'∞'
 const view=(i,j,k)=>d.map((row,r)=>cells('从 '+r+' 出发',row.map(fmt),i===r?[j]:[],r===i?[k]:r===k?[j]:[])).join('')
 for(let k=0;k<3;k++)for(let i=0;i<3;i++)for(let j=0;j<3;j++){
  if(i===j||i===k||j===k)continue
  const x=d[i][k]+d[k][j]
  t.ask('via',cap('中转点 k = '+k)+view(i,j,k),i+' → '+k+' → '+j+' 能缩短距离吗？',['更新距离','保留原值'],+(x>=d[i][j]),'绕行距离 '+fmt(x)+'，原距离 '+fmt(d[i][j])+'。只在更短时更新。')
  d[i][j]=Math.min(x,d[i][j])
 }
 t.finish(view(),'距离矩阵已更新，∞ 表示不可达。')
},'按 01、02、10、12、20、21 输入 6 条有向边的权值，0 表示无边，其余范围 1 到 99。')
lab('critical','graph','关键路径','Critical Path','V + E','V','按拓扑序求事件最早发生时间，逆序求最迟发生时间，再找没有时间余量的活动。','边表示活动及其工期。最早时间 ve 取所有前驱完成时间的最大值，最迟时间 vl 取后继最迟时间减去活动工期的最小值。图中编号本身就是拓扑序。',weightExamples,
`// 单源单汇，顶点编号为拓扑序
void critical(const std::vector<std::vector<std::pair<int,int>>>& g) {
    int n = g.size();
    std::vector<int> ve(n);
    for (int u = 0; u < n; ++u)
        for (auto [v,w] : g[u])
            ve[v] = std::max(ve[v], ve[u]+w);@early
    std::vector<int> vl(n, ve.back());
    for (int u = n-1; u >= 0; --u)
        for (auto [v,w] : g[u])
            vl[u] = std::min(vl[u], vl[v]-w);@late
    for (int u = 0; u < n; ++u)
        for (auto [v,w] : g[u])
            if (ve[u] == vl[v]-w)@key
                std::cout << u << " -> " << v << '\\n';
}`,(raw,t)=>{
 const w=nums(raw,8,8),ve=Array(6).fill(0),vl=[],used=[]
 const view=(k=-1)=>network408(w,used,[k],[],'weighted')+cells('ve 最早时间',ve,links408[k]||[])+(vl.length?cells('vl 最迟时间',vl,links408[k]||[]):'')
 for(const phase of ['early','late','key']){
  if(phase==='late')vl.push(...Array(6).fill(ve[5]))
  const order=indices(8)
  if(phase==='late')order.sort((a,b)=>links408[b][0]-links408[a][0])
  for(const k of order){
   const [u,v]=links408[k],e=u+' → '+v
   if(phase==='early'){
    const x=Math.max(ve[v],ve[u]+w[k])
    t.number(phase,view(k),'正推 '+e+' 后，ve['+v+'] 是多少？',x,'取 max('+ve[v]+', '+ve[u]+' + '+w[k]+') = '+x+'。')
    ve[v]=x
   }else if(phase==='late'){
    const x=Math.min(vl[u],vl[v]-w[k])
    t.number(phase,view(k),'逆推 '+e+' 后，vl['+u+'] 是多少？',x,'取 min('+vl[u]+', '+vl[v]+' − '+w[k]+') = '+x+'。')
    vl[u]=x
   }else{
    const slack=vl[v]-w[k]-ve[u]
    t.ask(phase,view(k),'活动 '+e+' 是关键活动吗？',['是','否'],+!!slack,'时间余量为 '+vl[v]+' − '+w[k]+' − '+ve[u]+' = '+slack+'。')
    if(!slack)used.push(k)
   }
  }
 }
 t.finish(view(),'最短工期为 '+ve[5]+'，绿色边为关键活动。')
},weightHint)
for(const list of [false,true]){
 lab(list?'adjList':'adjMatrix','graph',list?'邻接表构造':'邻接矩阵构造',list?'Adjacency List':'Adjacency Matrix',list?'V + E':'V²',list?'V + E':'V²',
 list?'按图中有向边的顺序，将终点追加到起点的邻接表。':'有向边 u → v 对应第 u 行第 v 列。只设置一个位置。',
 '顶点从 0 开始编号。先按起点、再按终点从小到大处理有向边。可用同一组边对照两种存储方式。',
 ['01 02 13 24 35 45','01 12 13 24 34 45','02 12 13 24 35 45'],
 list?`std::vector<std::vector<int>> adjacency(
        int n, const std::vector<std::pair<int,int>>& edges) {
    std::vector<std::vector<int>> g(n);
    for (auto [u,v] : edges)
        g[u].push_back(v);@add
    return g;
}`:`std::vector<std::vector<int>> matrix(
        int n, const std::vector<std::pair<int,int>>& edges) {
    std::vector<std::vector<int>> g(n, std::vector<int>(n));
    for (auto [u,v] : edges)
        g[u][v] = 1;@add
    return g;
}`,(raw,t)=>{
  const keys=raw.split(/[,，\s]+/),allowed=links408.map(pair=>pair.join(''))
  requireInput(new Set(keys).size===keys.length&&keys.every(k=>allowed.includes(k)),'请从给定边中选择，边不能重复。')
  const w=allowed.map(k=>+keys.includes(k)),done=[],rows=indices(6).map(()=>[])
  const view=(k=-1,u=-1)=>network408(w,done,[k],[],true,list)+
    (list?'<div class="adjRows">'+rows.map((row,i)=>'<div><b>'+i+'</b> → '+row.concat('∅').join(' → ')+'</div>').join('')+'</div>':
      u<0?'<div class="labMatrix">'+rows.map(r=>cells('',indices(6).map(i=>+r.includes(i)),[],r,false,false)).join('')+'</div>':
      cells('矩阵第 '+u+' 行',indices(6).map(i=>+rows[u].includes(i)),[],rows[u],true))
  links408.forEach(([u,v],k)=>{
   if(!w[k])return
   t.click('add',view(k,u),list?'处理 '+u+' → '+v+'，点击应加入 '+u+' 的邻接表的顶点。':'处理 '+u+' → '+v+'，点击应置为 1 的列。',v,
    list?'把终点 '+v+' 加入 '+u+' 的表尾。':'令 A['+u+']['+v+'] = 1。')
   rows[u].push(v);done.push(k)
  })
  t.finish(view(),'全部有向边已写入。'+(list?'表中依次列出每个顶点的出边终点。':'蓝色的 1 表示存在从该行到该列的边。'))
 },'从 01、02、12、13、24、34、35、45 中选取有向边，用空格分隔。01 代表 0 → 1。')
}
