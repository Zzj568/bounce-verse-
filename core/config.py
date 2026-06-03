from typing import Final


# 品牌图片轮播动画速度，单位为秒。数值越小，移动速度越快。
BRAND_CAROUSEL_SPEED_SECONDS: Final[dict[str, float]] = {
    "default": 30,
    "slow": 36,
    "fast": 16,
}

# 控制图片轮播卡片是否显示蓝色边框。
BRAND_CAROUSEL_IMAGE_BLUE_BORDER_ENABLED: Final[bool] = False

# 合作伙伴 Logo 滚动展示的尺寸缩放系数。1.0 保持默认尺寸。
PARTNER_MARQUEE_LOGO_SIZE_SCALE: Final[float] = 1.5

# 顶部导航容器尺寸，单位为像素。保持紧凑布局，给语言切换与联系按钮预留空间。
SITE_HEADER_SIZE_CONFIG: Final[dict[str, dict[str, int]]] = {
    "desktop": {
        "top": 18,
        "side": 24,
        "minHeight": 76,
        "gap": 20,
        "paddingY": 8,
        "paddingXStart": 18,
        "paddingXEnd": 14,
        "brandColumnMin": 132,
        "accountColumnMin": 304,
        "brandWidth": 118,
        "brandHeight": 60,
        "contactWidth": 174,
        "contactHeight": 50,
        "contactRadius": 16,
        "contactFontSize": 14,
    },
    "tablet": {
        "top": 10,
        "side": 10,
        "minHeight": 62,
        "gap": 10,
        "paddingY": 8,
        "paddingXStart": 10,
        "paddingXEnd": 10,
        "brandColumnMin": 90,
        "accountColumnMin": 220,
        "brandWidth": 90,
        "brandHeight": 54,
        "contactWidth": 132,
        "contactHeight": 40,
        "contactRadius": 14,
        "contactFontSize": 12,
    },
    "phone": {
        "top": 8,
        "side": 10,
        "minHeight": 58,
        "gap": 8,
        "paddingY": 8,
        "paddingXStart": 8,
        "paddingXEnd": 8,
        "brandColumnMin": 78,
        "accountColumnMin": 198,
        "brandWidth": 78,
        "brandHeight": 48,
        "contactWidth": 118,
        "contactHeight": 38,
        "contactRadius": 12,
        "contactFontSize": 12,
    },
}

# 前端使用的网站品牌基础配置。
BRAND_CONFIG: Final[dict[str, object]] = {
    "name": "BounceVerse",
    "logo": {
        "src": "/static/images/brand/bounceverse-logo.png",
        "alt": "Bounce Verse",
    },
}


def get_public_config() -> dict[str, object]:
    """返回前端调用的公共配置。"""
    return {
        "brand": BRAND_CONFIG,
        "brandCarousel": {
            "speedSeconds": BRAND_CAROUSEL_SPEED_SECONDS,
            "imageBlueBorderEnabled": BRAND_CAROUSEL_IMAGE_BLUE_BORDER_ENABLED,
        },
        "partnerMarquee": {
            "logoSizeScale": PARTNER_MARQUEE_LOGO_SIZE_SCALE,
        },
        "siteHeader": {
            "size": SITE_HEADER_SIZE_CONFIG,
        },
    }
