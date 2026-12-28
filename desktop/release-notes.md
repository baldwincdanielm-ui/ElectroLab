## ElectroLab 0.9.0 · 瞬态仿真与半导体元件

| 使用方式 | 下载文件 | 操作 |
| --- | --- | --- |
| Windows 10 / 11 x64 安装版 | ElectroLab-0.9.0-Setup-x64.exe | 运行安装向导，从开始菜单启动。可选桌面快捷方式。 |
| Windows 10 / 11 x64 免安装版 | ElectroLab-0.9.0-Portable-x64.zip | 完整解压后，打开文件夹里的 ElectroLab.exe。 |
| 其他系统或仅需浏览器 | ElectroLab.html | 保存到本地，用现代浏览器打开。 |

桌面版只安装到当前用户，无需 Node.js。需 Windows 10 1809 及以上版本和 [Microsoft Edge WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/)。缺少运行时且目标电脑无网络时，可提前下载微软的 x64 Evergreen 独立安装程序。启动后可离线做实验。

安装包和桌面程序未做代码签名，Windows 可能显示未知发布者。请从本仓库下载，用 PowerShell 的 `Get-FileHash` 与 SHA256SUMS.txt 核对文件。网页版和桌面版的自动保存相互独立，可通过电路 JSON 迁移。卸载请使用 Windows 设置中的「已安装的应用」，本地实验进度会保留。

- [二极管半波整流](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=diode) 可观察上电充放电。[PWM 调光](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=dimmer) 可调节 LED 平均电流。
- 从元件库拖入二极管、LED 或 N 沟道 MOS 管，在主画布上接线。含半导体或多个非正弦发生器时自动启用瞬态仿真。
- 点击「分析 → 瞬态分析」，沿波形查看器件的电压、电流和通断状态。实验报告保留游标读数，CSV 导出不等间隔采样点和跳变前后值。
- 采用零初始储能，时间窗最多覆盖最高频率的 24 个周期。二极管和 LED 为分段线性模型，MOS 管为阈值开关，不含体二极管和热效应。瞬态下停用电阻档与频谱。
- 旧版 JSON 和分享链接仍可打开。含新元件的电路请用 v0.9.0 或更新版本打开。

[在线体验](https://baldwincdanielm-ui.github.io/ElectroLab/) · [实验单](https://github.com/baldwincdanielm-ui/ElectroLab/blob/v0.9.0/LABS.md) · [问题反馈](https://github.com/baldwincdanielm-ui/ElectroLab/issues)

## Windows quick start

Place diodes, LEDs and N-channel MOSFETs on the board. Try the half-wave rectifier and PWM dimmer, or select Analyze → Transient. Inspect device states, export measurements in reports and download nonuniform samples as CSV. The simplified models start with zero stored energy. The time window covers at most 24 cycles of the fastest source.

Use the x64 installer for a per-user Start Menu installation, or extract the entire portable ZIP and run ElectroLab.exe. Both require WebView2 Runtime and Windows 10 version 1809 or newer. The unsigned builds include SHA-256 checksums. For other platforms, open ElectroLab.html in a modern browser. Use JSON to move saved circuits across profiles.
