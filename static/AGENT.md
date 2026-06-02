### static 目录约定

`static` 目录只放浏览器可直接访问的静态资源。FastAPI 已经把本目录挂载到 `/static`，所以页面、CSS、JS 和后端配置里都使用 `/static/...` 绝对路径。

```text
static/
├── css/                  # CSS 模块
│   ├── main.css          # 唯一 CSS 入口，只写 @import
│   └── *.css             # 按页面/功能拆分的样式模块
├── js/                   # 原生 ES modules
│   ├── main.js           # 唯一 JS 入口
│   ├── api/              # API 请求封装
│   ├── config/           # 公共配置应用逻辑
│   ├── modules/          # 页面功能模块
│   └── utils/            # 纯工具函数
├── images/               # 图片资产
│   ├── brand/            # 品牌 Logo、品牌视觉图
│   ├── brand-carousel/   # 品牌轮播当前图片
│   ├── brand-carousel-originals/
│   ├── creator-showcase/
│   └── social-icons/
└── favicon.ico           # 保持在根部，兼容 /favicon.ico 路由
```

### CSS 规则

- `css/main.css` 只负责按顺序 `@import` 模块，不写业务样式。
- 新增样式优先放进现有模块；只有出现新的页面区块或稳定功能边界时才新增 CSS 文件。
- 调整导入顺序前必须确认 cascade 影响，尤其是响应式模块和后置覆盖模块。
- 不在 CSS 中引用旧根路径图片；图片路径统一使用 `/static/images/...`。

### CSS 目录分工

- `css/00-foundation.css`：全局变量、reset、基础排版、页面背景和通用元素默认样式。
- `css/01-header.css`：顶部导航、品牌 Logo、主导航、联系按钮和 Header 焦点态。
- `css/02-hero.css`：首屏 Hero、canvas、控制按钮、装饰形体、首屏指标和滚动提示。
- `css/03-content-services.css`：通用内容区、About、合作品牌跑马灯、Services、Creators 基础区块。
- `css/04-creator-showcase.css`：Top Creators 展示区、创作者卡片、头像、平台数据、推荐视频卡和装饰元素。
- `css/05-brands-video-dialog.css`：Brands 轮播、Video frame、联系区旧版表单基础样式、弹窗/认证相关样式。
- `css/06-responsive-home.css`：主页、Header、Hero、About、Services、Creators、Brands、Footer 等响应式覆盖。
- `css/07-video-showcase.css`：Video Showcase 区块、视频卡片行、缩略图、播放按钮、展示页装饰和响应式规则。
- `css/08-contact-footer.css`：新版 Contact 区块、联系表单、Footer、社交按钮和联系页响应式覆盖。

### JS 规则

- `js/main.js` 是唯一 HTML 入口，页面通过 `<script type="module">` 加载它。
- 模块之间使用相对 `import`，不要引入打包工具或 npm 运行时依赖。
- DOM 功能放在 `js/modules/`，API 请求放在 `js/api/`，配置应用放在 `js/config/`，纯函数放在 `js/utils/`。
- 保持公开诊断变量 `window.__bounceVerseFrames` 和 `window.__bounceVerseStatus` 可用，方便 QA 检查 Hero canvas 是否运行。

### JS 目录分工

- `js/main.js`：页面启动入口，查找 DOM 节点，初始化跑马灯、联系表单、Hero canvas，并加载公共配置。
- `js/api/public-config.js`：只负责请求 `/api/config`，保留 `fetch` 和 `XMLHttpRequest` fallback。
- `js/config/apply-config.js`：应用后端公共配置，包括品牌 Logo、Header 尺寸、品牌轮播速度/边框和合作品牌跑马灯配置。
- `js/modules/hero-canvas.js`：Hero canvas 的渲染、指针交互、滚动联动、全屏按钮和运行状态诊断。
- `js/modules/partner-marquee.js`：合作品牌跑马灯克隆、尺寸 preset 和响应式尺寸更新。
- `js/modules/contact-form.js`：联系表单提交拦截、成功提示和表单重置。
- `js/utils/math.js`：纯数学/规范化工具，例如 `clamp`、`lerp`、时长/比例/像素值校验。

### 图片和路径

- 新图片按用途放进 `images/` 子目录，不要再把图片直接放在 `static` 根部，`favicon.ico` 除外。
- HTML、Python 配置和 QA 脚本里的图片路径都使用 `/static/images/...` 或对应的本地路径。
- 移动图片后同步检查 `template/index.html`、`core/config.py` 和 `qa/` 里的引用。

### 验证

- 修改 Python 后运行 `python -m compileall main.py core apirouters`。
- 修改静态入口后启动服务，确认 `/static/css/main.css` 和 `/static/js/main.js` 返回 200。
- 用浏览器检查桌面和移动视口：Hero canvas 非空、Header 不错位、轮播和联系表单仍可用。
