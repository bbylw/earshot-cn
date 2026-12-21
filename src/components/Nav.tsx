import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Menu, Volume2, VolumeX, X } from "lucide-react";
import { isMuted, subscribe, toggleMute } from "../audio/engine";
import { scrollToId, scrollToTop, setScrollLocked } from "../lib/scroll";
import { GithubMark, WaveMark } from "./ui";

const LINKS: { id: string; label: string; no: string; desc: string }[] = [
  { id: "wall", label: "声音墙", no: "02", desc: "922 个可点击的声音点" },
  { id: "make", label: "点单", no: "03", desc: "说出想要的声音" },
  { id: "catalogue", label: "目录", no: "04", desc: "11 个抽屉与 922 个设计" },
  { id: "build", label: "配方", no: "05", desc: "目录里没有的就现场拼" },
  { id: "listen", label: "聆听", no: "06", desc: "十个问题，十条命令" },
  { id: "install", label: "安装", no: "07", desc: "从零到第一声" },
];

function SoundToggle({ compact = false }: { compact?: boolean }) {
  const muted = useSyncExternalStore(subscribe, isMuted, () => false);
  return (
    <button
      type="button"
      onClick={toggleMute}
      aria-pressed={!muted}
      aria-label={muted ? "打开页面声音" : "关闭页面声音"}
      className={`inline-flex h-9 items-center gap-2 rounded-full border px-3 font-mono text-[11px] transition-colors ${
        muted
          ? "border-line text-muted hover:border-paper hover:text-paper"
          : "border-lime/60 text-lime hover:bg-lime hover:text-ink"
      }`}
    >
      {muted ? <VolumeX className="size-3.5" /> : <Volume2 className="size-3.5" />}
      {!compact && <span>{muted ? "声音 关" : "声音 开"}</span>}
    </button>
  );
}

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState<string>("top");
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      setScrolled(y > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${ratio})`;
        progressRef.current.style.opacity = y > 24 ? "1" : "0";
      }

      // Scroll-spy: the section crossing 40% of the viewport wins.
      const marker = y + window.innerHeight * 0.38;
      let current = "top";
      for (const id of ["top", ...LINKS.map((l) => l.id), "honesty"]) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= marker) current = id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const closeMenu = useCallback((restoreFocus = false) => {
    setScrollLocked(false);
    setOpen(false);
    if (restoreFocus) requestAnimationFrame(() => menuButtonRef.current?.focus());
  }, []);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    setScrollLocked(true);
    const main = document.querySelector("main");
    const footer = document.querySelector("footer");
    main?.setAttribute("inert", "");
    footer?.setAttribute("inert", "");

    const focusFirst = window.setTimeout(() => {
      drawerRef.current?.querySelector<HTMLElement>("a, button")?.focus();
    }, 30);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeMenu(true);
        return;
      }
      if (e.key !== "Tab") return;
      const focusables = Array.from(
        document.querySelectorAll<HTMLElement>(
          "header a, header button, #mobile-nav a, #mobile-nav button",
        ),
      ).filter((el) => !el.hasAttribute("disabled") && el.offsetParent !== null);
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) closeMenu();
    };

    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.clearTimeout(focusFirst);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      main?.removeAttribute("inert");
      footer?.removeAttribute("inert");
      setScrollLocked(false);
      root.classList.remove("lenis-stopped");
    };
  }, [open, closeMenu]);

  const go = (id: string) => {
    closeMenu();
    scrollToId(id);
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
          scrolled || open
            ? "border-b border-line bg-ink/85 backdrop-blur-xl"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <div className="shell flex h-16 items-center gap-6">
          <button
            type="button"
            onClick={() => {
              closeMenu();
              scrollToTop();
            }}
            className="flex shrink-0 items-center gap-2.5"
            aria-label="earshot · 回到顶部"
          >
            <WaveMark className="h-4 w-7 text-lime" />
            <span className="font-mono text-[17px] font-bold tracking-[-0.02em]">earshot</span>
            <span className="hidden rounded-full border border-line px-2 py-0.5 font-mono text-[10px] text-muted sm:inline">
              v1.0.0
            </span>
          </button>

          <nav className="ml-auto hidden items-center gap-1 lg:flex" aria-label="页面导航">
            {LINKS.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => go(l.id)}
                className="nav-link"
                data-active={active === l.id}
                aria-current={active === l.id ? "location" : undefined}
              >
                <span className="font-mono text-[9px] text-muted-2">{l.no}</span>
                {l.label}
              </button>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2 lg:ml-2">
            <SoundToggle />
            <a
              href="https://github.com/Leonxlnx/earshot"
              target="_blank"
              rel="noreferrer"
              className="hidden h-9 items-center gap-1.5 rounded-full border border-line px-3 font-mono text-[11px] text-paper/80 transition-colors hover:border-lime hover:text-lime sm:inline-flex"
            >
              <GithubMark className="size-3.5" />
              GitHub
            </a>
            <button
              ref={menuButtonRef}
              type="button"
              className="inline-flex size-9 items-center justify-center rounded-full border border-line text-paper transition-colors hover:border-lime hover:text-lime lg:hidden"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? "关闭导航菜单" : "打开导航菜单"}
            >
              {open ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
          </div>
        </div>
        <div ref={progressRef} className="scroll-progress" aria-hidden="true" />
      </header>

      {open && (
        <div
          ref={drawerRef}
          id="mobile-nav"
          className="fixed inset-x-0 top-16 bottom-0 z-40 flex flex-col overflow-y-auto overscroll-contain border-t border-line bg-ink/97 backdrop-blur-2xl lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="导航菜单"
        >
          <nav className="shell flex-1 py-4" aria-label="移动端导航">
            <ul className="divide-y divide-line">
              {LINKS.map((l) => (
                <li key={l.id}>
                  <button
                    type="button"
                    onClick={() => go(l.id)}
                    className="group flex w-full items-center gap-4 py-4 text-left"
                  >
                    <span
                      className={`font-mono text-[10px] ${
                        active === l.id ? "text-lime" : "text-muted-2"
                      }`}
                    >
                      {l.no}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block text-[19px] font-medium transition-colors ${
                          active === l.id ? "text-lime" : "text-paper/85 group-hover:text-paper"
                        }`}
                      >
                        {l.label}
                      </span>
                      <span className="mt-0.5 block text-[12px] text-muted-2">{l.desc}</span>
                    </span>
                    <span
                      className={`size-1.5 rounded-full transition-colors ${
                        active === l.id ? "bg-lime" : "bg-transparent"
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </li>
              ))}
            </ul>

            <div className="mt-6 grid gap-2.5 pb-4">
              <a
                href="https://github.com/Leonxlnx/earshot"
                target="_blank"
                rel="noreferrer"
                className="btn btn-lime h-12 w-full"
              >
                <GithubMark className="size-4" />
                GitHub
              </a>
              <button
                type="button"
                onClick={() => {
                  closeMenu();
                  scrollToId("install");
                }}
                className="btn btn-ghost h-12 w-full"
              >
                直接看安装方式
              </button>
            </div>
          </nav>
          <p className="shell pb-[max(1.25rem,env(safe-area-inset-bottom))] font-mono text-[10px] tracking-wider text-muted-2">
            earshot v1.0.0 · MIT · 纯 CPU 渲染
          </p>
        </div>
      )}
    </>
  );
}
