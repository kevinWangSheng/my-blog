# my-blog

推送到 `main` 会自动构建并发布到 https://kevinwangsheng.github.io/my-blog/ 。改完先 `pnpm build`，再从笔记库点进新文章看一遍。

## 发一篇笔记

- **普通文章**：`src/content/notes/<slug>.md`。
- **自带版式的完整网页**（如视频解读）：一篇就是一页，从笔记库点进去直接看到它，不另做介绍页。
  - 网页放 `public/notes/<slug>/index.html`，页面顶部留一个回 `/my-blog/notes/` 的链接。
  - `src/content/notes/<slug>.md` 只写列表要用的 frontmatter，加 `standalone: true` 和 `readingMinutes`。
  - 例子：`boris-cherny-katelyn-lesse-lex-fridman`。
