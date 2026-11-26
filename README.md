# Locat1on 个人主页

React 19 + TypeScript + Vite + Tailwind CSS 单页个人主页。支持紫黑色与提夫尼蓝白色主题。

## 开发

使用 Node.js 22.12 或更新的 22.x 版本。

```bash
npm ci
npm run dev
```

检查：`npm run lint`；构建：`npm run build`；生产预览：`npm run preview`。

## 源码

main 分支保存 src/、public/、配置及 package-lock.json。node_modules/ 和 dist/ 不提交。已移除 Jekyll，不再需要 Ruby。

- src/App.tsx：终端与背景的组合，命令切换页面时更换背景形态
- src/components/Terminal.tsx：终端界面（输入、历史、Tab 补全、快捷命令）
- src/components/GrainMass.tsx：颗粒丝绸背景，当前为自研 Canvas 占位实现，接口对齐 React Bits Pro 的 Grain Mass
- src/lib/shell.ts：命令解析与执行（管道、ls、cat、grep、wc 等）
- src/data/content.ts：页面内容（简介、科研、成果、联系方式）
- src/index.css：主题和公共样式

页面是一个终端：`bio`、`research`、`achievements`、`contact` 查看内容，`help` 查看全部命令。

获得 React Bits Pro 许可证后，可执行 `npx shadcn@latest add @reactbits-starter/grain-mass-tw` 安装正式组件，再把 App.tsx 中的 GrainMass 导入指向它。许可证密钥只放在本地环境变量中，不要提交。
- public/images/avatar.jpg：照片
- .github/workflows/deploy.yml：自动构建部署

## 部署

目标仓库 Locat1on/Locat1on.github.io，部署在域名根路径。

首次在 Settings → Pages → Build and deployment → Source 选择 GitHub Actions。

源码提交并推送到 main 后，工作流自动安装依赖、运行 Lint、构建并发布 dist/。Pull Request 只检查，不发布。支持 Actions 页面手动部署。无需 gh-pages 分支，也不提交构建产物。

本地配置不会自动更改远程设置；是否上线以 Actions 实际结果为准。

站点：https://locat1on.github.io/

参考：https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages
