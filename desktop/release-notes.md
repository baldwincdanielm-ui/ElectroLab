## ElectroLab 0.7.0 · 自由接线、框选复制与多电源仿真

| 使用方式 | 下载文件 | 操作 |
| --- | --- | --- |
| Windows 10 / 11 x64 安装版 | ElectroLab-0.7.0-Setup-x64.exe | 运行安装向导，从开始菜单启动。可选桌面快捷方式。 |
| Windows 10 / 11 x64 免安装版 | ElectroLab-0.7.0-Portable-x64.zip | 完整解压后，打开文件夹里的 ElectroLab.exe。 |
| 其他系统或仅需浏览器 | ElectroLab.html | 保存到本地，用现代浏览器打开。 |

桌面版只安装到当前用户，无需 Node.js。需 Windows 10 1809 及以上版本和 [Microsoft Edge WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/)。缺少运行时且目标电脑无网络时，可提前下载微软的 x64 Evergreen 独立安装程序。启动后可离线做实验。

安装包和桌面程序未做代码签名，Windows 可能显示未知发布者。请从本仓库下载，用 PowerShell 的 `Get-FileHash` 与 SHA256SUMS.txt 核对文件。网页版和桌面版的自动保存相互独立，可通过电路 JSON 迁移。卸载请使用 Windows 设置中的「已安装的应用」，本地实验进度会保留。

- 按 W 从端点、导线或空白网格起线。单击转弯，点导线生成分支，双击留下自由端。交叉导线不自动相连。
- 按 B 或按住 Shift 拖动框选。可整组移动、删除或用 Ctrl+C / V 复制粘贴。Ctrl+D 直接复制一组，内部接线随元件保留。
- 多个电压源和电流源可同时工作，交流源可分别设置频率和初相角。混合信号显示叠加波形与总有效值。扫频同步改变全部交流源，阶跃从零同时接通所有源。
- [打开交直流叠加案例](https://baldwincdanielm-ui.github.io/ElectroLab/#lab=mix) 观察直流偏置，试着调节 V2。
- 支持打开原有电路 JSON 和分享链接。桌面版可在退出旧版后运行新版安装包。

[在线体验](https://baldwincdanielm-ui.github.io/ElectroLab/) · [实验单](https://github.com/baldwincdanielm-ui/ElectroLab/blob/v0.7.0/LABS.md) · [问题反馈](https://github.com/baldwincdanielm-ui/ElectroLab/issues)

## Windows quick start

Wire from pins, wires or empty grid points with W. Box-select with B or Shift-drag and duplicate a subcircuit with Ctrl+D. Combine independent voltage and current sources with adjustable AC phases. Mixed signals show total RMS. Earlier JSON circuits still open.

Use the x64 installer for a per-user Start Menu installation, or extract the entire portable ZIP and run ElectroLab.exe. Both require WebView2 Runtime and Windows 10 version 1809 or newer. The unsigned builds include SHA-256 checksums. For other platforms, open ElectroLab.html in a modern browser. Use JSON to move saved circuits across profiles.
