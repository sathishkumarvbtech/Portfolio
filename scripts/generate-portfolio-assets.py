#!/usr/bin/env python3
"""
Generate high-DPI project preview videos (desktop 720p + mobile + WebP posters),
sync transparent portrait assets, and build the Open Graph banner with crisp
TrueType typography strictly grounded in Sathishkumar V's resume.
"""

import os
import math
import subprocess
import numpy as np
import cv2
import imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont

ROOT = "/var/www/html/portfolio"
PUBLIC = os.path.join(ROOT, "public")
PROJECTS_DIR = os.path.join(PUBLIC, "projects")
os.makedirs(PROJECTS_DIR, exist_ok=True)

FONT_SANS_BOLD = "/usr/share/fonts/truetype/ubuntu/Ubuntu-B.ttf"
FONT_SANS_MED = "/usr/share/fonts/truetype/ubuntu/Ubuntu-M.ttf"
FONT_SANS_REG = "/usr/share/fonts/truetype/ubuntu/Ubuntu-R.ttf"
FONT_MONO = "/usr/share/fonts/truetype/ubuntu/UbuntuMono-R.ttf"
FONT_MONO_BOLD = "/usr/share/fonts/truetype/ubuntu/UbuntuMono-B.ttf"
FONT_SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"


def load_font(path, size):
    try:
        return ImageFont.truetype(path, size)
    except Exception:
        return ImageFont.load_default(size=size)


