# clay3d 项目级约束

## 抖音 CLI

- 固定使用项目内入口：`工具与模板\douyin-open-cli\douyin-open-cli.ps1`。
- 不把 CLI 加入 PATH，不调用用户全局安装，也不创建全局命令别名。
- 登录凭据固定保存在项目隔离目录 `.local\douyin-open-cli-auth`；该目录不得提交。
