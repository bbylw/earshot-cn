# earshot 介绍页

earshot 的非官方介绍页。内容译写自 [Leonxlnx/earshot](https://github.com/Leonxlnx/earshot) 的 README 与 docs（v1.0.0），用一个可以「听」的页面讲清楚它是什么：给编程智能体的开源音效引擎，用一句话提出请求，在本地 CPU 上用代码渲染出 922 个声音设计中的一段新声音。

## 技术栈

- **Vite+ 1.11（`vp`）**：Vite 8 / Rolldown、Vitest、Oxlint、Oxfmt、TypeScript 7 一把梭；包管理用 **pnpm 12**
- **React 19** + `motion`（滚动入场）+ `lenis`（平滑滚动）
- **Tailwind CSS v4**（`@tailwindcss/vite`，设计令牌写在 `src/index.css` 的 `@theme` 里）
- **Fontsource 本地托管字体**：思源宋体 / 思源黑体（Noto Serif SC / Noto Sans SC Variable）、JetBrains Mono
- **Web Audio API**：页面里所有能听到的声音都是浏览器现场合成的示意声

## 页面里有什么

| 区块                        | 交互                                                                                                   |
| --------------------------- | ------------------------------------------------------------------------------------------------------ |
| Hero · 把一句话，渲染成声音 | 演示终端：6 个真实请求示例，打字机输出 + 可试听；全页示波器实时反映正在播放的声音                      |
| 02 声音墙                   | 922 个点按 11 个分组的真实数量排布的 Canvas 点阵，悬停看名字、点击发声                                 |
| 03 点单                     | 请求词表、八轴调音台（拖动滑块实时改变声音）、七段式回答标注                                           |
| 04 目录                     | 11 个分类卡片，示例 id 可点击试听                                                                      |
| 05 配方                     | car_crash / tin_roof_rain / car_passing 三份真实配方：时间线、可播放、JSON 高亮；万马奔腾的 build 记录 |
| 06 聆听                     | match / find 示例、z 分数仪表、十条聆听命令                                                            |
| 07 交付与安装               | ui / game / arcade / film 套装、格式与响度说明、六种安装方式（可复制）                                 |
| 08 边界与验证               | 浅色纸面区块：验证台账、七条限制、许可说明                                                             |

> 免责声明：输出示例节选自在仓库与官方站点公开的真实运行结果；试听声音由 `src/audio/engine.ts` 用 Web Audio 合成，用于示意 earshot 的渲染效果，并非 earshot Python 引擎的输出录音。

## 开发

```bash
pnpm install
pnpm dev          # 等价于 vp dev
pnpm build        # tsc -b && vp build
pnpm test         # vp test
pnpm lint         # vp lint
pnpm exec vp check --fix   # 格式化 + lint + 类型检查
pnpm preview      # vp preview
```

要求 Node 26+（脚手架自带 `devEngines` 约束）与 pnpm 12。

## 目录

```
src/
  audio/engine.ts       Web Audio 合成引擎：预设音、11 组类别声、八轴调音台、三份配方
  components/           各页面区块与 UI 原语
  data/site.ts          全部中文文案与结构化数据（922 设计、配方、验证数字……）
  lib/                  Lenis 滚动封装、JSON 高亮
  test/site.test.ts     数据与高亮的单元测试
scripts/
  shoot.py              桌面 / 移动端截图与交互冒烟（Playwright for Python，可选）
  audiocheck.py         用 AnalyserNode 验证每个按钮确实发出了声音（可选）
```

`scripts/*.py` 需要本机有 Python Playwright 与 Chrome，用法：`python scripts/shoot.py http://127.0.0.1:5174/`（`vp dev` 默认端口为 5173，被占用时会顺延）。
