# Xuan子的 AI 创作 Skill

做视频时一轮轮实测出来的 3 个 Skill，装进支持 Skill 的 AI 智能体（比如 Claude Code、Codex）就能用。觉得有用的话点个 ⭐ Star，我会持续更新。

| Skill | 它能帮你做什么 | 出自 |
|---|---|---|
| [八维表演提示词](emotion-performance-prompt/) | 给 Seedance 2.5 / Flova 写「人物带情绪说台词」的视频提示词，照参考片一轮轮调到像 | 《平行时空的 9 次相遇》 |
| [口播动效卡（3 类卡）](talking-head-motion-cards/) | 把口播视频和字幕交给它，规划小卡、半屏卡、全屏卡三类动效，配好音效，导出透明视频叠在口播上 | 《知识口播怎么配画面？我用这 3 类卡》 |
| [三维配音提示词](dubbing-three-dimension-prompt/) | 画面一帧不动，把台词时间、动作时间、场景音效写死在时间轴上，用 SeedAudio 1.5 人声精修师重配声音 | 《AI全自动配音配乐？写一句话，它看着画面把声音配好》 |

## 怎么装

1. 点页面上方绿色的「Code」→「Download ZIP」，解压。
2. 把要用的那个文件夹整个放进智能体的 skills 目录：
   - Claude Code：`~/.claude/skills/`
   - Codex：`~/.codex/skills/`
3. 重新打开智能体。

## 装好后这样说

**八维表演提示词**

```
用八维表演提示词这个 Skill。参考片是【路径.mp4】，我要做【哪种情绪、哪句台词】。
先逐帧拆参考片，给我一张「原片时间 | 表情和动作 | 声音」的表，我确认后再写提示词。
```

**口播动效卡（3 类卡）**

```
调用口播动效卡 Skill。视频是【路径.mp4】，字幕是【路径.srt】。
先读完整字幕，按 A 小卡 / B 半屏卡 / C 全屏卡 规划，给我看静态审稿图，我确认后再做样片。
```

**三维配音提示词**

```
用三维配音提示词这个 Skill。要重配的视频是【路径.mp4】，台词是【……】。
先量台词时间和动作时间，给我一张「时间段 | 台词 | 动作和声音」的表，我确认后再写提示词。
```

## 先准备

- 一个支持 Skill 的 AI 智能体，比如 Claude Code、Codex。
- 八维、三维：Flova 账号（或其他能用 Seedance 2.5 / SeedAudio 1.5 的平台），生成由你自己点；拆片、量时间要用 FFmpeg，台词时间用 whisper 或任意转写工具。
- 3 类卡：电脑上装好 Node.js 和 FFmpeg，Skill 用 Remotion 渲染，第一次用时会按包里的 runtime-requirements 检查本机工具。Skill 文件是英文写的，你用中文跟它说就行。

## 使用许可

[PolyForm Noncommercial 1.0.0](LICENSE)：个人学习、自己做视频等非商业用途可以免费使用和修改；商业使用（比如拿去卖课、打包成产品出售）需要先联系作者另行授权，可以在 Issues 里留言。

Required Notice: Copyright (c) 2026 luoluo-121 (Xuan子)

八维表演提示词的方法参考了抖音 foyege《Foyege的AIGC进阶之路》第 1、2 集，详见 `emotion-performance-prompt/references/method.md`。

---

整理：Xuan子 · 抖音 / 小红书同名
