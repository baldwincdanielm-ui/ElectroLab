## ElectroLab 0.8.0 · 函数发生器、数字万用表与频谱仪

| 使用方式 | 下载文件 | 操作 |
| --- | --- | --- |
| Windows 10 / 11 x64 安装版 | ElectroLab-0.8.0-Setup-x64.exe | 运行安装向导，从开始菜单启动。可选桌面快捷方式。 |
| Windows 10 / 11 x64 免安装版 | ElectroLab-0.8.0-Portable-x64.zip | 完整解压后，打开文件夹里的 ElectroLab.exe。 |
| 其他系统或仅需浏览器 | ElectroLab.html | 保存到本地，用现代浏览器打开。 |

桌面版只安装到当前用户，无需 Node.js。需 Windows 10 1809 及以上版本和 [Microsoft Edge WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/)。缺少运行时且目标电脑无网络时，可提前下载微软的 x64 Evergreen 独立安装程序。启动后可离线做实验。

安装包和桌面程序未做代码签名，Windows 可能显示未知发布者。请从本仓库下载，用 PowerShell 的 `Get-FileHash` 与 SHA256SUMS.txt 核对文件。网页版和桌面版的自动保存相互独立，可通过电路 JSON 迁移。卸载请使用 Windows 设置中的「已安装的应用」，本地实验进度会保留。

- 打开 [PWM 低通滤波](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=pwm)，把占空比从 40% 调到 60%，观察平均电压从 2 V 升到 3 V。
- 函数发生器支持正弦、方波、三角波与 PWM，可调峰峰值、偏置、频率、初相角和 PWM 占空比。
- 在「测量结果 → 仪器」打开数字万用表，测两点电压、支路电流或直流等效电阻。频谱仪可比较两个通道的谐波、读取 THD 并导出 CSV。
- 每个电路可用一个非正弦源，按周期稳态近似到第 127 次谐波。窄脉冲与跳变处可能有误差，不模拟开关瞬态。
- 旧版 JSON 和分享链接仍可打开。含函数发生器的电路请用 v0.8.0 或更新版本打开。

[在线体验](https://baldwincdanielm-ui.github.io/ElectroLab/) · [实验单](https://github.com/baldwincdanielm-ui/ElectroLab/blob/v0.8.0/LABS.md) · [问题反馈](https://github.com/baldwincdanielm-ui/ElectroLab/issues)

## Windows quick start

Select F1 in the PWM low-pass example to set a waveform, peak-to-peak voltage, offset, frequency, phase and duty cycle. Open Measurements → Tools for a multimeter, harmonic spectrum, THD and CSV export. One non-sinusoidal source per circuit is supported. Periodic analysis resolves through harmonic 127 and excludes switching transients.

Use the x64 installer for a per-user Start Menu installation, or extract the entire portable ZIP and run ElectroLab.exe. Both require WebView2 Runtime and Windows 10 version 1809 or newer. The unsigned builds include SHA-256 checksums. For other platforms, open ElectroLab.html in a modern browser. Use JSON to move saved circuits across profiles.
