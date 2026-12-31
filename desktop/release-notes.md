## ElectroLab 0.11.0 · 双游标示波器、支路功率计与测量报告

| 使用方式 | 下载文件 | 操作 |
| --- | --- | --- |
| Windows 10 / 11 x64 安装版 | ElectroLab-0.11.0-Setup-x64.exe | 运行安装向导，从开始菜单启动。可选桌面快捷方式。 |
| Windows 10 / 11 x64 免安装版 | ElectroLab-0.11.0-Portable-x64.zip | 完整解压后，打开文件夹里的 ElectroLab.exe。 |
| 其他系统或仅需浏览器 | ElectroLab.html | 保存到本地，用现代浏览器打开。 |

桌面版只安装到当前用户，无需 Node.js。需 Windows 10 1809 及以上版本和 [Microsoft Edge WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/)。缺少运行时且目标电脑无网络时，可提前下载微软的 x64 Evergreen 独立安装程序。启动后可离线做实验。

安装包和桌面程序未做代码签名，Windows 可能显示未知发布者。请从本仓库下载，用 PowerShell 的 `Get-FileHash` 与 SHA256SUMS.txt 核对文件。网页版和桌面版的自动保存相互独立，可通过电路 JSON 迁移。卸载请使用 Windows 设置中的「已安装的应用」，本地实验进度会保留。

- 桌面工作台采用可折叠的八选项卡功能区，左上角可快速保存、撤销和重做。窄屏自动切换到紧凑工具栏。
- 原理图网格加深，每五格突出一条主线，交点随画布缩放保持对齐。按 `G` 或点击「视图 → 网格」可切换显示。
- 点击主示波器的「测量」，拖动 A、B 读取时间差和各通道差值。支持边沿触发、水平缩放、独立量程、偏移和 PNG 导出。
- 在两路对地电压上增加一条支路电流、差分电压、通道和差或瞬时功率波形。自动读出峰峰值、有效值、频率、周期和占空比。
- 「仪器 → 功率计」显示 P、Q、S 和 PF。正值表示吸收有功功率。稳态 Q 取各频率无功代数和，瞬态按时间窗积分并留空 Q。
- 主画布报告加入示波器图、双游标、自动读数与功率。预览中填写理论值即可计算相对误差。保存的 HTML 固定该次测量结果。
- 旧版电路 JSON 和分享链接继续适用。自动时基默认覆盖三个周期，频率跨度较大时会缩短。

[在线体验](https://baldwincdanielm-ui.github.io/ElectroLab/) · [实验单](https://github.com/baldwincdanielm-ui/ElectroLab/blob/v0.11.0/LABS.md) · [问题反馈](https://github.com/baldwincdanielm-ui/ElectroLab/issues)

## Windows quick start

Select Measure on the scope to add a third trace, inspect a pair of cursors, trigger on rising or falling edges and export a PNG. Instruments → Power opens instantaneous power and branch readings. Enter theoretical values in the report preview to calculate relative errors before saving or printing.

Use the x64 installer for a per-user Start Menu installation, or extract the entire portable ZIP and run ElectroLab.exe. Both require WebView2 Runtime and Windows 10 version 1809 or newer. The unsigned builds include SHA-256 checksums. For other platforms, open ElectroLab.html in a modern browser. Use JSON to move saved circuits across profiles.
