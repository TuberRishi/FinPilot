import os
import sys
import time
import threading
from http.server import HTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass

def run_server(server):
    server.serve_forever()

def benchmark():
    os.chdir(r"C:\Users\Tuber\OneDrive\Documents\College Project\brag-output\composition")
    server = HTTPServer(('127.0.0.1', 8089), QuietHandler)
    server_thread = threading.Thread(target=run_server, args=(server,), daemon=True)
    server_thread.start()
    print("Local HTTP server started on http://127.0.0.1:8089")

    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome", headless=True)
        page = browser.new_page(viewport={"width": 1920, "height": 1080})
        page.goto("http://127.0.0.1:8089/index.html?export=true")
        page.wait_for_load_state("networkidle")
        time.sleep(1) # wait for fonts

        start = time.time()
        for i in range(15):
            t = i * (1.0 / 30.0)
            page.evaluate(f"window.__renderFrame({t})")
            buf = page.screenshot(type="jpeg", quality=90)
        elapsed = time.time() - start
        print(f"15 frames took {elapsed:.2f}s ({elapsed/15.0*1000:.1f}ms per frame)")
        browser.close()
    
    server.shutdown()
    print("Server stopped.")

if __name__ == "__main__":
    benchmark()
