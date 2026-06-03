# 项目协作说明

本项目是 BounceVerse 门户页原型：后端使用 FastAPI，前端使用 React + Vite，视觉资源和 CSS 仍统一放在 `static/` 下。修改时优先维护 React 版本，legacy 静态页仅作为兜底保留。

## 当前项目结构

```text
.
├── main.py                     # FastAPI 入口，挂载静态资源并托管前端构建产物
├── requirements.txt            # Python 依赖
├── core/
│   ├── config.py               # 前端可读取的公共配置
│   └── exceptions.py           # 后端异常处理预留
├── frontend/
│   ├── package.json            # React/Vite 脚本
│   ├── vite.config.ts          # Vite 配置，开发环境代理 /api 和 /static
│   └── src/
│       ├── App.tsx             # 页面区块组合入口
│       ├── components/         # Header、Hero、Footer、页面区块组件
│       ├── hooks/              # 公共配置加载与 CSS 变量应用
│       ├── lib/                # Hero canvas 与数学工具
│       └── types.ts            # 前端配置类型
├── static/
│   ├── css/                    # 共享样式，React 和 legacy 页面都使用
│   ├── js/                     # legacy 原生 JS 模块
│   ├── images/                 # 品牌、轮播、创作者、社交图标
│   ├── media/                  # 视频与产品媒体
│   └── favicon.ico
├── template/
│   └── index.html              # legacy 静态兜底页
└── qa/                         # 视觉 QA 截图和辅助脚本
```

## 运行方式

后端服务：

```powershell
python -m pip install -r requirements.txt
python main.py
```

后端默认监听 `http://127.0.0.1:8888`，提供：

- `/`：优先返回 `frontend/dist/index.html`，不存在时返回 `template/index.html`
- `/static/...`：静态资源
- `/assets/...`：Vite 构建产物资源
- `/health`：健康检查
- `/api/config`：前端公共配置

前端开发：

```powershell
cd frontend
npm install
npm run dev
```

Vite 默认监听 `http://127.0.0.1:5173`，并把 `/api`、`/health`、`/favicon.ico`、`/static` 代理到 FastAPI。开发 React 页面时通常需要同时启动后端。

生产构建：

```powershell
cd frontend
npm run build
cd ..
python main.py
```

构建后 FastAPI 会直接托管 `frontend/dist`。

## 修改原则

- 优先改 `frontend/src` 中的 React 组件；只有处理 legacy 兜底页时才改 `template/index.html` 和 `static/js`。
- CSS 统一维护在 `static/css`，`frontend/src/main.tsx` 会直接导入 `static/css/main.css`。
- `static/css/main.css` 只负责按顺序 `@import` CSS 模块，不写业务样式。
- 新样式优先放进现有 CSS 模块；只有出现新的页面区块或稳定功能边界时才新增 CSS 文件。
- 图片、视频路径统一使用 `/static/images/...` 或 `/static/media/...`，不要把新资源直接放到 `static` 根目录，`favicon.ico` 除外。
- 公共可调参数优先放在 `core/config.py`，再通过 `/api/config` 给 `usePublicConfig` 使用。
- Header 尺寸、品牌轮播速度、品牌图边框、合作伙伴跑马灯尺寸等配置已经走后端公共配置，不要在多个地方重复硬编码。
- 代码和文档统一使用 UTF-8。当前仓库里有少量历史乱码内容，修改相关文件时顺手修正为正常中文或英文。

## 前端约定

- `App.tsx` 只组合页面结构，具体内容放到组件中。
- `PageSections.tsx` 承载 About、Partners、Services、Creators、TopCreators、Brands、VideoShowcase、Contact 等区块。
- `Hero.tsx` 只负责 DOM/React 壳层，canvas 交互逻辑放在 `frontend/src/lib/heroCanvas.js`。
- `usePublicConfig.ts` 负责拉取 `/api/config`，并把配置转换为 CSS 变量或组件状态。
- 保持组件简洁，避免把复杂动画、尺寸计算和配置解析直接塞进 JSX。
- 修改响应式布局后至少检查桌面、390px 手机宽度和 320px 极窄宽度。

## CSS 模块分工

- `00-foundation.css`：全局变量、reset、基础排版、页面背景和通用元素。
- `01-header.css`：顶部导航、Logo、主导航、联系按钮和 Header 状态。
- `02-hero.css`：首屏 Hero、canvas、控制按钮、装饰形体和指标面板。
- `03-content-services.css`：About、合作品牌跑马灯、Services、Creators 基础区块。
- `04-creator-showcase.css`：Top Creators 展示、创作者卡片、推荐视频卡和装饰元素。
- `05-brands-video-dialog.css`：Brands 轮播、旧版 video/dialog/contact 基础样式。
- `06-responsive-home.css`：主页与主要区块的响应式覆盖。
- `07-video-showcase.css`：Video Showcase 区块、视频卡片行、播放按钮和响应式规则。
- `08-contact-footer.css`：Contact 区块、联系表单、Footer、社交按钮和响应式规则。

## 验证清单

修改 Python 后运行：

```powershell
python -m compileall main.py core apirouters
```

修改 React、TypeScript 或 CSS 后运行：

```powershell
cd frontend
npm run build
```

涉及页面视觉或交互时，启动服务并检查：

- `/health` 返回 `{"status":"ok"}`
- `/api/config` 返回品牌、轮播、Header 和跑马灯配置
- 首页首屏 canvas 非空，重置和全屏按钮可用
- Header 在桌面和手机宽度下不遮挡、不溢出
- Brands 轮播、Video Showcase、Contact 表单仍可见且布局稳定
- 新增或替换图片资源能在 `/static/...` 路径正常访问

## Git 与安全

- 不提交真实 API key、令牌、个人隐私数据或生产密钥。
- 不主动执行 `rm -rf`、`git reset --hard`、数据库删除等危险操作。
- 工作区可能已有用户改动；修改前先看 `git status --short`，不要回退无关改动。
- 文档或样式小改可以只做对应验证；涉及构建链或入口逻辑时必须跑完整构建。
