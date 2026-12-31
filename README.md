# ElectroLab · 电路实验室

[**下载最新发布版（Windows 安装包、免安装 ZIP 和 SHA-256）**](https://github.com/baldwincdanielm-ui/ElectroLab/releases/latest)

[**在线做实验**](https://baldwincdanielm-ui.github.io/ElectroLab/) · [下载离线版](https://github.com/baldwincdanielm-ui/ElectroLab/raw/refs/heads/main/ElectroLab.html) · [反馈问题](https://github.com/baldwincdanielm-ui/ElectroLab/issues/new/choose) · [English](#english-quick-start)

搭一个电路，观察充电曲线，测出时间常数，再用波特图验证截止频率。ElectroLab 提供直流、正弦与非正弦周期稳态、半导体瞬态、扫频、零状态阶跃、三相交流与单相整流实验。可以拖动探头、导出 CSV，也可以把同一份电路分享给同学。

**v0.11.0** · 中文 / English · [MIT](LICENSE) · [参与开发](CONTRIBUTING.md)

[**二极管半波整流**](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=diode) · [**PWM 调光**](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=dimmer) · [PWM 低通滤波](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=pwm) · [交直流叠加](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=mix) · [三相四线](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=three) · [星点位移](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=three&example=unequal&wiring=y) · [三角形](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=three&wiring=delta) · [电位器分压](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=pot) · [伏安法](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=meters) · [恒流源与并联 RC](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=parallel)

[**10 分钟实验单**](LABS.md) · [直接看充电曲线](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=lp&view=step) · [打开波特图](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=lp&view=sweep)

在线版无需登录。离线使用请下载并双击 **ElectroLab.html**，用新版 Edge 或 Chrome 打开。右上角 EN 可切换英文。

![ElectroLab v0.11.0 功能区、RC 低通滤波器与双通道波形](preview.png)

桌面功能区有八个选项卡。在「开始」中挑选实验案例和常用元件，在「插入」中查找全部元件，在「仿真」中打开三相和整流实验，在「测量」中使用示波器和功率计。点选项卡行最右侧的箭头可折叠功能区。窗口宽度不超过 930 像素时自动使用紧凑工具栏。

右上角的月亮或太阳按钮可切换明暗工作台，选择会保存在当前设备。示波器和测量面板始终保持深色。[查看深色模式](preview-dark.png)

## Windows 客户端

适用于 Windows 10 1809 及以上版本和 Windows 11（x64）。下载上方安装包，运行后从开始菜单打开 ElectroLab。仅为当前用户安装，可选桌面快捷方式。也可完整解压免安装 ZIP，保留 DLL 和 web 文件夹，再运行 ElectroLab.exe。

- 需要 [微软 WebView2 运行时](https://developer.microsoft.com/microsoft-edge/webview2/)。目标电脑无网络且缺少运行时时，请提前准备 x64 Evergreen 独立安装程序。电路仿真、读写文件和报告无需联网。
- 安装包及程序未签名，请核对本仓库 Releases 的 SHA256SUMS.txt。应用不需要管理员权限。通过 Windows「设置 → 应用」卸载。
- 浏览器与桌面版使用不同的进度存储。用 Ctrl+S 保存电路为 JSON，Ctrl+O 导入。安装版与免安装版共用当前 Windows 用户的 %LOCALAPPDATA%\ElectroLab\WebView2，卸载保留进度。填写的报告请另行保存。
- macOS、Linux 等系统可下载独立 HTML 文件，在现代浏览器中运行。

## 双游标示波器与支路功率计

![RC 低通滤波器的输入输出电压、R1 电流以及下降沿触发读数](preview-scope.png)

在主画布点击示波器的「测量」，或选中元件后点击「测量电流波形」。画布上的 CH1、CH2 标注对地电压，直流保留正负号，交流和瞬态显示 RMS。第三条波形可选支路电流、两点差分电压、CH1 ± CH2 或瞬时功率。选择「仪器 → 功率计」可直接查看 p(t)。

- **读数**　拖动 A、B 游标或用下方滑块微调。Δt 和各通道差值按 B − A 计算。两个游标相隔一个完整周期时，1/|Δt| 才对应波形频率。电压、电流和功率各有独立的每格量程和垂直偏移，清空量程恢复自动缩放。
- **触发**　选择上升沿或下降沿、信号和电平。仪器在已采样数据中查找过阈值时刻，尽量将它放在屏幕左侧四分之一处。首次开启触发时从全窗放大两倍。需要更长的记录时调整主示波器时基。稳态测量最多覆盖最高激励频率的 100 个周期，瞬态最多 24 个。
- **自动测量**　峰峰值、时间加权 RMS、周期、频率和占空比使用完整采样窗。频率取相邻同向半幅交点的平均间隔的倒数，占空比取完整周期内高于半幅的时间比例。周期不足或相邻周期相对平均值偏差超过 5% 时留空。非整周期采样时，窗口 RMS 可能与稳态万用表读数不同。
- **功率**　P 为吸收有功功率，S = Uᵣₘₛ Iᵣₘₛ，PF = P/S，S 为零时 PF 留空。稳态 Q 取各频率无功代数和（感性为正）。瞬态用完整窗口积分，Q 留空。电位器只计 0 端至滑片的支路，三极管取 VCE × IC，运放取输出端对地电压乘流入 OUT 的电流。
- **报告**　点「PNG」导出带刻度、游标和量程的波形。主画布实验报告附原理图、波形、自动读数和支路功率。在预览中按标注的单位填入理论值，理论值为零时相对误差未定义。下载 HTML 后理论值和误差一起固定。仪器控制项只在编辑当前电路期间保留，电路 JSON 和链接继续使用原格式。

## 瞬态分析与半导体

v0.10.0 新增六个案例。打开离线版后点击「实验案例」，选择电路，再进入「分析」查看器件的工作区。含以下新增元件的电路文件和分享链接需要 v0.10.0 或更新版本。

| 案例 | 默认读数与操作 |
| --- | --- |
| [共射极放大器](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=emitter) | Q1 的 β 为 100，输出约 4–8 V。调到 200，观察饱和削顶。 |
| [PNP 高端开关](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=highside) | 输入低电平时输出约 4.95 V。将 R1 从 10 kΩ 增大到 100 kΩ。 |
| [反相放大器](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=inverting) | 电压增益约 −4.70，调低 O1 限幅电压可观察双向削顶。 |
| [同相放大器](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=noninverting) | 电压增益约 +5.70。改变 R2，比较两种接法。 |
| [稳压二极管稳压电路](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=zener) | 默认 9 V 输入，输出约 5.133 V。降至 5 V 后输出约 3.759 V。 |
| [互补 MOS 反相器](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=inverter) | 0–5 V 方波驱动两管交替导通，CH2 与 CH1 逻辑相反。 |

- 在「实验案例」打开 [二极管半波整流](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=diode)。改变 C1，观察上电后的第一个充电峰。进入「测量结果 → 分析」，拖动游标读取 D1 的电压、电流和导通状态。
- 在 [PWM 调光](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=dimmer) 中把 F1 的占空比从 40% 改成 80%。E1 的平均电流约从 3.53 mA 升至 7.06 mA。CH1 测栅极，CH2 测漏极。LED 颜色深浅仅示意平均电流。
- 在已有线性电路中，点击「分析 → 瞬态分析」可按设定的波形、偏置和初相角查看零初始储能响应。[查看 PWM 低通的启动波形](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=pwm&view=transient)。分析窗口的时长独立于主画布。
- 主画布遇到半导体或多个非正弦发生器时自动切换到瞬态仿真。自动时间窗为最高频率的 3 个周期，纯直流为 10 ms。可改时基，最多显示最高频率的 24 个周期。万用表主读数为时间窗内的总有效值，DC 为带符号平均值。瞬态模式不提供频谱或电阻档。含半导体时停用线性扫频和阶跃模式。
- 瞬态 CSV 的前三列为时间 (s)、CH1 和 CH2 电压 (V)，每个半导体另有电压 (V)、电流 (A) 和状态列。采样不等间隔，同一时刻的两行依次为脉冲跳变前后值。统计时按相邻时间差加权。
- D、E、M、H 的 `_on` 列用 0 和 1 表示截止和导通。其余器件用 `_region` 列，按编号从 0 起依次表示 Q/T 的截止、放大、饱和、反偏，O 的线性、正限幅、负限幅，Z 的截止、正向导通、反向击穿。

### 器件模型与适用范围

| 元件 | 引脚 | 模型 |
| --- | --- | --- |
| D 二极管 | 0 阳极，1 阴极 | 正向压降可调，导通电阻 1 Ω |
| E 发光二极管 | 0 阳极，1 阴极 | 正向压降可调，导通电阻 10 Ω |
| M N 沟道 MOS 管 | 0 漏极，1 源极，2 栅极 | 栅源电压高于阈值时为 0.1 Ω，否则为 100 GΩ |
| H P 沟道 MOS 管 | 0 漏极，1 源极，2 栅极 | 源栅电压高于阈值时为 0.1 Ω，否则为 100 GΩ |
| Z 稳压二极管 | 0 阳极，1 阴极 | 正向 0.7 V、1 Ω，反向击穿电压可调，击穿段斜率对应 5 Ω |
| Q NPN、T PNP 三极管 | 0 集电极，1 发射极，2 基极 | 正向基极支路采用 0.65 V 和 1 kΩ 串联模型，放大区电流增益 β 可调，饱和段等效电阻 10 Ω |
| O 运算放大器 | 0 输出，1 反相，2 同相 | 理想高阻输入，开环增益 100000，内置对称限幅，输出串联 1 Ω |

电流正方向为流入 0 端。Q/T 记录集电极对发射极电压和集电极电流，反偏区仅保留集电极支路漏电。O 记录输出对地电压和流入输出端的电流，向负载供电时电流为负。运放模型忽略带宽、压摆率和输出限流。三极管采用分段线性近似，未模拟反向放大和存储时间。

D 和 E 均为分段线性模型，截止电阻为 10 GΩ。M 和 H 使用理想绝缘栅控开关模型，未模拟体二极管、跨导、结电容、反向恢复或热效应。截止时浮置节点的电压可能取决于模型漏电。仿真用于学习电路行为，不能据此确定器件额定值。

瞬态求解器使用改进节点分析和两级隐式 Runge–Kutta 积分（SDIRK2），在储能状态快速变化时细分步长，在矩形脉冲边沿保持储能状态连续。电容初始电压和电感初始电流为零。手动开关在一次仿真内保持不变。理想电压源与电容直接并联等情况可能使初始约束不唯一。器件反馈不收敛或超出计算预算时会停止并提示。短脉冲、快速振荡或极端时间常数请缩短时间窗复核。

## 函数发生器与虚拟仪器

打开 [PWM 低通滤波](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=pwm)，选中 F1。默认电压为 0–5 V，频率 1 kHz，占空比 40%。把占空比调至 60%，高电平时间从 400 µs 增至 600 µs，两个通道的平均值都从 2 V 增至 3 V。加大 C1 观察纹波变化。

- **函数发生器 F** 可切换正弦、方波、三角波和 PWM。峰峰值 0.02–2000 V，输出上下限为偏置 ± 半峰峰值。偏置 ±1000 V，频率 0.1 Hz–1 MHz，初相角 ±360°。方波占空比固定 50%，PWM 可调 1%–99%。零相位的矩形脉冲从高电平开始，正相位使波形提前。含 F 的 JSON 和分享链接需要 v0.8.0 或以上版本。
- **测量结果 → 仪器 → 数字万用表** 可测红黑表笔间的电压、指定支路电流或两点间的直流等效电阻。电压与电流分别列出直流分量和交流有效值。交流主读数含直流分量，纯直流读数保留方向。电阻档对已求解的电路单独计算，将独立电压源短路、电流源开路后施加 1 A 测试电流。OL 表示开路或直流方程无唯一解。
- **频谱仪** 可切换 CH1 / CH2，点击谱线或拖动游标查看电压有效值，导出频率、有效值和正弦参考相位 CSV。直流项显示绝对值，符号见万用表。总谐波失真 THD 为已求解高次谐波的合成有效值除以基波有效值，不含直流。基波缺失或有非整数倍频率时不显示 THD。
- 周期稳态模式最多使用一个非正弦源，可与正弦和直流源共用。周期稳态求解至第 127 次谐波，更高频分量按频带边缘传递函数的实部近似补偿波形与有效值。窄脉冲、高频谐振和跳变附近可能有误差。该模型不模拟开关瞬态，也不能用来估算理想方波直接驱动电容的冲击电流。扫频只取发生器基波，阶跃从 0 到半峰峰值，忽略波形、偏置与相位。

## 单相整流与电容滤波

打开 **ElectroLab.html**，点顶部「整流实验」。默认采用 12 V 有效值、50 Hz 正弦源，源内阻 2 Ω，单管正向压降 0.7 V，负载 1 kΩ，滤波电容 470 µF。地址片段 `#lab=rect` 可直接打开实验，`#lab=rect&mode=half&c=0` 打开无滤波半波电路。

![桥式整流的纹波、导通路径与电容选型](rectifier.png)

1. 比较半波和桥式。图中蓝线是输入，橙线是输出，绿线是通过整流器流入负载和电容的总电流。拖动游标检查导通路径。桥式在正、负半周交替使用 D1 + D2 和 D3 + D4。
2. 点「放大纹波」查看输出减去直流分量后的波形。默认桥式输出约 15.198 V DC，峰峰值 281.9 mV，纹波频率 100 Hz。下表首行跟随当前参数，另列另一种接法和当前接法移除电容后的读数。
3. 点「按纹波选电容」，指定允许的峰峰值。工具依次试算无滤波和 1 至 10 000 µF 的 E6 标称值，找到满足上限的第一项。默认 0.5 V 上限对应 330 µF。点「应用」重新计算。详见[滤波实验单](LABS.md#rectifier)。
4. 「分享电路」可复制参数，离线版仅生成以 `#lab=rect` 开头的参数串，网页版提供完整链接。在另一个 ElectroLab 窗口中打开整流实验，点「分享电路」，粘贴后点「载入」。分享只含接法和六项电路参数。实验独立于画布 JSON，本次会话内保留最后有效设置。
5. CSV 导出两个完整电源周期。时间列为秒，波形列为伏、安，电阻和电容分别为 Ω 和 µF。除等相位采样外还插入了开关时刻和极值点，积分应按实际时间间隔加权。实验报告保存当前波形模式、游标、对照表和已展开的有效选型目标。

模型采用单管恒压降。以 e 表示扣除通路压降后的电源电压，半波为 uᵢ − Vf，桥式为 |uᵢ| − 2Vf。导通时 C·duₒ/dt = (e − uₒ)/Rₛ − uₒ/R，截止时 C·duₒ/dt = −uₒ/R。求解器分段使用解析解，按周期边界二分求导通与关断时刻，并用高斯积分计算均值和有效值。C = 0 时直接分压。纹波系数为交流分量有效值与直流分量之比。输入范围为 1–240 V RMS、10–400 Hz、Rₛ 0.1–100 Ω、单管 0–2 V、负载 10–100 000 Ω，C 为 0 或 0.001–10 000 µF。

本实验只计算周期稳态。导通峰值不含上电浪涌，电容选型未计入耐压、容差、ESR 与纹波电流额定值。主画布允许自行接入二极管，采用上述瞬态模型，读数会受启动过程与导通电阻影响。

## 三相交流实验

点击顶部的「三相实验」，在独立实验台切换 Y 四线、Y 三线或 Δ。它使用对称正弦电源、理想导线和三条独立的串联 RLC 负载。线电压取有效值，频率单位为 Hz。三行分别对应 A、B、C 或 AB、BC、CA，切换接法保留各行参数。L 或 C 填 0 表示省略该元件。勾选「开路」可断开单条支路。

![不平衡三相负载与星点位移](three-phase.png)

1. 选择平衡电阻，保持 380 V、50 Hz 和每支路 30 Ω。Y 接时线电流约 7.313 A，总有功功率约 4.813 kW。切至 Δ 后观察线电流和功率是否均增至 3 倍。
2. [打开不平衡实验](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=three&example=unequal&wiring=yn)。四线时中线电流约为 4.395 A。切至三线，星点位移约为 71.912 V。观察三条支路中哪一条电压最高。
3. 在右图上方切换相量、线电流波形或负载支路电压波形。改变相序 ABC / ACB，比较波形顺序。下方读数以电源 A 相为 0°，电压、电流为有效值。

三线星形的星点电位为 Σ(YₖUₖ)/ΣYₖ。三角形线电流由相邻支路电流相减。每支路复功率为 U 乘 I 的共轭。面板使用 |ΣS| 与 P/|ΣS|，另列各支路视在功率的算术和。不平衡负载下这两种视在功率定义可能不同。三相实验仅做正弦稳态计算，不包含开关瞬态、电动机或任意多源拖线。三相参数可通过「分享电路」复制链接保存，独立于主画布和它的 JSON。

## 自动生成报告

在画布、扫频、阶跃、三相或整流窗口中点击「实验报告」。内容取自当前仿真参数，包含电路或接线图、数据表和结果分析。扫频与阶跃附带游标数据及曲线，三相报告会对照三种接法的有功功率。可直接填写姓名、学号、班级和个人记录，下载单文件 HTML，或点击「打印 / PDF」选择另存为 PDF。请在关闭预览前保存，个人填写内容不会写入分享链接或本地进度。

## 新元件

| 元件 | 使用方法 |
|---|---|
| 函数发生器 F | 以峰峰值和直流偏置设定输出。可调频率、相位和 PWM 占空比。 |
| 直流、交流电流源 I / J | 从 1 端向 0 端注入电流。交流数值为峰值。支持 1 µA 至 100 A。 |
| 三端电位器 P | 设定总电阻 1 Ω 至 10 MΩ。箭头为滑片端，0% 接 1 端，100% 接 0 端。试试在滑片与地之间并联一个负载。 |
| 理想电流表 A | 串联，内阻为零。与理想短路并联可能导致读数不唯一。 |
| 理想电压表 U | 并联，内阻无限大。直流显示带符号读数，交流显示有效值。 |

## 第一次实验

直接进入 [低通滤波](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=lp) · [高通滤波](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=hp) · [串联谐振](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=rlc) · [直流分压](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=dc) · [开关分压](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=switch)

1. 选择「实验案例 → RC 低通滤波器」。初始电源是峰值 5 V、频率 1 kHz 的正弦电压源，电阻 1 kΩ，电容 100 nF。
2. CH1 蓝线表示输入，CH2 橙线表示输出。鼠标移到波形上可查看指定时刻的电压。输出峰值约 4.234 V，电容两端有效值约 2.99 V。
3. 点击「测量结果 → 分析」。游标默认停在截止频率 1/(2πRC) ≈ 1.592 kHz。点击「将此频率应用到电源」，观察输出峰值约 3.536 V，增益约 −3.01 dB，相位差约 −45°。可撤销此次调频。
4. 选中 C1，试试 10 nF 和 1 µF，比较同一频率下输出幅值的变化。点击「开始 → 复位」回到该案例的初始状态。

## 比较时域和频域

![默认低通在截止点的波特图](bode.png)

在分析窗口切换到「阶跃响应」，用同一组参数查看 0 → 5 V 的充电过程。默认游标位于 τ = RC = 100 µs，对应约 3.1606 V。点击曲线、拖动滑块或用方向键读数。修改范围后点击「重算」。分析使用当前元件参数，独立于示波器的暂停状态。

「导出 CSV」保存当前全段数据。扫频列依次为频率 (Hz)、增益 (dB)、相位差 (°)、CH1 和 CH2 峰值 (V)。阶跃列为时间 (s)、CH1 和 CH2 瞬时电压 (V)。分享链接及电路 JSON 不保存分析范围。

## 分享与反馈

点「分享电路 → 复制链接」，请同学试着把输出峰值从 4.234 V 调到约 3.536 V，再比较各自的做法。链接记录当时的元件、参数、接线和探头位置。之后的修改需要重新生成链接。

电路编码在网址的 `#` 之后，生成链接时不会将电路上传到服务器。任何拿到完整链接的人都能读到这份电路。通过分享链接或上方实验直达链接打开的是临时副本，不覆盖原有进度，离开前请保存 JSON。很长的电路可以直接交换 JSON 文件。

[提交试用反馈或报告错误](https://github.com/baldwincdanielm-ui/ElectroLab/issues/new/choose)。可以写下尝试的实验、卡住的步骤、预期和实际读数。GitHub Issues 公开可见，请勿附上学号、姓名或未获授权的资料。

## 操作

- 点击示波器波形可固定游标，移动鼠标后仍会显示读数。左右方向键微调，按住 Shift 加快，Esc 释放。游标固定在横轴的相对位置，电源频率或时基变化时请以显示的时间为准。
- 手机端用「文件」新建、打开、保存或分享电路，点工具栏的「⋯」缩放、切换网格或重置实验。

- 桌面工作台支持按 `/` 搜索中英文元件名，回车选择首个匹配项。元件库按组折叠，窄屏可横向滑动元件栏。在右侧属性栏按编号选择元件，画布会将其居中。
- 在「视图」中收起或展开「元件库」和「属性栏」。原理图网格每五格有一条较深的主线，交点标出对齐位置。按 `G` 切换网格显示，按 `F` 专注原理图，按 Esc 返回。拖动示波器上边缘调节高度，双击分隔线还原。

- 新建电路后，从元件库拖入元件，或点击元件再点击画布放置。拖动元件可调整位置。拖动画布空白处平移，滚轮以鼠标位置为中心缩放。
- 点击两个端点直接接线，或按 W 在端点、导线、空白网格上起线。单击空白处添加折点，Backspace 退回一步，点击目标导线生成分支。双击空白处或单击后按 Enter 留下自由端。可拖动节点调整位置。导线交叉不自动连通，所有地共用 0 V 参考点。
- 按 B 或按住 Shift 拖动框选，拖动任一选中的元件或节点移动整组。Ctrl+A 全选，Ctrl+C / Ctrl+V 复制粘贴，Ctrl+D 直接创建副本。也可使用工具栏按钮。复制保留选区内部的接线，重新编号，探头留在原处。剪贴板仅在当前页面或窗口内有效。
- [打开交直流叠加实验](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=mix)，调节 V2 观察 CH2 波形上下平移。交流电压源和电流源均可设置初相角（−360° 至 360°）。旧版 JSON 和链接可导入。含节点、折点或初相角的电路请使用 v0.7.0 或更高版本打开。
- 选择元件后可输入数值、改变单位或拖动对数滑块。切换单位会保留输入框里的数字，改变物理量。双击开关切换通断。
- 选择 CH1 或 CH2，再点击导线或元件端点。两通道都测量对地电压。增益为 20 log₁₀(|CH2| / |CH1|)，相位差为 CH2 相对 CH1 的相角，折算到 [−180°, 180°)。没有参考信号时对应位置显示破折号。
- 自动时基最多显示最低交流频率的 3 个周期，同时限制在最高频率的 12 个周期内。也可以指定每大格时间，过密时请缩短时基。点击右上角按钮放大波形。暂停后编辑会使旧读数失效，继续运行即可刷新。
- 「保存」下载 JSON，「打开」导入 JSON。当前电路也会尝试自动保存到浏览器本地存储。私密浏览、移动 HTML 或清理缓存可能丢失本地进度，重要电路请导出。
- 支持 Ctrl+Z 撤销、Ctrl+Y 重做、Ctrl+S 保存、R 旋转、W 接线、Delete 删除和 Esc 取消。切换案例或新建后也可以撤销。

## 模型与限制

线性稳态模式采用复数改进节点分析法，支持多个独立电压源和电流源，分别求出直流和各交流频率的解。同频相量相加后，各频率分量按瞬时值叠加。混合信号以直流值平方加各交流有效值平方再开方，显示总有效值，省略单一增益和相位差。每个交流量以正弦为基准，复数 a + jb 对应 a sin(ωt) + b cos(ωt)。电阻、电容、电感分别使用 1/R、jωC、1/(jωL) 的导纳。直流下电容开路，电感短路。开关闭合时直接合并节点，理想短路支路未单独求电流。

- 线性稳态模式在主示波器上展示稳态解。扫频同步调整全部交流源，保留各自的峰值与初相角，直流源的交流激励为零。扫频对 321 个对数等距频点逐一求解，并插入区间内的电源频率和内置案例特征频率。任一探头峰值不超过 1 pV 时，对应增益和相位留空。窄带峰可能漏采，请缩小区间复测。
- 阶跃模式将所有源同时从 0 跳变至直流设定值或交流峰值，忽略初相角，开关保持当前状态。初始电容电压和电感电流为零。电容短路、电感开路后初始条件冲突或不唯一的电路会报错。暂不支持非零初始储能、动态切换开关或任意输入波形。
- 阶跃采用后向欧拉起步和二阶后向差分法（BDF2），输出 501 个等间距采样点。每个区间从 2 个子步开始加倍，比较两次计算的探头读数，差异超过各通道峰值的 0.1% 时继续细分，最多 16 个子步。极小信号的比较下限对电压源取幅度的 10⁻⁸，对电流源取 1 pV。通过检查不保证捕获采样点之间的快速变化，高频振荡请缩短时长复核。
- 最多 60 个元件、150 根导线和 300 个接线节点，每条导线最多存储 32 个中间点。支持 0.1 Hz 至 1 MHz、0.01 V 至 1000 V、0.1 Ω 至 100 MΩ、1 pF 至 1 F、1 µH 至 100 H。极端参数可能使方程病态。
- 电源短接、缺少地、节点悬空或方程不唯一时，先检查布线。导线自动走直角，密集电路请手动挪动元件以减少重叠。
- 内置直流分压、开关分压、RC 高通、RC 低通、RLC 串联谐振、电位器分压、伏安法、恒流源并联 RC、交直流叠加、PWM 低通滤波、二极管半波整流和 PWM 调光十二个案例。RLC 案例输出取电容电压，谐振频率指串联电抗抵消时的频率。

## 开发

运行浏览器版无需 Node.js。修改 src 后用 Node.js 22 或更新版本重建。构建脚本将 MIT 许可文本嵌入单文件，同时生成内容相同的离线版 ElectroLab.html 和 GitHub Pages 入口 docs/index.html。发布时请一起提交这两个文件。

```sh
node build.js
npm test
```

运行界面回归测试需要本机安装 Edge 和开发依赖 playwright-core。测试在独立的无头浏览器上下文中运行。

```sh
npm ci --ignore-scripts
npm run test:browser
```

在 Windows x64 上使用 PowerShell 7，运行 `npm run build:windows` 构建安装包和 ZIP。脚本使用系统 .NET Framework 编译器，首次下载固定版本的 WebView2 SDK 和 Inno Setup 并校验哈希。输出位于 desktop/dist。运行 `pwsh -File desktop/test.ps1` 可以用临时用户数据目录验证解压后的程序。感谢 Inno Setup 及中文翻译贡献者。

发布新版本时同步 package.json、锁文件、报告、说明与 desktop/release-notes.md。后者合入 main 后会触发 Windows 发布工作流，测试通过后创建对应版本的 GitHub Release。发布前请确认版本号未使用。

- src/solver.js 包含节点合并、复数方程求解、格式检查和画布案例。src/transient.js 处理瞬态求解和器件工作区切换。tests/analog.test.js 验证放大、限幅、稳压和互补开关。
- src/rectifier.js 计算单相整流周期稳态并按纹波上限选电容。src/rectifier-ui.js 和 src/rectifier.css 定义整流实验台。tests/rectifier.test.js 对照解析值和独立时步积分。
- src/three.js 与 src/phase-ui.js 分别负责三相相量计算和实验台交互。src/report.js 根据实验快照生成本地报告。
- src/analysis.js 计算频率响应与阶跃响应，src/chart.js 绘制交互曲线。tests/analysis.test.js 对照 RC、RL 和 RLC 解析解验证计算结果。
- src/editor.js 处理正交布线、导线分支、选区和复制。tests/multi.test.js 与 tests/editor.cjs 覆盖多源求解和画布操作。
- src/app.js 包含画布、示波器、参数操作、文件导入导出和界面文本。
- src/measure.js 负责波形采样、边沿识别、统计与支路功率，src/scope.js 负责双游标、触发、显示与 PNG 导出。
- src/index.html 和 src/app.css 定义布局与样式。
- tests/solver.test.js 对照解析解验证幅值、相位、电流及错误处理。
- tests/browser.cjs 从空白画布完成电路搭建，并检查参数、历史、探头、保存和导入。

## English quick start

In v0.11.0, select **Measure** on the scope or **Instruments → Power**. Add current, differential voltage, channel math or instantaneous power to the two voltage traces. Set a trigger, drag the two cursors, and export a PNG. Automatic measurements use the full capture, including samples outside the zoomed view. For steady state, Q sums reactive powers over resolved frequencies. For transient runs, P is a window average and Q is left blank. Enter theoretical values in the circuit report preview before saving the self-contained HTML or printing.

In v0.10.0, try **Common-emitter amplifier**, **PNP high-side switch**, **Inverting amplifier**, **Non-inverting amplifier**, **Zener regulator** or **CMOS inverter**. Under **Analyze → Transient**, move the cursor to inspect device regions. CSV `_region` codes start at zero for each type. Q/T use off, active, saturated and reverse biased. O uses linear, positive limit and negative limit. Z uses off, forward and breakdown. Q/T report VCE and collector current. O reports output voltage to ground and current into OUT. The op amp uses internal symmetric limits and a 1 Ω output, with no bandwidth or slew-rate model.

Switch between light and dark workbenches at the top right. Click a trace to pin the cursor at a horizontal division. Use the arrow keys to adjust it and Escape to release it. The time at the cursor changes with the time base.

Press `/` to search for parts and Enter to pick the first match. Locate a component by ID in Properties. Use `G` for the grid and `F` to focus on the schematic. Drag the scope divider to resize or double-click it to reset.

[Windows x64 downloads](https://github.com/baldwincdanielm-ui/ElectroLab/releases/latest) include a per-user installer and a portable ZIP. Extract the whole ZIP before launching ElectroLab.exe. Both require the Microsoft Edge WebView2 Runtime. Verify the unsigned downloads against SHA256SUMS.txt. Use Ctrl+S and Ctrl+O to transfer circuits between your browser and desktop.

Open **Rectifier** for a half-wave or full-bridge supply. Drag the cursor to inspect the conducting diodes. Zoom ripple subtracts the mean output. **Size capacitor** tests no filter and E6 values from 1 to 10,000 µF against a peak-to-peak target. With the defaults, 330 µF meets 0.5 V. This constant-drop model only covers periodic steady state. It excludes inrush and capacitor ratings. Share the parameters by pasting the fragment or link into **Share circuit → Load** on another copy. CSV includes switching events and extrema, so sample intervals vary.

[Three-phase lab](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=three) supports grounded-neutral star, floating star and delta loads driven by a balanced RMS supply. Adjust R, L and C per branch, open one branch, or reverse the sequence. The phasor selector also shows current and voltage waveforms. Select **Report** on the board or in an analysis dialog to fill in your own notes, download HTML or print to PDF. Save before closing the preview.

[Launch ElectroLab](https://baldwincdanielm-ui.github.io/ElectroLab/) or open **ElectroLab.html** locally and click EN. Pick an example or drag parts onto the board. Click two terminals to connect them. Include at least one voltage or current source and a ground. Choose CH1 or CH2, then click a terminal or wire to measure voltage relative to ground. The scope displays steady-state voltages. AC and J source values are peaks. F uses peak-to-peak voltage plus a DC offset.

[Diode startup](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=diode) · [PWM dimmer](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=dimmer). Add a diode, LED or N-channel MOSFET to enter transient mode. For linear circuits use **Analyze → Transient**. Start with zero stored energy, with up to 24 cycles of the fastest source. The cursor shows each device’s voltage, current and switching state. CSV samples are nonuniform. Equal timestamps mark pulse edges. Meter values use the entire time window. Spectrum and resistance modes are disabled during transient simulation.

Diodes and LEDs are piecewise linear. The MOSFET is a threshold switch with no body diode, capacitance or thermal model. Use shorter windows to check rapid changes. Do not use this teaching model to rate hardware.

[Try PWM filtering](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=pwm). Select F1 to switch between sine, square, triangle and PWM. Increase duty from 40% to 60% and check the mean changes from 2 V to 3 V. Use **Measurements → Tools** for a multimeter and a spectrum analyzer with CSV export. The meter separates DC and AC RMS. Resistance is measured with independent sources suppressed. THD uses only resolved harmonics and excludes DC.

Periodic analysis supports one non-sinusoidal source alongside sine and DC sources. Periodic analysis resolves through harmonic 127 and approximates higher terms with the real transfer at the band edge. Narrow pulses, resonances and sharp transitions may be inaccurate. The periodic model excludes switching transients and impulse currents. Sweeps use the fundamental. Steps use half Vpp without offset or phase.

Press **W** to start at a pin, wire or empty point. Click to add bends or branch from a wire. Double-click to leave a free end. Crossings stay separate. **B** or Shift-drag selects a group. Drag to move it, Ctrl+C / V to copy and paste, Ctrl+D to duplicate. Only internal wiring is copied.

[Try AC + DC superposition](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=mix). AC sources support independent frequencies and phases. Mixed signals display total RMS. Sweeps synchronize AC frequencies with DC excitation suppressed. Steps drive every source simultaneously from zero to its DC value or peak, ignoring phase.

Select **Measurements → Analyze** for a logarithmic sweep or a zero-state step response. Click a trace or use the slider to read both channels. Export the full dataset as CSV. The step uses the source amplitude, zero initial energy and fixed switch positions. Narrow the sweep or shorten the time window to resolve fast changes. [Try the 10-minute lab](LABS.md#english-lab).

Choose **Share circuit** to copy a link with your wiring, values and probe locations. Anyone with the link can read that snapshot. Shared circuits open as temporary copies. Use **Save** to keep edits in a portable JSON file. [Report an issue or suggest an improvement](https://github.com/baldwincdanielm-ui/ElectroLab/issues/new/choose).
