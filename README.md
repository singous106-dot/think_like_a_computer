# 动手学数据结构

这个免费网站帮你把抽象的数据结构概念变成生动的，可以直接上手操作的模型，在实操中把握精髓
遵循共建，共治，共享原则，有好的想法可以联系我2175476521@qq.com
有机会还想出动手学计算机网络，think like a computer系列（主要针对计组和os）

## 体验与运行

[网站](https://diveintocs.online/) · [指针实验室](data-structures/index.html#pointerLab) · [树实验室](data-structures/index.html#treeLab) · [实验清单和源码入口](LABS.md)

直接用浏览器打开 `data-structures/index.html` 即可使用本地版本。网站是原生 JavaScript 静态页面，无需安装前端依赖。部署时发布 `data-structures` 目录中的文件。线上内容以实际部署版本为准。

点顶栏「白板」或按 B，可以在当前实验上写字，也可以切换到空白板。画笔支持选色和调粗细，橡皮支持局部擦除。按 Esc 或点「完成」后可继续操作。笔迹保留在当前页面，刷新后清除。

## 参与改进

建议在反馈中写明实验、初始数据、操作顺序、预期和实际结果。修改实验时，请同时核对手动操作、自动演示、回退和对应的 C++ 语句。提交代码前可按需运行以下测试。

| 命令 | 内容 |
|---|---|
| `node model-test.cjs` | B 树与 AVL 的插入删除、二叉树遍历、字符串和排序 |
| `node labs-test.cjs` 和 `node cpp-test.cjs` | 示例、交互标记、C++17 编译检查 |
| `node pointer-test.cjs` | 指针、地址、拖动、撤销及完整 C++ 程序编译运行 |
| `node whiteboard-test.cjs` | 画笔、擦除、选色、撤销、滚动、触屏和实验切换 |
| `node workbench-test.cjs` | 编辑结构、连错指针、借位、合并、撤销、判分和进度链接 |
| `node check.cjs`、`node lab-ui.cjs`、`node visual-test.cjs`、`node queue-test.cjs` | 浏览器交互及桌面和手机布局 |

模型和编译测试使用 Node.js 与 g++。浏览器测试使用本机 Chrome 和 `playwright-core`，可运行 `npm install --no-save playwright-core` 安装测试依赖。
