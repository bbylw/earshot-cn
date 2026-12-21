import { Arrow, CopyButton, Reveal, WaveMark } from "./ui";
import { scrollToId, scrollToTop } from "../lib/scroll";

const RESOURCES: { label: string; href: string; note: string }[] = [
  { label: "GitHub 仓库", href: "https://github.com/Leonxlnx/earshot", note: "Leonxlnx/earshot" },
  {
    label: "官方英文站",
    href: "https://leonxlnx.github.io/earshot-site/",
    note: "在浏览器里听 922 个声音",
  },
  {
    label: "更新日志",
    href: "https://github.com/Leonxlnx/earshot/blob/main/CHANGELOG.md",
    note: "v1.0.0 · 2026-11-20",
  },
  {
    label: "docs/MAKE.md",
    href: "https://github.com/Leonxlnx/earshot/blob/main/docs/MAKE.md",
    note: "点单与配方的全部字段",
  },
  {
    label: "docs/BUILD.md",
    href: "https://github.com/Leonxlnx/earshot/blob/main/docs/BUILD.md",
    note: "build 的循环、语法与边界",
  },
  {
    label: "docs/VALIDATION.md",
    href: "https://github.com/Leonxlnx/earshot/blob/main/docs/VALIDATION.md",
    note: "每个数字的测量方法",
  },
  {
    label: "docs/LIMITS.md",
    href: "https://github.com/Leonxlnx/earshot/blob/main/docs/LIMITS.md",
    note: "它做不到的一切",
  },
];

const SECTIONS: { id: string; label: string }[] = [
  { id: "wall", label: "声音墙 · 922 个设计" },
  { id: "make", label: "点单 · 八轴调音台" },
  { id: "catalogue", label: "目录 · 11 个抽屉" },
  { id: "build", label: "配方 · 现场造一个" },
  { id: "listen", label: "聆听 · 十条命令" },
  { id: "install", label: "安装 · 从零到第一声" },
];

const CMD = `npx skills add Leonxlnx/earshot`;

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-line bg-ink pt-20 md:pt-28">
      <div className="shell">
        <Reveal className="grid gap-8 border-b border-line pb-12 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <span className="label text-muted">现在，轮到你的智能体了</span>
            <h2 className="display mt-4 text-[clamp(2.4rem,6vw,5rem)]">
              让智能体，
              <br />
              开口发声。
            </h2>
          </div>
          <div className="md:col-span-5">
            <div className="rounded-2xl border border-line bg-panel/70 p-4">
              <span className="label text-muted-2">装上两个智能体技能</span>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <code className="min-w-0 flex-1 font-mono text-[12.5px] break-all text-lime">
                  {CMD}
                </code>
                <CopyButton text={CMD} label="复制" className="shrink-0" />
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <a
                href="https://github.com/Leonxlnx/earshot"
                target="_blank"
                rel="noreferrer"
                className="btn btn-lime"
              >
                <svg viewBox="0 0 16 16" className="size-4" fill="currentColor" aria-hidden="true">
                  <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
                </svg>
                去 GitHub 看看
                <Arrow className="size-3" />
              </a>
              <button type="button" onClick={() => scrollToId("wall")} className="btn btn-ghost">
                再听一遍声音墙
              </button>
            </div>
          </div>
        </Reveal>

        <div className="grid gap-10 py-12 md:grid-cols-12 md:py-14">
          <div className="md:col-span-5">
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-2.5"
              aria-label="回到顶部"
            >
              <WaveMark className="h-4 w-7 text-lime" />
              <span className="font-mono text-[18px] font-bold tracking-[-0.02em] text-paper">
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
            <p className="mt-4 max-w-sm font-mono text-[10.5px] leading-relaxed text-muted-2">
              非官方页面，内容译写自 Leonxlnx/earshot 的 README 与 docs（v1.0.0）。
              页面里能听到的声音全部由浏览器 Web Audio 现场合成，用于示意 earshot 的渲染结果，并非
              earshot 引擎的输出录音；输出示例节选自在仓库与官方站点公开的真实运行结果。
            </p>
          </div>
          <div className="md:col-span-4">
            <span className="label text-muted-2">资料与文档</span>
            <ul className="mt-4 space-y-3">
              {RESOURCES.map((r) => (
                <li key={r.label}>
                  <a
                    href={r.href}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-baseline gap-2 text-[13.5px] text-paper/80 transition-colors hover:text-lime"
                  >
                    <span>{r.label}</span>
                    <span className="font-mono text-[10px] text-muted-2">{r.note}</span>
                    <Arrow className="ml-auto size-2.5 shrink-0 opacity-40 group-hover:opacity-100" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="md:col-span-3">
            <span className="label text-muted-2">本页目录</span>
            <ul className="mt-4 space-y-3">
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => scrollToId(s.id)}
                    className="text-left text-[13.5px] text-paper/80 transition-colors hover:text-lime"
                  >
                    {s.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="relative overflow-hidden pb-8 select-none" aria-hidden="true">
          <div className="outline-text text-center font-serif text-[clamp(5rem,22vw,19rem)] leading-[0.9] font-black tracking-[-0.05em]">
            earshot
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-line py-5 font-mono text-[10.5px] text-muted-2 sm:flex-row sm:items-center sm:justify-between">
          <span>MIT · 非官方页面 · 内容基于 Leonxlnx/earshot v1.0.0</span>
          <span className="flex flex-wrap items-center gap-x-2">
            <span>Vite+</span>
            <span>·</span>
            <span>React 19</span>
            <span>·</span>
            <span>Tailwind CSS v4</span>
            <span>·</span>
            <span>Motion</span>
            <span>·</span>
            <span>Web Audio</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
