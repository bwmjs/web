# bwm 盲水印工作台

基于 React 和 bwm 的静态网页。支持嵌入和提取文字、图片及二进制水印。图片、密码和结果均在浏览器本地处理。

## 本地开发

使用 Node.js 22.12 或更新版本。

```sh
npm ci
npm run dev
```

运行 `npm run build` 生成 `dist/`，运行 `npm run preview` 预览构建产物。

## GitHub Pages

在仓库的 **Settings → Pages** 中，把 **Build and deployment → Source** 设为 **GitHub Actions**。`main` 的推送会触发 `Deploy GitHub Pages` 工作流，也可在 Actions 页面手动运行。

提取时需要使用嵌入时的水印类型、密码和输出中显示的位数或尺寸。点击「用此图提取」可自动带入这些参数。
