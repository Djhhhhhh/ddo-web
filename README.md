# ddoai.cn · Ddo-Code-Flow 项目介绍页

[ddoai.cn](https://ddoai.cn) 的静态站点：**Ddo-Code-Flow** 的单页交互式介绍
（七屏导览：为什么 / 内置工作流 / 执行架构 / SOP 终端实演 / 快速开始）。

## 结构

- `public/index.html` —— 站点全部内容，单文件、零构建、无外部资产
  （字体走 Google Fonts CDN，GitHub 实时数据客户端拉取）。
- `public/CNAME` —— 自定义域 `ddoai.cn`。
- 源头权威版本维护在主仓库
  [Ddo-Code-Flow/docs/index.html](https://github.com/Djhhhhhh/Ddo-Code-Flow/blob/main/docs/index.html)，
  本仓库部署时以其为最新拷贝。

## 部署

推送到 `main` 即触发 `.github/workflows/deploy.yml`：
`public/` 原样上传 GitHub Pages（无构建步骤），自定义域 ddoai.cn 生效。

## 更新页面

```bash
# 从主仓库同步最新介绍页后提交推送
cp <主仓库>/Ddo-Code-Flow/docs/index.html public/index.html
git add public/index.html && git commit -m "chore: 同步介绍页" && git push
```
