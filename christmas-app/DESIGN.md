# DESIGN.md — 圣诞音乐盒子页面设计规范

本文档是 `christmas-app/`（线上固定路径 `https://locat1on.github.io/christmas/`）的视觉、交互、组件生态与数据隔离契约。后续实现页面、抽屉、动效与三维场景时必须先遵守本文件；与第三方组件库默认样式冲突时，以本文件为准。

## 1. 总体定位

- 风格：**浅色纸感画册风格**，主题为“放置着卡通微缩手办的纸感音乐盒”。
- 气质：安静克制、留白充足。以纸色块面、对齐与留白组织层次，不使用静止四边矩形框、分割线或厚重投影与玻璃拟态。
- 避免：高饱和度红绿撞色、暗黑科技风与大面积毛玻璃堆叠。
- 内容边界：定稿前只使用非隐私占位数据；不写入真实照片、真实姓名、私人留言或受版权保护的影视原曲。

## 2. 语义色彩变量

以下变量定义于 `src/styles/index.css` 的 `:root`，并通过 Tailwind CSS v4 `@theme inline` 映射为原子类（如 `bg-paper`、`bg-surface`、`bg-surface-warm`、`text-ink`、`text-ink-muted`、`text-accent-teal`）。全站默认背景为 `#F6F2EA`（`--paper`），默认正文为 `#23201C`（`--ink`）。

| 变量 | 值 | 用途 |
| --- | --- | --- |
| `--paper` | `#F6F2EA` | 主背景，暖米白纸色；抽屉内用于提问气泡与悬浮输入容器 |
| `--surface` | `#EFEAE0` | 次级表面色，底部抽屉纸面 |
| `--surface-warm` | `#EAE3D6` | 暖燕麦色控件填充（次级按钮、米纸底上的低对比实色块），对应暖纸设计系统的 oat/sand 层级 |
| `--rule` | `#DDD5C7` | 极浅暖灰纸纹参考色（仅用于个别功能性底线或兼容默认变量，不作为常规卡片边框与分割线） |
| `--ink` | `#23201C` | 主墨色，标题与正文 |
| `--ink-muted` | `#6D665D` | 次级墨色，日期编号与辅助说明 |
| `--accent-frost` | `#586F7E` | 冰雾灰蓝，主点缀色 |
| `--accent-teal` | `#264C5E` | 深孔雀蓝参考值，呼应定稿卡通手办礼服 |
| `--surface-frost` | `#E1E8EC` | 浅霜底色，极小面积使用 |
| `--accent-brass` | `#A89778` | 香槟淡金，呼应音乐盒底座与细线条 |
| `--accent-wax` | `#7A2E52` | 低饱和度紫红/暗酒红参考值，呼应定稿手办斗篷与落款印章，仅作极小面积点缀 |

圣诞树纸艺插画（`src/scene/ChristmasTreeArtwork.tsx`）内部另使用一组低饱和松绿纸层色（`#26493D`、`#305B4C`、`#3C6B5A`、`#4A7D68`）与暖木底座色（`#B9976B`、`#DCC6A2`），仅作用于该 SVG 插画本体，不作为界面容器或按钮底色；避免高饱和红绿撞色。

### 主题隔离（不可破坏）

- `christmas-app/index.html` 与样式表**不得读取主站的 `localStorage.theme`**，**不得自动挂载 `.dark` 类**，`<html>` 与 `<meta name="theme-color">` 固定为浅色纸感配置。
- 本工程不定义 `.dark` 色彩令牌块；`color-scheme` 固定为 `light`。Tailwind 的 `dark:` 变体仅作为部分 shadcn 生成代码的兼容保留，运行时永不触发。
- `christmas-app` 中所有 `localStorage` 键名**必须带 `christmas:` 前缀**，统一经由 `src/services/dataService.ts` 的 `STORAGE_KEYS` 读写：
  - `christmas:melody`：当前选中的八音盒旋律 ID（对应 `src/audio/melodies.ts` 中的曲目）。
  - `christmas:treeWishes`：挂在圣诞树上的心愿列表（`HungWish[]`，最多 `MAX_TREE_WISHES = 10` 颗）。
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
- 禁止使用中点（`·`）拼接装饰性元信息（如“日期 · 地点 · 编号”写法）；日期与编号用留白与 `indexLabel` 区隔。
- 禁止给每个卡片默认添加悬停上浮位移（hover translate / lift）。需要反馈时使用柔和底色或墨色深浅变化。
- 图标统一使用 **`Lucide`**（`lucide-react`），线宽统一为 **`strokeWidth={1.5}`**（`1.5px`），不混用其他图标集或 emoji 图标。

### 去边框与层级组织原则（强制）

