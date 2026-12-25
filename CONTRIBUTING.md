# 参与贡献

欢迎指出数据错误、计算问题，或提交改进。

## 提交Issue

在 Issues 里选对应模板。报告计算问题时，请写版本号和你填的参数。

## 改代码

1. Fork 仓库并修改。
2. 本地运行 `python -m http.server 8000` 查看页面。
3. 运行 `node tools/run-tests.mjs`，确保通过。
4. 发起 Pull Request，按模板填写。

## 约定

- 纯 HTML / CSS / JavaScript，不引入框架和构建步骤
- 2 空格缩进、单引号、分号；注释只解释原因
- 改计算逻辑时，同步 `js/formulas.js`、`wiki.html` 和 `js/testCases.js`
- 改游戏数据时，写明来源和日期
- 版本号由维护者修改
