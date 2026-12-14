# ElectroLab · 电路实验室

[**在线做实验**](https://baldwincdanielm-ui.github.io/ElectroLab/) · [下载离线版](https://github.com/baldwincdanielm-ui/ElectroLab/raw/refs/heads/main/ElectroLab.html) · [反馈问题](https://github.com/baldwincdanielm-ui/ElectroLab/issues/new/choose) · [English](#english-quick-start)

搭一个电路，改变元件参数，用双通道示波器比较输入与输出。ElectroLab 支持直流和单频正弦稳态分析，适合在课堂上演示，也可以把同一份电路分享给同学。

**v0.2.0** · 中文 / English · [MIT](LICENSE)

在线版无需登录。离线使用请下载并双击 **ElectroLab.html**，用新版 Edge 或 Chrome 打开。右上角 EN 可切换英文。

![ElectroLab 低通滤波器实验](preview.png)

## 第一次实验

直接进入 [低通滤波](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=lp) · [高通滤波](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=hp) · [串联谐振](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=rlc) · [直流分压](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=dc) · [开关分压](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=switch)

1. 选择「实验案例 → RC 低通滤波器」。初始电源是峰值 5 V、频率 1 kHz 的正弦电压源，电阻 1 kΩ，电容 100 nF。
2. CH1 蓝线表示输入，CH2 橙线表示输出。鼠标移到波形上可查看指定时刻的电压。输出峰值约 4.234 V，电容两端有效值约 2.99 V。
3. 点击桌面布局左下的「截止频率」。电源会调到 1/(2πRC) ≈ 1.592 kHz，此时输出峰值约 3.536 V，增益约 −3.01 dB，相位差约 −45°。紧凑布局可选中 V1 手动输入 1.592 kHz。
4. 选中 C1，试试 10 nF 和 1 µF，比较同一频率下输出幅值的变化。点击画布工具栏的重置按钮回到该案例的初始状态。

## 分享与反馈

点「分享电路 → 复制链接」，请同学试着把输出峰值从 4.234 V 调到约 3.536 V，再比较各自的做法。链接记录当时的元件、参数、接线和探头位置。之后的修改需要重新生成链接。

电路编码在网址的 `#` 之后，生成链接时不会将电路上传到服务器。任何拿到完整链接的人都能读到这份电路。通过分享链接或上方实验直达链接打开的是临时副本，不覆盖原有进度，离开前请保存 JSON。很长的电路可以直接交换 JSON 文件。

[提交试用反馈或报告错误](https://github.com/baldwincdanielm-ui/ElectroLab/issues/new/choose)。可以写下尝试的实验、卡住的步骤、预期和实际读数。GitHub Issues 公开可见，请勿附上学号、姓名或未获授权的资料。

## 操作

- 新建电路后，从元件库拖入元件，或点击元件再点击画布放置。拖动元件可调整位置。拖动画布空白处平移，滚轮缩放。
- 依次点击两个端点连线。分支应复用同一个端点，导线相交、图形重叠不会自动连通。点击导线后可以删除。所有地共用 0 V 参考点。
- 选择元件后可输入数值、改变单位或拖动对数滑块。切换单位会保留输入框里的数字，改变物理量。双击开关切换通断。
- 选择 CH1 或 CH2，再点击导线或元件端点。两通道都测量对地电压。增益为 20 log₁₀(|CH2| / |CH1|)，相位差为 CH2 相对 CH1 的相角，折算到 [−180°, 180°)。没有参考信号时对应位置显示破折号。
- 自动时基显示 2.5 个周期。也可以指定每大格时间，过密时请缩短时基。点击右上角按钮放大波形。暂停后编辑会使旧读数失效，继续运行即可刷新。
- 「保存」下载 JSON，「打开」导入 JSON。当前电路也会尝试自动保存到浏览器本地存储。私密浏览、移动 HTML 或清理缓存可能丢失本地进度，重要电路请导出。
- 支持 Ctrl+Z 撤销、Ctrl+Y 重做、Ctrl+S 保存、R 旋转、W 接线、Delete 删除和 Esc 取消。切换案例或新建后也可以撤销。

## 模型与限制

采用复数改进节点分析法，计算一个理想直流或单频正弦电压源驱动的线性电路。每个交流量以正弦为基准，复数 a + jb 对应 a sin(ωt) + b cos(ωt)。电阻、电容、电感分别使用 1/R、jωC、1/(jωL) 的导纳。直流下电容开路，电感短路。开关闭合时直接合并节点，理想短路支路未单独求电流。

- 波形展示解析稳态解。修改参数后重新计算，不模拟开关瞬态、储能初值、非线性、真实器件损耗或过载。用于课堂探索。
- 最多 60 个元件和 150 根导线。支持 0.1 Hz 至 1 MHz、0.01 V 至 1000 V、0.1 Ω 至 100 MΩ、1 pF 至 1 F、1 µH 至 100 H。极端参数可能使方程病态。
- 电源短接、缺少地、节点悬空或方程不唯一时，先检查布线。导线自动走直角，密集电路请手动挪动元件以减少重叠。
- 内置直流分压、开关分压、RC 高通、RC 低通、RLC 串联谐振。RLC 案例输出取电容电压，谐振频率指串联电抗抵消时的频率。

## 开发

运行浏览器版无需 Node.js。修改 src 后用 Node.js 22 或更新版本重建。构建脚本将 MIT 许可文本嵌入单文件，同时生成内容相同的离线版 ElectroLab.html 和 GitHub Pages 入口 docs/index.html。发布时请一起提交这两个文件。

```sh
node build.js
node --test tests/solver.test.js
```

运行界面回归测试需要本机安装 Edge 和开发依赖 playwright-core。测试在独立的无头浏览器上下文中运行。

```sh
npm install
npm run test:browser
```

- src/solver.js 包含节点合并、复数方程求解、格式检查和五个案例。
- src/app.js 包含画布、示波器、参数操作、文件导入导出和界面文本。
- src/index.html 和 src/app.css 定义布局与样式。
- tests/solver.test.js 对照解析解验证幅值、相位、电流及错误处理。
- tests/browser.cjs 从空白画布完成电路搭建，并检查参数、历史、探头、保存和导入。

## English quick start

[Launch ElectroLab](https://baldwincdanielm-ui.github.io/ElectroLab/) or open **ElectroLab.html** locally and click EN. Pick an example or drag parts onto the board. Click two terminals to connect them. Include one voltage source and a ground. Choose CH1 or CH2, then click a terminal or wire to measure voltage relative to ground. The scope uses DC or sinusoidal steady state, with AC source values specified as peaks.

Choose **Share circuit** to copy a link with your wiring, values and probe locations. Anyone with the link can read that snapshot. Shared circuits open as temporary copies. Use **Save** to keep edits in a portable JSON file. [Report an issue or suggest an improvement](https://github.com/baldwincdanielm-ui/ElectroLab/issues/new/choose).