def render_ui_frame(spec, t_norm, w=960, h=540):
    """Render a crisp, high-DPI animated UI frame for a project preview."""
    img = Image.new("RGB", (w, h), (10, 11, 15))
    draw = ImageDraw.Draw(img)

    # Background + subtle radial blazer-blue studio glow
    draw.rectangle([(0, 0), (w, h)], fill=(10, 11, 15))
    for r in range(280, 20, -24):
        alpha_step = int(18 * (1 - r / 280))
        c = (10 + int(alpha_step * 0.4), 11 + int(alpha_step * 0.8), 15 + int(alpha_step * 1.8))
        draw.ellipse([w // 2 - r * 2, h // 2 - r, w // 2 + r * 2, h // 2 + r], outline=c, width=20)
    for x in range(0, w, 64):
        draw.line([(x, 0), (x, h)], fill=(18, 22, 32), width=1)
    for y in range(0, h, 64):
        draw.line([(0, y), (w, y)], fill=(18, 22, 32), width=1)

    panel = (17, 20, 27)
    border = (40, 48, 66)
    blue = (132, 175, 229)
    blue_bright = (143, 186, 240)
    blue_deep = (47, 102, 184)
    white = (244, 244, 242)
    dim = (154, 156, 163)

    f_title = load_font(FONT_SANS_BOLD, 20)
    f_sub = load_font(FONT_SANS_REG, 13)
    f_mono = load_font(FONT_MONO, 12)
    f_mono_b = load_font(FONT_MONO_BOLD, 12)
    f_kpi = load_font(FONT_SANS_BOLD, 18)

    pad = 34
    draw.rounded_rectangle((pad, pad, w - pad, h - pad), radius=18, fill=panel, outline=border, width=2)
    draw.line([(pad, pad + 46), (w - pad, pad + 46)], fill=border, width=1)

    for idx, col in enumerate([(154, 156, 163), (92, 98, 112), blue]):
        cx = pad + 22 + idx * 16
        cy = pad + 23
        draw.ellipse([cx - 4, cy - 4, cx + 4, cy + 4], fill=col)

    # URL pill
    draw.rounded_rectangle([w // 2 - 155, pad + 10, w // 2 + 155, pad + 36], radius=13, fill=(10, 11, 15), outline=border, width=1)
    draw.text((w // 2, pad + 23), spec["url"], fill=dim, font=f_mono, anchor="mm")

    # Left sidebar
    side_x = pad + 18
    side_y = pad + 64
    draw.rounded_rectangle([side_x, side_y, side_x + 178, h - pad - 18], radius=12, fill=(12, 14, 20), outline=border, width=1)
    draw.text((side_x + 14, side_y + 18), spec["tag"].upper(), fill=blue, font=f_mono_b)
    for i, item_name in enumerate(spec["nav"]):
        ry = side_y + 50 + i * 40
        active = i == int(t_norm * 5) % 5
        fill_c = (28, 44, 70) if active else (17, 20, 27)
        out_c = blue_deep if active else (28, 32, 42)
        draw.rounded_rectangle([side_x + 12, ry, side_x + 166, ry + 30], radius=8, fill=fill_c, outline=out_c, width=1)
        draw.text((side_x + 22, ry + 15), item_name, fill=white if active else dim, font=f_mono, anchor="lm")

    # Main content
    mx = side_x + 196
    my = side_y
    mw = (w - pad - 18) - mx
    mh = (h - pad - 18) - my

    draw.text((mx + 2, my + 4), spec["title"], fill=white, font=f_title)
    draw.text((mx + 2, my + 30), spec["subtitle"], fill=blue_bright, font=f_sub)

    # 3 metric KPI cards
    card_y = my + 58
    card_w = (mw - 24) // 3
    for i, metric in enumerate(spec["metrics"]):
        cx = mx + i * (card_w + 12)
        draw.rounded_rectangle([cx, card_y, cx + card_w, card_y + 80], radius=12, fill=(12, 14, 20), outline=border, width=1)
        draw.text((cx + 14, card_y + 14), metric[0].upper(), fill=dim, font=f_mono)
        draw.text((cx + 14, card_y + 34), metric[1], fill=white if i != 1 else blue, font=f_kpi)
        prog = 0.55 + 0.35 * math.sin(t_norm * math.tau + i * 1.1)
        draw.rounded_rectangle([cx + 14, card_y + 62, cx + card_w - 14, card_y + 67], radius=3, fill=(26, 30, 40))
        draw.rounded_rectangle([cx + 14, card_y + 62, cx + 14 + int((card_w - 28) * prog), card_y + 67], radius=3, fill=blue)

    # Lower telemetry / UI stage
    stage_y = card_y + 96
    stage_h = mh - 154
    draw.rounded_rectangle([mx, stage_y, mx + mw, stage_y + stage_h], radius=14, fill=(12, 14, 20), outline=border, width=1)

    variant = spec["variant"]
    if variant == "bars":
        n_bars = 14
        bw = (mw - 48) // n_bars
        for b in range(n_bars):
            phase = t_norm * math.tau + b * 0.45
            bh = int((0.28 + 0.58 * (0.5 + 0.5 * math.sin(phase))) * (stage_h - 48))
            bx = mx + 24 + b * bw + 4
            by = stage_y + stage_h - 20 - bh
            col = blue if b % 3 == 0 else ((200, 218, 242) if b % 3 == 1 else blue_deep)
            draw.rounded_rectangle([bx, by, bx + bw - 8, stage_y + stage_h - 20], radius=4, fill=col)
    elif variant == "wave":
        pts = []
        for s in range(44):
            sx = mx + 20 + int(s / 43 * (mw - 40))
            val = math.sin(t_norm * math.tau + s * 0.25) * 0.32 + math.cos(t_norm * math.tau * 2 - s * 0.15) * 0.18
            sy = stage_y + stage_h // 2 + int(val * (stage_h - 48))
            pts.append((sx, sy))
        for k in range(len(pts) - 1):
            draw.line([pts[k], pts[k + 1]], fill=blue, width=3)
        for k in range(0, len(pts), 4):
            px, py = pts[k]
            draw.ellipse([px - 4, py - 4, px + 4, py + 4], fill=white, outline=blue_deep, width=2)
    else:
        cols, rows = 4, 3
        cw = (mw - 48) // cols
        rh = (stage_h - 36) // rows
        pulse_idx = int(t_norm * 12) % (cols * rows)
        for r in range(rows):
            for c in range(cols):
                idx = r * cols + c
                bx = mx + 24 + c * cw + 4
                by = stage_y + 18 + r * rh + 4
                is_hi = idx == pulse_idx or (idx + 5) % 12 == pulse_idx
                draw.rounded_rectangle(
                    [bx, by, bx + cw - 12, by + rh - 10],
                    radius=8,
                    fill=(30, 48, 78) if is_hi else (17, 20, 27),
                    outline=blue if is_hi else border,
                    width=2 if is_hi else 1,
                )
                draw.rounded_rectangle([bx + 12, by + 16, bx + cw - 36, by + 22], radius=3, fill=white if is_hi else dim)

    return np.array(img)


def build_project_videos():
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    specs = [
        {"slug": "work-01", "tag": "LMS Platform", "title": "LMS for My Learn", "subtitle": "Next.js · TanStack Query · MongoDB", "url": "lms.mylearn.app/courses", "variant": "wave", "nav": ["Overview", "Async Modules", "State Sync", "REST APIs", "Progress"], "metrics": [("Modules", "Async"), ("Hydration", "Query"), ("API", "RESTful")]},
        {"slug": "work-02", "tag": "FinTech RBAC", "title": "MyLedger Enterprise", "subtitle": "Admin · Reporting · Employee Tiers", "url": "myledger.app/permissions", "variant": "matrix", "nav": ["Permissions", "Admin Tier", "Reporting", "Validation", "Audit Log"], "metrics": [("Error Cut", "~40%"), ("Forms", "Formik"), ("Schema", "Yup")]},
        {"slug": "work-03", "tag": "Cloud Portal", "title": "Cloudgate Host Solution", "subtitle": "High-Concurrency Next.js Portals", "url": "portal.cloudgate.ae", "variant": "bars", "nav": ["Edge Nodes", "MERN APIs", "Concurrency", "Bundles", "Metrics"], "metrics": [("Render", "Sub-1s"), ("Stack", "MERN"), ("Region", "UAE")]},
        {"slug": "work-04", "tag": "Multi-Tenant", "title": "Cloudrevel RBAC Tiers", "subtitle": "Super Admin · Bank Admin · Merchant", "url": "cloudrevel.io/rbac", "variant": "matrix", "nav": ["Tenants", "Super Admin", "Bank Admin", "Merchants", "Guards"], "metrics": [("Active Users", "50,000+"), ("Load Cut", "~35%"), ("Guards", "Protected")]},
        {"slug": "work-05", "tag": "State Engine", "title": "TanStack Query Caching", "subtitle": "Query Invalidation & Payload Trim", "url": "api.cache.internal/metrics", "variant": "wave", "nav": ["Query Cache", "Invalidation", "Hydration", "Optimistic", "Payloads"], "metrics": [("Latency", "-30%"), ("Cache", "Server"), ("Updates", "Optimistic")]},
        {"slug": "work-06", "tag": "Performance", "title": "Core Web Vitals & SEO", "subtitle": "Hybrid SSR/SSG · JSON-LD Metadata", "url": "vitals.edge/lcp-cls-fid", "variant": "bars", "nav": ["LCP / CLS", "SSR / SSG", "Splitting", "JSON-LD", "Metadata"], "metrics": [("Page Load", "-35%"), ("Paint", "+25%"), ("SEO", "JSON-LD")]},
        {"slug": "work-07", "tag": "Web Systems", "title": "RR Donnelley Initiatives", "subtitle": "20+ Cross-Platform Accessible Sites", "url": "rrd.digital/a11y-suite", "variant": "matrix", "nav": ["Campaigns", "WCAG a11y", "Cross-Browser", "DOM Audit", "QA Matrix"], "metrics": [("Campaigns", "20+"), ("Defects", "-40%"), ("A11y", "WCAG")]},
        {"slug": "work-08", "tag": "Design System", "title": "Trasol React UI Library", "subtitle": "Design Tokens & Code Splitting", "url": "ui.trasol.dev/tokens", "variant": "bars", "nav": ["Primitives", "Tokens", "Lazy Load", "Splitting", "Releases"], "metrics": [("Delivery", "+30%"), ("Splitting", "Lazy"), ("Stack", "React")]},
    ]

    fps = 24
    total_frames = 72
    temp_dir = "/tmp/work_vid_frames_hq"
    os.makedirs(temp_dir, exist_ok=True)

    for spec in specs:
        slug = spec["slug"]
        for idx in range(total_frames):
            t_norm = idx / float(total_frames)
            frame_rgb = render_ui_frame(spec, t_norm, w=960, h=540)
            frame_bgr = cv2.cvtColor(frame_rgb, cv2.COLOR_RGB2BGR)
            cv2.imwrite(f"{temp_dir}/f_{idx:04d}.png", frame_bgr)
            if idx == 18:
                Image.fromarray(frame_rgb).save(os.path.join(PROJECTS_DIR, f"{slug}.webp"), "WEBP", quality=90)

        mp4_desktop = os.path.join(PROJECTS_DIR, f"{slug}.mp4")
        mp4_mobile = os.path.join(PROJECTS_DIR, f"{slug}-mobile.mp4")

        subprocess.run([
            ffmpeg, "-y", "-framerate", str(fps), "-i", f"{temp_dir}/f_%04d.png",
            "-vf", "scale=1280:720:flags=lanczos",
            "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "24", "-preset", "medium",
            "-an", "-movflags", "+faststart", mp4_desktop
        ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

        subprocess.run([
            ffmpeg, "-y", "-framerate", str(fps), "-i", f"{temp_dir}/f_%04d.png",
            "-vf", "scale=480:270:flags=lanczos",
            "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "28", "-preset", "medium",
            "-an", "-movflags", "+faststart", mp4_mobile
        ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

        print(f"Generated HQ {slug}.mp4, {slug}-mobile.mp4, {slug}.webp")

    import shutil
    shutil.rmtree(temp_dir, ignore_errors=True)


def build_og_image():
    portrait_path = os.path.join(PUBLIC, "portrait.png")
    portrait_rgba = Image.open(portrait_path).convert("RGBA")

    # Also sync portrait-bust.webp so no stale avatar asset exists
    portrait_rgba.save(os.path.join(PUBLIC, "portrait-bust.webp"), "WEBP", quality=92)

    w, h = 1200, 630
    canvas = Image.new("RGB", (w, h), (7, 8, 12))
    draw = ImageDraw.Draw(canvas)

    for r in range(360, 20, -15):
        t = 1.0 - r / 360.0
        col = (int(7 + 40 * t), int(8 + 65 * t), int(12 + 125 * t))
        draw.ellipse([860 - r, 340 - r, 860 + r, 340 + r], fill=col)

    for x in range(0, w, 80):
        draw.line([(x, 0), (x, h)], fill=(18, 22, 32), width=1)
    for y in range(0, h, 80):
        draw.line([(0, y), (w, y)], fill=(18, 22, 32), width=1)

    ph = 590
    pw = int(portrait_rgba.width * (ph / portrait_rgba.height))
    p_resized = portrait_rgba.resize((pw, ph), Image.Resampling.LANCZOS)
    canvas.paste(p_resized, (w - pw - 60, h - ph), p_resized)

    f_eyebrow = load_font(FONT_MONO_BOLD, 16)
    f_serif_lg = load_font(FONT_SERIF, 58)
    f_sans_md = load_font(FONT_SANS_MED, 22)
    f_mono_sm = load_font(FONT_MONO, 16)

    draw.ellipse([72, 174, 80, 182], fill=(132, 175, 229))
    draw.text((92, 168), "PORTFOLIO  ·  Sathishkumar V", fill=(154, 156, 163), font=f_eyebrow)
    draw.text((72, 214), "Senior Software", fill=(244, 244, 242), font=f_serif_lg)
    draw.text((72, 282), "Engineer", fill=(132, 175, 229), font=f_serif_lg)
    draw.text((72, 374), "Next.js · NestJS · Python · FastAPI · MySQL · DSA", fill=(244, 244, 242), font=f_sans_md)
    draw.text((72, 418), "Web Apps, Websites & Freelance Services  ·  contact@sathishkumarv.dev", fill=(154, 156, 163), font=f_mono_sm)

    canvas.save(os.path.join(PUBLIC, "og.jpg"), "JPEG", quality=94)
    print("Saved crisp HQ public/og.jpg (1200x630)")


def _make_svg_icon(theme="auto"):
    """Build crisp geometric SV monogram SVG aligned with Obsidian + Blazer Blue tokens."""
    if theme == "light":
        bg = "#f4f4f2"
        bg2 = "#e7ebf2"
        ring = "#2f66b8"
        s_color = "#0a0b0f"
        v_color = "#2f66b8"
        dot_color = "#4f88d8"
        border_col = "rgba(10,11,15,0.14)"
    else:
        bg = "#07080c"
        bg2 = "#11141b"
        ring = "#84afe5"
        s_color = "#f4f4f2"
        v_color = "#84afe5"
        dot_color = "#8fbaf0"
        border_col = "rgba(132,175,229,0.28)"

    media_rule = (
        """
    @media (prefers-color-scheme: light) {
      .tile { fill: url(#tileLight); stroke: rgba(10,11,15,0.14); }
      .letter-s { fill: #0a0b0f; }
      .letter-v { stroke: #2f66b8; }
      .brand-dot { fill: #2f66b8; }
      .accent-arc { stroke: #4f88d8; }
    }"""
        if theme == "auto"
        else ""
    )

    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="tileDark" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="{bg2}" />
      <stop offset="100%" stop-color="{bg}" />
    </linearGradient>
    <linearGradient id="tileLight" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="100%" stop-color="#e7ebf2" />
    </linearGradient>
    <linearGradient id="blueGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#a3c4f1" />
      <stop offset="100%" stop-color="#4f88d8" />
    </linearGradient>
  </defs>
  <style>
    .tile {{ fill: url(#tileDark); stroke: {border_col}; }}
    .letter-s {{ fill: {s_color}; font-family: Georgia, 'Times New Roman', serif; font-weight: 700; font-size: 256px; }}
    .letter-v {{ stroke: {v_color}; }}
    .brand-dot {{ fill: {dot_color}; }}
    .accent-arc {{ stroke: {ring}; }}
    {media_rule}
  </style>
  <rect class="tile" x="20" y="20" width="472" height="472" rx="116" stroke-width="10" />
  <circle class="accent-arc" cx="256" cy="256" r="204" fill="none" stroke-width="4" stroke-opacity="0.32" />
  <text class="letter-s" x="150" y="344" text-anchor="middle">S</text>
  <path class="letter-v" d="M 276 172 L 336 336 L 396 172" fill="none" stroke-width="40" stroke-linecap="round" stroke-linejoin="round" />
  <circle class="brand-dot" cx="404" cy="128" r="20" />
</svg>
"""


def _render_icon_png(size, dark=True):
    """Render supersampled crisp SV crest icon for favicons and PWA manifests."""
    hi = 512
    img = Image.new("RGBA", (hi, hi), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    bg_fill = (12, 14, 20, 255) if dark else (244, 244, 242, 255)
    outline_col = (132, 175, 229, 95) if dark else (47, 102, 184, 90)
    s_col = (244, 244, 242, 255) if dark else (10, 11, 15, 255)
    v_col = (132, 175, 229, 255) if dark else (47, 102, 184, 255)
    dot_col = (143, 186, 240, 255) if dark else (79, 136, 216, 255)

    draw.rounded_rectangle([20, 20, 492, 492], radius=116, fill=bg_fill, outline=outline_col, width=14)
    draw.ellipse([54, 54, 458, 458], outline=outline_col, width=5)

    # Crisp typographic "S" + geometric Blazer Blue "V"
    f_serif_mark = load_font(FONT_SERIF, 278)
    draw.text((88, 104), "S", fill=s_col, font=f_serif_mark)

    # Thick geometric V polyline with rounded joints
    v_pts = [(282, 170), (344, 344), (406, 170)]
    draw.line(v_pts, fill=v_col, width=42, joint="curve")
    for px, py in v_pts:
        r = 21
        draw.ellipse([px - r, py - r, px + r, py + r], fill=v_col)

    # Signature Blazer Blue status dot
    draw.ellipse([388, 98, 434, 144], fill=dot_col)

    if size == hi:
        return img
    return img.resize((size, size), Image.Resampling.LANCZOS)


def build_brand_icons():
    """Generate bespoke SVG, PNG, ICO, and Apple touch icons in app/ and public/."""
    app_dir = os.path.join(ROOT, "src", "app")

    svg_targets = {
        os.path.join(app_dir, "icon.svg"): "auto",
        os.path.join(PUBLIC, "favicon.svg"): "auto",
        os.path.join(PUBLIC, "icon.svg"): "auto",
        os.path.join(PUBLIC, "icon-dark.svg"): "dark",
        os.path.join(PUBLIC, "icon-light.svg"): "light",
    }
    for path, mode in svg_targets.items():
        with open(path, "w", encoding="utf-8") as f:
            f.write(_make_svg_icon(mode))

    dark_512 = _render_icon_png(512, dark=True)
    dark_192 = _render_icon_png(192, dark=True)
    dark_180 = _render_icon_png(180, dark=True)
    dark_32 = _render_icon_png(32, dark=True)

    light_512 = _render_icon_png(512, dark=False)
    light_192 = _render_icon_png(192, dark=False)
    light_32 = _render_icon_png(32, dark=False)

    dark_512.save(os.path.join(PUBLIC, "icon-512.png"))
    dark_512.save(os.path.join(PUBLIC, "icon-dark-512.png"))
    dark_192.save(os.path.join(PUBLIC, "icon-192.png"))
    dark_192.save(os.path.join(PUBLIC, "icon-dark-192.png"))
    dark_180.save(os.path.join(PUBLIC, "apple-touch-icon.png"))
    dark_180.save(os.path.join(app_dir, "apple-icon.png"))

    dark_32.save(os.path.join(app_dir, "icon.png"))
    dark_32.save(os.path.join(PUBLIC, "icon.png"))
    dark_32.save(os.path.join(PUBLIC, "favicon.png"))
    dark_32.save(os.path.join(PUBLIC, "icon-dark.png"))
    dark_32.save(os.path.join(PUBLIC, "icon-dark-32.png"))

    light_512.save(os.path.join(PUBLIC, "icon-light-512.png"))
    light_192.save(os.path.join(PUBLIC, "icon-light-192.png"))
    light_32.save(os.path.join(PUBLIC, "icon-light.png"))
    light_32.save(os.path.join(PUBLIC, "icon-light-32.png"))

    for ico_path in (os.path.join(app_dir, "favicon.ico"), os.path.join(PUBLIC, "favicon.ico")):
        dark_512.save(ico_path, format="ICO", sizes=[(16, 16), (32, 32), (48, 48)])

    print("Saved crisp brand SV favicons, PNGs, ICOs, and Apple touch icons.")


if __name__ == "__main__":
    build_project_videos()
    build_og_image()
    build_brand_icons()
    print("All HQ assets built successfully.")
