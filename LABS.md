# 动手学数据结构 · 实验清单

共 68 个算法练习，另有 2 个独立的自由实验室。用浏览器打开 [首页](data-structures/index.html)，或从下方直接进入实验。地址末尾的 `#` 后面是实验标识，可在源码中搜索。

## 如何微调

- 在各章的脚本里搜索实验标识。新增实验的 `lab(...)` 调用包含简介、原理、示例、C++ 代码和交互步骤。
- `t.click` 要求点击画布，`t.ask` 用于选择操作，`t.number` 用于计算题。步骤标识与 C++ 行尾的 `@标识` 对应。手动与自动使用同一份步骤。
- [labs.js](data-structures/labs.js) 负责目录顺序、公用画布和步骤记录，[labs.css](data-structures/labs.css) 负责新增实验的样式。原有实验的说明和代码分别在 [lessons.js](data-structures/lessons.js) 和 [cpp.js](data-structures/cpp.js)，循环队列保留独立实现。
- 修改后可在项目根目录运行 `node labs-test.cjs` 检查步骤、示例和 C++17 语法，运行 `node lab-ui.cjs` 检查桌面和手机布局。前者使用 g++，后者使用 playwright-core 和 Chrome。

## 白板与批注

所有练习和自由实验室都可以点顶栏的画笔开始书写。按 B 打开，P 选笔，E 选橡皮，Esc 结束。点色块可切回画笔，彩色圆环可以自选颜色。点手形图标后可以拖动页面。画线时自动演示暂停，写完后可以继续播放。

每个实验的「页面批注」和「空白板」各自记录笔迹，清空后也可以撤销。点「完成」后，页面批注仍可见，用眼睛图标隐藏或恢复。笔迹只保留在这个标签页的内存里，刷新页面即清除，分享链接不包含笔迹。相关代码见 [whiteboard.js](data-structures/whiteboard.js)。

## 自由操作和练习

