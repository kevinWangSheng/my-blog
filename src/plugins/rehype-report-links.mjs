/**
 * rehype-report-links —— 仅作用于 src/content/reports/ 下的 Markdown。
 * 把相对路径的 `*.md` 链接解析为站内报告页 `<base>/reports/<path>/`，
 * 其余相对链接（.html 等）解析为 `<base>/reports/<path>`（指向 public/reports/ 下的静态文件）。
 */
import path from 'node:path';

export default function rehypeReportLinks(base = '/my-blog') {
  const prefix = base.replace(/\/+$/, '');
  return (tree, file) => {
    const src = file?.path || file?.history?.[0] || '';
    const marker = '/src/content/reports/';
    const idx = src.replaceAll('\\', '/').indexOf(marker);
    if (idx === -1) return;
    const rel = src.replaceAll('\\', '/').slice(idx + marker.length);
    const dir = path.posix.dirname(rel);
    const walk = (node) => {
      if (node.type === 'element' && node.tagName === 'a' && typeof node.properties?.href === 'string') {
        const href = node.properties.href;
        if (!/^([a-z][a-z0-9+.-]*:|\/|#)/i.test(href)) {
          const [p, hash = ''] = href.split('#');
          let target = path.posix.normalize(path.posix.join(dir, decodeURI(p)));
          if (!target.startsWith('..')) {
            target = target.endsWith('.md') ? target.slice(0, -3) + '/' : target;
            node.properties.href = encodeURI(`${prefix}/reports/${target}`) + (hash ? '#' + hash : '');
          }
        }
      }
      (node.children || []).forEach(walk);
    };
    walk(tree);
  };
}
