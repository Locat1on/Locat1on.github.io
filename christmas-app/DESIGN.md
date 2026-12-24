# DESIGN.md — 圣诞音乐盒子页面设计规范

本文档是 `christmas-app/`（线上固定路径 `https://locat1on.github.io/christmas/`）的视觉、交互、组件生态与数据隔离契约。后续实现页面、抽屉、动效与三维场景时必须先遵守本文件；与第三方组件库默认样式冲突时，以本文件为准。

## 1. 总体定位

- 风格：**浅色纸感画册风格**，主题为“放置着卡通微缩手办的纸感音乐盒”。
- 气质：安静克制、留白充足。以纸色块面与 `1px` 细线组织层次，而不是厚重的投影或玻璃拟态。
- 避免：高饱和度红绿撞色、暗黑科技风与大面积毛玻璃堆叠。
- 内容边界：定稿前只使用非隐私占位数据；不写入真实照片、真实姓名、私人留言或受版权保护的影视原曲。

## 2. 语义色彩变量

以下变量定义于 `src/styles/index.css` 的 `:root`，并通过 Tailwind CSS v4 `@theme inline` 映射为原子类（如 `bg-paper`、`text-ink`、`text-ink-muted`、`border-rule`、`text-accent-teal`）。全站默认背景为 `#F6F2EA`（`--paper`），默认正文为 `#23201C`（`--ink`）。

| 变量 | 值 | 用途 |
| --- | --- | --- |
| `--paper` | `#F6F2EA` | 主背景，暖米白纸色 |
| `--surface` | `#EFEAE0` | 次级表面色，抽屉与信笺 |
| `--rule` | `#DDD5C7` | `1px` 细线分割色，替代厚重阴影 |
| `--ink` | `#23201C` | 主墨色，标题与正文 |
| `--ink-muted` | `#6D665D` | 次级墨色，日期编号与辅助说明 |
| `--accent-frost` | `#586F7E` | 冰雾灰蓝，主点缀色 |
| `--accent-teal` | `#264C5E` | 深孔雀蓝参考值，呼应定稿卡通手办礼服 |
| `--surface-frost` | `#E1E8EC` | 浅霜底色，极小面积使用 |
| `--accent-brass` | `#A89778` | 香槟淡金，呼应音乐盒底座与细线条 |
| `--accent-wax` | `#7A2E52` | 低饱和度紫红/暗酒红参考值，呼应定稿手办斗篷与落款印章，仅作极小面积点缀 |

### 主题隔离（不可破坏）

- `christmas-app/index.html` 与样式表**不得读取主站的 `localStorage.theme`**，**不得自动挂载 `.dark` 类**，`<html>` 与 `<meta name="theme-color">` 固定为浅色纸感配置。
- 本工程不定义 `.dark` 色彩令牌块；`color-scheme` 固定为 `light`。Tailwind 的 `dark:` 变体仅作为部分 shadcn 生成代码的兼容保留，运行时永不触发。
- `christmas-app` 中所有 `localStorage` 键名**必须带 `christmas:` 前缀**，统一经由 `src/services/dataService.ts` 的 `STORAGE_KEYS` 读写：
  - `christmas:wishes`：愿望勾选状态映射（`WishCompletionMap`）。
  - `christmas:audio`：音频偏好设置（总开关 `enabled`、八音盒音量 `musicBoxVolume`、雪风音量 `snowWindVolume`、壁炉音量 `fireplaceVolume`，音量取值范围 `0` 到 `1`）。

## 3. 字体与排版

- **中文标题与信笺正文**：`Noto Serif SC`（`--font-serif`），仅规划 `400` 与 `600` 字重；上线前必须按实际文案做字符子集裁剪（subset），避免整包字体拖慢首屏。
- **英文展示标题与日期数字**：`Instrument Serif` 或 `Cormorant Garamond`（`--font-display`），用于大号英文标题与日期编号。
- **界面按钮、清单与常规说明**：系统默认无衬线字体（`--font-sans`），不额外引入 Geist Sans 等全局界面字体。
- **等宽字体 `Geist Mono`**（`--font-mono`）：**仅限指令输入面板使用**，不扩散到信笺、标题、按钮或普通正文。
- **构图与对齐**：
  - 仅第一幕封面允许居中构图。
  - 信笺正文与说明文字统一左对齐，单行宽度约 **28 至 34 个汉字**（可通过 `max-width` 约 `30em` 控制）。

## 4. 反模板化禁令

- 禁止在标题中强行把单个词语改为斜体或变色。
- 禁止在标题上方堆叠全大写英文小标签（eyebrow / kicker）。
- 禁止使用中点（`·`）拼接装饰性元信息（如“日期 · 地点 · 编号”写法）；日期与编号用留白、`indexLabel` 或 `1px` 细线区隔。
- 禁止给每个卡片默认添加悬停上浮位移（hover translate / lift）。需要反馈时使用 `1px` 细线或墨色深浅变化。
- 图标统一使用 **`Lucide`**（`lucide-react`），线宽统一为 **`strokeWidth={1.5}`**（`1.5px`），不混用其他图标集或 emoji 图标。

## 5. 三维模型布光与材质规范（供后续阶段参考）

