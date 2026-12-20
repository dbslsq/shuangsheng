# 双生 · 风种 · 夜航号 · 逆相馆

四款无文字的浏览器解谜游戏。点击标题即可游玩，支持鼠标和触屏。左上角的双箭头可以切换游戏。

- [逆相馆](https://dbslsq.github.io/shuangsheng/inverse/) · 十二间机关室。高难度，可撤销、重做和回看操作记录。使用 Node.js 运行 `node tests/inverse.cjs` 可验证各关最短步数。
- [夜航号](https://dbslsq.github.io/shuangsheng/voyage/) · 从海港出发，穿过沙漠、彩窗厅、冰原与萤火森林，最后登上夜航号。六幕，自动保存当前进度。
- [双生](https://dbslsq.github.io/shuangsheng/) · 月光落进池塘，两尾鱼隔着倒影相望。共十二幕，自动记录已解锁的进度。
- [风种](https://dbslsq.github.io/shuangsheng/wind/) · 云海上方，风车在转，钟楼还没有醒。共十幕，自动保存当前局面，可从底部圆点回看已解锁的章节。

网页源码位于 docs 目录，无需打包。也可以下载源码后用浏览器打开 docs/index.html。

## 双生 Windows 版

[下载 Windows 版](https://github.com/dbslsq/shuangsheng/releases/latest) · 在发行页的 Assets 中下载 Twins.exe，双击即可离线游玩。

![第一幕](screenshots/twins0.png)

## 从源码构建

在 Windows 10 或 11 的项目根目录打开 PowerShell，使用系统自带的 .NET Framework 4.x 编译器构建。

```powershell
.\build.ps1
```

生成的文件为「双生.exe」。运行 ` .\build.ps1 -Test ` 可检查全部关卡是否可解，并测试撤销和进度恢复。



