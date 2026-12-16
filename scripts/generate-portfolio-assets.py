#!/usr/bin/env python3
"""
Generate transparent portrait assets, 8 looping project preview videos
(desktop 720p + mobile + WebP posters), and Open Graph banner strictly
grounded in Sathishkumar V's resume.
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


def extract_clean_transparent_portrait():
    """Extract frame from hero.mp4 and perform watershed + radial-backdrop segmentation."""
    cap = cv2.VideoCapture(os.path.join(PUBLIC, "hero", "hero.mp4"))
    cap.set(cv2.CAP_PROP_POS_FRAMES, 20)
    ret, frame_bgr = cap.read()
    cap.release()
    if not ret:
        raise RuntimeError("Failed to read frame from public/hero/hero.mp4")

    # Crop waist/mid-thigh up (660x710) centered around portrait
    crop_bgr = frame_bgr[20:730, 54:714]
    h, w = crop_bgr.shape[:2]
    rgb_crop = cv2.cvtColor(crop_bgr, cv2.COLOR_BGR2RGB)
    gray = cv2.cvtColor(crop_bgr, cv2.COLOR_BGR2GRAY).astype(np.float32)

    # Fit 2D radial backdrop estimate from border pixels
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    border_mask = (xx < 95) | (xx > w - 95) | (yy < 40)
    pts_x, pts_y = xx[border_mask] / w, yy[border_mask] / h
    A = np.column_stack([np.ones_like(pts_x), pts_x, pts_y, pts_x ** 2, pts_x * pts_y, pts_y ** 2])
    coef, _, _, _ = np.linalg.lstsq(A, gray[border_mask], rcond=None)
    X_all, Y_all = xx / w, yy / h
    bg_surf = coef[0] + coef[1] * X_all + coef[2] * Y_all + coef[3] * (X_all ** 2) + coef[4] * (X_all * Y_all) + coef[5] * (Y_all ** 2)
    bg_diff = np.abs(gray - bg_surf)
    sat = np.max(rgb_crop, axis=2).astype(np.float32) - np.min(rgb_crop, axis=2).astype(np.float32)

    markers = np.zeros((h, w), dtype=np.int32)

    # Sure background outside tight person envelope
    sure_bg = (xx < 140) | (xx > 515) | (yy < 35)
    sure_bg |= (yy < 235) & ((xx < 305) | (xx > 405)) & (bg_diff < 12) & (sat < 10)
    sure_bg |= (yy < 275) & ((xx < 230) | (xx > 480)) & (bg_diff < 10) & (sat < 10)
    sure_bg |= (yy < 380) & (xx > 495) & (bg_diff < 10) & (sat < 10)

    # Between legs & arm-torso gaps
    legs_gap = (xx > 344) & (xx < 368) & (yy > 530) & (bg_diff < 14) & (sat < 10)
    arm_gap_l = (xx > 224) & (xx < 252) & (yy > 375) & (yy < 445) & (bg_diff < 14) & (sat < 10)
    arm_gap_r = (xx > 438) & (xx < 454) & (yy > 432) & (yy < 475) & (bg_diff < 14) & (sat < 10)
    hand_gap = (xx > 258) & (xx < 282) & (yy > 455) & (yy < 475) & (bg_diff < 14) & (sat < 10)
    sure_bg |= legs_gap | arm_gap_l | arm_gap_r | hand_gap

    # Sure foreground: color/dark + tight shirt torso & sleeve centerlines
    sure_fg = ((sat > 14) | ((bg_diff > 18) & (yy < h - 20))) & (xx > 150) & (xx < 510)
    cv2.ellipse(markers, (356, 360), (54, 108), 0, 0, 360, 2, -1)
    cv2.line(markers, (395, 255), (446, 286), 2, 12)
    cv2.line(markers, (446, 286), (465, 370), 2, 12)
    cv2.line(markers, (315, 255), (248, 290), 2, 10)
    cv2.line(markers, (248, 290), (218, 385), 2, 10)
    markers[sure_fg] = 2
    markers[sure_bg] = 1

    cv2.watershed(crop_bgr, markers)
    fg_mask = (markers == 2).astype(np.uint8) * 255
    n_l, l_m, st, _ = cv2.connectedComponentsWithStats(fg_mask, connectivity=8)
    if n_l > 1:
        best = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
        fg_mask = np.where(l_m == best, 255, 0).astype(np.uint8)

    fg_mask = cv2.erode(fg_mask, np.ones((3, 3), np.uint8), iterations=1)
    alpha = cv2.resize(fg_mask.astype(np.float32), (w * 2, h * 2), interpolation=cv2.INTER_LINEAR)
    alpha = cv2.GaussianBlur(alpha, (3, 3), 0)

    up_rgb = cv2.resize(rgb_crop, (w * 2, h * 2), interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
    bg_color = np.median(rgb_crop[:25, :25], axis=(0, 1)).astype(np.float32)
    semi = (alpha > 0) & (alpha < 245)
    if np.any(semi):
        a_norm = np.clip(alpha[semi] / 255.0, 0.45, 1.0)[:, None]
        fg_est = (up_rgb[semi] - (1.0 - a_norm) * bg_color[None, :]) / a_norm
        up_rgb[semi] = np.clip(fg_est, 0, 255)

    rgba = np.dstack([np.clip(up_rgb, 0, 255).astype(np.uint8), np.clip(alpha, 0, 255).astype(np.uint8)])
    img = Image.fromarray(rgba, "RGBA")

    # Trim transparent horizontal excess while keeping bottom flush
    bbox = img.getbbox()
    if bbox:
        pad_x = 40
        left = max(0, bbox[0] - pad_x)
        top = max(0, bbox[1] - 20)
        right = min(img.width, bbox[2] + pad_x)
        bottom = bbox[3]
        img = img.crop((left, top, right, bottom))

    img.save(os.path.join(PUBLIC, "portrait.png"), "PNG", optimize=True)
    img.save(os.path.join(PUBLIC, "portrait.webp"), "WEBP", quality=92, method=6)
    print(f"Saved transparent portrait: {img.size} (PNG + WebP)")
    return img


def draw_grid_bg(draw, w, h):
    draw.rectangle([(0, 0), (w, h)], fill=(10, 11, 15))
    # Subtle blazer-blue radial glow
    for r in range(280, 20, -20):
        alpha_step = int(18 * (1 - r / 280))
        c = (10 + int(alpha_step * 0.4), 11 + int(alpha_step * 0.8), 15 + int(alpha_step * 1.8))
        draw.ellipse([w // 2 - r * 2, h // 2 - r, w // 2 + r * 2, h // 2 + r], outline=c, width=18)
    # Crisp subtle grid
    for x in range(0, w, 64):
        draw.line([(x, 0), (x, h)], fill=(20, 24, 34), width=1)
    for y in range(0, h, 64):
        draw.line([(0, y), (w, y)], fill=(20, 24, 34), width=1)


def render_ui_frame(spec, t_norm, w=960, h=540):
    """Render a crisp, high-craft animated UI frame for a project preview."""
    img = Image.new("RGB", (w, h), (10, 11, 15))
    draw = ImageDraw.Draw(img)
    draw_grid_bg(draw, w, h)

    # Colors strictly from the 3-family palette: black, white, blazer-blue
    panel = (17, 20, 27)
    border = (38, 46, 62)
    blue = (132, 175, 229)
    blue_bright = (143, 186, 240)
    blue_deep = (47, 102, 184)
    white = (244, 244, 242)
    dim = (154, 156, 163)

    # Outer app window chrome
    pad = 36
    win = (pad, pad, w - pad, h - pad)
    draw.rounded_rectangle(win, radius=18, fill=panel, outline=border, width=2)
    # Header bar
    draw.line([(pad, pad + 44), (w - pad, pad + 44)], fill=border, width=1)
    for idx, col in enumerate([(154, 156, 163), (90, 96, 110), blue]):
        cx = pad + 22 + idx * 16
        cy = pad + 22
        draw.ellipse([cx - 4, cy - 4, cx + 4, cy + 4], fill=col)

    # URL pill
    draw.rounded_rectangle([w // 2 - 140, pad + 11, w // 2 + 140, pad + 33], radius=11, fill=(10, 11, 15), outline=border, width=1)
    font_sm = ImageFont.load_default()
    draw.text((w // 2 - 90, pad + 16), spec["url"], fill=dim, font=font_sm)

    # Left sidebar inside app
    side_x = pad + 18
    side_y = pad + 62
    draw.rounded_rectangle([side_x, side_y, side_x + 170, h - pad - 18], radius=12, fill=(12, 14, 20), outline=border, width=1)
    draw.text((side_x + 14, side_y + 14), spec["tag"].upper(), fill=blue, font=font_sm)
    for i in range(5):
        ry = side_y + 44 + i * 38
        active = i == int((t_norm * 5)) % 5
        fill_c = (28, 42, 66) if active else (17, 20, 27)
        out_c = blue_deep if active else (28, 32, 42)
        draw.rounded_rectangle([side_x + 12, ry, side_x + 158, ry + 28], radius=7, fill=fill_c, outline=out_c, width=1)
        bar_w = 60 + (i * 19) % 55
        draw.rounded_rectangle([side_x + 22, ry + 10, side_x + 22 + bar_w, ry + 17], radius=3, fill=white if active else dim)

    # Main content area
    mx = side_x + 188
    my = side_y
    mw = (w - pad - 18) - mx
    mh = (h - pad - 18) - my

    # Title card
    draw.text((mx + 4, my + 4), spec["title"], fill=white, font=font_sm)
    draw.text((mx + 4, my + 24), spec["subtitle"], fill=blue_bright, font=font_sm)

    # 3 metric KPI cards with animated progress
    card_y = my + 52
    card_w = (mw - 24) // 3
    for i, metric in enumerate(spec["metrics"]):
        cx = mx + i * (card_w + 12)
        draw.rounded_rectangle([cx, card_y, cx + card_w, card_y + 76], radius=12, fill=(12, 14, 20), outline=border, width=1)
        draw.text((cx + 12, card_y + 12), metric[0], fill=dim, font=font_sm)
        draw.text((cx + 12, card_y + 32), metric[1], fill=white if i != 1 else blue, font=font_sm)
        prog = 0.5 + 0.4 * math.sin(t_norm * math.tau + i * 1.1)
        draw.rounded_rectangle([cx + 12, card_y + 56, cx + card_w - 12, card_y + 62], radius=3, fill=(26, 30, 40))
        draw.rounded_rectangle([cx + 12, card_y + 56, cx + 12 + int((card_w - 24) * prog), card_y + 62], radius=3, fill=blue)

    # Lower interactive stage: animated chart / matrix / wave depending on variant
    stage_y = card_y + 92
    stage_h = mh - 144
    draw.rounded_rectangle([mx, stage_y, mx + mw, stage_y + stage_h], radius=14, fill=(12, 14, 20), outline=border, width=1)

    variant = spec["variant"]
    if variant == "bars":
        # Animated throughput / latency bars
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
        # Smooth telemetry curve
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
        # Matrix / RBAC / module nodes
        cols, rows = 4, 3
        cw = (mw - 48) // cols
        rh = (stage_h - 40) // rows
        pulse_idx = int(t_norm * 12) % (cols * rows)
        for r in range(rows):
            for c in range(cols):
                idx = r * cols + c
                bx = mx + 24 + c * cw + 4
                by = stage_y + 20 + r * rh + 4
                is_hi = idx == pulse_idx or (idx + 5) % 12 == pulse_idx
                draw.rounded_rectangle(
                    [bx, by, bx + cw - 12, by + rh - 10],
                    radius=8,
                    fill=(30, 48, 78) if is_hi else (17, 20, 27),
                    outline=blue if is_hi else border,
                    width=2 if is_hi else 1,
                )
                draw.rounded_rectangle([bx + 10, by + 12, bx + cw - 34, by + 18], radius=3, fill=white if is_hi else dim)

    return np.array(img)


def build_project_videos():
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    specs = [
        {"slug": "work-01", "tag": "LMS Platform", "title": "LMS for My Learn", "subtitle": "Next.js · TanStack Query · MongoDB", "url": "lms.mylearn.app/courses", "variant": "wave", "metrics": [("Modules", "Async"), ("Hydration", "Query"), ("API", "RESTful")]},
        {"slug": "work-02", "tag": "FinTech RBAC", "title": "MyLedger Enterprise", "subtitle": "Admin · Reporting · Employee Tiers", "url": "myledger.app/permissions", "variant": "matrix", "metrics": [("Error Cut", "~40%"), ("Forms", "Formik"), ("Schema", "Yup")]},
        {"slug": "work-03", "tag": "Cloud Portal", "title": "Cloudgate Host Solution", "subtitle": "High-Concurrency Next.js Portals", "url": "portal.cloudgate.ae", "variant": "bars", "metrics": [("Render", "Sub-1s"), ("Stack", "MERN"), ("Region", "UAE")]},
        {"slug": "work-04", "tag": "Multi-Tenant", "title": "Cloudrevel RBAC Tiers", "subtitle": "Super Admin · Bank Admin · Merchant", "url": "cloudrevel.io/rbac", "variant": "matrix", "metrics": [("Active Users", "50,000+"), ("Load Cut", "~35%"), ("Guards", "Protected")]},
        {"slug": "work-05", "tag": "State Engine", "title": "TanStack Query Caching", "subtitle": "Query Invalidation & Payload Trim", "url": "api.cache.internal/metrics", "variant": "wave", "metrics": [("Latency", "-30%"), ("Cache", "Server"), ("Updates", "Optimistic")]},
        {"slug": "work-06", "tag": "Performance", "title": "Core Web Vitals & SEO", "subtitle": "Hybrid SSR/SSG · JSON-LD Metadata", "url": "vitals.edge/lcp-cls-fid", "variant": "bars", "metrics": [("Page Load", "-35%"), ("Paint", "+25%"), ("SEO", "JSON-LD")]},
        {"slug": "work-07", "tag": "Web Systems", "title": "RR Donnelley Initiatives", "subtitle": "20+ Cross-Platform Accessible Sites", "url": "rrd.digital/a11y-suite", "variant": "matrix", "metrics": [("Campaigns", "20+"), ("Defects", "-40%"), ("A11y", "WCAG")]},
        {"slug": "work-08", "tag": "Design System", "title": "Trasol React UI Library", "subtitle": "Design Tokens & Code Splitting", "url": "ui.trasol.dev/tokens", "variant": "bars", "metrics": [("Delivery", "+30%"), ("Splitting", "Lazy"), ("Stack", "React")]},
    ]

    fps = 24
    total_frames = 72  # seamless 3s loop
    temp_dir = "/tmp/work_vid_frames"
    os.makedirs(temp_dir, exist_ok=True)

    for spec in specs:
        slug = spec["slug"]
        for idx in range(total_frames):
            t_norm = idx / float(total_frames)
            frame_rgb = render_ui_frame(spec, t_norm, w=960, h=540)
            frame_bgr = cv2.cvtColor(frame_rgb, cv2.COLOR_RGB2BGR)
            cv2.imwrite(f"{temp_dir}/f_{idx:04d}.png", frame_bgr)
            if idx == 18:
                Image.fromarray(frame_rgb).save(os.path.join(PROJECTS_DIR, f"{slug}.webp"), "WEBP", quality=88)

        mp4_desktop = os.path.join(PROJECTS_DIR, f"{slug}.mp4")
        mp4_mobile = os.path.join(PROJECTS_DIR, f"{slug}-mobile.mp4")

        subprocess.run([
            ffmpeg, "-y", "-framerate", str(fps), "-i", f"{temp_dir}/f_%04d.png",
            "-vf", "scale=1280:720:flags=lanczos",
            "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "26", "-preset", "medium",
            "-an", "-movflags", "+faststart", mp4_desktop
        ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

        subprocess.run([
            ffmpeg, "-y", "-framerate", str(fps), "-i", f"{temp_dir}/f_%04d.png",
            "-vf", "scale=480:270:flags=lanczos",
            "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "30", "-preset", "medium",
            "-an", "-movflags", "+faststart", mp4_mobile
        ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

        print(f"Generated {slug}.mp4, {slug}-mobile.mp4, {slug}.webp")


def build_og_image(portrait_rgba):
    w, h = 1200, 630
    canvas = Image.new("RGB", (w, h), (7, 8, 12))
    draw = ImageDraw.Draw(canvas)

    # Subtle blazer-blue aura on right
    for r in range(360, 20, -15):
        t = 1.0 - r / 360.0
        col = (
            int(7 + 40 * t),
            int(8 + 65 * t),
            int(12 + 125 * t),
        )
        draw.ellipse([860 - r, 340 - r, 860 + r, 340 + r], fill=col)

    # Subtle grid
    for x in range(0, w, 80):
        draw.line([(x, 0), (x, h)], fill=(18, 22, 32), width=1)
    for y in range(0, h, 80):
        draw.line([(0, y), (w, y)], fill=(18, 22, 32), width=1)

    # Paste transparent portrait on right
    ph = 580
    pw = int(portrait_rgba.width * (ph / portrait_rgba.height))
    p_resized = portrait_rgba.resize((pw, ph), Image.Resampling.LANCZOS)
    canvas.paste(p_resized, (w - pw - 60, h - ph), p_resized)

    # Typography on left
    font_lg = ImageFont.load_default(size=54)
    font_md = ImageFont.load_default(size=24)
    font_sm = ImageFont.load_default(size=18)

    draw.ellipse([72, 178, 80, 186], fill=(132, 175, 229))
    draw.text((92, 170), "PORTFOLIO · SATHISHKUMAR V", fill=(154, 156, 163), font=font_sm)
    draw.text((72, 220), "Senior Software", fill=(244, 244, 242), font=font_lg)
    draw.text((72, 282), "& MERN Developer", fill=(132, 175, 229), font=font_lg)
    draw.text((72, 368), "React.js · Next.js · Node.js · TypeScript", fill=(244, 244, 242), font=font_md)
    draw.text((72, 412), "Dubai, UAE · 4+ Years Production Scale", fill=(154, 156, 163), font=font_sm)

    canvas.save(os.path.join(PUBLIC, "og.jpg"), "JPEG", quality=92)
    print("Saved updated public/og.jpg (1200x630)")


if __name__ == "__main__":
    portrait = extract_clean_transparent_portrait()
    build_project_videos()
    build_og_image(portrait)
    print("All portfolio assets built successfully.")