- **定稿模型设定**：卡通比例手办，暖金盘发与小皇冠、紫红立领斗篷、深孔雀蓝丝绒长裙、浅冰蓝手套、暖木色带发条圆柱底座。
- **材质**：采用哑光至半哑光质感（高 roughness、低 metalness，避免油亮塑料反光与过强高光），丝绒与布料部分弱化镜面反射。
- **布光**：偏暖主光（模拟室内暖灯/烛光色温），配合弱灰蓝色轮廓补光（呼应 `--accent-frost`），底座与地面使用柔和接触阴影（软阴影或接触阴影贴图），环境光保持克制，保证纸画册背景上的轮廓清晰干净。
- **性能与交互**：打开任意底部抽屉时**暂停模型旋转并降低渲染负载**（暂停无意义的每帧 `requestAnimationFrame` 更新或降为低帧率渲染，保留交互恢复能力）；模型加载失败或低端设备可降级到 `src/scene/` 中的 2.5D 视差兜底。

## 6. 移动端专项约束

- **软键盘遮挡**：记忆问答抽屉后续需专项真机测试并适配手机端软键盘弹出遮挡问题。当前 `src/components/ui/drawer.tsx`（shadcn `base-nova` 生成）底层为 `@base-ui/react/drawer`，默认**未接入** `Drawer.VirtualKeyboardProvider`（该导出在 `@base-ui/react` 中已存在）；接入时必须验证输入框不被键盘遮挡、列表可滚动、关闭抽屉后视口高度恢复。
- **吹气检测兜底**：吹气检测（麦克风）必须保留**同等权重的点击兜底**入口（不允许只藏在小字里），并兼容微信等内置浏览器的限制（权限拒绝、无 `getUserMedia` 或音频会话被抢占时不报错、不阻塞主流程，提示语读取 `siteConfig.json` 的 `compatibilityNotice`）。

## 7. shadcn/ui（Base UI 版）与开源组件生态

- 当前 `components.json`：`style: "base-nova"`（`base: base`），全局样式入口 `src/styles/index.css`，图标库 `lucide`。
- 抽屉底层必须继续使用 **`@base-ui/react/drawer`**（已安装 `@base-ui/react`），**严禁安装或改用已停止维护的 `Vaul`**。
- 抽屉、信笺、卡片优先用 `bg-surface`、`border-rule`、`text-ink` 重写默认外观，弱化默认组件的厚重圆角与阴影。

### 已配置的注册表命名空间（本轮仅配置，不批量安装业务组件）

| 命名空间 | URL 模板 | 允许用途与限制 |
| --- | --- | --- |
| `@coss` | `https://coss.com/ui/r/{name}.json` | `cosscom/ui`，本身基于 `@base-ui/react` + Tailwind v4。仅按需添加常规控件（input、field、button、checkbox 等）。**禁止**运行 `@coss/style` 或 `@coss/ui` 全量预设（会覆盖本工程的字体与纸感色彩令牌）。安装单个组件后检查其自动写入的 `cssVars`（含 `dark:` 值）与 `--info`/`--success` 等扩展变量，确保只作用于本组件且不改变全局纸感配色。 |
| `@looseleaf` | `https://kevintngo.github.io/looseleaf/r/{name}.json` | `kevintngo/looseleaf`。注意该库底层是 Radix 且默认主题为手绘风（含 Kevin Sans 字体与 `--ll-*` 令牌）。**后续仅局部用于纸纹纹理与印章**（候选条目如 `ink-paper-textures`、`ink-grain-textures`、`stamp`、`seal`、`annotate`），挑选纯 SVG/纹理片段局部引入；**不要**全量应用它的全局主题或 `InkProvider`，也不要引入 Radix 抽屉替换 Base UI。 |
| `@motion-primitives` | `https://motion-primitives.com/c/{name}.json` | 后续用于文字逐行显现（如 `text-effect`）与柔和转场（如 `transition-panel`）。动画时长与位移保持克制，遵守 `prefers-reduced-motion`。 |
| `@magicui` | `https://magicui.design/r/{name}` | 后续仅允许选用 `blur-fade` 等柔和显隐组件（安装时留意其引入的动画依赖）；**禁用流光边框（shiny/shimmer border）与粒子网格（particles / grid pattern）类组件**。 |

安装任何第三方组件前先执行 `npx shadcn@latest view <namespace>/<name>`（在 `christmas-app/` 目录下）检查依赖与写入文件，确认不会带入 Vaul、全局字体覆盖或违规动效。

### shadcn MCP（可选建议，本轮未自动改写客户端配置）

如需在编辑器客户端中为 AI 启用 shadcn 官方 MCP Server，在 `christmas-app/` 目录下运行 `npx shadcn@latest mcp init` 交互生成客户端配置，确保其工作目录指向 `christmas-app/`（读取 `base-nova` 与上述 `registries`），不要指向仓库根目录的主站工程。

## 8. 口令与数据约定

- 触发口令集中维护在 `src/data/siteConfig.json` 的 `passphrases` 数组（初始为 `["1225", "/christmas"]`，校验时大小写不敏感），修改口令只改这一处数据源。
- 文案与内容数据均放在 `src/data/*.json`，通过 `src/services/dataService.ts` 异步读取；本地匹配问答逻辑在 `src/services/qaMatcher.ts`，纯前端运行，不上传任何输入内容。
