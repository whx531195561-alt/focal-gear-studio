# FOCAL · 影像器材 3D 展厅

[进入展厅](https://whx531195561-alt.github.io/focal-gear-studio/) · [配件工坊](https://whx531195561-alt.github.io/focal-gear-studio/?view=kit) · [深海水母](https://whx531195561-alt.github.io/focal-gear-studio/?view=deep) · [草地飞奔](https://whx531195561-alt.github.io/focal-gear-studio/?view=chase)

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

## 模拟取景

- 从导航或配件工坊进入取景器，也能直接点 X6 的触控屏。点击机身快门键可直接抓拍一帧。
- 两段实拍都能暂停、拖动时间轴和切换 1×、0.5×、0.25× 播放速度。主体跟随使用这两段素材预先采样的位置数据。放大后拖动画面可以自行构图。
- 按白色快门拍照，点照片缩略图回看或另存 JPEG。辅助线、跟随框和操作界面不会出现在照片中。退出取景器后，机身小屏可回放该机型最近一次抓拍。抓拍保存在当前页面内，刷新前请下载要保留的照片。
- 在 X6 中选择雪峰全景，再切换「小行星」可旋转星球。打开「机型对比」能选择两台相机并查阅厂商参数。

## 运行与实现

项目是静态站点，无需构建。GitHub Pages 发布目录为 main 分支根目录。本地预览可在项目根目录运行 `python3 -m http.server 8080`，再打开 <http://localhost:8080/>。多文件版本通过 HTTP 加载 ES 模块。地址参数 `view=kit`、`view=deep`、`view=chase` 可直接进入对应体验。

- `engine.js` 处理实时投影、部件变换和表面命中检测。`lib/optics.wasm` 负责光栅化，`lib/optics.js` 提供兼容实现。
- `cameras.js`、`gear.js` 与 `finish.js` 定义机身、配件、材质及屏幕。`kit.js` 描述每台机型的关节和组合逻辑。
- `catalog.js` 包含机型资料及官方参数链接。`modes.js` 提供机型对比、实拍取景、全景投影与快门回放。
- 使用 [Three.js](lib/three.LICENSE.txt) 的数学模块与 [Inter](lib/inter.LICENSE.txt) 字体，许可文件随站点分发。

## 素材署名

- **深海水母**来自 NOAA Office of Ocean Exploration and Research 的 [Jellyfish – Deepwater Exploration of the Marianas expedition – April 24, 2016](https://commons.wikimedia.org/wiki/File:Jellyfish_-_Deepwater_Exploration_of_the_Marianas_expedition_-_April_24,_2016.webm)。原片为公有领域作品。`media/deep.mp4` 与 `media/deep.webp` 是选段及静帧，经过裁切、静音、色彩调整与转码。
- **草地飞奔**来自 Supreme Chungus 的 [Slow motion of running greyhound](https://commons.wikimedia.org/wiki/File:Slow_motion_of_running_greyhound.webm)，采用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 许可。`media/chase.mp4`、`media/chase.webp` 和相应抓拍画面经过选段、静音、裁切或缩放、转码，沿用 CC BY-SA 4.0。对外分享该段影像或截图时请保留作者、来源、改动说明和相同许可。
- 雪山、海浪等静态画面为创意场景。两段动态影像来自上述来源，均用于模拟构图。它们不能代表展出相机的实拍效果。

FOCAL 是独立制作的交互展示，与影石、大疆及素材作者无官方关联。部件造型、角度、运动顺序及曝光效果均作了模拟和简化。演示中的选配件不代表包装清单。实际操作请参照厂商说明。
