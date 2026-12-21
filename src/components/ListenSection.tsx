import { useState } from "react";
import { Ear, ScanLine } from "lucide-react";
import { LISTEN_COMMANDS } from "../data/site";
import { Reveal, SectionHead } from "./ui";

const ZONES = [
  { label: "no match", from: 0, to: 1, color: "rgba(236,231,218,0.16)" },
  { label: "weak", from: 1, to: 2, color: "rgba(236,231,218,0.28)" },
  { label: "plausible", from: 2, to: 3, color: "rgba(155,231,255,0.55)" },
  { label: "strong", from: 3, to: 5, color: "#d7ff3e" },
];

const MODES = [
  { id: "match", label: "match · 打分", icon: Ear },
  { id: "find", label: "find · 找片段", icon: ScanLine },
] as const;

type ListenMode = (typeof MODES)[number]["id"];

function MatchMeter() {
  const z = 3.7;
  const pct = (z / 5) * 100;
  return (
    <div className="mt-7">
      <div className="relative h-8">
        {ZONES.map((zone) => (
          <div
            key={zone.label}
            className="absolute top-2 h-2 rounded-full"
            style={{
              left: `${(zone.from / 5) * 100}%`,
              width: `${((zone.to - zone.from) / 5) * 100}%`,
              background: zone.color,
            }}
          />
        ))}
        <div className="absolute top-0 h-6 w-px bg-lime" style={{ left: `${pct}%` }} />
        <div
          className="absolute top-0 size-2 -translate-x-1/2 rotate-45 bg-lime"
          style={{ left: `${pct}%` }}
        />
        <span
          className="absolute -top-0.5 translate-x-2 font-mono text-[10px] font-bold text-lime"
          style={{ left: `${pct}%` }}
        >
          z +3.7
        </span>
      </div>
      <div className="mt-1 flex justify-between font-mono text-[9px] text-muted-2">
        {ZONES.map((zone) => (
          <span key={zone.label} style={{ width: `${((zone.to - zone.from) / 5) * 100}%` }}>
            {zone.label}
          </span>
        ))}
      </div>
    </div>
  );
}

