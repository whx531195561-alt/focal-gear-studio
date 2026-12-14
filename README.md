# FOCAL · 影像器材 3D 展厅

[进入展厅](https://whx531195561-alt.github.io/focal-gear-studio/) · [配件工坊](https://whx531195561-alt.github.io/focal-gear-studio/?view=kit) · [深海水母](https://whx531195561-alt.github.io/focal-gear-studio/?view=deep) · [极光之夜](https://whx531195561-alt.github.io/focal-gear-studio/?view=polar) · [小行星](https://whx531195561-alt.github.io/focal-gear-studio/?view=planet) · [Pocket 转屏](https://whx531195561-alt.github.io/focal-gear-studio/?camera=pocket&view=kit)

先从影石 Insta360 X6 开始。点一下屏幕侧的鱼眼镜片，看看镜片怎样旋出。拖动滑杆可以让它停在半途，再绕到背面看看另一枚镜片。

## 配件工坊

在展厅里拖动整机，用滚轮或双指缩放，双击复位视角。点按部件直接操作，也可以用「配件工坊」逐项试用。进入工坊后可以拖动部件，拖动空白处旋转机身。方向键可旋转，加减键可缩放，数字 0 恢复视角。

| 机型 | 六项部件操作 |
|---|---|
| Insta360 X6 | 分别旋出两侧镜片、抽出电池、打开接口盖、拉长自拍杆、展开脚架 |
| Insta360 Luna Ultra | 取下图传遥控屏、转动云台、调整俯仰、切换广角和长焦、装上减光镜、展开脚架 |
| Insta360 Ace Pro 2 | 翻起屏幕、旋出保护镜、滑出防风罩、抽出电池、扣上快拆底座、展开脚架 |
| DJI Osmo Pocket 4 | 旋转屏幕、转动云台、调整俯仰、按键变焦、装上减光镜、接入续航手柄 |
| DJI Osmo Action 6 | 旋出保护镜、调节光圈、抽出电池、打开接口盖、扣上快拆底座、展开脚架 |

「一键展开」演示组合状态。装脚架时会自动连接需要的快拆底座。拆卸 Ace Pro 2 保护镜时会先移开防风罩。切换机型后，本次浏览中各自的设置会保留。「全部复位」还原当前机型并清除其小屏回放。

## 动态取景

进入「模拟取景」，选择深海水母或极光之夜。画面会一直流动，拖动调整方向，用双指、滚轮或加减键变焦，双击画面复位。右上角可换画幅或打开辅助线。

| 机型 | 可以尝试的构图 |
|---|---|
| 影石 X6 | 从金色水母转向身后，或打开自动环游。用小行星把极光围成一圈，用全景展开选取画面中心。 |
| 影石 Luna Ultra | 20 mm 看水母群，60 mm 拍伞体和触须。点「跟拍主体」追随金色水母。 |
| 影石 Ace Pro 2 | 对比超广角、线性和窄角的取景范围与边缘透视。 |
| 大疆 Osmo Pocket 4 | 拖动云台，锁定俯仰或切换 2× 特写。点击画幅在横竖屏间切换，机身屏幕也会跟随。 |
| 大疆 Osmo Action 6 | 从方形构图开始，试试改变画幅和光圈，观察固定快门与感光度下的模拟明暗变化。 |

按白色快门抓拍当前一刻，点缩略图回看，再保存 JPEG。普通照片的长边为 2560 像素，X6 展开的全景为 4096 × 2048，含 GPano 标记。资源不足时会使用当前预览尺寸。方向刻度和操作按钮都不会出现在成片里。退出取景器后，机身小屏会显示该机最近一次抓拍。刷新页面会清空回放。

## 实现和运行

站点由 GitHub Pages 直接发布 main 分支根目录。多文件版需要 HTTP 服务。在项目根目录运行 `python3 -m http.server 8080` 即可访问 <http://localhost:8080/>。链接可组合 `camera=x6|luna|ace|pocket|action` 与 `view=kit|deep|polar|live`。X6 另支持 `view=planet` 和 `view=panorama`。

- `engine.js`、`lib/optics.wasm` 和 `lib/optics.js` 负责投影、光栅化及部件拾取。机身模型、材质和配件动作在 `cameras.js`、`finish.js`、`kit.js` 与 `gear.js` 中定义。
- `world.js` 统一计算球面场景、漂浮颗粒、鱼群和水母的视角。`water.js` 在 WebGL 2 可用时绘制环境，其他设备用 `lib/sky.wasm`。用 Zig 0.13 运行 `sh render/build.sh` 可以重新编译后者。
- `modes.js` 管理取景、抓拍、回放和机型对比。仅在进入取景后加载相应场景。切换场景、回看照片、离开取景器或切走标签页时暂停不需要的动画。
- `catalog.js` 含各款相机的资料和官方参数页链接。

## 素材署名

水母、海底光束、极光与湖面为本项目制作的动画场景。金色和蓝色水母按三维曲面、体积发光及连续运动生成，主体动画为 30 帧/秒，每 120 帧循环。位置与视角在浏览器实时计算。极光、流星和波纹也随时间变化。可使用 `sh render/bake.sh` 在临时目录重新生成场景素材，需要 g++、OpenMP、FFmpeg、ImageMagick 和安装了 NumPy、Pillow、SciPy 的 Python 环境。静态部署无需执行此步骤。

数学库采用 [Three.js](lib/three.LICENSE.txt)，英文字体采用 [Inter](lib/inter.LICENSE.txt)。许可文件随站点分发。

FOCAL 为独立交互展示，与影石及大疆无官方关联。模型、配件、视角、跟拍和曝光均为模拟。场景画面不代表任何机型的实拍效果。演示中的选配件不代表包装清单。实际操作请参照厂商说明。
