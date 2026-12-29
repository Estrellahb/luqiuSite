---
title: 故事视频剪辑工作流
icon: clapperboard
date: 2026-10-03
category:
  - 项目展示
tag:
  - Codex
  - Skill
  - 视频剪辑
  - 工作流
  - B站
---

# 故事视频剪辑工作流（story-video-editing）

`story-video-editing` 是一个面向 **Codex** 的可复用视频剪辑 Skill，用来把「未剪辑原始长素材 → 梳理故事线 → 精剪加对白字幕 → 导出质检 → 生成完整发布素材包」整条链路固化下来，减少每次剪片时反复交代规格和漏掉发布物料的麻烦。

::: tip 项目地址

- [查看 GitHub 仓库（Estrellahb/story-video-editing）](https://github.com/Estrellahb/story-video-editing)

:::

## 标准剪辑流程

```text
确认需求 → 梳理素材 → 确认故事链 → 剪辑与字幕 → 导出检查 → 五件交付 → 选择上传平台
```

剪辑原则侧重**叙事体验优先**：保持故事完整、因果清楚和结尾完整，保留必要的铺垫以及朋友间的原声互动，不为了强行压缩时长把情绪和上下文剪碎。

## 默认成片与交付规格

- **视频规格**：横版 `16:9`，`1920×1080`，`60 fps`，沿用原素材封装格式与扩展名。
- **字幕风格**：白色对白字幕，字体为思源黑体简体中文 Bold，字号 `48`，描边 `#009AFF`（3 像素）；成片仅保留对白字幕，不堆砌段落标题、开场片名或多余花字旁注。
- **字幕与文件分离**：SRT 仅承载文字与时间码，指定的字体与描边样式直接烧录进成片。
- **固定五件套交付**：每条成片统一输出 5 份发布物料：
  1. 最终成片视频
  2. `SRT` 字幕文件
  3. `TXT` 发布文案（包含视频标题、纯文字标签及 100 字以内简介）
  4. `16:9` 横版封面
  5. `4:3` 封面
- **发布平台**：默认面向 B 站（实际是否上传由当次指令决定）。

## 使用方式

将仓库中的 `skills/story-video-editing` 文件夹放入个人 Codex Skills 目录，在对话中直接调用即可：

```text
使用 $story-video-editing 处理这段未剪辑素材，先确认风格、起止范围、目标时长和故事链。
```

::: info 资源边界说明

仓库仅保存工作流说明与技能元数据（`README.md` 与 `skills/story-video-editing/SKILL.md`）；字体文件、视频素材、模型与最终成片需在使用时按本机路径自行准备。

:::

## 开源项目

完整技能说明与工作流规则见 GitHub 仓库：

[https://github.com/Estrellahb/story-video-editing](https://github.com/Estrellahb/story-video-editing)
