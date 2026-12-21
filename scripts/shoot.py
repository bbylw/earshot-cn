import sys, time, json
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:5174/"
OUT = ".shots"

def run():
    logs = []
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome", headless=True, args=["--autoplay-policy=no-user-gesture-required"])
        ctx = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
        page = ctx.new_page()
        page.on("console", lambda m: logs.append(f"[{m.type}] {m.text}") if m.type in ("error", "warning") else None)
        page.on("pageerror", lambda e: logs.append(f"[pageerror] {e}"))
        page.on("requestfailed", lambda r: logs.append(f"[reqfailed] {r.url} {r.failure}"))
        page.goto(URL, wait_until="networkidle")
        page.evaluate("document.fonts.ready")
        page.wait_for_timeout(1800)

        # hero
        page.screenshot(path=f"{OUT}/01-hero.png")

        # interactions in hero console
        page.get_by_role("tab", name="一阵快风").click()
        page.wait_for_timeout(1600)
        page.screenshot(path=f"{OUT}/02-hero-whoosh.png")
        page.locator("section#top button", has_text="试听").first.click()
        page.wait_for_timeout(250)
        audio_state = page.evaluate("window.__audioProbe ? window.__audioProbe() : 'n/a'")

        # sections
        sections = ["wall", "make", "catalogue", "build", "listen", "install", "honesty"]
        for i, sid in enumerate(sections):
            page.evaluate(f"document.getElementById('{sid}').scrollIntoView({{block:'start'}})")
            page.wait_for_timeout(900)
            page.screenshot(path=f"{OUT}/{i+3:02d}-{sid}.png")

        # wall interaction: click first legend button, read status
        page.evaluate("document.getElementById('wall').scrollIntoView({block:'start'})")
        page.wait_for_timeout(500)
        page.locator("#wall .grid button").first.click()
        page.wait_for_timeout(350)
        status = page.locator("#wall .truncate").filter(has_text="设计").last.inner_text()
        page.screenshot(path=f"{OUT}/10-wall-click.png")

        # make: drag axis + play
        page.evaluate("document.getElementById('make').scrollIntoView({block:'start'})")
        page.wait_for_timeout(500)
        page.locator("#make button", has_text="空旷的回声").click()
        page.wait_for_timeout(900)
        page.screenshot(path=f"{OUT}/11-make-preset.png")

        # build: play recipe
        page.evaluate("document.getElementById('build').scrollIntoView({block:'start'})")
        page.wait_for_timeout(500)
        page.locator("#build button", has_text="听这段配方").click()
        page.wait_for_timeout(1650)
        page.screenshot(path=f"{OUT}/12-build-playing.png")
        page.wait_for_timeout(1800)

        # install tab
        page.evaluate("document.getElementById('install').scrollIntoView({block:'start'})")
        page.wait_for_timeout(400)
        page.locator("#install").get_by_role("tab", name="MCP 服务器").click()
        page.wait_for_timeout(300)
        page.screenshot(path=f"{OUT}/13-install-mcp.png")

        # footer
        page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
        page.wait_for_timeout(1200)
        page.screenshot(path=f"{OUT}/14-footer.png")

        heights = page.evaluate("({h: document.body.scrollHeight, w: document.documentElement.scrollWidth, cw: window.innerWidth})")
        print("layout:", json.dumps(heights))
        print("status:", status)
        print("audio:", audio_state)
        ctx.close()

        # mobile
        mctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        mp = mctx.new_page()
        mp.on("pageerror", lambda e: logs.append(f"[mobile pageerror] {e}"))
        mp.goto(URL, wait_until="networkidle")
        mp.evaluate("document.fonts.ready")
        mp.wait_for_timeout(1500)
        mp.screenshot(path=f"{OUT}/20-m-hero.png")
        for i, sid in enumerate(["wall", "make", "build"]):
            mp.evaluate(f"document.getElementById('{sid}').scrollIntoView({{block:'start'}})")
            mp.wait_for_timeout(700)
            mp.screenshot(path=f"{OUT}/{i+21:02d}-m-{sid}.png")
        mw = mp.evaluate("({w: document.documentElement.scrollWidth, cw: window.innerWidth, h: document.body.scrollHeight})")
        print("mobile:", json.dumps(mw))
        mctx.close()
        browser.close()

    print("--- logs ---")
    for l in logs[:40]:
        print(l)

run()
