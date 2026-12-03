# 实施计划：胖猪猪侠 `.glb` 模型升级 & 全站可移动迷你桌宠

本计划将 **Issue #002（3D 模型替换升级）** 与 **Issue #001（Hero 展台 ↔ 角落迷你桌宠跨页伴随）** 合并为一次连贯的迭代，供新 Session 直接按步骤执行。

> **执行顺序说明**：先做 **Phase 1（模型替换）**，再做 **Phase 2（跨页迷你桌宠）**。这样迷你桌宠搭建完成时直接渲染的就是新版胖猪猪侠，避免灯光、相机与尺寸返工调两遍。

---

## Phase 1：胖猪猪侠 `.glb` 瘦身与接入（对应 [Issue #002](./issues/002-ggbond-glb-upgrade.md)）

### 1.1 压缩源模型为网页级 `.glb`
- 输入源文件：`docs/assets/3e7457a0-ea26-4f70-92e2-5db783aa96b7/base_basic_pbr.glb`（36 MB / 100 万面）
- 输出目标：`public/models/ggbond.glb`（目标：2~3 万面、1024px WebP 贴图、Meshopt/Draco 压缩、体积 **1~2.5 MB**）
- 推荐命令（使用 `gltf-transform` 临时或 devDependencies 运行，无需安装 Blender）：
  - `simplify` 减面（ratio ~ `0.025`，`error 0.001`）
  - `resize` 贴图至 `1024x1024` + `webp` 压缩
  - `meshopt` 或 `draco` 几何压缩（若用 Meshopt，注意在 Three.js / drei 中确保 `MeshoptDecoder` 或优先使用 drei 原生免配支持的 Draco）
- 压缩后用 Node 脚本复查 `public/models/ggbond.glb` 的面数、包围盒（`min/max`）与体积。

### 1.2 重构 `GGBondModel.tsx` 支持 `.glb` + 独立互动配件
- 保留 [types.ts](../src/components/three/types.ts) 中的 `PigModelAdapterProps` 接口不变。
- 使用 `useGLTF('/models/ggbond.glb')` 加载胖猪猪侠主体，并启用 `useGLTF.preload('/models/ggbond.glb')`。
- 校准缩放与位置，使脚底稳踩在展示底座（Plinth）表面。
- 将原有的**极客墨镜**与**小红披风**作为独立挂载 `<group>` 精准对齐到新模型的眼部与肩背坐标：
  - 保留墨镜点击切暗黑 + 霓虹发光 + 戳一戳滑落露眼；
  - 保留披风重力下垂 + 拖拽速度飘动。
- 保留全部物理与动画状态机：呼吸浮动、盯鼠标/外部贴纸转向、果冻弹跳、拎起拉伸与落回弹跳、360° 托马斯回旋。
- 兼容未来绑骨：自动检测模型中是否存在 `Head`/`Arm`/`Leg` 骨骼节点，若存在则叠加骨骼驱动。

### 1.3 调优 `GGBondScene.tsx` 相机与光影
- 调整 `camera` 位置、三点棚拍柔光与 `Environment` 强度，确保新模型在明亮模式与暗黑模式下都有柔和的盲盒 PVC 质感，不发灰、不过曝。
- 在浏览器中打开首页实机目视检查（正面、拖拽倾斜、点击墨镜滑落、暗黑模式），必要时微调墨镜与披风的 `[x, y, z]` 偏移量直到完全严丝合缝。

---

## Phase 2：Hero 展台 ↔ 角落迷你桌宠跨页伴随（对应 [Issue #001](./issues/001-floating-companion-pig.md)）

### 2.1 开启 Astro View Transitions 持久化层
- 在 [BaseLayout.astro](../src/layouts/BaseLayout.astro) 中引入 `astro:transitions` 的 `<ClientRouter />`。
- 在 Layout 层级挂载新的全局桌宠组件 `<FloatingPigCompanion client:load transition:persist="pig-companion" />`（确保切页不销毁 WebGL 上下文，暗黑/音效状态通过 `toybox-bus` 自动同步）。

### 2.2 实现 `FloatingPigCompanion.tsx`（右下角迷你桌宠）
- **显现时机（避免双 Canvas 浪费 GPU）**：
  - 首页 `/`：通过 `IntersectionObserver`（或 `toybox-bus` 广播 Hero 可见状态）监测首屏展台；**Hero 在视口内时隐藏并暂停迷你桌宠 Canvas，Hero 滚出视口后平滑浮现迷你桌宠**。
  - `/notes` 列表页 & `/playground` 页：默认在右下角常驻显示迷你桌宠（约 `160×180px` 无边框透明底浮窗）。
  - `/notes/[slug]` 文章阅读页（`readingMode={true}`）：**默认自动收起为极简圆形角标徽章（休眠态，不挂载 WebGL Canvas）**，零干扰阅读；用户主动点击角标可唤醒展开。
- **拖拽停靠与防遮挡**：
  - 支持鼠标/触控拖拽浮窗到屏幕任意角落，松手自动吸边并持久化到 `localStorage`；
  - 仅桌宠本体和按钮响应 `pointer-events`，容器不阻塞页面其余区域滚动与文字选中；
  - 台词气泡根据当前停靠象限（左/右/上/下）自动调整弹出方向，不超出视口。
- **迷你模式适配 `GGBondScene`**：
  - 给 `GGBondScene` 增加 `compact?: boolean` 属性：迷你模式下隐藏大底座（Plinth）、拉近相机、略降 `dpr`（`[1, 1.5]`）以保证滚动与切页 60fps 流畅。

### 2.3 全站事件联动检查
- 确认向下滚到 [BentoWorkbench.tsx](../src/components/BentoWorkbench.tsx) 点击技术贴纸、Java 杯、Ferris 等元素时，右下角迷你桌宠能收到 `onPigFocus` / `onPigAction` 做出转头、弹跳与吐槽气泡反馈。
- 确认在 `/playground` 与 `/notes` 切换暗黑模式（点导航栏开关或直接点迷你桌宠墨镜）双向同步无闪烁。

---

## Phase 3：验收、构建与资产清理

1. **交互验收（桌面端 + 移动端视口）**：
   - `/` 首屏展台：胖猪猪侠清晰、墨镜/披风贴合、戳一戳/点墨镜/拎起/随机彩蛋正常；
   - `/` 下滚至 Bento：Hero 离开后右下角无缝浮现迷你桌宠，点击 Bento 贴纸有联动；
   - `/` → `/playground` → `/notes`：桌宠跨页常驻不闪烁，拖拽停靠与一键收起正常；
   - `/notes/[slug]`：默认收起为极简角标，不遮挡文章与代码块，点击可展开。
2. **工程校验**：
   - 运行 `pnpm check` 与 `pnpm build` 确保零 TypeScript / Astro 编译错误。
3. **清理超大临时文件**：
   - 确认 `public/models/ggbond.glb` 工作正常后，删除或移出 `docs/assets/3e7457a0-ea26-4f70-92e2-5db783aa96b7.zip`（206 MB）、解压目录中的原始高模与 `docs/assets/ggbot.glb`（29 MB），保留 `docs/assets/ggbond-concept-front.png` 作为设计留档即可。
