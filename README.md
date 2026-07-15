# CUHK 报销材料装订器

一个本地优先的静态网页，用于整理 CUHK 研究型研究生海外学术活动报销材料，并将 PDF、JPG、PNG、WebP 合并为统一 A4 PDF。

## 本地运行

```bash
npm install
npm run dev
```

打开终端显示的本地地址即可。生产构建：

```bash
npm run build
npm run preview
```

## 数据与隐私

- 所有文件只在当前浏览器标签页的内存中处理，不上传服务器。
- 基本信息会保存到浏览器 `localStorage` 方便续填；上传文件不会持久化。
- 关闭或刷新页面后，需要重新选择材料文件。

## 当前支持

- PDF、JPG/JPEG、PNG、WebP
- 条件式材料清单与查缺
- 直接撰写并排版 300 字活动报告
- 合并、A4 归一化、页码、材料目录、下载及打印

暂不支持密码保护 PDF、HEIC/HEIF、DOC/DOCX。请先将这些文件转换成 PDF、JPG 或 PNG。

## 政策边界

内置清单参考 CUHK Graduate School 的 `Research Postgraduate Student Grants for Overseas Academic Activities` 公开说明。Graduate Division、院系和项目经费可能有额外要求，正式提交前应以 GS Platform 和所属 Division 的最新通知为准。
