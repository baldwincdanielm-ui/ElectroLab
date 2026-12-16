# 从充电曲线预测截止频率

**用时约 10 分钟**　[打开阶跃实验](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=lp&view=step) · [打开扫频实验](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=lp&view=sweep) · [English](#english-lab)

能否只看一次充电过程，就估算这个低通滤波器在什么频率衰减到原幅度的 70.7%？先从时域读出时间常数，再用扫频验证。

## 1　测量时间常数

使用 RC 低通案例。离线时打开 ElectroLab.html，在「实验案例」选 RC 低通，再点「测量结果 → 分析 → 阶跃响应」。保持 CH1 接输入、CH2 接电容上端。初始 R = 1 kΩ，C = 100 nF。

1. 先算出 5 V 的 63.2%。观察橙线，在图上单击或拖动游标，找到 CH2 第一次到达这个值的时刻。选中下方滑块后，方向键可逐点移动。
2. 记下这个时刻作为测得的 τ，按 fc = 1/(2πτ) 预测截止频率。计算时把微秒换成秒。
3. 点击「导出 CSV」。时间列单位为秒，电压列单位为伏。检查最后一个点是否达到终值的 99%。

## 2　用扫频验证

切换到「扫频 · 波特图」。蓝线是电压增益，橙线是相位差。找到约 −3.01 dB 的位置，记录频率及相位差。点击 fc 可以回到理论截止频率。点击「将此频率应用到电源」，示波器会显示该频率的正弦稳态波形。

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

## English lab

[Start with the step response](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=lp&view=step). Close the dialog and select EN if needed. Choose **Measurements → Analyze → Step response**. Keep CH1 at the input and CH2 across the capacitor.

1. Measure the time it takes CH2 to reach 63.2% of a 5 V step. This estimates τ. Convert the reading to seconds. Predict the cutoff as 1/(2πτ).
2. Switch to **Bode plot**, locate −3.01 dB and compare the measured frequency with your prediction. Set the source frequency to check the steady-state output on the scope.
3. Change C1 from 100 nF to 10 nF and 1 µF. Repeat and export the traces as CSV. At 1 kΩ and 100 nF, expect 100 µs, 1.592 kHz and −45°. What happens to the cutoff when capacitance increases tenfold?

[Report a discrepancy](https://github.com/baldwincdanielm-ui/ElectroLab/issues/new/choose) with the circuit link, probe locations, analysis range, expected result and measured value. Please omit personal information.
