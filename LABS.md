# 从充电曲线预测截止频率

**用时约 10 分钟**　[打开阶跃实验](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=lp&view=step) · [打开扫频实验](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=lp&view=sweep) · [English](#english-lab)

能否只看一次充电过程，就估算这个低通滤波器在什么频率衰减到原幅度的 70.7%？先从时域读出时间常数，再用扫频验证。

## 1　测量时间常数

使用 RC 低通案例。离线时打开 ElectroLab.html，在「实验案例」选 RC 低通，再点「测量结果 → 分析 → 阶跃响应」。保持 CH1 接输入、CH2 接电容上端。初始 R = 1 kΩ，C = 100 nF。

1. 先算出 5 V 的 63.2%。观察橙线，在图上单击或拖动游标，找到 CH2 第一次到达这个值的时刻。选中下方滑块后，方向键可逐点移动。
2. 记下这个时刻作为测得的 τ，按 fc = 1/(2πτ) 预测截止频率。计算时把微秒换成秒。
3. 点击「导出 CSV」。时间列单位为秒，电压列单位为伏。检查最后一个点是否达到终值的 99%。

## 2　用扫频验证

切换到「扫频 · 波特图」。蓝线是电压增益，橙线是相位差。找到约 −3.01 dB 的位置，记录频率及相位差。点击 fc 可以回到理论截止频率。点击「应用到所有交流源」，示波器会显示该频率的正弦稳态波形。

- **比较**　CH2 峰值是否接近 5/√2 V？增益是电压幅值比的分贝表示，阶跃响应的 63.2% 和这里的 70.7% 是两种不同的测量。
- **改变一个变量**　选中 C1，改为 10 nF，再改为 1 µF。每次重新打开分析窗口，重复两次测量。下方直达链接会重新载入默认参数，修改后请在同一电路内切换分析模式。

| C | 实测 τ (µs) | 预测 fc (Hz) | 扫频 fc (Hz) | 相位差 (°) |
|---|---:|---:|---:|---:|
| 10 nF | | | | |
| 100 nF | | | | |
| 1 µF | | | | |

<details>
<summary>核对结果和推导</summary>

理想 RC 低通的阶跃响应为 v(t) = 5(1 − exp(−t/RC))。当 t = τ = RC 时，电压约 3.1606 V。在 5τ 时约 4.9663 V。正弦稳态下 H(jω) = 1/(1 + jωRC)，因而在 ωRC = 1 时，增益是 −3.0103 dB，相位差为 −45°。

| C | τ | fc |
|---|---:|---:|
| 10 nF | 10 µs | 15.9155 kHz |
| 100 nF | 100 µs | 1.59155 kHz |
| 1 µF | 1 ms | 159.155 Hz |

如果结果相差约 1000 倍，先检查单位。若相位为 +45°，检查是否打开了高通案例或调换了探头。游标吸附到离散采样点，记录误差时请保留采样间隔。
</details>

## 3　两个延伸问题

- [RC 高通](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=hp&view=step) 的输出为何从 5 V 开始下降？比较同一时刻高通和低通的输出之和。用两组 CSV 验证。
- [串联 RLC](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=rlc&view=sweep) 的 f₀ 标记对应电感和电容电抗抵消。输出取电容电压，其峰值一定出现在 f₀ 吗？把 R1 从 100 Ω 改为 20 Ω，缩小扫描范围到 1000–2000 Hz 再试。

## 交直流叠加实验

[打开双电源案例](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=mix)。三个 1 kΩ 电阻在 N1 汇合。CH1 测 V1，CH2 测 N1 对地电压。

1. 保持 V1 峰值 4 V、频率 1 kHz、初相角 0°，V2 设为直流 3 V。由节点电流定律可得 u₂ = (3 + 4 sin(2π·1000t)) / 3 V。固定游标，核对 1.25 ms 时的瞬时值 2.333 V 和通道总有效值 √17 / 3 ≈ 1.374 V。
2. 将 V2 调到 6 V。预测 CH2 的波峰和波谷各移动多少，验证峰峰值是否变化。把 V1 初相角改为 90°，观察波峰出现的时间。
3. 恢复默认值并打开「分析」。同步扫频时 V2 的交流分量为零，增益约 −9.54 dB。阶跃时两个源同时接入，输出立即达到 7/3 V。试着解释两种分析的区别。
4. 按 Ctrl+A、Ctrl+D 复制整组电路，改变副本的一只电阻。将 CH1、CH2 分别接到原电路和副本的汇合点，比较两条曲线。

## 示波器实验单 · 用两种方法测电阻电流

打开 RC 低通案例，保持 1 kHz、峰值 5 V、R1 = 1 kΩ、C1 = 100 nF。CH1 接输入，CH2 接电容上端。

1. 点示波器上的「测量」，把 A、B 放在 CH1 相邻的两个波峰。观察 Δt 和 1/|Δt|，再对照自动测得的频率。
2. 附加波形选 CH1 − CH2。读出电阻两端电压的 RMS，除以 R1 得到电流有效值。
3. 选择测量支路 R1，附加波形改为「支路电流」。比较两次结果，再用 I²R 核对有功功率。
4. 点「实验报告」，按安培填写电流理论值，查看相对误差。点「PNG」可单独保存波形。

**核对**　周期约 1 ms。电阻两端电压约 1.881 V RMS，支路电流约 1.881 mA RMS，电阻吸收约 3.538 mW。切换至 C1，理想电容的平均有功功率为零，无功功率约 −5.631 mvar。

## PWM 实验单 · 为什么滤波后平均值不变？

打开 [PWM 低通滤波](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=pwm)。保留 1 kHz、5 V 峰峰值、2.5 V 偏置，R1 = 1 kΩ，C1 = 220 nF。CH1 接输入，CH2 接电容上端。

1. 先预测再测量。设占空比为 D，高电平时间为 D / f。输入在 0 V 和 5 V 之间切换，平均值为 5D，有效值为 5√D。
2. 选中 F1，依次设置下表中的占空比。对照「测量结果」记录输出。点击「仪器」，将红表笔接 C1:0，COM 接 G1:0，读取交流有效值。
3. 恢复 40%，切换「频谱仪」。比较 CH1 与 CH2 的 1 kHz 谱线，检查第 5 次谐波是否为零。导出两份 CSV，比较 1 kHz 和 2 kHz 的衰减。
4. 把 C1 增大到 1 µF。哪个读数变化更明显，直流分量还是交流有效值？

| 占空比 | 高电平时间 | 输入平均值 | 输入有效值 | 输出平均值（实测） | 输出交流有效值（实测） |
| --- | --- | --- | --- | --- | --- |
| 20% | 200 µs | 1 V | 2.236 V | | |
| 40% | 400 µs | 2 V | 3.162 V | | |
| 60% | 600 µs | 3 V | 3.873 V | | |

**核对**　周期稳态下，电容每个周期的净电荷变化为零。电阻平均电流为零，平均压降也为零。增大电容会降低交流分量，而不改变本电路的输出平均值。40% 占空比时，第 5 次谐波的幅值因子 sin(5πD) 为零。

## 瞬态实验单 · LED 为何变亮？

打开 [PWM 调光](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=dimmer)。保持直流电源 5 V、R1 为 330 Ω、LED 正向压降 2 V、MOS 管阈值 2.5 V。

1. 选中 F1，保持 0–5 V、1 kHz。把占空比分别设为 20%、40%、80%，记录 E1 平均电流。先算导通时的电流，再乘以占空比。记得计入 LED 的 10 Ω 和 M1 的 0.1 Ω 导通电阻。
2. 在 40% 下点击「分析」，比较 0.25 ms 与 0.50 ms 两个时刻的栅极电压、漏极电压和 E1 电流。导出 CSV，找出 0.4 ms 附近的两行，解释为何时间戳相同。
3. 把 M1 的阈值提高到 6 V。平均电流如何变化？撤销这次改动后，把占空比提高到 80%，再比较平均电流和导通电流。

**核对**　导通电流约 8.82 mA。忽略漏电，三个占空比下的平均电流约为 1.76、3.53、7.06 mA。提高占空比延长了导通时间。阈值超过栅极最高电压时，M1 保持截止。

**延伸**　打开 [二极管半波整流](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=diode&view=transient)，分别检查 5 ms 和 15 ms 的 D1 状态。默认电路中，CH2 在这两个时刻分别约为 7.76 V 和 3.41 V。D1 截止时，由 C1 向负载供电。增大 C1，再比较第一个充电峰和后续波峰。

## 模电实验单 · 放大器为什么会削顶？

1. 打开「反相放大器」。输入为 1 kHz、峰值 1 V 的正弦波，R1 为 10 kΩ，R2 为 47 kΩ。先按 −R2/R1 预测增益，再在「分析」中读取 0.25 ms 的两路电压。
2. 把 O1 的限幅电压改为 2 V。在 0.25 ms 和 0.75 ms 分别记录输出及工作区。比较调节前后的峰峰值。此时还能用固定比例预测整个周期的输出吗？
3. 打开「同相放大器」。用 1 + R2/R1 预测增益。把 R2 改成 10 kΩ，再比较 CH1 和 CH2 的峰值与极性。
4. 打开「共射极放大器」，保持 F1 偏置为 3.65 V。把 Q1 的 β 从 100 调至 200，观察削顶出现在输出波形的哪一侧。导出 CSV，找出 Q1_region 为 2 的区间。

**核对**　反相电路在 0.25 ms 时输入约 +1 V，输出约 −4.700 V。限幅后两个时刻分别约为 −2 V 和 +2 V。默认同相增益约 +5.700，反馈电阻减至 10 kΩ 后约 +2。共射极电路在 β = 100 时，按模型估算静态基极电流为 (3.65 − 0.65) V / (49 + 1) kΩ = 60 µA，集电极静态电压约 6 V。β 提高到 200 后，输出低端被饱和区限制在约 0.119 V。

## English lab

[Start with the step response](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=lp&view=step). Close the dialog and select EN if needed. Choose **Measurements → Analyze → Step response**. Keep CH1 at the input and CH2 across the capacitor.

1. Measure the time it takes CH2 to reach 63.2% of a 5 V step. This estimates τ. Convert the reading to seconds. Predict the cutoff as 1/(2πτ).
2. Switch to **Bode plot**, locate −3.01 dB and compare the measured frequency with your prediction. Set the source frequency to check the steady-state output on the scope.
3. Change C1 from 100 nF to 10 nF and 1 µF. Repeat and export the traces as CSV. At 1 kΩ and 100 nF, expect 100 µs, 1.592 kHz and −45°. What happens to the cutoff when capacitance increases tenfold?

[Report a discrepancy](https://github.com/baldwincdanielm-ui/ElectroLab/issues/new/choose) with the circuit link, probe locations, analysis range, expected result and measured value. Please omit personal information.

<a id="rectifier"></a>

## 整流实验单 · 多大电容才够用？

**目标**　在 12 V RMS、50 Hz 输入下，使 1 kΩ 负载的输出纹波峰峰值不超过 0.5 V。源内阻固定为 2 Ω，二极管单管压降 0.7 V。用时约 8 分钟。

1. 打开「整流实验」，点「恢复默认」和「无滤波」。切换半波和桥式，数出 40 ms 内输出有几个波峰。将滑块移到约 5 ms 和 15 ms，记录两个半周各有哪些二极管导通。
2. 选桥式全波，依次输入下表中的电容。勾选「放大纹波」，点「电压谷值」与「电流峰值」。区分两种单位，0.5 V 等于 500 mV。
3. 先选出满足上限的最小电容，再点「按纹波选电容」核对。观察增大电容后，电源给电容补充电荷的时间占比和峰值电流各有什么变化。
4. 用选中的电容切换至半波。是否仍满足要求？保持选型栏展开，用「实验报告」记录接法对照和你的解释。

| 桥式 C (µF) | 直流分量 (V) | 峰峰值 (mV) | 通路峰值 (mA) | 导通占比 |
| ---: | ---: | ---: | ---: | ---: |
| 47 | | | | |
| 220 | | | | |
| 330 | | | | |
| 470 | | | | |

<details><summary>参考结果与解释</summary>

半波与桥式在两个电源周期内分别有 2 和 4 次脉冲。无滤波桥式在约 5 ms 时 D1、D2 导通，在约 15 ms 时 D3、D4 导通。桥式 220 µF 时约 596.5 mV，330 µF 时约 400.3 mV，故 E6 范围内最小满足值为 330 µF。换成半波后充电间隔变长，330 µF 的纹波约为 864.9 mV。要满足 0.5 V 上限，半波需选 680 µF，此时约为 423.0 mV。

当电源不足以使二极管导通，电容向负载放电。桥式每半个电源周期都有一次补充电荷的机会，而半波每个周期只有一次。电容增大时，输出纹波减小，导通电流可能更集中。以上只比较仿真的周期稳态。

</details>
