# FOCAL · 影像器材 3D 展厅

以影石 Insta360 X6 为主角的互动展厅。还可以体验 Insta360 Luna Ultra、Ace Pro 2、DJI Osmo Pocket 4 和 Osmo Action 6。

## 逛展方式

- 拖动机身改变视角，滚轮或双指缩放。双击可以复位。
- 选择机身上的加号，查看镜头、屏幕等部件。点击机身屏幕可直接进入模拟取景。
- 打开「机型对比」，用左右两个菜单切换要比较的相机。
- 在 X6 的「模拟取景」中选择「小行星」，用拖动调整构图，按下快门保存 JPEG。

在电脑上也可以用方向键旋转，使用加减键缩放，按 0 复位。

## 运行

本项目是纯静态站点，无需构建。可直接将仓库根目录作为 GitHub Pages 的发布目录。

本地预览请在根目录启动一个静态服务器，例如运行 `python3 -m http.server 8080`，再打开 <http://localhost:8080/>。多文件版使用 ES 模块，需通过 HTTP 加载。

## 实现与素材

- `engine.js` 与 `cameras.js` 定义模型和相机投影，`finish.js` 绘制表面材质。`lib/optics.wasm` 负责光栅化，`lib/optics.js` 提供兼容实现。
- `catalog.js` 包含机型资料与官方参数链接。`modes.js` 提供机型对比、全景取景和小行星投影。
- 采用 [Three.js](lib/three.LICENSE.txt) 的数学模块与 [Inter](lib/inter.LICENSE.txt) 字体，各自的许可文件随项目分发。

本项目是独立制作的互动展示，与影石、大疆无官方关联。3D 模型为示意，场景为创作素材，不能用于判断相机实拍画质。规格以各品牌官方页面为准。
