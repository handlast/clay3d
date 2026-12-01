import os, sys, time, base64, subprocess
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.chrome.service import Service

def main():
    html_path, w, h, fps, dur, out_mp4 = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), float(sys.argv[5]), sys.argv[6]
    nf = int(round(fps * dur))
    raw_html = open(html_path, encoding="utf-8").read()

    opts = Options()
    opts.add_argument("--headless=new"); opts.add_argument("--no-sandbox"); opts.add_argument("--disable-dev-shm-usage")
    opts.add_argument(f"--window-size={w},{h}")
    opts.binary_location = "/usr/bin/chromium"

    driver = webdriver.Chrome(service=Service("/usr/bin/chromedriver"), options=opts)
    driver.execute_cdp_cmd("Emulation.setDeviceMetricsOverride", {"width": w, "height": h, "deviceScaleFactor": 1, "mobile": False})
    driver.get("about:blank")
    driver.execute_script("document.open(); document.write(arguments[0]); document.close();", raw_html)
    assert driver.execute_script("return typeof window.__seek === 'function';")

    p = subprocess.Popen(
        ["ffmpeg", "-y", "-v", "error", "-f", "image2pipe", "-vcodec", "mjpeg", "-framerate", str(fps), "-i", "-",
         "-vf", "scale=1920:1080:flags=lanczos", "-an",
         "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out_mp4],
        stdin=subprocess.PIPE,
    )
    t0 = time.time()
    for i in range(nf):
        driver.execute_script(f"window.__seek({i / fps:.6f});")
        shot = driver.execute_cdp_cmd("Page.captureScreenshot", {"format": "jpeg", "quality": 94})
        p.stdin.write(base64.b64decode(shot["data"]))
    p.stdin.close(); p.wait(); driver.quit()
    print(f"Rendered {out_mp4} ({nf}f) in {time.time() - t0:.1f}s")

if __name__ == "__main__":
    main()
