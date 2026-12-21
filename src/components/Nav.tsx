import { useEffect, useState, useSyncExternalStore } from "react";
import { Menu, Volume2, VolumeX, X } from "lucide-react";
import { isMuted, subscribe, toggleMute } from "../audio/engine";
import { scrollToId, scrollToTop } from "../lib/scroll";
import { Arrow, WaveMark } from "./ui";

const LINKS: { id: string; label: string; no: string }[] = [
  { id: "wall", label: "声音墙", no: "02" },
  { id: "make", label: "点单", no: "03" },
  { id: "catalogue", label: "目录", no: "04" },
  { id: "build", label: "配方", no: "05" },
  { id: "listen", label: "聆听", no: "06" },
  { id: "install", label: "安装", no: "07" },
];

function SoundToggle({ compact = false }: { compact?: boolean }) {
  const muted = useSyncExternalStore(subscribe, isMuted, () => false);
  return (
    <button
      type="button"
      onClick={toggleMute}
      aria-pressed={!muted}
      aria-label={muted ? "打开页面声音" : "关闭页面声音"}
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-[11px] transition-colors ${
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
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (id: string) => {
    setOpen(false);
    scrollToId(id);
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
          scrolled
            ? "border-b border-line bg-ink/80 backdrop-blur-xl"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <div className="shell flex h-16 items-center gap-6">
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              scrollToTop();
            }}
            className="flex shrink-0 items-center gap-2.5"
            aria-label="回到顶部"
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
                className="group inline-flex items-baseline gap-1.5 rounded-full px-3 py-2 text-[13px] text-paper/70 transition-colors hover:text-lime"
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
              className="hidden items-center gap-1.5 rounded-full border border-line px-3 py-1.5 font-mono text-[11px] text-paper/80 transition-colors hover:border-lime hover:text-lime sm:inline-flex"
            >
              <svg viewBox="0 0 16 16" className="size-3.5" fill="currentColor" aria-hidden="true">
                <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
              </svg>
              GitHub
              <span className="text-muted">7.6k★</span>
              <Arrow className="size-2.5" />
            </a>
            <button
              type="button"
              className="inline-flex size-9 items-center justify-center rounded-full border border-line text-paper lg:hidden"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-label={open ? "关闭导航菜单" : "打开导航菜单"}
            >
              {open ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div className="fixed inset-x-0 top-16 z-40 border-b border-line bg-ink/95 backdrop-blur-xl lg:hidden">
          <nav className="shell grid grid-cols-2 gap-px py-3" aria-label="移动端导航">
            {LINKS.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => go(l.id)}
                className="flex items-baseline gap-2 px-2 py-3 text-left text-[15px] text-paper/85 hover:text-lime"
              >
                <span className="font-mono text-[10px] text-muted-2">{l.no}</span>
                {l.label}
              </button>
            ))}
            <a
              href="https://github.com/Leonxlnx/earshot"
              target="_blank"
              rel="noreferrer"
              className="col-span-2 flex items-center justify-between border-t border-line px-2 pt-3 font-mono text-xs text-muted"
            >
              github.com/Leonxlnx/earshot
              <Arrow />
            </a>
          </nav>
        </div>
      )}
    </>
  );
}
