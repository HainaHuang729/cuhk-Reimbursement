# CUHK 报销材料装订器

一个本地优先的静态网页，用于整理 CUHK 研究型研究生海外学术活动报销材料，并将 PDF、JPG、PNG、WebP 合并为统一 A4 PDF。

在线使用：<https://hainahuang729.github.io/cuhk-Reimbursement/>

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
- 可折叠、可按院系选择的 CUHK 官方表格库，区分公开下载、OnePass 登录及批准后随信发出的表格
- 研究生院、财务处，以及统计学系、物理系、历史系的官方入口
- 直接撰写并排版 300 字活动报告
- 合并、A4 归一化、页码、材料目录、下载及打印

暂不支持密码保护 PDF、HEIC/HEIF、DOC/DOCX。请先将这些文件转换成 PDF、JPG 或 PNG。

## 政策边界

内置清单参考 CUHK Graduate School 的 `Research Postgraduate Student Grants for Overseas Academic Activities` 公开说明。Graduate Division、院系和项目经费可能有额外要求，正式提交前应以 GS Platform 和所属 Division 的最新通知为准。

表格链接最后核对日期为 2026-07-15：

- Graduate School 申请表：登录 GS Platform 后进入 `Application Forms → E. Others`
- `Approval Form · Part V`：随个人 Approval Letter 发出，不提供通用空白表
- Statistics and Data Science：收录 2026 年 6 月申请表、报销表及 2025 年 11 月指引
- Physics：系网页公开列出报销申请表、指引和样例，但文件需要系内密码
- Finance Office：非本地差旅表格提供 PDF/Word 入口，文件会转到 CUHK 登录

本站保留官方链接而不复制受控表格，避免使用过期版本。Word/Excel 表格填妥后，请导出为 PDF 再加入打印包。
