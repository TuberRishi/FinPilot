import os
import sys
import time
import subprocess
import threading
from http.server import HTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass

def run_server(server):
    server.serve_forever()

def render(video_slug="video-3-mobile-experience"):
    project_dir = r"C:\Users\Tuber\OneDrive\Documents\College Project"
    video_base = os.path.join(project_dir, "launch-videos", video_slug)
    comp_dir = os.path.join(video_base, "composition")

    if not os.path.exists(comp_dir):
        print(f"Error: Composition directory does not exist: {comp_dir}", flush=True)
        return False

    output_mp4 = os.path.join(video_base, "brag.mp4")
    poster_jpg = os.path.join(video_base, "brag.jpg")
    public_mp4 = os.path.join(project_dir, "public", "videos", f"{video_slug}.mp4")
    public_poster = os.path.join(project_dir, "public", "videos", f"{video_slug}-poster.jpg")

    os.chdir(comp_dir)
    port = 8144
    server = HTTPServer(('127.0.0.1', port), QuietHandler)
    server_thread = threading.Thread(target=run_server, args=(server,), daemon=True)
    server_thread.start()
    print(f"Local server started on http://127.0.0.1:{port}", flush=True)

    # Detect music file dynamically
    music_dir = os.path.join(comp_dir, "assets", "music")
    music_files = [f for f in os.listdir(music_dir) if f.endswith('.mp3')]
    music_path = os.path.join(music_dir, music_files[0]) if music_files else ""

    sfx_switch = os.path.join(comp_dir, "assets", "sfx", "switch1.ogg")
    sfx_key = os.path.join(comp_dir, "assets", "sfx", "keypress-001.wav")
    sfx_drop = os.path.join(comp_dir, "assets", "sfx", "drop_001.ogg")
    sfx_bong = os.path.join(comp_dir, "assets", "sfx", "bong_001.ogg")
    sfx_bell = os.path.join(comp_dir, "assets", "sfx", "impactBell_heavy_000.ogg")

    ffmpeg_bin = r"C:\ProgramData\chocolatey\bin\ffmpeg.exe"

    ffmpeg_cmd = [
        ffmpeg_bin,
        "-y",
        "-f", "image2pipe",
        "-vcodec", "mjpeg",
        "-framerate", "30",
        "-i", "-",
        "-i", music_path,
        "-i", sfx_switch,
        "-i", sfx_key,
        "-i", sfx_drop,
        "-i", sfx_bong,
        "-i", sfx_bell,
        "-filter_complex",
        "[0:v]fps=30,format=yuv420p[v];"
        "[1:a]volume=0.75,afade=t=out:st=19.2:d=0.8[a0];"
        "[2:a]adelay=3500|3500,volume=0.4[a1];"
        "[3:a]adelay=6400|6400,volume=0.4[a2];"
        "[4:a]adelay=8500|8500,volume=0.55[a3];"
        "[5:a]adelay=10400|10400,volume=0.5[a4];"
        "[6:a]adelay=15200|15200,volume=0.65[a5];"
        "[a0][a1][a2][a3][a4][a5]amix=inputs=6:duration=first:dropout_transition=2[a]",
        "-map", "[v]",
        "-map", "[a]",
        "-c:v", "libx264",
        "-preset", "veryfast",
        "-crf", "18",
        "-c:a", "aac",
        "-b:a", "256k",
        "-t", "20.0",
        output_mp4
    ]

    log_path = os.path.join(project_dir, "scratch", "ffmpeg_render.log")
    os.makedirs(os.path.join(project_dir, "scratch"), exist_ok=True)
    ffmpeg_log = open(log_path, "w", encoding="utf-8")

    # Detect vertical format
    is_vertical = "mobile" in video_slug.lower() or "vertical" in video_slug.lower()
    vw = 1080 if is_vertical else 1920
    vh = 1920 if is_vertical else 1080

    print(f"Launching Playwright Chrome for {video_slug} ({vw}x{vh})...", flush=True)
    with sync_playwright() as p:
        browser = p.chromium.launch(
            channel="chrome",
            headless=True,
            args=[
                "--disable-web-security",
                "--font-render-hinting=max",
                "--enable-font-antialiasing",
                "--force-color-profile=srgb"
            ]
        )
        page = browser.new_page(viewport={"width": vw, "height": vh})
        page.goto(f"http://127.0.0.1:{port}/index.html?export=true")
        page.wait_for_load_state("networkidle")
        print("Waiting 2s for fonts and styles to render...", flush=True)
        time.sleep(2)

        print("Starting FFmpeg encoder process...", flush=True)
        proc = subprocess.Popen(ffmpeg_cmd, stdin=subprocess.PIPE, stdout=ffmpeg_log, stderr=ffmpeg_log)

        TOTAL_FRAMES = 600 # 20.0 seconds at 30 FPS
        print(f"Streaming {TOTAL_FRAMES} frames into FFmpeg...", flush=True)
        start_time = time.time()

        for i in range(TOTAL_FRAMES):
            t = i / 30.0
            page.evaluate(f"window.__renderFrame({t})")
            buf = page.screenshot(type="jpeg", quality=95)
            proc.stdin.write(buf)

            if i % 60 == 0:
                pct = (i / TOTAL_FRAMES) * 100
                elapsed = time.time() - start_time
                fps_val = (i + 1) / max(0.001, elapsed)
                print(f"  Frame {i:3d}/{TOTAL_FRAMES} ({pct:4.1f}%) | Time: {t:4.1f}s | Speed: {fps_val:.1f} fps", flush=True)

        print("Finished sending all 600 frames. Finalizing video container...", flush=True)
        proc.stdin.close()
        proc.wait()
        ffmpeg_log.close()

        print(f"FFmpeg finished with exit code {proc.returncode}!", flush=True)
        if proc.returncode != 0:
            print("Encoding error! Check scratch/ffmpeg_render.log", flush=True)
            browser.close()
            server.shutdown()
            return False

        # Extract high-res poster frame at outro
        print("Extracting high-res poster frame at t=18.5s...", flush=True)
        page.evaluate("window.__renderFrame(18.5)")
        page.screenshot(path=poster_jpg, type="jpeg", quality=95)

        browser.close()

    server.shutdown()

    # Expose to public/videos/ for browser streaming and instant download
    print(f"Publishing to public/videos/{video_slug}.mp4 ...", flush=True)
    import shutil
    os.makedirs(os.path.join(project_dir, "public", "videos"), exist_ok=True)
    shutil.copy2(output_mp4, public_mp4)
    shutil.copy2(poster_jpg, public_poster)

    print(f"SUCCESS: {video_slug} is fully rendered and published to launch-videos/ and public/videos/!", flush=True)
    return True

if __name__ == "__main__":
    slug = sys.argv[1] if len(sys.argv) > 1 else "video-3-mobile-experience"
    success = render(slug)
    if not success:
        sys.exit(1)