1. **禁止静止四边框与分割线**：卡片、抽屉、弹窗、按钮、标签、提示条、列表项、图片容器与占位虚线框均不得默认添加 `border`、`border-t/b` 四边闭合框、`ring` 外框、`divide-y/divide-x` 或 `border-dashed` 装饰框；底部导航、抽屉头部、表单底部与清单行之间依靠留白与间距分隔。控件采用柔和圆角的实色块面（文字按钮 `rounded-[10px]`）或正圆形纯图标按钮（`rounded-full`），避免尖锐直角方框，也**不再满铺药丸胶囊**。
2. **层级靠纸面阶梯与对齐**：信息分组与控件层级依靠三级纸色阶梯（`--paper` 画布 → `--surface` 抽屉纸面 → `--surface-warm` 燕麦色控件填充）配合左对齐、留白节奏与字号字重层级，而不是给每组内容画框。纸面越深一级代表越靠近交互控件，不使用冷灰或偏蓝的盒底充当常规容器。
3. **输入区**：独立文本输入（如「许愿」抽屉的心愿输入框）保留极细单侧底边线（`border-b border-rule`）并在 `focus` 时加深至 `--accent-frost`，不为输入框单独再套一层四边框或胶囊框。
4. **浮层柔和环境影**：只有悬浮提示（`Toaster`）、模态口令弹窗，以及浮于滚动问答内容之上的问答输入组合容器可使用低透明、大扩散半径的环境阴影与实色底面区分层级；主按钮、普通卡片、次级按钮与抽屉保持扁平无彩色投影。
5. **造型母题「纸面层级与圆角阶」与装饰克制**：
   - 文字主/次按钮统一 `rounded-[10px]`（参考 Claude 暖纸体系的 `md`/`lg` 控件圆角，扁平实色填充、悬停仅改底色），吹气与点击兜底按钮保持同等尺寸与填充权重。
   - `rounded-full` 正圆仅用于纯图标按钮（抽屉关闭键、曲匣播放/暂停键）、开关轨道与心愿列表色点；不作为文字按钮或预设心愿标签的默认外形（预设心愿标签统一 `rounded-[10px]`）。
   - 折角纸页（`.paper-letter`）**仅允许用于仪式短笺信纸这一处装饰重点**，严禁把折角、切角或同类剪纸装饰复制到按钮、标签、卡片、列表或照片上。
   - `MusicBoxStage` 默认态为以人物为绝对主角的高拱形纸雕音乐盒舞台（`viewBox="0 0 360 360"`）：三层实色暖纸拱框叠出纸厚（无描边圆环），拱窗内有冷霜/暖金双层光晕（点亮时平滑过渡）、远处松影与城堡尖顶纸剪影、细绳吊饰金星与纸雪花、罩内轻雪；木纹发条圆柱底座与黄铜包边承托整座舞台，右侧发条钥匙随发条触发轻微摆动。艾莎加冕礼服女孩立绘（`src/assets/elsa-figure-d2.webp` 透明插画，高立领酒红披风配钴蓝胸针、黑金刺绣上衣、松石蓝花纹手套与深蓝长裙，碎刘海白金盘发与小金冠，五官参照真人照片校准）大幅立于舞台中央偏左并望向右侧圣诞树，点亮后随 `.animate-doll-sway` 以裙摆接地点为圆心轻微摆动；右侧四层剪纸圣诞树尺寸次于人物，承载暖金灯串、圣诞彩球与访客心愿球（`WISH_ORNAMENT_COLORS`）。所有动效均为 CSS 动画，受 `animation-play-state` 与 `prefers-reduced-motion` 控制，打开抽屉时暂停。
   - 舞台在各幕的显示宽度以人物脸部清晰可读为底线：Intro 封面直接展示暖光人物舞台（`w-[min(84vw,328px)]`），Ritual 未点亮 `w-[min(86vw,336px)]`、点亮后不低于 `w-[min(80vw,300px)]`，Hub 主舞台 `w-[min(86vw,336px)]`；心愿挂饰球的动态叠加仍在「许愿」抽屉（`w-56` 预览）与 Hub 主舞台同步显示。
6. **键盘可达性不妥协**：去除静止边框不等于去除焦点反馈。按钮、输入框、开关与滑块必须保留清晰的 `focus-visible` 状态（柔和底色变化、底线加深或克制的焦点外晕 `focus-visible:ring-2`），严禁裸用无替代样式的 `outline-none`。滑块滑轨/滑块与开关轨道等功能性控件自身的轮廓线属于控件本体，予以保留。

## 5. 三维模型布光与材质规范（供后续阶段参考）

- **定稿模型设定**：卡通比例手办，暖金盘发与小皇冠、紫红立领斗篷、深孔雀蓝丝绒长裙、浅冰蓝手套、暖木色带发条圆柱底座。
- **材质**：采用哑光至半哑光质感（高 roughness、低 metalness，避免油亮塑料反光与过强高光），丝绒与布料部分弱化镜面反射。
- **布光**：偏暖主光（模拟室内暖灯/烛光色温），配合弱灰蓝色轮廓补光（呼应 `--accent-frost`），底座与地面使用柔和接触阴影（软阴影或接触阴影贴图），环境光保持克制，保证纸画册背景上的轮廓清晰干净。
- **性能与交互**：打开任意底部抽屉时**暂停模型旋转并降低渲染负载**（暂停无意义的每帧 `requestAnimationFrame` 更新或降为低帧率渲染，保留交互恢复能力）；模型加载失败或低端设备可降级到 `src/scene/` 中的 2.5D 视差兜底。

