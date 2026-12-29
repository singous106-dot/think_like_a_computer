const prefixCode=`std::vector<int> prefix(const std::string& p) {
    std::vector<int> pi(p.size());
    for (int i = 1, j = 0; i < (int)p.size(); ++i) {
        while (j && p[i] != p[j]) j = pi[j-1];@prefixBack
        if (p[i] == p[j]) ++j;@extend
        pi[i] = j;@write
    }
    return pi;
}`
function prefixTable(p,t){
 const pi=[0]
 for(let i=1,j=0;i<p.length;i++){
  const view=()=>cap('i = '+i+'　j = '+j)+cells('模式串',p,[i],[j])+cells('π 数组',p.map((_,k)=>pi[k]),[i])
  while(j&&p[i]!==p[j]){
   t?.number('prefixBack',view(),'字符失配，j 应回退到多少？',pi[j-1],'查 π['+(j-1)+']，保留更短的相等前后缀。')
   j=pi[j-1]
  }
  const same=p[i]===p[j]
  t?.number('extend',view(),'当前前缀的最长相等真前后缀长度是多少？',j+(+same),same?'两个字符相等，长度增加 1。':'没有相等的非空真前后缀。')
  if(same)j++
  pi.push(j)
 }
 return pi
}
lab('prefix','string','最长前后缀与 π 数组','Prefix Function','m','m','π[i] 是模式串前 i+1 个字符的最长相等真前后缀长度。','本实验使用 0 起始的前缀函数。失配时令 j = π[j−1]。有些教材把表右移一格写作 next。',['ABABAC','AAAAAB','ABACABA'],prefixCode,(raw,t)=>{
 const a=[...safeText(raw,/^[a-zA-Z]{2,10}$/,'输入 2 至 10 个英文字母。')]
 const pi=prefixTable(a,t)
 t.finish(cells('模式串',a)+cells('π 数组',pi),'构造完成。用这张表可以在失配时跳过重复比较。')
},'输入 2 至 10 个英文字母，区分大小写。')
for(const kmp of [false,true]){
 lab(kmp?'kmp':'bf','string',kmp?'KMP 模式匹配':'BF 朴素匹配',kmp?'KMP Search':'Brute Force',kmp?'n + m':'nm',kmp?'m':'1',
 kmp?'失配时主串下标 i 不回退，按 π 表调整模式串下标 j。':'失配后把模式串起点右移一格，重新比较。',
 '主串长度 n，模式串长度 m。绿色标出正在比较的字符，蓝色为已匹配的区间。'+(kmp?'π 从 0 编号，记录最长相等真前后缀长度。':'对同一组数据试试 KMP，观察回退次数。'),
 ['ABABACABAB ABAC','AAAAAAB AAAB','ABACABA ABAD'],(kmp?prefixCode+'\n':'')+`int findFirst(const std::string& s, const std::string& p) {
    ${kmp?'auto pi = prefix(p);':''}
    int i = 0, j = 0;
    while (i < (int)s.size() && j < (int)p.size()) {
        if (s[i] == p[j]) { ++i; ++j; }@match
        ${kmp?'else if (j) j = pi[j-1];@fallback\n        else ++i;@advance':'else { i = i-j+1; j = 0; }@fallback'}
    }
    return j == (int)p.size() ? i-j : -1;
}`,(raw,t)=>{
  const [s,p]=safeText(raw,/^[a-zA-Z]{2,12} +[a-zA-Z]{1,7}$/,'用空格分开主串和模式串，长度分别为 2–12 和 1–7。').split(/ +/).map(s=>[...s])
  requireInput(s.length>=p.length,'模式串不能长于主串。')
  const pi=prefixTable(p)
  let i=0,j=0,comp=0
  const view=()=>cap('i = '+i+'　j = '+j+'　已比较 '+comp+' 次')+cells('主串',s,i<s.length&&j<p.length?[i]:[],indices(j).map(v=>v+i-j))+
   cells('模式串',s.map((_,x)=>p[x-i+j]),j<p.length?[i]:[],indices(j).map(v=>v+i-j),false,s.map((_,x)=>p[x-i+j]?x-i+j:''))+
   (kmp?cells('π 表',pi,[],j?[j-1]:[]):'')+(i-j+p.length>s.length?note('模式串已超出主串右边界。'):'')
  while(i<s.length&&j<p.length){
   const match=s[i]===p[j]
   t.ask(match?'match':kmp&&!j?'advance':'fallback',view(),'比较 '+s[i]+' 与 '+p[j]+'，指针怎么移动？',kmp?['同时前进','只移动 i','回退 j']:['同时前进','起点右移'],match?0:kmp&&j?2:1,
    match?'字符相同，i 和 j 都加 1。':!kmp?'起点右移一格，j 重新从 0 开始。':j?'保留 '+pi[j-1]+' 个字符，i 不变。':'首字符失配，i 向右移动一格。')
   comp++
   if(match){i++;j++}else if(!kmp){i=i-j+1;j=0}else if(j)j=pi[j-1];else i++
  }
  t.finish(view(),j===p.length?'匹配成功，起点为 '+(i-j)+'。':'主串已扫描完，没有匹配。')
 },'主串和模式串用空格分开，输入英文字母，区分大小写。')
}
for(const optimized of [false,true]){
 lab(optimized?'nextval':'next','string',optimized?'KMP 改进 nextval':'KMP 的 next 数组',optimized?'Optimized Failure Table':'Failure Table','m','m',
 '这里按教材从 1 编号。next[1] = 0，next[j] = π[j−2] + 1（j ≥ 2）。',
 optimized?'若当前字符与回退后的字符相同，失配后继续与它比较仍会失败，所以直接复用该位置的 nextval。':'π 的下标从 0 开始。失配发生在第 j 位时，已经匹配前 j−1 个字符，取它们的最长相等真前后缀长度再加 1。',
 ['ABABAC','AAAAAB','ABACABA'],prefixCode+`
std::vector<int> failure(const std::string& p) {
    auto pi = prefix(p);
    int m = p.size();
    std::vector<int> next(m+1), val(m+1);
    for (int j = 2; j <= m; ++j) {
        next[j] = pi[j-2] + 1;@next
        ${optimized?'int k = next[j];\n        val[j] = p[j-1] == p[k-1] ? val[k] : k;@val':''}
    }
    return ${optimized?'val':'next'};
}`,(raw,t)=>{
  const p=[...safeText(raw,/^[a-zA-Z]{2,10}$/,'输入 2 到 10 个英文字母。')],pi=prefixTable(p),n=p.length
  const labels=indices(n).map(i=>i+1),next=p.map((_,i)=>i?pi[i-1]+1:0),val=[0]
  const v=i=>cells('模式串 · 从 1 编号',p,[i],optimized?[next[i]-1]:[],false,labels)+
    (!optimized?cells('π · 从 0 编号',pi,[],[i-1]):'')+
    cells('next',p.map((_,k)=>optimized||k<i?next[k]:null),[i],[],false,labels)+
    (optimized?cells('nextval',p.map((_,k)=>val[k]),[i],[],false,labels):'')
  for(let i=1;i<n;i++){
   const k=next[i]-1,same=p[i]===p[k],x=optimized&&same?val[k]:next[i]
   t.number(optimized?'val':'next',v(i),'第 '+(i+1)+' 位的 '+(optimized?'nextval':'next')+' 值是多少？',x,
    !optimized?'π['+(i-1)+'] + 1 = '+x+'。':same?'回退后字符相同，复用 nextval['+(k+1)+']。':'回退后字符不同，保留 next 值。')
   val.push(x)
  }
  t.finish(v(n),'表已构造完成。0 表示第一位也失配，需要移动主串指针。')
 },'输入 2 至 10 个英文字母，区分大小写。')
}
