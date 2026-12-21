import sys, json
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:5174/"

MEASURE = """(samples) => new Promise((resolve) => {
  const list = window.__analysers || [];
  if (!list.length) return resolve({ ok: false, reason: 'no analyser' });
  const a = list[list.length - 1];
  const d = new Uint8Array(a.fftSize);
  let best = { ptp: 0, rms: 0 };
  let n = 0;
  const tick = () => {
    a.getByteTimeDomainData(d);
    let mn = 255, mx = 0, sum = 0;
    for (const v of d) { mn = Math.min(mn, v); mx = Math.max(mx, v); sum += (v - 128) * (v - 128); }
    const rms = Math.sqrt(sum / d.length);
    if (mx - mn > best.ptp) best = { ptp: mx - mn, rms: +rms.toFixed(2) };
    if (++n < samples) setTimeout(tick, 25);
    else resolve({ ok: best.ptp > 4, state: a.context.state, sr: a.context.sampleRate, ...best, starts: window.__starts });
  };
  tick();
})"""

def run(page, name, click, out):
    click()
    r = page.evaluate(MEASURE, 28)
    out[name] = r

with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True, args=["--autoplay-policy=no-user-gesture-required"])
    ctx = b.new_context(viewport={"width": 1440, "height": 900})
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    page.add_init_script("""
      window.__analysers = [];
      window.__starts = 0;
      const orig = AudioContext.prototype.createAnalyser;
      AudioContext.prototype.createAnalyser = function () { const a = orig.call(this); window.__analysers.push(a); return a; };
      const os = OscillatorNode.prototype.start;
      OscillatorNode.prototype.start = function (...a) { window.__starts++; return os.apply(this, a); };
      const bs = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function (...a) { window.__starts++; return bs.apply(this, a); };
    """)
    page.goto(URL, wait_until="networkidle")
    page.wait_for_timeout(900)
    out = {}
    run(page, "hero knock", lambda: page.locator("section#top button", has_text="试听").first.click(), out)
    page.wait_for_timeout(1300)
    run(page, "hero campfire", lambda: (page.locator("#top").get_by_role("tab", name="营火 24 秒").click(), page.wait_for_timeout(1000), page.locator("section#top button", has_text="试听").first.click()), out)
    page.wait_for_timeout(1200)
    run(page, "axes click", lambda: page.locator("#make button", has_text="按这个性格播放").click(), out)
    page.wait_for_timeout(600)
    run(page, "axes chime big", lambda: (page.locator("#make").get_by_role("button", name="钟鸣").click(), page.wait_for_timeout(300), page.locator("#make button", has_text="空旷的回声").click()), out)
    page.wait_for_timeout(900)
    run(page, "recipe crash", lambda: page.locator("#build button", has_text="听这段配方").click(), out)
    page.wait_for_timeout(3300)
    run(page, "recipe tin roof", lambda: (page.locator("#build").get_by_role("button", name="tin_roof_rain").click(), page.locator("#build button", has_text="听这段配方").click()), out)
    page.wait_for_timeout(4300)
    run(page, "recipe car passing", lambda: (page.locator("#build").get_by_role("button", name="car_passing").click(), page.locator("#build button", has_text="听这段配方").click()), out)
    page.wait_for_timeout(6500)
    # wall: click legend buttons 2..11 (figures, ambience, drums, chip, music)
    for label in ["界面与游戏乐句", "环境声", "鼓", "芯片音", "音乐循环", "界面"]:
        page.evaluate("document.getElementById('wall').scrollIntoView()")
        run(page, f"wall {label}", lambda label=label: page.locator("#wall .grid button", has_text=label).first.click(), out)
        page.wait_for_timeout(900)
    print(json.dumps(out, ensure_ascii=False, indent=1))
    print("errors:", errs[:10])
    b.close()