## 6. 移动端专项约束

- **软键盘遮挡**：`DrawerShell` 支持 `keyboardAware` 属性，接入 `@base-ui/react/drawer` 的 `Drawer.VirtualKeyboardProvider`（当前「许愿」抽屉已开启）；含输入框的抽屉须验证输入框不被软键盘遮挡、列表可滚动、关闭抽屉后视口高度恢复。
- **吹气检测兜底**：吹气检测（麦克风）必须保留**同等权重的点击兜底**入口（不允许只藏在小字里），当前采用本地引入的 React Bits `HoldButton`（`src/components/ui/hold-button.tsx`）：与麦克风按钮同为 `h-12`（48px）、同宽 `flex-1`、同底色 `bg-surface-warm`（`#EAE3D6`）与 `rounded-[10px]`；轻点立即点亮、按住约 0.8 秒随深孔雀蓝填充点亮，键盘 Enter/Space 亦可触发，保留 `focus-visible` 外晕。兼容微信等内置浏览器的限制（权限拒绝、无 `getUserMedia` 或音频会话被抢占时不报错、不阻塞主流程，提示语读取 `siteConfig.json` 的 `compatibilityNotice`）。

## 7. shadcn/ui（Base UI 版）与开源组件生态

- 当前 `components.json`：`style: "base-nova"`（`base: base`），全局样式入口 `src/styles/index.css`，图标库 `lucide`。
- 抽屉底层必须继续使用 **`@base-ui/react/drawer`**（已安装 `@base-ui/react`），**严禁安装或改用已停止维护的 `Vaul`**。
- 抽屉、信笺、卡片优先用 `bg-surface`、`bg-paper`、`bg-surface-warm`、`text-ink` 与留白重写默认外观，去掉默认 `border` 分割线、四边描边与厚重圆角阴影，并保留克制的 `focus-visible` 反馈。
- **React Bits 组件的引入方式**：按需将源码从官方 registry（`https://reactbits.dev/r/<Name>-TS-TW`）复制进 `src/components/ui/` 并适配纸感配色与中文无障碍文案，不整库安装。当前已引入两个零 npm 依赖组件（MIT + Commons Clause）：`click-spark.tsx`（`shape="star"`，香槟金/暖金星点，包裹仪式页与「圣诞签」抽签卡片）与 `hold-button.tsx`（已去除自带 inset 描边阴影与英文提示，`--hb-shadow: none`）。后续若引入依赖 `motion` 的组件，须先确认再安装依赖；`@hugeicons/*` 图标依赖一律改写为现有 `lucide-react`（`strokeWidth={1.5}`）。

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
- 文案与内容数据均放在 `src/data/*.json`（当前为 `siteConfig.json` 与 `fortunes.json`），通过 `src/services/dataService.ts` 异步读取；全部内容在前端本地运行，不上传任何用户输入。原先依赖页面拥有者撰写私人材料的「时间轴」「记忆问答」抽屉及 `qaMatcher.ts` 已移除。
- **零写信负担的仪式短笺**：`siteConfig.json` 的 `letterParagraphs` 预置为**一句现成的非隐私圣诞祝福**（页面拥有者无需撰写长信，想个性化时只需替换这一条字符串），`handwrittenTargets` 保持数组首项画圈、次项画线的对应关系（当前 `["圣诞快乐", "暖光"]`）。流程简化为「吹气/点击点亮圣诞树 → 直接展开折角祝福笺并展示 `翻阅画册` 按钮」。
- **Hub 底部四个抽屉（`DrawerKey = 'music' | 'fortune' | 'wishes' | 'sound'`）**：全部为打开即可玩、无需写材料的成品体验：
  - **曲匣（`MusicDrawer`）**：`src/audio/melodies.ts` 内置 4 段原创八音盒旋律（纯五声/自然音阶 Web Audio 梳齿合成），点选即切歌并自动开启播放，旋律 ID 持久化在 `christmas:melody`；下方 8 颗手弹梳齿（C5–C6）通过独立 `chimeGain` 通道试听单音，不受背景循环静音影响。
  - **圣诞签（`FortuneDrawer`）**：从 `src/data/fortunes.json`（公有领域咏雪诗句 + 原创冬日寄语）随机抽取，`再抽一张` 避开当前项，支持一键复制寄语到剪贴板；不持久化抽签结果。
  - **许愿（`WishTreeDrawer`）**：8 个一键预设心愿 + 可选自定义输入（最多 14 字，底线输入框），挂上的心愿球持久化在 `christmas:treeWishes`（上限 10 颗），可单颗「摘下」；主界面圣诞树与抽屉内预览树实时同步显示。
  - **声音（`SoundDrawer`）**：八音盒、雪风、壁炉三轨音量与总开关混音面板，偏好持久化在 `christmas:audio`。
