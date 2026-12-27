## ElectroLab 0.6.1 · 明暗工作台与示波器游标

| 使用方式 | 下载文件 | 操作 |
| --- | --- | --- |
| Windows 10 / 11 x64 安装版 | ElectroLab-0.6.1-Setup-x64.exe | 运行安装向导，从开始菜单启动。可选桌面快捷方式。 |
| Windows 10 / 11 x64 免安装版 | ElectroLab-0.6.1-Portable-x64.zip | 完整解压后，打开文件夹里的 ElectroLab.exe。 |
| 其他系统或仅需浏览器 | ElectroLab.html | 保存到本地，用现代浏览器打开。 |

桌面版只安装到当前用户，无需 Node.js。需 Windows 10 1809 及以上版本和 [Microsoft Edge WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/)。缺少运行时且目标电脑无网络时，可提前下载微软的 x64 Evergreen 独立安装程序。启动后可离线做实验。

安装包和桌面程序未做代码签名，Windows 可能显示未知发布者。请从本仓库下载，用 PowerShell 的 `Get-FileHash` 与 SHA256SUMS.txt 核对文件。网页版和桌面版的自动保存相互独立，可通过电路 JSON 迁移。卸载请使用 Windows 设置中的「已安装的应用」，本地实验进度会保留。

- 右上角可切换明暗工作台，示波器与测量区保持深色。首次使用默认浅色，有旧版进度时默认深色，手动选择的主题会在本机保留。
- 元件库按电路符号、名称和代号对齐，属性栏显示旋转角度。手机端把文件和视图命令收进菜单。
- 点击波形固定双通道游标，方向键微调，Shift 加速，Esc 释放。游标固定在横轴相对位置，时基变化时以时间读数为准。
- 支持打开原有电路 JSON 和分享链接。桌面版可在退出旧版后运行新版安装包。

[在线体验](https://baldwincdanielm-ui.github.io/ElectroLab/) · [实验单](https://github.com/baldwincdanielm-ui/ElectroLab/blob/v0.6.1/LABS.md) · [问题反馈](https://github.com/baldwincdanielm-ui/ElectroLab/issues)

## Windows quick start

Light and dark workbenches, a more compact component list and larger phone controls. Click a waveform to pin the cursor. Use the arrow keys to move it and Escape to release it.

Use the x64 installer for a per-user Start Menu installation, or extract the entire portable ZIP and run ElectroLab.exe. Both require WebView2 Runtime and Windows 10 version 1809 or newer. The unsigned builds include SHA-256 checksums. For other platforms, open ElectroLab.html in a modern browser. Use JSON to move saved circuits across profiles.
