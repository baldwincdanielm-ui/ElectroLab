# 参与 ElectroLab / Contributing

欢迎提交测量偏差、交互问题、翻译修正和可复现实验。先用 [RC 实验单](LABS.md) 跑一次，再从 [Issues](https://github.com/baldwincdanielm-ui/ElectroLab/issues/new/choose) 描述具体步骤。请勿公开个人信息。电路分享链接只包含电路，请另外注明分析模式、扫描区间或阶跃时长。

## 本地检查

安装 Node.js 24 和 Microsoft Edge，在仓库目录运行以下命令。

```sh
npm ci --ignore-scripts
npm test
npm run build
npm run test:browser
git diff --check
```

- 改动求解器时，请在 tests 下用可独立推导的结果覆盖正常输入和边界条件，并说明单位与容差。可运行 `node --test tests/analysis.test.js` 单独检查频域和时域。
- 界面功能要兼顾中文、英文、键盘和窄屏。请保持离线运行能力，不引入运行时外部脚本。
- 源码放在 src。修改后用构建命令同步 ElectroLab.html 与 docs/index.html，不要单独编辑生成文件。提交前核对差异，避免夹带本地导出的电路和 CSV。
- PR 请写清解决的问题、复现方法、验证结果与已知限制。新增案例建议同时给出理论读数和直达链接。

## English

Run the commands above with Node.js 24 and Edge. Keep runtime dependencies offline. Include both Chinese and English UI text. For numerical changes, add tests against independently calculated values with explicit tolerances. Build both HTML files from src and include them in the same change. Describe the circuit, probes, units, expected result and test steps in your pull request. For a bug report, a small public circuit link plus the analysis range is usually enough.
