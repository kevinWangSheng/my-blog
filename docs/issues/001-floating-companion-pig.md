# Issue #001: 将 3D 小猪扩展为「Hero 展台 ↔ 角落迷你桌宠」跨页伴随交互

- **状态**: Open (待新 Session 实现)
- **优先级**: High
- **涉及模块**: `BaseLayout.astro`, `HeroWorkbench.tsx`, `GGBondScene.tsx`, `GGBondModel.tsx`, `toybox-bus.ts`

---

## 1. 背景与痛点

目前 3D 小猪被固定在首页首屏 [HeroWorkbench.tsx](../../src/components/HeroWorkbench.tsx) 的展台卡片内：
1. 用户向下滚动浏览 Bento 卡片（如点击技术贴纸、Ferris、Java 杯）时，小猪留在顶部视口外，互动反馈出现断层；
2. 切换到 `/notes` 或 `/playground` 页面时，小猪直接消失，工作台“潮玩伴侣”的人设无法跨页延续。

---

## 2. 设计方案：双形态伴随模式（克制不打扰）

不采用全屏透明 Canvas 满屏乱跑（性能差且抢点击事件），而是采用 **「首屏大展台 ↔ 角落迷你桌宠」** 的双形态设计：

| 页面 / 状态 | 小猪形态 | 交互能力 |
| :--- | :--- | :--- |
| **首页首屏（Hero 可见）** | 原有大尺寸潮玩展台 | 完整展台光影 + 点击弹跳 + 墨镜切暗黑 + 拎起把玩 + 盯鼠标 |
| **首页向下滚动（Hero 离开视口）** | 右下角无边框透明底迷你浮窗（约 `160×180px`） | 继续响应 Bento 贴纸/按钮事件、弹气泡吐槽、支持拖拽停靠屏幕边缘、点击互动 |
| **`/notes` 列表页 & `/playground` 页** | 右下角迷你桌宠常驻 | 保持跨页不断流，随时可戳、可点墨镜切主题、可拖拽、支持一键最小化 |
| **`/notes/[slug]` 长文阅读页（`readingMode={true}`）** | **默认自动收起为极简角落小徽章 / 休眠态** | 零干扰阅读；点击小徽章可手动唤醒展开互动 |

### 关键交互细节
- **拖拽停靠**：迷你浮窗支持拖到屏幕任意角落（默认右下角），松手自动贴边并记住位置（`localStorage`）。
- **一键收起 / 唤醒**：浮窗角落提供极简“收起/休眠”按钮，收起后变成一个小型圆形徽章（可随时点开恢复）。
- **气泡自适应方向**：当桌宠被拖到左侧或顶部边缘时，台词气泡自动调整弹出方向，避免超出视口被裁切。

---

## 3. 技术实现要点

1. **跨页持久化（无闪烁不重建 WebGL）**：
   - 在 [BaseLayout.astro](../../src/layouts/BaseLayout.astro) 中引入 Astro `<ClientRouter />`（View Transitions）。
   - 将全局迷你桌宠容器挂载在 Layout 层级，并使用 `transition:persist` 保持组件与 WebGL 上下文跨页存活。
2. **避免双 Canvas 同时渲染浪费 GPU**：
   - 首页首屏 Hero 可见时，暂停/卸载迷你桌宠的 Canvas 渲染（仅渲染 Hero 展台）；
   - 通过 `IntersectionObserver` 监听 Hero 展台离开视口时，再平滑激活右下角迷你桌宠（或在单 Canvas 方案下复用同一个 R3F 实例）。
3. **事件总线联动**：
   - 复用现有 [toybox-bus.ts](../../src/lib/toybox-bus.ts) 的 `onPigFocus`、`onPigAction`、`onThemeChange`，确保 Bento 卡片与 Playground 交互能无缝驱动角落桌宠转头、弹气泡与切换暗黑墨镜。
4. **阅读模式保护**：
   - 读取 `BaseLayout` 的 `readingMode`（或 `body.reading-mode`），进入长文阅读页自动进入收起态，不初始化或暂停 WebGL 渲染循环（`frameloop="demand"` 或直接不挂载 Canvas），保持阅读页极低开销。

---

## 4. 验收标准

- [ ] 首页向下滚动离开 Hero 区后，右下角平滑出现迷你 3D 桌宠，点击下方 Bento 贴纸时桌宠有转头与气泡反馈。
- [ ] 从首页切换到 `/notes`、`/playground` 时，迷你桌宠保持存在，不白屏闪烁，暗黑/音效状态同步。
- [ ] 进入 `/notes/[slug]` 文章页时，桌宠默认收起为极简角标，不遮挡正文与代码块；手动点击可展开。
- [ ] 迷你桌宠支持拖拽移动且不拦截页面其他区域的正常滚动与文字选中。
- [ ] 移动端窄屏下尺寸与默认收起策略合理，不遮挡核心内容。