function FindStrip() {
  const total = 13;
  const hits = [
    { from: 3.94, to: 4.19, label: "0:03.94", z: "+4.1" },
    { from: 10.6, to: 10.86, label: "0:10.60", z: "+4.2" },
  ];
  return (
    <div className="mt-6">
      <div className="relative h-10 overflow-hidden rounded-lg border border-line bg-ink/70">
        <div className="absolute inset-0 flex justify-between px-2 opacity-60">
          {Array.from({ length: 13 }).map((_, i) => (
            <span key={i} className="h-full w-px bg-line" />
          ))}
        </div>
        {hits.map((h) => (
          <div
            key={h.label}
            className="absolute top-1.5 bottom-1.5 rounded-sm bg-lime shadow-[0_0_12px_rgba(215,255,62,0.6)]"
            style={{
              left: `${(h.from / total) * 100}%`,
              width: `${Math.max(1.2, ((h.to - h.from) / total) * 100)}%`,
            }}
            title={`${h.label} z ${h.z}`}
          />
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between font-mono text-[9.5px] text-muted-2">
        <span>0:00</span>
        <span>0:13</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {hits.map((h) => (
          <span
            key={h.label}
            className="inline-flex items-center gap-2 rounded-full border border-lime/30 bg-lime/8 px-2.5 py-1 font-mono text-[10.5px] text-lime"
          >
            {h.label}
            <span className="text-paper/65">{h.z}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function ListenSection() {
  const [mode, setMode] = useState<ListenMode>("match");

  const onModeKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const keys = ["ArrowRight", "ArrowLeft", "Home", "End"];
    if (!keys.includes(e.key)) return;
    e.preventDefault();
    const idx = MODES.findIndex((m) => m.id === mode);
    let next = idx;
    if (e.key === "ArrowRight") next = (idx + 1) % MODES.length;
    if (e.key === "ArrowLeft") next = (idx - 1 + MODES.length) % MODES.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = MODES.length - 1;
    const target = MODES[next];
    setMode(target.id);
    requestAnimationFrame(() => document.getElementById(`listen-tab-${target.id}`)?.focus());
  };

  return (
    <section id="listen" className="border-t border-line py-20 md:py-28">
      <div className="shell">
        <SectionHead
          no="04"
          en="LISTEN · 聆听"
          title={<>它也长着耳朵。</>}
          lead={
            <>
              除了做声音，earshot 还能听：任何声音文件都能被讲成一句话和一组数字。聆听来自附加包
              listen —— 两个开源模型当耳朵，一组测量当常识。模型只做评判，从不生成音频。
            </>
          }
        />

        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <Reveal className="lg:col-span-6">
            <div className="overflow-hidden rounded-[1.5rem] border border-line bg-[#10100c]/85 shadow-[0_30px_80px_-50px_rgba(0,0,0,0.9)]">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line px-4 py-3 md:px-5">
                <span className="label text-muted-2">聆听试听台</span>
                <div
                  className="ml-auto flex rounded-full border border-line p-1"
                  role="tablist"
                  aria-label="聆听模式"
                  onKeyDown={onModeKey}
                >
                  {MODES.map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      id={`listen-tab-${id}`}
                      type="button"
                      role="tab"
                      aria-selected={mode === id}
                      aria-controls="listen-panel"
                      tabIndex={mode === id ? 0 : -1}
                      onClick={() => setMode(id)}
                      className={`inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[10.5px] transition-colors ${
                        mode === id ? "bg-lime text-ink" : "text-paper/65 hover:text-paper"
                      }`}
                    >
                      <Icon className="size-3" />
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div
                id="listen-panel"
                role="tabpanel"
                aria-labelledby={`listen-tab-${mode}`}
                className="min-h-[268px] px-4 py-5 font-mono text-[11px] leading-[1.85] md:px-5 md:text-[11.5px]"
              >
                {mode === "match" ? (
                  <div>
                    <div className="break-all text-paper/65">
                      <span className="mr-2 text-lime">$</span>
                      earshot match key.ogg &quot;a deep thocky mechanical keyboard press&quot;
                      --alts &quot;a clicky blue switch keyboard&quot; &quot;a mouse click&quot;
                    </div>
                    <div className="mt-2 break-words text-paper">
                      <span className="text-muted">rating:</span>{" "}
                      <span className="font-bold text-lime">strong</span>{" "}
                      <span className="text-muted">
                        (z +3.7; would rank #2 among 322 vocabulary descriptions)
                      </span>
                    </div>
                    <MatchMeter />
                  </div>
                ) : (
                  <div>
                    <div className="break-all text-paper/65">
                      <span className="mr-2 text-lime">$</span>
                      earshot find keys.ogg &quot;a single mechanical key press&quot; --top 4
                    </div>
                    <p className="mt-2 text-paper/80">
                      <span className="text-muted">found:</span> 2 strokes in a 13 s recording
                    </p>
                    <FindStrip />
                  </div>
                )}
              </div>

              <div className="border-t border-line bg-ink/60 px-4 py-3.5 font-mono text-[10.5px] leading-relaxed text-muted">
                判为 strong 的真实录音里，98% 属于正确的类别、61% 命中精确变体（125 段留出录音）。
                match 给整段打分，find 在长录音里定位最像的片段。
              </div>
            </div>

            <p className="mt-4 text-[12px] leading-[1.9] text-muted-2">
              <span className="text-muted">两只耳朵 + 测量：</span>CLAP{" "}
              <span className="font-mono text-[11px] text-paper/65">laion/larger_clap_general</span>
              （Apache-2.0）连接文字与声音；AudioSet 标注器{" "}
              <span className="font-mono text-[11px] text-paper/65">
                MIT/ast-finetuned-audioset
              </span>
              （BSD-3-Clause）当第二意见；LUFS、真峰值、包络、频谱与节拍做硬测量。首次聆听下载约 1.1
              GB，之后离线缓存；
              <span className="font-mono text-[11px] text-paper/65">EARSHOT_OFFLINE=1</span>{" "}
              可强制离线。
            </p>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-6">
            <div className="flex items-baseline justify-between border-b border-line pb-3">
              <span className="label text-muted">十个问题，十条命令</span>
              <span className="font-mono text-[10px] text-muted-2">CLI / MCP / Python</span>
            </div>
            <ul className="grid gap-x-6 sm:grid-cols-2">
              {LISTEN_COMMANDS.map((c, i) => (
                <li
                  key={c.cmd}
                  className="border-b border-line py-3.5 transition-colors hover:bg-panel/30 sm:px-1"
                >
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-[9.5px] text-muted-2">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <code className="font-mono text-[12px] text-lime/90">{c.cmd}</code>
                  </div>
                  <p className="mt-1 pl-5 text-[12.5px] leading-[1.75] text-muted">{c.zh}</p>
                </li>
              ))}
            </ul>
            <p className="mt-5 font-mono text-[10.5px] leading-[1.85] text-muted-2">
              每个 CLI 调用都是新进程，要先加载模型（约 20–40 秒）；要做很多次聆听，用 MCP
              服务器或一段 Python 脚本，模型会常驻。make、sounds、recipe、pack、measure、sfx、kit
              不加载模型。另有 doctor、profile、llm（使用自有 Gemini 密钥、确认后才上传）三个命令。
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