| 入口 | 可以尝试的操作 | 主要脚本 |
|---|---|---|
| [指针实验室](data-structures/index.html#pointerLab) | 新建地址 150、值 15、next 为 200 的结点。选择地址 100，把 next 改成 150，观察从 head 出发的地址顺序。 | [pointer-lab.js](data-structures/pointer-lab.js) |
| [树实验室](data-structures/index.html#treeLab) | 在普通二叉树上添加孩子，或切换到二叉排序树、AVL 树和三阶 B 树。各棵树独立保留本页内的操作历史。 | [standalone.js](data-structures/standalone.js) |
| [顺序栈](data-structures/index.html#stack?mode=free) 和 [顺序队列](data-structures/index.html#queue?mode=free) | 连续插入和取出，队尾达到容量后观察假溢出。 | [workbench.js](data-structures/workbench.js) |
| [三阶 B 树](data-structures/index.html#treeLab?tree=btree) | 试着删除 40，分别向两侧借。切换连续合并示例，删除 10，连续两次向右合并，再让唯一孩子成为根。 | [search-trees.js](data-structures/search-trees.js) |
| [AVL 树](data-structures/index.html#treeLab?tree=avl) 和 [二叉排序树](data-structures/index.html#treeLab?tree=bst) | 插入、删除、左右旋。AVL 可手动处理失衡或自动调整。 | [search-trees.js](data-structures/search-trees.js) |
| [树遍历](data-structures/index.html#mid) 和 [图遍历](data-structures/index.html#bfs) | 编辑树形，拖动图顶点，点击两个顶点增删边。切换遍历时沿用当前结构。 | [structures.js](data-structures/structures.js) |
| [堆排序](data-structures/index.html#heap?data=49,38,65,97,76,13,27&step=5) | 考研挑战要求建大根堆并统计关键字比较次数。两种图遍历、三种递归树遍历、出栈和出队也有交卷判分。 | [challenges.js](data-structures/challenges.js) |
| [快排](data-structures/index.html#quick) 和 [串匹配](data-structures/index.html#kmp) | 比较不同枢轴的划分结果，或者对照 BF 和 KMP 的字符比较。 | [challenges.js](data-structures/challenges.js) |

[practice.js](data-structures/practice.js) 管理独立练习、直接插入排序的三个版本和画布入口。章节使用稳定的字符串 ID。允许多解的步骤通过 `t.branch` 记录合法选择，作答后重建后续步骤。新建实验时应把输入校验放在生成画布之前。

[学习记录](data-structures/library.js) 在本机浏览器保存收藏和最近 12 个实验。分享链接把练习数据和进度放在地址片段中，打开时从经过校验的输入重建画布。自由工作台没有序列化撤销历史，循环队列只保存入口。本地文件地址只适用于路径相同的设备。

## 指针实验室的约定

- 模拟地址使用 1 至 9999 的整数，NULL 表示空指针。编号在结点创建后保持不变。修改地址时，所有指向该结点的引用会同步更新。
- 拖动卡片只改变显示顺序。键盘操作可聚焦结点后按左右方向键。编辑 next 才会改变指针关系。
- p 可直接指定地址，也可从 head 出发并沿 next 移动。单击结点选择编辑对象时，p 保持不动。若要让新结点接管 p 原来的后继，先把新结点的 next 设为 `p->next`，再修改 `p->next`。
- C++ 代码用 `std::map<int, Node*>` 记录模拟地址与结点的关系。“完整程序”按撤销位置还原操作，包含初始化和清理代码。

## 当前范围

- 自由图编辑适用于 BFS 和 DFS。带权图可逐边改权，拓扑排序仍使用预设无环图。
- 三阶 B 树支持插入、删除和下溢修复。B+ 树目前演示查找。外部排序演示一趟三路归并。
- 自由工作台与引导回放独立。工作台以实际状态、操作反馈和撤销为主，完整 C++ 高亮与自动演示保留在回放页。

## 1　绪论（3）

| 实验 | 标识 | 主要脚本 |
|---|---|---|
| [嵌套循环计数](data-structures/index.html#nested) | `nested` | [linear.js](data-structures/linear.js) |
| [折半与对数复杂度](data-structures/index.html#logarithm) | `logarithm` | [linear.js](data-structures/linear.js) |
| [递归调用与返回](data-structures/index.html#recursion) | `recursion` | [linear.js](data-structures/linear.js) |

## 2　线性表（11）

| 实验 | 标识 | 主要脚本 |
|---|---|---|
| [顺序表插入](data-structures/index.html#listInsert) | `listInsert` | [linear.js](data-structures/linear.js) |
| [顺序表删除](data-structures/index.html#listDelete) | `listDelete` | [linear.js](data-structures/linear.js) |
| [顺序表逆置](data-structures/index.html#reverse) | `reverse` | [algorithms.js](data-structures/algorithms.js) |
| [单链表头插法](data-structures/index.html#headInsert) | `headInsert` | [linear.js](data-structures/linear.js) |
| [单链表尾插法](data-structures/index.html#tailInsert) | `tailInsert` | [linear.js](data-structures/linear.js) |
| [单链表插入](data-structures/index.html#linkInsert) | `linkInsert` | [linear.js](data-structures/linear.js) |
| [单链表删除](data-structures/index.html#linkDelete) | `linkDelete` | [linear.js](data-structures/linear.js) |
| [单链表逆置](data-structures/index.html#linkReverse) | `linkReverse` | [linear.js](data-structures/linear.js) |
| [双链表插入](data-structures/index.html#doubleInsert) | `doubleInsert` | [linear.js](data-structures/linear.js) |
| [双链表删除](data-structures/index.html#doubleDelete) | `doubleDelete` | [linear.js](data-structures/linear.js) |
| [循环单链表遍历](data-structures/index.html#ringList) | `ringList` | [linear.js](data-structures/linear.js) |

## 3　栈、队列与数组（14）

| 实验 | 标识 | 主要脚本 |
|---|---|---|
| [顺序栈入栈](data-structures/index.html#push) | `push` | [linear.js](data-structures/linear.js) |
| [顺序栈出栈](data-structures/index.html#stack) | `stack` | [algorithms.js](data-structures/algorithms.js) |
| [括号匹配](data-structures/index.html#brackets) | `brackets` | [linear.js](data-structures/linear.js) |
| [中缀转后缀](data-structures/index.html#postfix) | `postfix` | [linear.js](data-structures/linear.js) |
| [后缀表达式求值](data-structures/index.html#evaluate) | `evaluate` | [linear.js](data-structures/linear.js) |
| [顺序队列入队](data-structures/index.html#enqueue) | `enqueue` | [linear.js](data-structures/linear.js) |
| [顺序队列出队](data-structures/index.html#queue) | `queue` | [algorithms.js](data-structures/algorithms.js) |
| [循环队列](data-structures/index.html#circular) | `circular` | [circular.js](data-structures/circular.js) |
| [按行存储](data-structures/index.html#rowMajor) | `rowMajor` | [linear.js](data-structures/linear.js) |
| [按列存储](data-structures/index.html#columnMajor) | `columnMajor` | [linear.js](data-structures/linear.js) |
| [对称矩阵压缩](data-structures/index.html#symmetric) | `symmetric` | [linear.js](data-structures/linear.js) |
| [下三角矩阵压缩](data-structures/index.html#lower) | `lower` | [linear.js](data-structures/linear.js) |
| [上三角矩阵压缩](data-structures/index.html#upper) | `upper` | [linear.js](data-structures/linear.js) |
| [三对角矩阵压缩](data-structures/index.html#band) | `band` | [linear.js](data-structures/linear.js) |

## 4　串（5）

| 实验 | 标识 | 主要脚本 |
|---|---|---|
| [BF 朴素匹配](data-structures/index.html#bf) | `bf` | [strings.js](data-structures/strings.js) |
| [最长前后缀与 π 数组](data-structures/index.html#prefix) | `prefix` | [strings.js](data-structures/strings.js) |
| [KMP 的 next 数组](data-structures/index.html#next) | `next` | [strings.js](data-structures/strings.js) |
| [KMP 改进 nextval](data-structures/index.html#nextval) | `nextval` | [strings.js](data-structures/strings.js) |
| [KMP 模式匹配](data-structures/index.html#kmp) | `kmp` | [strings.js](data-structures/strings.js) |

## 5　树与二叉树（7）

| 实验 | 标识 | 主要脚本 |
|---|---|---|
| [先序遍历](data-structures/index.html#pre) | `pre` | [algorithms.js](data-structures/algorithms.js) |
| [中序遍历](data-structures/index.html#mid) | `mid` | [algorithms.js](data-structures/algorithms.js) |
| [后序遍历](data-structures/index.html#post) | `post` | [algorithms.js](data-structures/algorithms.js) |
| [层序遍历](data-structures/index.html#level) | `level` | [trees.js](data-structures/trees.js) |
| [中序线索化](data-structures/index.html#thread) | `thread` | [trees.js](data-structures/trees.js) |
| [哈夫曼树与 WPL](data-structures/index.html#huffman) | `huffman` | [trees.js](data-structures/trees.js) |
| [并查集与路径压缩](data-structures/index.html#union) | `union` | [trees.js](data-structures/trees.js) |

## 6　图（10）

| 实验 | 标识 | 主要脚本 |
|---|---|---|
| [邻接矩阵构造](data-structures/index.html#adjMatrix) | `adjMatrix` | [graphs.js](data-structures/graphs.js) |
| [邻接表构造](data-structures/index.html#adjList) | `adjList` | [graphs.js](data-structures/graphs.js) |
| [广度优先遍历](data-structures/index.html#bfs) | `bfs` | [algorithms.js](data-structures/algorithms.js) |
| [深度优先遍历](data-structures/index.html#dfs) | `dfs` | [algorithms.js](data-structures/algorithms.js) |
| [Prim 最小生成树](data-structures/index.html#prim) | `prim` | [graphs.js](data-structures/graphs.js) |
| [Kruskal 最小生成树](data-structures/index.html#kruskal) | `kruskal` | [graphs.js](data-structures/graphs.js) |
| [Dijkstra 最短路径](data-structures/index.html#dijkstra) | `dijkstra` | [graphs.js](data-structures/graphs.js) |
| [Floyd 最短路径](data-structures/index.html#floyd) | `floyd` | [graphs.js](data-structures/graphs.js) |
| [拓扑排序](data-structures/index.html#topo) | `topo` | [graphs.js](data-structures/graphs.js) |
| [关键路径](data-structures/index.html#critical) | `critical` | [graphs.js](data-structures/graphs.js) |

## 7　查找（8）

| 实验 | 标识 | 主要脚本 |
|---|---|---|
| [顺序查找](data-structures/index.html#linear) | `linear` | [algorithms.js](data-structures/algorithms.js) |
| [折半查找](data-structures/index.html#binary) | `binary` | [algorithms.js](data-structures/algorithms.js) |
| [分块查找](data-structures/index.html#block) | `block` | [sorting.js](data-structures/sorting.js) |
| [二叉排序树插入](data-structures/index.html#bst) | `bst` | [trees.js](data-structures/trees.js) |
| [AVL 插入与旋转](data-structures/index.html#avl) | `avl` | [trees.js](data-structures/trees.js) |
| [B 树查找](data-structures/index.html#btree) | `btree` | [sorting.js](data-structures/sorting.js) |
| [B+ 树查找](data-structures/index.html#bplus) | `bplus` | [sorting.js](data-structures/sorting.js) |
| [散列表线性探测](data-structures/index.html#hash) | `hash` | [sorting.js](data-structures/sorting.js) |

## 8　排序（10）

| 实验 | 标识 | 主要脚本 |
|---|---|---|
| [直接插入排序](data-structures/index.html#insert) | `insert` | [algorithms.js](data-structures/algorithms.js) |
| [折半插入排序](data-structures/index.html#binaryInsert) | `binaryInsert` | [sorting.js](data-structures/sorting.js) |
| [希尔排序](data-structures/index.html#shell) | `shell` | [sorting.js](data-structures/sorting.js) |
| [冒泡排序](data-structures/index.html#bubble) | `bubble` | [algorithms.js](data-structures/algorithms.js) |
| [快速排序](data-structures/index.html#quick) | `quick` | [sorting.js](data-structures/sorting.js) |
| [简单选择排序](data-structures/index.html#select) | `select` | [algorithms.js](data-structures/algorithms.js) |
| [堆排序](data-structures/index.html#heap) | `heap` | [algorithms.js](data-structures/algorithms.js) |
| [归并排序](data-structures/index.html#merge) | `merge` | [algorithms.js](data-structures/algorithms.js) |
| [基数排序](data-structures/index.html#radix) | `radix` | [sorting.js](data-structures/sorting.js) |
| [外部排序与三路归并](data-structures/index.html#external) | `external` | [sorting.js](data-structures/sorting.js) |
