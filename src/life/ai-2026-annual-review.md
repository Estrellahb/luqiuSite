---
title: 2026 AI 年度盘点与我的这一年：348 天，119 个版本
icon: robot
order: 1
date: 2026-12-29
category:
  - 生活分享
tag:
  - AI
  - 年度总结
  - 大模型
  - 工作流
  - B站视频
---

# 2026 AI 年度盘点与我的这一年：348 天，119 个版本

12 月 14 日晚上，我在 B 站发了一期攒了挺久的数据可视化视频——[《【2026 AI 大事件】348 天，119 个版本！九大模型进化有多快？》](https://www.bilibili.com/video/BV1ajUczcEKq/)。

做完这期视频、看着屏幕里九条折线一路往上窜的时候，突然意识到：2026 年真的快结束了。这不只是大模型狂飙的一年，也刚好是我自己从“偶尔拿 AI 问问题”，一路走到“把 AI 真正揉进开发、写博客、剪视频、做工具链”的一年。趁着跨年前两天，把视频里的行业脉络和我自己的使用复盘放在一起，留个档。

---

## 一、视频回看：348 天，119 个公开版本

> **1 月 1 日，GPT-5.2 以 294.45 分领跑。到 10 月 19 日，片中九个系列都已有模型超过了这个分数。**

视频统计了北京时间 **2026 年 1 月 1 日至 12 月 14 日**这 348 天里，**GPT、Claude、Gemini、Grok、DeepSeek、Qwen、Kimi、GLM、MiniMax** 九大模型系列的 **119 个公开版本**（按 12 月 14 日的 [Artificial Analysis Progress Index v1](https://artificialanalysis.ai/evaluations/artificial-analysis-progress-index) 回看；模型在公众首次可用时入图，只有刷新本系列纪录时折线才上升；本版未收录 DeepSeek V4.1 Flash 1214）。

<div style="position: relative; width: 100%; padding-bottom: 56.25%; margin: 1.5rem 0; border-radius: 12px; overflow: hidden;">
  <iframe
    src="https://player.bilibili.com/player.html?bvid=BV1ajUczcEKq&page=1&high_quality=1&danmaku=0&autoplay=0"
    style="position: absolute; inset: 0; width: 100%; height: 100%; border: 0;"
    scrolling="no"
    allowfullscreen="true"
    loading="lazy"
  ></iframe>
</div>

### 视频时间轴导览

| 时间点 | 节点内容 |
| :---: | :--- |
| `00:00` | 年初的起点 |
| `00:30` | MCP Apps 走进对话框 |
| `01:25` | 智能体学会自查 |
| `02:30` | Nano Banana 2 翻译海报 |
| `02:58` | OpenClaw 掀起「养虾热」 |
| `04:51` | 第一次榜首易主 |
| `11:33` | AI 参与千禧年难题研究 |
| `13:25` | 九个系列都超过了年初第一名 |
| `17:01` | 年度总览与累计霸榜天数 |
| `17:13` | 最终排名与年内迭代版本数 |

> [!NOTE]
> **视频制作与素材署名**
> - 视频制作：GPT-6.3 Astra（xhigh）
> - 头像库：[shuaizenge/ai-girls](https://github.com/shuaizenge/ai-girls)
> - 立绘：ZipZipPipe（头像由原图裁切，封面由 AI 参考原画重绘）
> - DeepSeek 原型：上善无形，二次设计：ZipZipPipe（[原视频 BV1tE9XBbErS](https://www.bilibili.com/video/BV1tE9XBbErS/)，改绘及裁切按 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) 共享）
> - 发布日期与 API 价格来自各厂商公告及当期定价文档，AI NEWS 参考官方公告、论文及公开报道。

---

## 二、折线之外：2026 年，我是怎么一步步用 AI 的

看九条折线很爽，但落回到自己身上，这一年最真切的感受其实是**自己使用 AI 的方式彻底变了三茬**。

### 1. 年初到春天：从补概念，到把第一个完整东西做出来

年初还在个人知识库里老老实实啃基础概念——神经网络、Transformer、Token、Prompt、Agent 到底是怎么回事。那时候和 AI 交互还停留在“一问一答”，让它解释报错、改几行脚本。

真正发生转折是从春夏开始的。5 月搭起了现在这个博客，顺手折腾了 Nginx、Cloudflare、API 中转站和 AstrBot；7 月做出了能直接装进手机里的 [今天吃什么](/projects/what-to-eat-today) 和面向多 Agent 的 [通用职业规划 Skill](/projects/universal-career-planning)。那一刻突然体会到：以前一个想法卡在“不会写前端 / 不会打包 / 懒得配环境”就烂尾了，现在只要你把需求想明白，一个人也能把东西从 0 端上桌。

### 2. 夏天到秋天：从“靠嘴催”，转向搭工作流与立规矩

下半年开始高频用 Coding Agent 写大项目后，反而撞上了另一堵墙：模型能力越来越强，但如果你每次都随口丢一句话过去，它照样会猜需求、乱改无关代码、写完不测就交差。

那阵子花了不少精力把踩过的坑整理成博客里的 [AI 编程实战](/guide/ai-coding/paradigm-shift) 和 [工作流实战](/guide/workflow/codex-ccswitch-workflow)，到了 10 月干脆把这套经验固化成了 [个人 AI 研发工作流规范（personal-development-workflow）](/projects/personal-development-workflow)——用 `AGENTS.md` 当总控，拆出 00~07 八个阶段的 Skill 和质量门禁，不通过自检不写代码、不跑通测试不提交。

### 3. 年底：把 AI 塞进创作、数据管线和“好玩的小玩具”里

到了 10–12 月，AI 对我来说已经不只是“写代码的工具”，而是渗透进了几乎所有折腾里：

- **做视频**：前两期旅行播客就是“我来口述经历，Gemini 润色文本、GPT 打轴做封面”，还顺手沉淀了一个 [故事视频剪辑工作流](/projects/story-video-editing)；到了 12 月这期 17 分钟的 AI 大事件数据可视化视频，更是直接用模型把整条数据动画跑了出来。
- **做工程系统**：搭建了全链路的 [VideoQA Workflow & Validation Suite](/projects/videoqa-workflow-suite)，从多源采集去重、SSIM 预筛到多模型校验、飞书机器人队列回报全部串成自动化流水线。
- **做纯粹为了开心的事**：年底拿着一张喜欢的设定图，拆出 50 层透明部件做出了零 SDK WebGL2 的 [星月魔女 Live2D Studio](/projects/witch-live2d-studio)，直接挂在服务器上随时能点开玩。

---

## 三、留在 2026 年末的一点感受

348 天，119 个版本。1 月 1 日的绝对第一名，到 10 月中旬就已经被九个系列集体甩在身后——这种速度放在任何技术史里都挺吓人的。

刚开始看各种新模型发布时也会焦虑，总怕漏掉一个新工具就落后了。但真到年底回头看，反而踏实了不少：模型本身会越跑越快，参数和榜单下个月就会刷新，**真正能留下来属于自己的，其实还是那几样慢东西**——

- 知道自己到底想做什么、不想做什么；
- 能把一个模糊的念头拆成可执行、可验收的步骤；
- 愿意把一件小事从头到尾做完，而不是停在“收藏夹吃灰”。

就像视频最后写的那句话一样：

> **今天的巅峰或许只是明天的起点，未完待续。**
