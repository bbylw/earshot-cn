import { GithubMark, Reveal, WaveMark } from "./ui";
import { scrollToId, scrollToTop } from "../lib/scroll";

const SECTIONS: { id: string; label: string }[] = [
  { id: "wall", label: "声场" },
  { id: "make", label: "点单" },
  { id: "build", label: "配方" },
  { id: "listen", label: "聆听" },
  { id: "honesty", label: "边界" },
  { id: "install", label: "安装" },
];

const DOCS: { label: string; href: string }[] = [
  { label: "README", href: "https://github.com/Leonxlnx/earshot/blob/main/README.md" },
  { label: "MAKE.md", href: "https://github.com/Leonxlnx/earshot/blob/main/docs/MAKE.md" },
  { label: "BUILD.md", href: "https://github.com/Leonxlnx/earshot/blob/main/docs/BUILD.md" },
  {
    label: "VALIDATION.md",
    href: "https://github.com/Leonxlnx/earshot/blob/main/docs/VALIDATION.md",
  },
  { label: "LIMITS.md", href: "https://github.com/Leonxlnx/earshot/blob/main/docs/LIMITS.md" },
];

const PROJECT: { label: string; href: string }[] = [
  { label: "GitHub", href: "https://github.com/Leonxlnx/earshot" },
  { label: "英文介绍页", href: "https://leonxlnx.github.io/earshot-site/" },
  {
    label: "录音来源",
    href: "https://github.com/Leonxlnx/earshot/blob/main/earshot/data/notes/CREDITS.md",
  },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-line bg-ink pt-14 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:pt-20">
      <div
        className="pointer-events-none absolute -top-64 left-1/2 h-[520px] w-[900px] max-w-[130vw] -translate-x-1/2 rounded-full opacity-[0.11] blur-[120px]"
        style={{ background: "radial-gradient(closest-side, #d7ff3e, transparent)" }}
        aria-hidden="true"
      />
      <div
        className="dot-grid pointer-events-none absolute inset-x-0 top-0 h-[440px] opacity-25 [mask-image:linear-gradient(to_bottom,black,transparent)]"
        aria-hidden="true"
      />

      <div className="shell relative">
        <Reveal className="grid gap-10 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-5">
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex min-h-9 items-center gap-2.5"
              aria-label="回到顶部"
            >
              <WaveMark className="h-4 w-7 text-lime" />
              <span className="font-mono text-[19px] font-bold tracking-[-0.02em] text-paper">
                earshot
              </span>
              <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] text-muted">
                v1.0.0
              </span>
            </button>
            <p className="mt-4 max-w-sm text-[13px] leading-[1.9] text-muted">
              给编程智能体的音效引擎：用一句话提出请求，在本地 CPU
              上用代码渲染出新的声音；目录里没有的，就由录音部件现场拼出来。
            </p>
            <p className="mt-3 max-w-sm font-mono text-[10.5px] leading-[1.8] text-muted-2">
              页面试听由浏览器 Web Audio 实时合成，用于示意音色；终端输出节选自公开运行记录。
            </p>
            <a
              href="https://github.com/Leonxlnx/earshot"
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-line px-3.5 py-2 text-[12.5px] text-paper/85 transition-colors hover:border-lime hover:text-lime"
            >
              <GithubMark className="size-3.5" />
              GitHub
            </a>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:col-span-7 md:grid-cols-3 md:gap-8">
            <nav aria-label="站内导航">
              <h3 className="label text-muted-2">站内</h3>
              <ul className="mt-4 space-y-1">
                {SECTIONS.map((s) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => scrollToId(s.id)}
                      className="footer-link text-left"
                    >
                      {s.label}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="项目文档">
              <h3 className="label text-muted-2">文档</h3>
              <ul className="mt-4 space-y-1">
                {DOCS.map((d) => (
                  <li key={d.label}>
                    <a
                      href={d.href}
                      target="_blank"
                      rel="noreferrer"
                      className="footer-link font-mono text-[12.5px]"
                    >
                      {d.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="项目链接" className="col-span-2 md:col-span-1">
              <h3 className="label text-muted-2">项目</h3>
              <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-1 md:flex-col md:gap-0">
                {PROJECT.map((p) => (
                  <li key={p.label}>
                    <a href={p.href} target="_blank" rel="noreferrer" className="footer-link">
                      {p.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </Reveal>

        <div className="relative mt-12 overflow-hidden select-none md:mt-14" aria-hidden="true">
          <div className="outline-text text-center font-serif text-[clamp(4rem,22vw,19rem)] leading-[0.82] font-black tracking-[-0.05em]">
            earshot
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-4 border-t border-line pt-5 font-mono text-[10.5px] text-muted-2 md:flex-row md:items-center md:justify-between md:gap-6">
          <div className="flex flex-col gap-1.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-3 sm:gap-y-1">
            <span>MIT License · earshot v1.0.0</span>
            <span className="hidden text-muted-2/60 sm:inline">/</span>
            <span>Vite+ · React 19 · Tailwind CSS v4</span>
          </div>
          <button type="button" onClick={scrollToTop} className="footer-top-btn">
            回到顶部
          </button>
        </div>
      </div>
    </footer>
  );
}
