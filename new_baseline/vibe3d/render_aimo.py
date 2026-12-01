import os, re, sys, time, base64, subprocess
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.chrome.service import Service

ROOT = os.path.dirname(os.path.abspath(__file__))

def main():
    html_file, w, h, fps, dur, out_mp4 = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), float(sys.argv[5]), sys.argv[6]
    nf = int(round(fps * dur))
    raw_html = open(os.path.join(ROOT, html_file), encoding="utf-8").read()
    m = re.search(r"<script>(.*?)</script>", raw_html, flags=re.S)
    scene_call = m.group(1)
    shell_html = re.sub(r"<script[^>]*>.*?</script>", "", raw_html, flags=re.S)
    bundle_js = open(os.path.join(ROOT, "dist/engine.bundle.js"), encoding="utf-8").read()
    aimo_js = open(os.path.join(ROOT, "aimo_scene.js"), encoding="utf-8").read()

    opts = Options()
    opts.add_argument("--headless=new"); opts.add_argument("--no-sandbox"); opts.add_argument("--disable-dev-shm-usage")
    opts.add_argument("--enable-webgl"); opts.add_argument("--ignore-gpu-blocklist")
    opts.add_argument("--use-gl=angle"); opts.add_argument("--use-angle=swiftshader"); opts.add_argument("--enable-unsafe-swiftshader")
    opts.add_argument(f"--window-size={w},{h}")
    opts.binary_location = "/usr/bin/chromium"

    driver = webdriver.Chrome(service=Service("/usr/bin/chromedriver"), options=opts)
    driver.execute_cdp_cmd("Emulation.setDeviceMetricsOverride", {"width": w, "height": h, "deviceScaleFactor": 1, "mobile": False})
    driver.get("about:blank")
    driver.execute_script("document.open(); document.write(arguments[0]); document.close();", shell_html)
    driver.execute_script(bundle_js + "\nwindow.Vibe3D = Vibe3D;")
    driver.execute_script(aimo_js)
    driver.execute_script(scene_call)
    assert driver.execute_script("return typeof window.__seek === 'function';")

    p = subprocess.Popen(
        ["ffmpeg", "-y", "-v", "error", "-f", "image2pipe", "-vcodec", "mjpeg", "-framerate", str(fps), "-i", "-",
         "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out_mp4],
        stdin=subprocess.PIPE,
    )
    t0 = time.time()
    for i in range(nf):
        driver.execute_script(f"window.__seek({i / fps:.6f});")
        shot = driver.execute_cdp_cmd("Page.captureScreenshot", {"format": "jpeg", "quality": 92})
        p.stdin.write(base64.b64decode(shot["data"]))
    p.stdin.close(); p.wait(); driver.quit()
    print(f"Rendered {out_mp4} ({w}x{h} {nf}f) in {time.time() - t0:.1f}s")

if __name__ == "__main__":
    main()
