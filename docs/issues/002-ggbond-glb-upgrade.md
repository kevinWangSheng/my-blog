# Issue #002: 将 3D 几何小猪替换为高精度胖猪猪侠 `.glb` 潮玩模型

- **状态**: Open (待新 Session 实现)
- **优先级**: High
- **原始高模资产**:
  - 概念定妆照: `docs/assets/ggbond-concept-front.png`
  - 高精度 PBR 源模型: `docs/assets/3e7457a0-ea26-4f70-92e2-5db783aa96b7/base_basic_pbr.glb`（36 MB，100 万三角面，含 Diffuse / Normal / Metallic-Roughness 三张 PBR 贴图）
- **涉及模块**: `public/models/ggbond.glb`（新建）, `src/components/three/GGBondModel.tsx`, `src/components/three/GGBondScene.tsx`, `src/components/three/types.ts`

---

## 1. 背景与目标

当前 [GGBondModel.tsx](../../src/components/three/GGBondModel.tsx) 使用纯 Three.js 基础几何体拼装，与经典胖猪猪侠（GG Bond）外形差距较大。
现已生成高度还原的高清 PBR 模型 `base_basic_pbr.glb`，但原始文件为 **100 万面 / 36 MB**，需先经网页端瘦身压缩，再接入现有交互骨架，并保留所有潮玩互动能力。

---

## 2. 技术方案

### Step 1：模型减面与 Web 优化（目标 ≤ 2 MB）
使用 `@gltf-transform/cli`（搭配 `meshoptimizer` + `sharp` / `draco`）对源模型做自动化压缩，输出到 `public/models/ggbond.glb`：
- **减面（Simplify）**：从 1,000,000 三角面压缩至 **20,000 ~ 30,000 三角面**（保持轮廓与面部圆润度无肉眼折痕）；
- **贴图压缩**：将内置 PNG 贴图缩放至 **1024×1024** 并转为 **WebP** 格式；
- **几何压缩**：启用 **Meshopt** 或 **Draco** 压缩，确保最终 `public/models/ggbond.glb` 体积控制在 **1 ~ 2.5 MB**；
- **坐标校验**：确认模型脚底贴合 `Y = 0`、面朝 `+Z`、左右对称居中。

### Step 2：接入 `useGLTF` 与混合互动配件
在 `GGBondModel.tsx` 中实现 `.glb` 加载器（同时保留程序化降级/加载占位，确保契约与 [types.ts](../../src/components/three/types.ts) 的 `PigModelAdapterProps` 100% 兼容）：
- **加载主体**：使用 `@react-three/drei` 的 `useGLTF('/models/ggbond.glb')` 加载胖猪猪侠主体，开启 `castShadow` / `receiveShadow`，微调 PBR `roughness` / `envMapIntensity` 以契合哑光 PVC 盲盒质感（暗黑/明亮双模式光照自适应）；
- **独立极客墨镜配件（挂在眼睛前方）**：
  - 用圆角质感镜框 + 双模式镜片（白天黑墨镜、暗黑赛博青色霓虹发光条）精准对齐到胖猪猪侠眼部坐标；
  - 保留「点击墨镜切换暗黑模式」与「戳一戳墨镜滑落露出大眼睛」交互；
- **独立英雄小红披风配件（挂在肩背处）**：
  - 精准贴合到模型领口后方，保留拖拽晃动、重力下垂与微风飘动效果；
- **全身与微表情动画**（静态 `.glb` 即可直接驱动）：
  - 鼠标/外部贴纸盯人（平滑驱动整体或上半身微转向 `yaw` / `pitch`）；
  - 待机呼吸浮动、戳一戳果冻压扁回弹（Squash & Stretch）、拎起拉伸 + 倾斜 + 落回展台弹跳、随机彩蛋 360° 托马斯回旋；
- **可选骨骼扩展预留**：如果后续对 `public/models/ggbond.glb` 做了 Mixamo/Blender 自动绑骨，代码中自动检测 `Head` / `LeftArm` / `RightArm` / `LeftLeg` / `RightLeg` 骨骼节点，存在时自动升级为独立转头与拎起乱蹬。

### Step 3：灯光、相机与展台适配
- 在 [GGBondScene.tsx](../../src/components/three/GGBondScene.tsx) 中根据新模型包围盒（原高约 `1.90`）校准缩放比例、底座 `Plinth` 高度、`ContactShadows` 接触阴影位置及相机 `position` / `fov`，确保模型在首屏展台和后续迷你桌宠窗口中构图饱满不裁边。

### Step 4：清理原始大体积资产
- 验收通过后，从仓库/打包产物中清理或忽略 `docs/assets/*.zip`（206 MB）、`docs/assets/ggbot.glb`（29 MB）及 `docs/assets/3e7457a0-*/`（400+ MB），仅保留轻量定妆照与 `public/models/ggbond.glb`。

---

## 3. 验收标准

- [ ] `public/models/ggbond.glb` 体积 ≤ 2.5 MB，三角面数在 2 万 ~ 3.5 万之间，本地无白屏/报错秒开。
- [ ] 明亮工作台 & 暗黑极客模式下，胖猪猪侠贴图色彩准确、质感接近哑光 PVC 潮玩，无发黑或过曝。
- [ ] 独立极客墨镜与眼睛位置严丝合缝，戳一戳能自然滑落露眼，点墨镜能切换暗黑模式并点亮镜片霓虹。
- [ ] 独立小红披风贴合肩背不穿模，拎起拖动时有自然飘动反馈。
- [ ] 点击弹跳、拎起落回、鼠标跟随、Bento 贴纸联动、随机彩蛋旋转全部正常工作。
- [ ] `pnpm build` 与 `pnpm check` 全部通过。
