from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles

from core.config import get_public_config


BASE_DIR = Path(__file__).resolve().parent
FRONTEND_DIST_DIR = BASE_DIR / "frontend" / "dist"
FRONTEND_ASSETS_DIR = FRONTEND_DIST_DIR / "assets"
LEGACY_TEMPLATE_PATH = BASE_DIR / "template" / "index.html"
REACT_INDEX_PATH = FRONTEND_DIST_DIR / "index.html"

app = FastAPI(title="Bounce Verse AI门户")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)
app.mount("/static", StaticFiles(directory=BASE_DIR / "static"), name="static")
app.mount(
    "/assets",
    StaticFiles(directory=FRONTEND_ASSETS_DIR, check_dir=False),
    name="frontend-assets",
)


@app.get("/favicon.ico", include_in_schema=False)
async def favicon() -> FileResponse:
    return FileResponse(BASE_DIR / "static" / "favicon.ico", media_type="image/x-icon")


@app.get("/")
@app.get("/index.html")
async def index() -> FileResponse:
    if REACT_INDEX_PATH.exists():
        return FileResponse(REACT_INDEX_PATH)

    return FileResponse(LEGACY_TEMPLATE_PATH)


@app.get("/videos")
@app.get("/videos.html")
async def videos() -> RedirectResponse:
    return RedirectResponse(url="/#videos", status_code=302)


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/config")
async def public_config() -> dict[str, object]:
    return get_public_config()


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8888)
