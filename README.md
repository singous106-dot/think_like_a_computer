# 动手学数据结构

Think Like a Computer 的交互式数据结构实验。下载并解压仓库后，直接用浏览器打开 [data-structures/index.html](data-structures/index.html)，无需启动服务器或安装依赖。

左侧目录包含线性表、栈与队列、树与二叉树、图、查找和排序。可切换手动操作和自动演示，回看步骤或自定义数据。

## 循环队列

在「栈与队列」中选择「循环队列」。蓝色标出队首，橙色标出队尾。尝试连续入队，观察下标从 7 绕回 0。预留空位法最多容纳 7 个元素，计数器法和标志位法可用满 8 个位置。

## 本地测试

测试需要 Node.js 和 Google Chrome。在仓库根目录运行以下命令，生成的截图仅保留在本地。

```sh
npm install --no-save playwright-core@1.66.1
node check.cjs
node queue-test.cjs
```

Lucide、Manrope 和 IBM Plex Mono 的许可证随资源保存在 data-structures 目录中。
