## ElectroLab 0.10.0 · 三极管、运放与稳压电路

| 使用方式 | 下载文件 | 操作 |
| --- | --- | --- |
| Windows 10 / 11 x64 安装版 | ElectroLab-0.10.0-Setup-x64.exe | 运行安装向导，从开始菜单启动。可选桌面快捷方式。 |
| Windows 10 / 11 x64 免安装版 | ElectroLab-0.10.0-Portable-x64.zip | 完整解压后，打开文件夹里的 ElectroLab.exe。 |
| 其他系统或仅需浏览器 | ElectroLab.html | 保存到本地，用现代浏览器打开。 |

桌面版只安装到当前用户，无需 Node.js。需 Windows 10 1809 及以上版本和 [Microsoft Edge WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/)。缺少运行时且目标电脑无网络时，可提前下载微软的 x64 Evergreen 独立安装程序。启动后可离线做实验。

安装包和桌面程序未做代码签名，Windows 可能显示未知发布者。请从本仓库下载，用 PowerShell 的 `Get-FileHash` 与 SHA256SUMS.txt 核对文件。网页版和桌面版的自动保存相互独立，可通过电路 JSON 迁移。卸载请使用 Windows 设置中的「已安装的应用」，本地实验进度会保留。

- 元件库新增 NPN、PNP 三极管、运算放大器、稳压二极管和 P 沟道 MOS 管。可调电流增益、运放对称限幅、反向击穿电压和源栅阈值。
- 新增共射极放大器、PNP 高端开关、反相放大器、同相放大器、稳压二极管稳压电路和互补 MOS 反相器。试试把反相放大器 O1 的限幅电压从 12 V 改成 2 V。
- 「分析 → 瞬态分析」与实验报告显示游标处的工作区。CSV 的 `_region` 从 0 开始编号。Q/T 依次为截止、放大、饱和、反偏，O 为线性、正限幅、负限幅，Z 为截止、正向导通、反向击穿。MOS 管、普通二极管与 LED 继续使用 `_on`。
- 教学模型采用分段线性近似和零初始储能。运放内置对称电源，忽略带宽、压摆率和限流。MOS 管为阈值开关，忽略体二极管。含半导体时使用瞬态分析，时间窗最多覆盖最高频率的 24 个周期。
- 旧版 JSON 和分享链接仍可打开。含新增元件的电路请用 v0.10.0 或更新版本打开。

[在线体验](https://baldwincdanielm-ui.github.io/ElectroLab/) · [实验单](https://github.com/baldwincdanielm-ui/ElectroLab/blob/v0.10.0/LABS.md) · [问题反馈](https://github.com/baldwincdanielm-ui/ElectroLab/issues)

## Windows quick start

Try the six new examples covering NPN and PNP transistors, op amp feedback, Zener regulation and complementary MOS switching. Select Analyze → Transient to inspect operating regions and export a report or CSV. The simplified op amp uses internal symmetric limits and a 1 Ω output. Bandwidth, slew rate and current limiting are omitted.

Use the x64 installer for a per-user Start Menu installation, or extract the entire portable ZIP and run ElectroLab.exe. Both require WebView2 Runtime and Windows 10 version 1809 or newer. The unsigned builds include SHA-256 checksums. For other platforms, open ElectroLab.html in a modern browser. Use JSON to move saved circuits across profiles.
