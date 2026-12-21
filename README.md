# earshot

[![在 GitHub 上赞助 Leon Lin](https://raw.githubusercontent.com/Leonxlnx/earshot/main/.github/sponsor.svg)](https://github.com/sponsors/Leonxlnx)

> 本文译自 [Leonxlnx/earshot 的 README](https://github.com/Leonxlnx/earshot/blob/main/README.md)（v1.0.0）。命令、参数与示例输出保留原文；文档与源码链接指向原仓库。

earshot 为听不见声音的编程智能体制作音效。智能体用文字提出请求，earshot 从 922 个设计的目录中作答——其中大多数写实的设计，是把真实录过的声音用代码重建——并为最合适的那一个渲染出一个全新的版本。目录里没有的东西，回答会直截了当地说明，然后 `earshot build` 用录音部件把它拼出来：智能体用文字点名各个部件，earshot 为每个部件找到一段录音，把它们排成一份配方，再用自己的耳朵（一个聆听模型）去听结果，说出它有多贴合、还差在哪里。earshot 也能听任何声音文件，并用文字和数字把它描述出来。

它是为 Claude Code 这类编写界面、游戏和影片代码的智能体，以及与它们共事的人而做的。它以命令行、Python 包、MCP 服务器和 Claude Code 插件的形式运行在你自己电脑的 CPU 上，它做出的每一个声音都归你使用。

```
$ earshot make "three variations of a footstep on gravel" -o step.ogg
step_1.ogg: step/pebbles (0.51 s, peak at 0.10 s, -15 LUFS, clean) [gravel, footstep]
step_2.ogg: step/pebbles (0.40 s, peak at 0.07 s, -16 LUFS, clean)
step_3.ogg: step/pebbles (0.60 s, peak at 0.02 s, -16 LUFS, clean)
played: one event; the action: events=<n> or say it ("footsteps", "knocking", "three knocks")
also: step/gravel, step/floorboard, step/heels
```

这三个文件是三段互不相同的真实脚步声：`step/pebbles` 学自属于公有领域的砾石脚步声录音，每个文件都是由这些录音渲染出的新版本。目录里没有的，智能体用 `earshot build` 来造：[目录里没有的，就现场造](#build-what-is-missing)。

```bash
npx skills add Leonxlnx/earshot                                   # 智能体技能
pip install "earshot @ git+https://github.com/Leonxlnx/earshot"   # 工具本体
```

请从 GitHub 安装：PyPI 上的 `earshot` 这个名字属于另一个项目。

[earshot 官网](https://leonxlnx.github.io/earshot-site/)可以在浏览器里播放全部 922 个声音。

盒子里面有什么：

- **制作声音**（`earshot make`）：一个包含 384 个家族、922 个设计的目录，收纳了界面声音、日常拟音、环境声床、游戏声音、芯片音、鼓、影视与动效，以及三段短音乐循环。其中 309 个学自 692 段公有领域录音；仓库里没有任何音频文件，每个声音都是在被请求时由代码渲染出来的。现成的一套（set）可以一次调用就为一个 App、一款游戏或一部影片备齐声音。
- **造出缺失的声音**（`earshot build`、配方）：用录音部件做成的声音，排成一份小小的 JSON 配方（撒点、重复、弯音高、从旁经过、脉动、拉长），由聆听模型来听并调参。随附一本 99 份配方的食谱。
- **聆听**（附加包）：一个文件听起来像什么、与一段描述有多贴合、一段长录音里最好的时刻在哪里、听起来是录的还是合成的，以及一部影片声轨的逐秒记录。
- **影视声音工具**：一个以代码储存的 252 个音效的声效库、影视声音套装、一个靠聆听来写合成代码的搜索器（`forge`），以及把一段录音变成代码的 `fit`。
- 一个带 20 个工具的 MCP 服务器、一个带两个命令的 Claude Code 插件，以及两个智能体技能。

## 目录

- [安装](#install)
- [制作声音](#make-sounds)：怎么提要求、它能做什么、为 App、游戏或影片准备的一整套、文件
- [目录里没有的，就现场造](#build-what-is-missing)：`earshot build`、用文字说出的部件、配方
- [聆听](#listen)
- [影视声音：声效库、套装、forge、fit](#film-sound)
- [在智能体里使用它](#use-it-from-an-agent)：MCP 服务器、Claude Code 插件、Python、技能
- [它有多好](#how-good-is-it)与[边界](#limits)
- [历史](#history)、[仓库地图](#repo-map)、[许可](#licence)

<a id="install"></a>

## 安装

需要 Python 3.10 或更新版本，只用 CPU，不用 GPU。只有写出 ogg、mp3、m4a 和 webm 时（wav 和 flac 不需要它）以及读取视频时，才需要 PATH 上有 ffmpeg。

基础安装就能做声音：命令行、Python 和 MCP 工具里的 `make`、`make_set`、`sounds`、配方、声效库与影视套装，以及 `pack`。它会带来 numpy、scipy、soundfile、soxr 和 numba（安装后约 350 MB），不带任何模型；做声音的时候不会下载任何东西。

```bash
pip install "earshot @ git+https://github.com/Leonxlnx/earshot"
earshot make "a soft success sound" -o success.wav
```

全新安装后的第一个声音会慢一些：numba 要把合成循环编译一次并留在磁盘上，之后每次调用都能立刻开始。

聆听、测量和绘图随附加包（extras）提供，写在方括号里（可以同时装几个：`earshot[listen,mcp]`）：

| 附加包    | 带来什么                                                                                   | 用来做什么                                                                                                                                |
| --------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `mcp`     | MCP SDK                                                                                    | `earshot mcp`、MCP 服务器和插件                                                                                                           |
| `listen`  | torch、transformers、librosa；两个聆听模型（下载约 1.1 GB，占盘约 2.2 GB）在首次使用时下载 | `describe`、`match`、`rank`、`find`、`compare`、`ab`、`realness`、`timeline`、`critique`、`profile`、`make --listen`，以及 `build` 的耳朵 |
| `measure` | librosa                                                                                    | 不加载模型时的 `measure` 和 `find`                                                                                                        |
| `images`  | matplotlib、pillow                                                                         | `sheet`、`gallery`、视频的帧与图表                                                                                                        |
| `llm`     | requests                                                                                   | 可选的 Gemini 点评（`earshot llm`，用你自己的 API 密钥）                                                                                  |
| `all`     | 以上全部附加包                                                                             |                                                                                                                                           |

如果某个调用需要某个尚未安装的附加包，它会用一句话停下：点名缺少的包，并给出补上它的 `pip install` 命令；`earshot doctor` 会列出已经装了什么。默认源里的 torch 在 Linux 上很大（会带上 CUDA），CPU 版本要小得多：

```bash
pip install torch --index-url https://download.pytorch.org/whl/cpu    # 可选：在安装 listen 附加包之前
pip install "earshot[listen,mcp] @ git+https://github.com/Leonxlnx/earshot"
earshot doctor --fetch     # 现在就下载聆听模型（约 1.1 GB；占盘 2.2 GB），不必等到第一次使用
```

也可以作为 uv 工具安装，附加包写在方括号里（uv 会从 CPU 源取 torch）；用 `uv tool upgrade earshot` 升级：

```bash
uv tool install "earshot[mcp] @ git+https://github.com/Leonxlnx/earshot"
```

想参与开发 earshot 本身，就从克隆开始安装：

```bash
git clone https://github.com/Leonxlnx/earshot && cd earshot
python -m venv .venv
.venv/bin/python -m pip install torch --index-url https://download.pytorch.org/whl/cpu   # Windows: .venv/Scripts/python
.venv/bin/python -m pip install -e ".[all,dev]"
.venv/bin/python -m earshot doctor --load
```

**聆听模型。** 第一次聆听调用会下载两个开源模型（下载约 1.1 GB，占盘约 2.2 GB），放进克隆目录里的 `.cache/hf`，其他情况下放进 `~/.cache/earshot/hf`（或 `EARSHOT_HOME`）；每个模型都固定在一个版本上，使用 safetensors 权重：CLAP `laion/larger_clap_general` @ `16c8cc3`（文本与声音的嵌入），以及 AudioSet 标注器 `MIT/ast-finetuned-audioset-10-10-0.4593` @ `f826b80`。此后 earshot 只从这个缓存加载，绝不再联系 Hub；缓存损坏会报出所在目录，而不是不声不响地重新下载。0.2.1 之前生成的缓存里，CLAP 的 `ada0c23` 版本以 pickle 保存；earshot 仍然会加载它，但不会下载它，`earshot doctor --fetch` 可以把它换成固定版本的 safetensors（776 MB）。

**离线。** `EARSHOT_OFFLINE=1`、`HF_HUB_OFFLINE=1` 和 `TRANSFORMERS_OFFLINE=1` 对 earshot 的含义相同：绝不下载，缓存里缺了模型就报错说明。earshot 自己从不设置或清除这些变量。

**设置**（环境变量）：`EARSHOT_THREADS`（torch 的 CPU 线程数，默认 min(4, 核数/2)；除非设置了 `OPENBLAS_NUM_THREADS`，CLI 和 MCP 服务器也会把 numpy 与 scipy 的 OpenBLAS 限制在这个数上）、`EARSHOT_HOME`（缓存根目录）、`EARSHOT_PRECISION`（默认 `bf16`，只在原生支持 bf16 的 CPU 上使用，例如 AVX512-BF16 或 AMX，其他地方一律用 fp32；`fp32` 强制使用 fp32）、`EARSHOT_CLAP` / `EARSHOT_AST`（另一个 Hub 模型 id，或一个带 `config.json` 与 `model.safetensors` 的本地模型目录，按原样从磁盘加载）以及 `EARSHOT_CLAP_REVISION` / `EARSHOT_AST_REVISION`（另一个 Hub 版本；只接受 safetensors 权重）。`earshot doctor` 报告版本与缓存里有什么；加上 `--load` 还会报告实际加载了什么。

<a id="make-sounds"></a>

## 制作声音

`earshot make` 读请求、给目录排序、为最佳设计渲染一个新版本，不用模型就能检查它（点击声、截断的尾音、削波、直流偏移），然后写入文件。它不加载模型，一个单声只要几秒。

```
$ earshot make "a soft success sound for a finance app" -o success.ogg
success.ogg: success/shutter (0.36 s, peak at 0.10 s, -15 LUFS, clean) [success]
also: complete/shutter, success/click, complete/chop

$ earshot make "a campfire" -o fire.ogg --dur 24
fire.ogg: fire/camp (24.00 s, peak at 19.96 s, -22 LUFS, seamless loop, clean) [campfire]
also: fire/large, fire/small, fire/whoosh
```

每个文件的第一行就是结果：选中的设计、长度、最响的时刻在哪里（`peak at`）、响度、循环的话标 `seamless loop`、`clean` 或检查发现了什么，以及决定了这次选择的词。`also` 给出三个备选，想换用 `--sound ID` 指定。请求点名了目录里没有的东西时，它仍然会给出文件，并在回答里明说：`earshot makes no fire alarm; timer/done is only the nearest sound it has`，同时给出三个起点，以及能造出它的 `earshot build` 命令。像 `not followed`、`not in this sound` 和 `not understood` 这样的行，会指出请求里有哪些要求是这段声音做不到的。每一行与每个选项见：[docs/MAKE.md](https://github.com/Leonxlnx/earshot/blob/main/docs/MAKE.md)。

<a id="how-to-ask"></a>

### 怎么提要求

先说出事物、任务或声音的名字；再补上感受、材质和数字。

| 请求里的词         | 它们做什么                                                                                                                  | 例子                                                                                    |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| 事物、任务或声音   | 选择设计：东西（"a light switch"、"a cork"）、任务（"success"、"coin pickup"、"toggle"）和声音（"chime"、"whoosh"、"rain"） | `"a notification"` -> `notify/knock`                                                    |
| 感受               | 落在八条共享轴上的偏移：明亮、坚硬、余韵、体量、空间、宽度、能量、动势                                                      | `"a much bigger, darker whoosh"`：size +0.84，bright -0.6                               |
| 否定与比较         | "not harsh"、"not too loud"、"the opposite of a success sound"、"like a ..."                                                | `"the opposite of a success sound"` -> `error/knock`                                    |
| 表面或地点         | "on" 或 "in" 后面是声音发生的位置；没有这个表面，就取最近的并明说                                                           | `"rain on a tarp"` -> `rain/tent`，"the nearest surface"                                |
| 一次事件或整套动作 | 复数、动作词、次数或时长会播放人做的那套动作；单数或 "a single" 只播一次                                                    | `"footsteps on gravel"`（一段行走）、`"a footstep on gravel"`（一步）、`"three knocks"` |
| 音色               | 当请求要音乐时，用哪个乐器来演奏有音高的声音                                                                                | `"a notification on a harp"`、`"a kalimba note in E"`                                   |
| 材质               | 决定有音高声音的音色（木质：马林巴）并影响排序；"8-bit"、"retro"、"chiptune" 只允许芯片音                                   | `"8-bit coin pickup"` -> `coin/chip`                                                    |
| 数字               | 长度、间隔、音高、调性、几个版本、几次事件                                                                                  | `"400 ms"`、`"200 ms apart"`、`"in D minor"`、`"three variations"`                      |
| 循环与否           | 环境声默认循环；"no loop" 或 `--no-loop` 只渲染一次并加淡入淡出                                                             | `"rain on a tent, no loop"`                                                             |

时刻可以跟在声音后面（"a soft thump when the pricing card settles"）；地点或产品的词（"in my running app, a success sound"）不参与选择。德语请求通过一张常用声音词表读取（"Regen auf Holz" 读作雨打木头）；其他语言会得到 "write it in English"。选项优先于文字：`--pitch`、`--dur`、`--voice`、`--events`、`--lufs` 以及各条轴 `--bright` ... `--motion`（每条取 -1 到 1），还有 `--sound ID` 直接按名字取一个设计。想微调，就用形容词再问一次（"softer"、"drier"、"longer"），而不是去翻目录。

<a id="what-it-can-make"></a>

### 它能做什么

`earshot sounds` 列出每一个设计（`--search`、`--domain`、`--family` 可以缩小范围）。id 写作 `family/name`：先是这个声音是什么，再是它的性格。

| 分组           | 设计数               | 怎么做出来                                                                                                                       | 例子                                                                                      |
| -------------- | -------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| 学习的声音     | 309                  | 学自 692 段公有领域录音：脚步、门、开关、键盘、玻璃、水、动物、不带词的人声、街道、住宅与厨房的声音                              | `step/pebbles`、`door/shut`、`switch/lamp`、`camera/shutter`、`dog/bark`、`rocket/launch` |
| 界面           | 29                   | 手的动作，由那些录音搭建：按键按下与回弹、翻页、抽屉、软木塞、敲门、相机快门、剪刀                                               | `toggle/key_down`、`next/page`、`notify/knock`、`success/shutter`、`delete/snip`          |
| 界面与游戏乐句 | 45（外加 3 个 tick） | 用真实乐器（默认马林巴）按节拍演奏的音符；在界面里，只有请求要音乐或点名主题时才出现                                             | `success/rise`、`coin/bright`、`level_up/fanfare`、`logo/bloom`                           |
| 环境声         | 43                   | 25 个学自真实地点与质感的录音，18 个由规则生成                                                                                   | `fire/camp`、`waves/sand`、`rain/tin_roof`、`cafe/busy`；`rain/window`、`forest/morning`  |
| 影视与动效     | 69                   | 55 个用学习录音搭成，就像动效影片使用它们那样（截短的小动作：门合上、重包落地、挥棍、一口气；撞击、掠风与上升音）；14 个是小发明 | `thump/door`、`title/bag`、`logo/bag`、`whoosh/sweep`、`rise/breath`                      |
| 鼓             | 40                   | 33 个由公有领域的鼓组录音敲出（原声鼓组与手鼓）；7 个是发明的                                                                    | `kick/soft`、`snare/tight`、`conga/muted`；`kick/electro`                                 |
| 芯片音         | 24                   | 8 位游戏机的声道；只有点名时才出现                                                                                               | `coin/chip`、`jump/chip`、`laser/chip`                                                    |
| 动作与物体     | 83                   | 按物理规律发明                                                                                                                   | `jump/soft`、`hit/punch`、`coin/drop`、`bell/desk`                                        |
| 音符与合成器   | 51 和 14             | 逐个音符学习的真实乐器、敲击与弦模型、合成器音色                                                                                 | `note/kalimba`、`pad/warm`                                                                |
| 音乐循环       | 3                    | 给游戏菜单或演示用的短垫乐；earshot 不做完整音乐                                                                                 | `bed/warm`、`bed/playful`、`bed/8bit`                                                     |
| 声效库         | 209                  | 以代码储存的电影声效库                                                                                                           | `whoosh_fast/crisp`、`riser/tension`                                                      |

当学习来的设计和发明的设计都能回答同一个请求时，学习的那一个胜出。当两者其实是同一样东西时（`knock/door` 与 `door/knock`：这样的配对有 34 对），点名事物的请求会得到学习的那一个，而发明的那个仍然可以按 id 找到。

**学习的声音。** 学习来的设计不是把一段录音回放出来。earshot 把每段录音保存成数字（每 2 毫秒 56 个频段的电平、每个频段有多强的有调性、立体声像），再用新的噪声和请求里的控制量，从这些数字渲染出一个新版本。种子 0、1、2 依次走过一个设计名下的录音，最饱满且干净的那一段排在前面。一个人连续做几次的事（走路、敲门、打字、硬币），在请求要求时会作为整套动作来演奏。每段录音都记在数字文件旁边的 `CREDITS.md` 里（[许可](#licence)）。

<a id="sets"></a>

### 为 App、游戏或影片准备的一整套

现成的一套（set）用一次调用做出某类产品需要的声音，并附带 `manifest.json`：`ui`（17 个界面声音）、`game`（22 个：菜单、奖励、短乐句、动作）、`arcade`（16 个芯片音）和 `film`（17 个动效设计的声音）。一套里的每个单声都和单独制作时一样响，只会被调低，好让最响的一个也不比最轻的高出 2.5 dB。用一份 JSON 规格可以把自己的声音加进一套，也可以只列出你自己的声音（`earshot make --spec sounds.json`，MCP 工具 `make_set`）。

```
$ earshot make --set ui -o public/sounds --format webm,mp3 --sprite sprite
17 sounds in public/sounds (webm, mp3), manifest.json
tap.{webm,mp3}: keyboard/mechanical (0.32 s, peak at 0.02 s, -18 LUFS, clean) [named]
hover.{webm,mp3}: hover/fingertip (0.34 s, peak at 0.07 s, -22 LUFS, clean) [named]
toggle_on.{webm,mp3}: toggle/key_down (0.24 s, peak at 0.03 s, -19 LUFS, clean) [named]
...
success.{webm,mp3}: success/shutter (0.36 s, peak at 0.10 s, -15 LUFS, clean) [named]
error.{webm,mp3}: error/knock (0.58 s, peak at 0.19 s, -18 LUFS, clean) [named]
17 sounds in public/sounds\sprite.webm + sprite.mp3 (11.7 s, 101 kB, 183 kB), map sprite.json
```

`ui` 里的每个声音都是手的动作，不用乐器：机械键盘的一次敲击是 tap，翻页是 next 和 back，开关是抽屉，成功音是相机快门，通知与错误是敲门和警告。普通的界面请求（"a success sound"、"a notification"）得到的是同一个设计。主题（`soft`、`glass`、`wood`、`felt`、`tine`、`metal`、`electric`、`digital`、`retro`，或者像 `{"base": "wood", "key": "D"}` 这样的字典）给一个家族统一的音色、调性与空间；点名主题后，`ui` 会改用那个音色来演奏有音高的乐句。

`film` 按照对专业动效视频的测量结果来剪辑，全部演奏小而真实的动作，不用乐器：东西出现时门合上（`pop`、`thump/door`），机械按键的顶部当 tick（`tick/key`），标题和 Logo 下是重包落地（`title/bag`、`logo/bag`），穿过空气的是木棍与扫帚（`whoosh/fast`、`whoosh/sweep`），一页纸滑过（`slide/paper`），撞击是车门（`impact/car`），上升时是一口气（`rise/breath`），闪光像拔剑（`shine/blade`）。角色对照表与规格见：[docs/MAKE.md](https://github.com/Leonxlnx/earshot/blob/main/docs/MAKE.md#a-whole-set)。

<a id="files"></a>

### 文件

- **格式**：扩展名决定格式：wav 和 flac 直接写出；ogg、webm、m4a 和 mp3 经由 ffmpeg。面向网页请写 `webm,mp3`：Safari 18.4 之前的版本不能播放 Ogg Vorbis。默认 48 kHz 立体声，或用 `--mono` 转单声道。
- **雪碧图**：在一套上加 `--sprite sprite`，或运行 `earshot pack FOLDER -o sprite.webm`，会把所有声音放进一个文件，并附带一份 howler.js 能读的映射。
- **循环**：环境声床和音乐循环都是无缝的；学习来的声床由它录音的片段拼接而成，根本没有循环点。`--dur` 设置长度，"no loop" 或 `--no-loop` 只渲染一次并加淡入淡出。循环请写成 ogg、webm、wav 或 flac：mp3 或 m4a 的循环在许多播放器里接缝处会有空隙。
- **响度**：单个声音的峰值不超过 -1 dBFS 真峰值，响度不超过 -14 LUFS 瞬时值（环境声床 -22，音乐循环 -16）；`--lufs` 可以改。一套声音会在彼此之间校准响度。
- **版本**：相同的参数给出相同的采样；`--seed` 和 `--n` 给出其他版本。

每个引擎是怎么工作的（学习的声音、拼接的声床、真实乐器、演奏、鼓、芯片音、空间）：[docs/MAKE.md](https://github.com/Leonxlnx/earshot/blob/main/docs/MAKE.md#the-engines)。

<a id="build-what-is-missing"></a>

## 目录里没有的，就现场造

`earshot build` 用录音部件造出目录里缺少的声音，由 earshot 充当耳朵。知道一个声音由什么构成的智能体，会用平实的短语点名各个部件；earshot 为每个部件找到一段录音，根据那些词写出它的图层（多少次、什么时候、多长、在移动、越来越响、更低、更远），并说明每个部件变成了哪个设计、哪些词它没听懂。不给 `--part` 时，它会自己从词里起草部件。它渲染配方，用聆听模型去听，再按种子搜索调整数值，最后写出 `x.wav` 和 `x.recipe.json`。

```
$ earshot build "a stampede of horses" -o stampede.wav --part "hundreds of hoofbeats, for 6 s, getting louder" --part "a low rumble under everything, soft" --part "a horse neighing, twice, far"
stampede.wav: recipe/a_stampede_of_horses_parts (8.53 s, peak at 6.20 s, -14 LUFS, clean) [built]
built from: horse/trot (scattered 26.2 a second over 6 s, its level drawn: -18, +0 dB); thunder/roll; horse/neigh (2 times, under 3915 Hz)
part 1 'hundreds of hoofbeats, for 6 s, getting louder': horse/trot (scattered 26.2 a second over 6 s, its level drawn: -18, +0 dB); horse/trot names 'hoofbeats' in its own words (atlas and own words +3.4, a short take to repeat); next nearest: heart/beat, whisk/beat, step/floorboard
part 2 'a low rumble under everything, soft': thunder/roll; thunder/roll names 'low rumble' in its own words (atlas and own words +3.2, a long take for a bed); next nearest: roll/drum, explosion/far, cat/purr
part 3 'a horse neighing, twice, far': horse/neigh (2 times, under 3915 Hz); horse/neigh names 'horse neighing' in its own words (atlas and own words +6.6, a short take to repeat); next nearest: cow/moo, elephant/trumpet, bear/growl
heard as: horse/neigh, wolf/howl, wind/window; words: 'a horse neighing' (z +4.1), 'a gust of wind rushing past' (z +3.2), 'a cow mooing' (z +3.1); second ear: Neigh, whinny 0.92, Horse 0.71, Animal 0.57, Clip-clop 0.25
fit: z +3.72 for 'a stampede of horses' (the nearest design horse/neigh: z +2.61): sounds like it; recorded: p_real 0.97
tuned in 20 rounds: layer 0 (horse/trot) scatter.rate 16.5 -> 26.2; layer 0 (horse/trot) scatter.pitch 2 -> 1.33; layer 0 (horse/trot) scatter.gain 6 -> 9.4; layer 1 (thunder/roll) dur 6 -> 5.04 ...; fit z +3.16 -> +3.72
still off: nothing the measures find; a person should listen once
next: edit stampede.recipe.json, then: earshot build "a stampede of horses" --recipe stampede.recipe.json
```

第一次尝试时，隆隆声开在满电平。结果回来是 "a sketch"（z +3.56），它的 `still off` 行说雷声盖住了其余部分，要把增益降低约 6 dB；第二个部件里的那个 "soft" 就是做这件事的。

`fit` 是聆听模型针对这些词给出的 z 分数，对照的是 `make` 会交出的那个设计。"sounds like it" 需要：声音干净、z 至少 3.0 且比那个设计高 1.0，并且第二只耳朵（AudioSet 标注器，调参器从来看不到它）不反对；否则就只算 "a sketch"。`still off` 会点名要改的配方字段，`earshot build "..." --recipe x.recipe.json` 可以重新听一份改过的配方。一次构建大约一分钟；没有安装 listen 附加包时，它会起草、渲染、检查并测量，然后说明自己没有听见。没有任何模型在生成音频：聆听模型只做评判。整个循环、短语语法以及它做不到的事：[docs/BUILD.md](https://github.com/Leonxlnx/earshot/blob/main/docs/BUILD.md)。

**配方。** 配方是 build 写出的一种小 JSON 形式，智能体也可以手写：把目录里的录音做成图层，移调、裁剪、滤波、重复、撒点（一声拍手变成掌声）、随时间描出响度与音高、从听者身旁经过、脉动或拉长，还可以用噪声做空气、用低频正弦做重量（`earshot recipe --example` 打印这份形式；`earshot make --recipe roar.json -o roar.wav` 把它渲染出来）。食谱（`earshot recipe --list`）里有 99 份配方：59 份能独立回答对自己这件东西的请求，另外 40 份是草图，回答只会把它们当作起点点名。当目录里已经有这件东西本身的录音时，回答就由那段录音来做。

```
$ earshot make "a car crash" -o crash.wav
crash.wav: recipe/car_crash (3.11 s, peak at 1.58 s, -14 LUFS, clean) [recipe]
built from: tyres/screech; car_door/slam (-7 semitones); metal/drop (-5 semitones); glass/break; can/drop (-3 semitones)
built from parts by the cookbook recipe car_crash: no design of the catalogue is this sound; `earshot recipe car_crash` prints the recipe to change; the nearest designs: impact/car, boom/door, slam/door (sound=<id>)
```

配方的每一个字段见：[docs/MAKE.md](https://github.com/Leonxlnx/earshot/blob/main/docs/MAKE.md#when-earshot-has-no-such-sound-build-it)。

<a id="listen"></a>

## 聆听

聆听需要 `listen` 附加包。每条命令都会先打印一段平实的总结；`--json` 给出完整结果，`--out f.json` 把它存下来。

| 命令                                   | 智能体得到什么                                                                     |
| -------------------------------------- | ---------------------------------------------------------------------------------- |
| `describe FILE`                        | 它听起来像什么：校准过的标签（z）以及最接近的其他解读、AudioSet 标签、测量值       |
| `match FILE QUERY [--alts ...]`        | 一段描述有多贴合：在词汇表里给出 z 分数与判定（strong、plausible、weak、no match） |
| `rank QUERY PATHS...`                  | 按一段描述给一批候选文件排序                                                       |
| `find FILE QUERY`                      | 一段长录音里最好的时刻，以剪辑片段的形式给出（起止秒数）                           |
| `compare FILE --refs DIR` / `ab A B`   | 最接近的参考录音与典型度；比较两段声音，用文字说出它们的差异                       |
| `realness FILE...`                     | 真录音或专业制作，对照代码合成，并给出依据                                         |
| `timeline FILE [--video V] [--cues C]` | 带时间、电平与标签的事件，段落、响度、节拍网格，以及声音与画面剪点和提示点的同步   |
| `sheet FILE -o out.png`                | 给会读图的智能体准备的一张标注图（帧、段落、事件、频谱图、响度、同步）             |
| `critique FILE [--video V]`            | 对照 7 部专业发布影片的画像给出的发布影片评分卡，附带带时间戳的修改建议            |
| `profile REFS... -o p.json`            | 用你欣赏的影片建立你自己的参考画像                                                 |
| `measure FILE`                         | 只做测量、不加载模型：LUFS、真峰值、LRA、包络、频谱、速度与调性                    |
| `doctor [--load]`                      | 安装情况、模型、数据文件与 CPU 设置                                                |
| `llm FILE --yes-upload`                | 可选的音频语言模型（Gemini）点评，只在你有自己的密钥并同意时才进行                 |

每次 CLI 调用都是一个新进程，要先加载模型（约 20 到 40 秒）；`make`、`sounds`、`recipe`、`pack`、`measure`、`sfx` 和 `kit` 一个模型都不加载。要聆听不止几次，请用 MCP 服务器（模型会一直留在内存里），或者写一个 Python 脚本，用 `from earshot import api`。错误只在 stderr 上占一行（`earshot <command>: error: ...`，退出码 1）。

```
$ earshot match key.ogg "a deep thocky mechanical keyboard press" --alts "a clicky blue switch keyboard" "a mouse click"
  -> strong (z +3.7; would rank #2 among 322 vocabulary descriptions) ...

$ earshot find keys.ogg "a single mechanical key press" --top 4
  0:03.94-0:04.19 (0.24 s stroke, z +4.1 strong); 0:10.60-0:10.86 ...
```

智能体用 `earshot sheet` 听一部影片时看到的东西：

![earshot sheet 对发布影片的聆听图](https://raw.githubusercontent.com/Leonxlnx/earshot/main/docs/media/launch_sheet.png)

<a id="film-sound"></a>

## 影视声音：声效库、套装、forge、fit

**声效库与套装**（`earshot sfx`、`earshot kit`；不用模型，不联网）。252 个为代码制作的影片准备的音效可以按 id 渲染：183 个由 forge 在 34 个类别里制作，51 个为音乐剪辑的影片制作（`ui_pop`、`knock`、`cut_hit`、`mallet`、`drip`、`shutter`、`reverse_swell`），三个调校过的卡林巴音色，以及 15 个拟合自 CC0 录音（[docs/CREDITS_FIT.md](https://github.com/Leonxlnx/earshot/blob/main/docs/CREDITS_FIT.md)）。其中 209 个具名成员也同时位于 `make` 目录里。旋钮可以设置长度、掠风最响那一刻的时间以及音高；每次渲染都会检查。一套（kit）为每个角色指定一个声音，并渲染出带测量所得起音、峰值与结束时间的缓存版本；`launch` 预设根据对专业影片的测量，为每个角色设定它在音乐之上的电平以及它相对剪点的位置。

```bash
earshot sfx render whoosh_fast/crisp -o w.wav --dur 0.8 --apex 0.32  # 针对一个动作渲染新版本
earshot kit init --preset launch -o audio/kit.json                   # calm | crisp | minimal | launch
earshot kit render audio/kit.json --out audio/kit                    # 版本 + kit.lock.json
```

每个旋钮、检查、套装与 lock 格式以及各个预设：[docs/SFX.md](https://github.com/Leonxlnx/earshot/blob/main/docs/SFX.md)。cinetic 技能如何用它们：[docs/INTEGRATION.md](https://github.com/Leonxlnx/earshot/blob/main/docs/INTEGRATION.md#cinetic-uses-earshot)。

**forge：靠聆听来搜索。** 智能体把一个声音写成代码，一份不含任何录音音频的物理合成配方。forge 根据配方参数渲染候选，一个由 earshot 构建的评审器把每个候选与指定的混淆项和真实参考录音对照打分，不依赖模型的测量（音调平衡、包络、瑕疵）会惩罚模型漏掉的问题，进化式搜索留下最好的那些。智能体读评审器的话，把频谱图和参考放在一起看，改写配方，再跑一次。`earshot gallery` 把结果变成一个静态的聆听页面。每个数字以及仍然薄弱的地方：[docs/FORGE_V2.md](https://github.com/Leonxlnx/earshot/blob/main/docs/FORGE_V2.md)。

```bash
earshot forge --list
earshot forge keypress --refs path/to/real/keypresses/ --budget 144 --variants 4 --dir made/keypress
earshot gallery out/forge_v2 -o out/gallery/gallery.html     # <category>/final/*.wav，每个类别一张卡片
```

参考录音有各自的许可，不在这个仓库里：请用 `--refs DIR` 带上你自己的。没有参考时，评审器以设计模式运行。

在一次把五个 forge 声音和真实录音放在一起的盲测里，一位听者 15 次中挑中合成声音 8 次，和瞎猜一样。搜索优化的是 earshot 自己的模型，而那些模型可以被讨好，声音却未必变得更好：判断一个 forge 出来的声音，要看不依赖模型的测量、与参考并排的频谱图，以及真人的盲测。

**fit：从音频到代码。** `earshot fit` 把一个参数可读的小型合成模型（振铃模态、被追踪的分音、一个噪声动作，或它们的多层组合）拟合到一段录音上，并把它写成一个 forge 配方模块，可以渲染新版本、变奏与变形。拟合结果是他那段录音的衍生物，因此沿用原录音的许可。测量、对照专业音效的复现基准以及边界：[docs/FIT.md](https://github.com/Leonxlnx/earshot/blob/main/docs/FIT.md)。

```bash
earshot fit click.wav -o made/click_fit.py --report
earshot fit --morph a.wav b.wav --amount 0.5 -o made/ab_morph.py
```

<a id="use-it-from-an-agent"></a>

## 在智能体里使用它

<a id="mcp-server"></a>

### MCP 服务器

服务器需要 `mcp` 附加包；它的制作工具不需要更多东西，聆听工具需要 `listen` 附加包（在安装之前，它们会回答安装命令）。

```bash
claude mcp add earshot --scope user -e EARSHOT_THREADS=3 -- earshot mcp     # uv 或 pip 安装
claude mcp add earshot --scope user -e EARSHOT_THREADS=3 -- /path/to/earshot/.venv/bin/python -m earshot mcp   # 克隆安装
```

或者在任意客户端的 `.mcp.json` 里：

```json
{
  "mcpServers": {
    "earshot": {
      "command": "/path/to/earshot/.venv/bin/python",
      "args": ["-m", "earshot", "mcp"],
      "env": { "EARSHOT_THREADS": "3" }
    }
  }
}
```

20 个工具：`make`（给一段请求，或按 id 指定一个设计，或给一份配方）、`make_set` 和 `sounds`（无需模型）；`build`（带 `parts`；它的耳朵需要 `listen` 附加包）；`measure`、`describe`、`match`、`rank`、`find`、`compare`、`ab`、`realness`、`timeline`、`sheet`、`critique`、`doctor` 和 `llm_critique`；以及声效库相关的 `sfx_list`、`sfx_render` 和 `kit_render`。模型在第一次聆听调用时加载并留在内存里；加载之后，`make` 也会按这些设计听起来如何来排序，而 `build` 不会再次加载它们。在慢机器上启动 Claude Code 时请设置 `MCP_TIMEOUT=60000`。可选的 `llm_critique` 工具从环境变量读取 `GEMINI_API_KEY`；永远不要把密钥写进文件。

<a id="claude-code-plugin"></a>

### Claude Code 插件

这个仓库本身也是一个 Claude Code 插件，并且自带市场。请先安装带 `mcp` 附加包的工具（见上）：插件会启动你 PATH 上的 `earshot`，不自己安装任何东西。然后在 Claude Code 里：

```
/plugin marketplace add Leonxlnx/earshot
/plugin install earshot@earshot
```

它会带来两个技能、MCP 服务器（以 `EARSHOT_THREADS=3` 运行 `earshot mcp`；这时可以跳过 `claude mcp add`）以及两个命令：`/earshot:make WORDS` 把一个声音做进项目里，`/earshot:make-set ui|game|arcade|film [theme]` 做出一整套。

<a id="python"></a>

### Python

```python
from earshot.make import make, make_set
make('a door shutting', 'door.wav')                                    # 结果与命令行一致，以字典返回
make_set('ui', out='public/sounds', fmt='webm,mp3', sprite='sprite')
from earshot.build import build
build('a stampede of horses', out='stampede.wav', parts=['hundreds of hoofbeats, for 6 s, getting louder'])
from earshot import sounds as catalogue
y, meta = catalogue.render('step/heels', seed=1)    # 48 kHz 立体声 float64；meta['member']：用了哪段录音

import earshot
earshot.describe('whoosh.wav')
earshot.find('typing.ogg', 'a single isolated key press')
from earshot import api   # 一个命名空间里的全部接口：api.make、api.rank、api.critique、api.realness_many……
```

<a id="agent-skills"></a>

### 智能体技能

`skills/` 里随附两个技能。`npx skills add Leonxlnx/earshot` 会安装它们；也可以把 `skills/` 复制进 `~/.claude/skills/`（或项目的 `.claude/skills/`）。

- **`skills/earshot`**：智能体如何用 earshot 做声音（当一个页面、一款游戏或一部影片需要声音时，怎么提要求、怎么读回答、怎么造出缺失的），以及它如何聆听：哪条命令回答哪个问题，什么时候不该相信它。
- **`skills/real-sound`**：用有许可的真实录音为代码制作的影片做写实声轨的流程：带许可检查的素材搜集、音乐剪辑、一份 JSON 声音设计、混音器、带测量的检查、母带处理、署名与封装。由 earshot 挑选、裁剪并验证声音。

<a id="how-good-is-it"></a>

## 它有多好

下面每个数字都附带测量方法，见 [docs/VALIDATION.md](https://github.com/Leonxlnx/earshot/blob/main/docs/VALIDATION.md)。

- **做出来的声音。** 没有聆听模型能决定一个做出来的声音好不好：earshot 自己的模型无法预测一个人会怎样评价它的声音。这些声音由维护者在不盲听的聆听页面上用耳朵评判。学习录音的新版本被评为和录音本身一样好；芯片音、柔和的音调乐句、雨打窗户和森林声床都通过了。用公式为真实事物发明的声音（脚步、出拳、爆炸、门）、大多数音乐垫乐、按物理发明的鼓，以及给界面声音用的钟或玻璃音色，都没有通过——这就是现在写实声音改为从录音学习的原因。最后做出来的声音（界面套装、影视与动效的撞击、较新的学习声音与声床、配方与 build）只经过了测量，还没有任何人用耳朵评判过。
- **构建（build）**，由聆听模型而非人来评判：用其他录音重建目录里已有的东西时，对大量相似事件的质感与脉动（呼噜、虫群、沸腾的锅、营火）得出了接近真实设计的结果；`earshot build applause` 会打印 "a sketch: not clearly it yet"（z +4.69，而目录里的掌声是 +4.50，要求再高出 1.0）；新表面上的雨与冰雹、用另一个引擎拼出的驶过车辆则没有成功。在目录缺少的 30 样东西里，有 29 个 build 的结果比 `make` 交出的更贴合那些词（[docs/BUILD.md](https://github.com/Leonxlnx/earshot/blob/main/docs/BUILD.md#how-well-it-does)）。
- **理解请求。** 在五个开发集上，首选命中正确的比例是 91.8% 到 96.8%，落入前三的比例是 95.9% 到 99.1%。在 220 条留出的请求上（由一位从没见过目录的人撰写，在一个较早版本的读者上只评了一次），这两个数字是 69.1% 和 76.4%。点名事物或任务的请求，比描述心情的请求做得好得多。
- **匹配描述**（125 段留出的真实录音）：判定为 "strong" 时，98% 是正确的那一类声音，61% 命中精确的变体。
- **真录音对代码合成**：留出整个声音家族时，ROC-AUC 为 0.92；在确定的判定里，6.7% 的真录音被说成合成，5.5% 的合成录音被说成真。
- **穿过整条声轨去聆听**：60 秒影片混音中 93% 的音效事件被找到（音乐下较轻的那些是 89%）。60 到 90 秒的影片，在笔记本 CPU 上约需 1.5 分钟。
- **发布影片评分卡**：每部参考片对照其余六部来点评，有 86% 的指标落在区间内（无过拟合的基线约 71%）。

<a id="limits"></a>

## 边界

`make` 从固定目录里挑选并塑造设计。它不做语音、歌唱或旋律，乐器只演奏单音和短乐句；写实的声音只存在于有人录过并放进公有领域的事物。描述心情的请求不如点名声音的请求好懂，而没有猜测提示的选择也可能出错。`build` 不是通往任何声音的捷径：它对大量相似事件的质感和脉动有效（虫群、营火、呼噜；掌声仍只是草图），但对新表面上的雨或冰雹、用另一个马达拼出的驶过车辆、人声或纯音无效；它的契合度来自聆听模型，而不是人的耳朵，第二只耳朵有时也会对真实录音提出异议。earshot 用两个开源模型和一组测量来听：在单个声音上，响度、时序以及「这是不是我要的那类声音」是可信的；忙碌混音里的标签、曲风与心情只是线索；品味、情感、许可和语音内容它无法评判。它不做、也无法评判的一切：[docs/LIMITS.md](https://github.com/Leonxlnx/earshot/blob/main/docs/LIMITS.md)。

<a id="history"></a>

## 历史

- **1.0** 加入制作声音：`make`、`make --set`、`sounds`、`build`、配方、`pack`、从公有领域录音学习的目录，以及 Claude Code 插件。
- **0.4** 把音乐主导的发布影片的声音加入声效库（51 个声音，`launch` 套装预设），并对照专业音效重做了 `fit`。[0.4 发布影片](https://github.com/Leonxlnx/earshot/releases/tag/v0.4.0)使用的就是用 launch 套装摆放的声效库版本。
- **0.3** 加入以代码储存的音效声效库（`sfx`、`kit`）。
- **0.2** 加入 forge v2 与 `earshot fit`。
- **0.1** 是聆听工具、第一代 forge、MCP 服务器和两个智能体技能。

所有改动：[CHANGELOG.md](https://github.com/Leonxlnx/earshot/blob/main/CHANGELOG.md)。

<a id="repo-map"></a>

## 仓库地图

```
earshot/            包本体：命令行、Python API、MCP 服务器、CPU 模型封装
  make.py           earshot make / sounds：文字请求 -> 渲染并写出一个设计；make_set 做整套
  brief.py          读请求：事物、任务、声音、表面、作为偏移的感受、音色、数字、调性
  recipe.py         配方：用目录里的部件拼出一个声音
  build.py          earshot build：用文字说出的部件 -> 配方，渲染、聆听并调参
  pack.py           earshot pack：把许多声音放进一个文件，附带 howler 风格的映射
  sounds/           目录：注册表、主题、套装、词表、各设计的模块
  synth/            引擎：学习的声音、拼接的声床、真实乐器、演奏、敲击与弦模型、
                    合成器、鼓、芯片音、质感、音乐；共享的空间、收尾、文件格式
  data/resyn/       学习的声音：每段录音一个模型（数字）、index.json、CREDITS.md
  data/textures/    学习的氛围质感；data/drums/ 鼓的敲击；data/notes/ 乐器的音符
  data/recipes/     食谱
  forge/            靠聆听在代码里做声音：DSP 积木、评审器、搜索；fit/、bank/、kits/
  gallery.py        静态的聆听页面
skills/earshot/     智能体技能：如何用 earshot 做声音与聆听
skills/real-sound/  智能体技能：真实录音声轨
docs/               MAKE、BUILD、VALIDATION、LIMITS、FORGE_V2、FIT、SFX、动效声音研究、设计笔记
.claude-plugin/     Claude Code 插件及其市场；commands/：/earshot:make、/earshot:make-set
eval/               各领域的评测脚本与结果（见 eval/README.md）
tests/              pytest：默认快速、不加载模型；--slow 会加载模型并渲染较长的设计
```

这个仓库里不保存任何音频或视频。学习的声音是从公有领域录音中分析出来的数字，而不是录音本身。评测数据（有许可的录音与第三方影片）不会被再分发；只提交推导出的数字。

<a id="licence"></a>

## 许可

代码以 MIT 许可发布（见 [LICENSE](https://github.com/Leonxlnx/earshot/blob/main/LICENSE)）。earshot 渲染出来的一切（`make`、`sfx`、`kit`、`forge`）都属于渲染它的人：任何用途都可以免费使用，包括商用，无需署名。学习的声音、声床、鼓与乐器音符来自公有领域的录音（BigSoundBank、Kenney、VCSL、VSCO-2 CE、Karoryfer，以及 Freesound 上的 CC0 上传，全部是 CC0 或明确的公有领域献礼），每段录音都记在
[earshot/data/resyn/CREDITS.md](https://github.com/Leonxlnx/earshot/blob/main/earshot/data/resyn/CREDITS.md)、
[earshot/data/textures/CREDITS.md](https://github.com/Leonxlnx/earshot/blob/main/earshot/data/textures/CREDITS.md)、
[earshot/data/drums/CREDITS.md](https://github.com/Leonxlnx/earshot/blob/main/earshot/data/drums/CREDITS.md) 和
[earshot/data/notes/CREDITS.md](https://github.com/Leonxlnx/earshot/blob/main/earshot/data/notes/CREDITS.md) 里；CC0 并不要求署名，这些文件仍然记着。声效库里拟合的声音来自 CC0 录音（[docs/CREDITS_FIT.md](https://github.com/Leonxlnx/earshot/blob/main/docs/CREDITS_FIT.md)）；你对自己的录音做 fit，结果沿用那段录音的许可。模型由各自作者按各自的许可提供下载：CLAP（`laion/larger_clap_general`）为 Apache-2.0，AST（`MIT/ast-finetuned-audioset-10-10-0.4593`）为 BSD-3-Clause。`skills/real-sound/scripts/master.py` 取自同一位作者的 Cinetic 技能。
