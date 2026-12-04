/**
 * rehype-base-url —— 极简零依赖构建期插件。
 *
 * 为 Markdown 渲染产物中以 `/images/` 或 `/notes/` 开头的
 * `img[src]`、`source[src]`、`a[href]` 自动补上子路径前缀（默认 `/my-blog`）。
 * 已包含前缀或外链/锚点/相对路径原样跳过，不改动 Markdown 原文。
 */
export default function rehypeBaseUrl(base = '/my-blog') {
  const prefix = typeof base === 'string' ? base.replace(/\/+$/, '') : '';

  const rewrite = (val) => {
    if (!prefix || typeof val !== 'string') return val;
    if (val.startsWith(`${prefix}/`) || val === prefix) return val;
    if (val.startsWith('/images/') || val.startsWith('/notes/')) {
      return `${prefix}${val}`;
    }
    return val;
  };

  const rawAttrRe = /\b(src|href)=(["'])(\/(?:images|notes)\/[^"']*)\2/g;

  return (tree) => {
    if (!prefix) return;
    const walk = (node) => {
      if (!node || typeof node !== 'object') return;
      if (node.type === 'raw' && typeof node.value === 'string') {
        node.value = node.value.replace(
          rawAttrRe,
          (_full, attr, quote, url) => `${attr}=${quote}${rewrite(url)}${quote}`
        );
      } else if (node.type === 'element' && node.properties) {
        if ((node.tagName === 'img' || node.tagName === 'source') && typeof node.properties.src === 'string') {
          node.properties.src = rewrite(node.properties.src);
        } else if (node.tagName === 'a' && typeof node.properties.href === 'string') {
          node.properties.href = rewrite(node.properties.href);
        }
      }
      if (Array.isArray(node.children)) {
        for (const child of node.children) walk(child);
      }
    };
    walk(tree);
  };
}
