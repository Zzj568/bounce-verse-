### 项目目录

```python
fastapi_demo/
├── main.py               # 项目入口（挂载所有模块）
├── static/               # ✅ 静态文件（图片/CSS/JS）
│   ├── css/
│   ├── js/
│   └── images/
├── templates/            # ✅ 静态模板（HTML文件）
│   └── index.html
├── core/                 # ✅ 核心配置
│   ├── config.py         # 全局配置
│   └── exceptions.py     # 全局异常处理
└── apirouters/           # ✅ APIRouter 子路由（所有接口）
    ├── __init__.py
    ├── user.py           # 用户模块子路由
    ├── item.py           # 商品模块子路由
    └── router.py         # 子路由总汇总
```

### 快速开始

```python
app = FastAPI(title="Bounce Verse AI门户")
app.mount("/static", StaticFiles(directory=BASE_DIR / "static"), name="static")

@app.get("/favicon.ico", include_in_schema=False)
async def favicon() -> FileResponse:
    return FileResponse(BASE_DIR / "static" / "favicon.ico", media_type="image/x-icon")

@app.get("/")
@app.get("/index.html")
async def index() -> FileResponse:
    return FileResponse(BASE_DIR / "template" / "index.html")

@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}
```

**命令行执行启动服务器**

```python
uv run main.py
```




