for(const log of [false,true]){
 lab(log?'logarithm':'nested','intro',log?'折半与对数复杂度':'嵌套循环计数',log?'Logarithmic Growth':'Nested Loops',log?'log n':'n²','1',
 log?'每一步把规模除以 2，直到只剩 1。':'第 i 轮执行 i 次，把每轮的次数累加。',
 log?'整数除法向下取整，执行次数为 ⌊log₂ n⌋。输入翻倍只多做一次。':'总次数为 1 + 2 + … + n = n(n+1)/2。保留最高次项，得到平方级增长。',
 ['8','5','9'],log?`int count(int n) {
    int steps = 0;
    while (n > 1) {
        n /= 2;@loop
        ++steps;
    }
    return steps;
}`:`int count(int n) {
    int total = 0;
    for (int i = 1; i <= n; ++i)
        for (int j = 1; j <= i; ++j)
            ++total;@loop
    return total;
}`,(raw,t)=>{
  const n=nums(raw,1,1,log?99:10)[0]
  requireInput(n>=2,'规模至少为 2。')
  let v=log?n:0,i=1
  const history=[v],view=()=>cap('n = '+n+'　·　第 '+(i-1)+' 轮结束')+chain(log?'规模变化':'累计次数',history)+
   (log?note('当前规模 '+v):indices(n).map(j=>'<div class="ticks">'+indices(j+1).map(()=>'<i class="'+(j<i-1?'on':'')+'"></i>').join('')+'</div>').join(''))
  while(log?v>1:i<=n){
   const next=log?v>>1:v+i
   t.number('loop',view(),log?'下一次折半后的规模是多少？':'第 '+i+' 轮结束后总共执行了几次？',next,(log?'⌊'+v+'/2⌋':v+' + '+i)+' = '+next+'。')
   history.push(next);v=next;i++
  }
  t.finish(view(),log?'共折半 '+(i-1)+' 次。':'基本语句共执行 '+v+' 次。')
 },'输入一个 2 到 '+(log?99:10)+' 的整数。')
}
for(const insert of [true,false]){
 lab(insert?'listInsert':'listDelete','list',insert?'顺序表插入':'顺序表删除',insert?'Array Insertion':'Array Deletion','n','1',
 insert?'从后向前移动，给新元素腾出一格。':'删除后，从左往右依次填补空位。',
 '数组下标从 0 开始。图中空格表示逻辑上的空位。思考一下，移动方向反过来会覆盖哪个还需要的值？',
 baseExamples,insert?`// a 有额外一个位置
void insert(int a[], int& n, int p, int x) {
    for (int j = n; j > p; --j)
        a[j] = a[j - 1];@shift
    a[p] = x;@write
    ++n;
}`:`void erase(int a[], int& n, int p) {
    for (int j = p; j + 1 < n; ++j)
        a[j] = a[j + 1];@shift
    --n;@end
}`,(raw,t)=>{
  const a=nums(raw),p=1,n=a.length
  if(insert)a.push(null);else a[p]=null
  const view=i=>cap(insert?'在下标 1 插入 36':'删除下标 1 的元素')+cells('顺序表',a,[i],[],true)
  for(let j=insert?n:p;insert?j>p:j<n-1;j+=insert?-1:1){
   const s=j+(insert?-1:1)
   t.click('shift',view(j),'点击应移到空位的元素。',s,'把下标 '+s+' 的值移到 '+j+'，避免覆盖未移动的数据。')
   swapAt(a,j,s)
  }
  t.ask(insert?'write':'end',view(insert?p:n-1),'移动结束，下一步做什么？',insert?['写入 36','继续右移']:['继续左移','长度减 1'],insert?0:1,insert?'目标位置已空，可以写入。':'最后一格不再属于顺序表。')
  if(insert)a[p]=36;else a.pop()
  t.finish(cells('顺序表',a),'操作完成，表长为 '+a.length+'。')
 })
}
for(const [id,name,en,ops] of [
 ['headInsert','单链表头插法','Head Insertion',['s.next = head','head = s']],
 ['tailInsert','单链表尾插法','Tail Insertion',['tail.next = s','tail = s']],
 ['linkReverse','单链表逆置','List Reversal',['next = cur.next','cur.next = prev','prev = cur','cur = next']],
 ['linkInsert','单链表插入','Linked Insertion',['s.next = p.next','p.next = s']],
 ['linkDelete','单链表删除','Linked Deletion',['q = p.next','p.next = q.next','delete q']],
 ['doubleInsert','双链表插入','Doubly Linked List',['s.next = p.next','s.prev = p','p.next.prev = s','p.next = s']]
]){
 const build=id==='headInsert'||id==='tailInsert',rev=id==='linkReverse',doub=id==='doubleInsert',del=id==='linkDelete'
 const block=ops.map((s,i)=>'        '+s.replaceAll('.','->')+';@p'+i).join('\n')
 const node='struct Node { int v; Node* next;'+(doub?' Node* prev;':'')+' };\n'
 const code=build?`Node* build(const std::vector<int>& a) {
    Node dummy{0, nullptr};
    Node* ${id==='headInsert'?'head = nullptr':'tail = &dummy'};
    for (int x : a) {
        Node* s = new Node{x, nullptr};
${block}
    }
    return ${id==='headInsert'?'head':'dummy.next'};
}`:rev?`Node* reverseList(Node* cur) {
    Node *prev = nullptr, *next;
    while (cur) {
${block}
    }
    return prev;
}`:`// p 与它的后继均存在
void change(Node* p${del?'':', Node* s'}) {
${del?'    Node* q;':''}
${block}
}`
 lab(id,'list',name,en,build||rev?'n':'1','1',
 rev?'先保存后继，再反转指针。':build?'每次取一个新结点，先接好链接，再移动指针。':del?'保留待删结点，把前驱连到后继，最后释放。':'先保存原来的后继，最后让前驱指向新结点。',
 '按图中给出的指针顺序练习。箭头表示 next，∅ 代表空指针。'+(doub?'双向箭头表示两个方向均已连接。':'本题采用无头结点链表，尾插使用临时哨兵。'),
 baseExamples,node+code,(raw,t)=>{
  const a=nums(raw,3,7),out=[],arrow=doub?'⇄':'→'
  const link=list=>chain('链表',list.concat('∅'),arrow)
  const count=build||rev?a.length:1
  for(let i=0;i<count;i++){
   const x=build||rev?a[i]:36
   const desc=rev?'cur = '+x+'　prev = '+(out[0]??'∅'):build?'新结点 s = '+x:'p = '+a[0]+(del?'　待删 '+a[1]:'　s = 36')
   for(let j=0;j<ops.length;j++){
    let board=cap(desc)
    if(rev)board+=chain('已反转',(j>=2?[x,...out]:out).concat('∅'))+chain(j?'next 指向':'原链剩余',a.slice(i+(j?1:0)).concat('∅'))
    else if(build)board+=link(j?id==='headInsert'?[x,...out]:[...out,x]:out)+cells('输入',a,[i],indices(i))
    else if(del)board+=link(j===2?[a[0],...a.slice(2)]:a)+(j?note('q → '+a[1]):'')
    else board+=link(a)+(j?chain('新链接',doub&&j>=2?[a[0],36,a[1]]:[36,a[1]],doub&&j===3?'⇄':'→'):'')
    const order=ops.map((_,k)=>(k+i+1)%ops.length)
    const label=s=>s.replaceAll('.','→')
    t.ask('p'+j,board+note(j?'上次执行 '+label(ops[j-1]):'第 '+(i+1)+' 次操作'),'按本例的写法，下一条指针操作是？',order.map(k=>label(ops[k])),order.indexOf(j),
     ['先保存或连接即将使用的结点。','有了原来的链接，现在可以安全改写。','按图中保留的指针完成下一步。','结束本轮连接。'][j]+'执行 '+label(ops[j])+'。')
   }
   if(build||rev)id==='tailInsert'?out.push(x):out.unshift(x)
   else if(del)a.splice(1,1);else a.splice(1,0,36)
  }
  t.finish(link(build||rev?out:a),'指针调整完成。')
 },'输入 3 至 7 个 1 到 99 的整数。')
}
for(const stack of [true,false]){
 lab(stack?'push':'enqueue','stack',stack?'顺序栈入栈':'顺序队列入队',stack?'Stack Push':'Queue Enqueue','n','1',
 stack?'top 指向栈顶，初始为 −1。先加一，再写入。':'rear 指向下一空位，写入后再加一。',
 '本例按输入顺序连续插入，容量等于输入长度。最后观察指针和最后一个元素的相对位置。',
 baseExamples,stack?`void pushAll(int a[], int& top, const std::vector<int>& input) {
    for (int x : input)
        a[++top] = x;@put
}`:`void enqueueAll(int a[], int& rear, const std::vector<int>& input) {
    for (int x : input)
        a[rear++] = x;@put
}`,(raw,t)=>{
  const a=nums(raw),b=Array(a.length).fill(null)
  const board=i=>cap(stack?'top = '+(i-1):'front = 0　rear = '+i)+cells('输入',a,[i])+cells(stack?'栈':'队列',b,[],[],true)
  a.forEach((x,i)=>{t.click('put',board(i),'点击 '+x+' 的写入位置。',i,'写入下标 '+i+'，'+(stack?'top = '+i:'rear = '+(i+1))+'。');b[i]=x})
  t.finish(board(a.length),'容量已用完。')
 })
}
lab('brackets','stack','括号匹配','Bracket Matching','n','n','左括号入栈，右括号只能与最近未匹配的左括号配对。','遇到错误配对立即停止。扫描结束后必须检查栈是否为空。',['([{}])','([)]','(()','[]{}()'],`bool match(const std::string& s) {
    std::stack<char> st;
    std::string L = "([{", R = ")]}";
    for (char c : s) {
        if (L.find(c) != std::string::npos)@test
            st.push(c);@push
        else if (st.empty() || st.top() != L[R.find(c)])
            return false;@fail
        else st.pop();@pop
    }
    return st.empty();@end
}`,(raw,t)=>{
 const a=[...safeText(raw,/^[()[\]{}]{1,12}$/,'只能输入 1 至 12 个括号。')],st=[]
 const view=i=>cells('待匹配',a,[i],indices(i))+chain('栈底 → 栈顶',st)
 for(const [i,c] of a.entries()){
  const opening='([{'.includes(c),ok=st.length&&st.at(-1)==='([{'[')]}'.indexOf(c)]
  t.ask(opening?'push':ok?'pop':'fail',view(i),'遇到 '+c+'，下一步怎么做？',['入栈','配对出栈','匹配失败'],opening?0:ok?1:2,opening?'左括号等待配对。':ok?'栈顶与当前右括号匹配。':'栈空或栈顶类型不匹配。')
  if(opening)st.push(c);else if(ok)st.pop();else return t.finish(view(i),'下标 '+i+' 处匹配失败。')
 }
 t.ask('end',view(a.length),'扫描完毕，能否匹配？',['匹配','不匹配'],+!!st.length,'栈空才说明所有括号均有配对。')
 t.finish(view(a.length),st.length?'还有未闭合的左括号。':'所有括号匹配成功。')
},'输入 1 至 12 个英文圆括号、方括号或花括号。')
for(const [id,title,index,expr,rule] of [
 ['rowMajor','按行存储',(i,j,n)=>i*n+j,'i * n + j','先跳过 i 个整行，再走 j 列。'],
 ['columnMajor','按列存储',(i,j,n)=>j*n+i,'j * n + i','先跳过 j 个整列，再走 i 行。'],
 ['symmetric','对称矩阵压缩',(i,j)=>Math.max(i,j)*(Math.max(i,j)+1)/2+Math.min(i,j),'i * (i + 1) / 2 + j','下三角按行存储。上三角位置先交换行列下标。'],
 ['lower','下三角矩阵压缩',(i,j,n)=>i>=j?i*(i+1)/2+j:n*(n+1)/2,'i >= j ? i*(i+1)/2 + j : n*(n+1)/2','下三角按行存储，上三角常量共用最后一格。'],
 ['upper','上三角矩阵压缩',(i,j,n)=>j>=i?i*(2*n-i+1)/2+j-i:n*(n+1)/2,'j >= i ? i*(2*n-i+1)/2 + j-i : n*(n+1)/2','上三角按行存储，下三角常量共用最后一格。'],
 ['band','三对角矩阵压缩',(i,j)=>2*i+j,'2 * i + j','只保存主对角线及相邻两条对角线，按行排列。']
]){
 lab(id,'stack',title,'Matrix Storage','1','1',rule,'行、列和压缩数组均从 0 开始。本实验计算单个元素的下标。',['4','3','5'],`int offset(int i, int j, int n) {
    ${id==='symmetric'?'if (i < j) std::swap(i, j);':id==='band'?'if (i-j > 1 || j-i > 1) return -1;':''}
    return ${expr};@calc
}`,(raw,t)=>{
  const n=nums(raw,1,1,5)[0];requireInput(n>=3,'阶数为 3 至 5。')
  const matrix=(r,c)=>'<div class="labMatrix">'+indices(n).map(i=>cells('',indices(n).map(j=>id==='band'&&Math.abs(i-j)>1?'·':i+','+j),i===r?[c]:[],[],false,false)).join('')+'</div>'
  const list=[[1,2],[n-1,n-2],[0,1],[n-1,n-1]]
  for(const [i,j] of list){
   const k=index(i,j,n)
   t.number('calc',matrix(i,j)+note('A['+i+']['+j+']　·　n = '+n),'高亮位置的下标 k 是多少？',k,rule+' 得到 k = '+k+'。')
  }
  t.finish(cap('存储位置对照')+chain('四次计算的结果',list.map(([i,j])=>index(i,j,n))),'下标计算完成。')
 },'输入方阵阶数 3、4 或 5。')
}
const expressionSamples=['3+4*2-1','(2+3)*(4-1)','7-(1+2)*3']
const expressionFormat='输入单个数字作为操作数，支持 +、-、* 和圆括号，最多 12 个字符。如 3+4*2。'
function parseExpression(raw){
 const a=[...raw.replace(/\s/g,'')]
 let expectValue=true,depth=0
 requireInput(a.length>0&&a.length<=12,expressionFormat)
 for(const x of a){
  if(expectValue&&x==='(')depth++
  else if(expectValue&&/^[0-9]$/.test(x))expectValue=false
  else if(!expectValue&&x===')'&&depth)depth--
  else if(!expectValue&&'+-*'.includes(x))expectValue=true
  else requireInput(false,expressionFormat)
 }
 requireInput(!expectValue&&!depth,'请检查运算符和配对括号。')
 return a
}
const postfixCode=`// 输入为已验证的单数字中缀表达式
std::string postfix(const std::string& s) {
    std::string op, out;
    auto prec = [](char c){ return c == '*' ? 2 : 1; };
    for (char c : s) {
        if ('0' <= c && c <= '9') out += c;@write
        else if (c == '(') op += c;@open
        else if (c == ')') {
            while (op.back() != '(') {
                out += op.back(); op.pop_back();@close
            }
            op.pop_back();@discard
        } else {
            while (!op.empty() && op.back() != '(' &&
                   prec(op.back()) >= prec(c)) {
                out += op.back(); op.pop_back();@pop
            }
            op += c;@push
        }
    }
    while (!op.empty()) {
        out += op.back(); op.pop_back();@flush
    }
    return out;
}`
function toPostfix(input,t){
 const op=[],out=[],priority=c=>c==='*'?2:1
 let i=0
 const view=()=>cells('中缀表达式',input,[i],indices(i))+chain('运算符栈 · 右侧为栈顶',op)+chain('后缀输出',out,' ')
 const step=(tag,k,why)=>t?.ask(tag,view(),i===input.length?'输入结束，栈中还有运算符。':'读到 '+input[i]+'，下一步怎么做？',['输出数字','压入栈','弹出并输出','丢弃左括号'],k,why)
 const pop=(tag,msg)=>{step(tag,2,msg);out.push(op.pop())}
 for(const x of input){
  if(/\d/.test(x)){step('write',0,'数字直接输出。');out.push(x)}
  else if(x==='('){step('open',1,'左括号入栈，隔开内外运算。');op.push(x)}
  else if(x===')'){
   while(op.at(-1)!=='(')pop('close','右括号触发弹栈，直到遇到左括号。')
   step('discard',3,'括号配对完成，括号本身不输出。');op.pop()
  }else{
   while(op.length&&op.at(-1)!=='('&&priority(op.at(-1))>=priority(x))pop('pop','栈顶优先级更高或相同，先输出栈顶。')
   step('push',1,'当前运算符可以入栈，等待右操作数。');op.push(x)
  }
  i++
 }
 while(op.length)pop('flush','依次输出栈内剩余运算符。')
 if(t)t.finish(view(),'后缀表达式为 '+out.join(' ')+'。')
 return out
}
lab('postfix','stack','中缀转后缀','Infix to Postfix','n','n','数字直接输出，运算符先比较优先级。','遇到右括号时弹出直到左括号。乘法优先于加减，同级从左到右结合。',expressionSamples,postfixCode,(raw,t)=>toPostfix(parseExpression(raw),t),expressionFormat)
lab('evaluate','stack','后缀表达式求值','Postfix Evaluation','n','n','数字入栈，运算符取出两个数计算后把结果压回。','先弹出的是右操作数，再弹出的是左操作数。减法要注意顺序。本例先把自定义中缀表达式转换为后缀。',expressionSamples,postfixCode+`
int evaluate(const std::string& s) {
    std::stack<int> st;
    for (char c : postfix(s)) {
        if ('0' <= c && c <= '9') st.push(c-'0');@digit
        else {
            int b = st.top(); st.pop();
            int a = st.top(); st.pop();
            st.push(c == '+' ? a+b : c == '-' ? a-b : a*b);@calc
        }
    }
    return st.top();
}`,(raw,t)=>{
 const a=toPostfix(parseExpression(raw)),st=[]
 const view=i=>cap(raw.replace(/\s/g,''))+cells('后缀表达式',a,[i],indices(i))+chain('栈底 → 栈顶',st)
 a.forEach((x,i)=>{
  if(/\d/.test(x)){
   t.ask('digit',view(i),'读到 '+x+' 后执行什么操作？',['入栈','计算'],0,'数字直接压栈。')
   st.push(+x)
  }else{
   const l=st.at(-2),r=st.at(-1),n=x==='+'?l+r:x==='-'?l-r:l*r
   const k=i%3,answers=[n,n-1,n+1];swapAt(answers,0,k)
   t.ask('calc',view(i),'执行 '+x+' 后应压入多少？',answers.map(String),k,'先弹出右操作数 '+r+'，计算 '+l+' '+x+' ('+r+') = '+n+'。')
   st.splice(-2,2,n)
  }
 })
 t.finish(view(a.length),'栈中唯一剩下的值就是结果 '+st[0]+'。')
},expressionFormat)
lab('recursion','intro','递归调用与返回','Call Stack','n','n','先逐层压入调用栈，遇到递归出口后再逐层返回。','以阶乘为例，0! = 1。求 n! 时需要等待 (n−1)! 返回，因此同时保存的栈帧数随 n 线性增长。',['4','3','6'],
`int factorial(int n) {
    if (n == 0) return 1;@base
    int x = factorial(n-1);@call
    return n*x;@back
}`,(raw,t)=>{
 const n=nums(raw,1,1,7)[0],stack=[n]
 let r=1
 const v=()=>chain('调用栈 · 右端为栈顶',stack.map(x=>x+'!'))+note('最大栈深度为 '+(n+1)+'，包括 0!。')
 for(let i=n;i>0;i--){
  t.number('call',v(),'求 '+i+'! 时，下一个调用的参数是多少？',i-1,'参数减 1，当前调用等待返回。')
  stack.push(i-1)
 }
 t.number('base',v(),'到达递归出口，0! 返回多少？',1,'0! 定义为 1。')
 stack.pop()
 for(let i=1;i<=n;i++){
  t.number('back',v()+cap('下层返回 '+r),'这一层应返回多少？',r*i,i+' × '+r+' = '+i*r+'。')
  stack.pop();r*=i
 }
 t.finish(v(),n+'! = '+r+'，所有调用均已返回。')
},'输入 1 至 7 的整数。')
lab('doubleDelete','list','双链表删除','Doubly Linked Deletion','1','1','先让前驱和后继互相指向，再释放待删结点。','本例已知内部结点 q，且它的前驱 p 和后继 r 均存在。两个方向都处理后，才可以安全释放 q。',baseExamples,
`struct Node { int v; Node *prev, *next; };
void erase(Node* q) {
    Node *p = q->prev, *r = q->next;
    p->next = r;@forward
    r->prev = p;@back
    delete q;@free
}`,(raw,t)=>{
 const a=nums(raw),b=[a[0],...a.slice(2)]
 const view=i=>cap('p = '+a[0]+'　q = '+a[1]+'　r = '+a[2])+chain('沿 next',i?b:a)+chain('沿 prev',[...(i>=2?b:a)].reverse())+note('待删结点 q 仍占用内存')
 t.ask('forward',view(0),'先断开从 p 指向 q 的链接，怎么做？',['p→next = r','r→next = p'],0,'让 p 的后继跳过 q。')
 t.ask('back',view(1),'反向链接怎么调整？',['p→prev = r','r→prev = p'],1,'让 r 的前驱指向 p。')
 t.ask('free',view(2),'现在可以释放谁？',['p','q','r'],1,'两个方向都已经绕过 q。')
 t.finish(chain('双链表',b,'⇄'),'已释放原来的第二个结点。')
})
lab('ringList','list','循环单链表遍历','Circular Linked List','n','1','尾结点的 next 指回首结点。','本例无头结点，从首结点开始访问，移动后回到首结点时停止。判断条件比较指针，同值的结点仍需分别访问。',baseExamples,
`struct Node { int v; Node* next; };
void visit(Node* first) {
    if (!first) return;
    Node* p = first;
    do {
        std::cout << p->v << ' ';@visit
        p = p->next;
    } while (p != first);@check
}`,(raw,t)=>{
 const a=nums(raw),out=[]
 const view=i=>cells('首结点下标为 0',a,[i],indices(out.length),true)+note('沿 next 向右，尾结点 '+a.at(-1)+' ↩ 首结点 '+a[0])+chain('已访问',out)
 for(let i=0;i<a.length;i++){
  t.click('visit',view(i),'点击当前指针 p 指向的结点。',i,'访问下标 '+i+'，然后沿 next 移动。')
  out.push(a[i])
  const next=(i+1)%a.length
  t.ask('check',view(next),'移动后下一步怎么做？',['继续遍历','停止'],+(next===0),next?'还没有回到首结点。':'p 已指向首结点，恰好走完一圈。')
 }
 t.finish(view(0),'回到起点，遍历结束。')
})
