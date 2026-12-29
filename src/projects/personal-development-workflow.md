---
title: 个人 AI 研发工作流规范
icon: diagram-project
date: 2026-10-22
category:
  - 项目展示
tag:
  - AI Agent
  - AGENTS.md
  - Skill
  - 工作流
  - 软件工程
---

# 个人 AI 研发工作流规范（personal-development-workflow）

`personal-development-workflow` 是一套面向个人开发者的端到端、高度自动化的 AI 驱动编程工作流规范。它以 **`AGENTS.md`** 作为唯一总控调度中枢，配合 00~07 八个生命周期阶段的专属 Skill 与明确的质量门禁，引导 AI 编程助手规范完成从前置自检到代码提交的完整闭环，减少盲目猜测、空洞黑话和低效返工。

::: tip 项目地址

- [查看 GitHub 仓库（Estrellahb/personal-development-workflow）](https://github.com/Estrellahb/personal-development-workflow)

:::

## 核心设计原则

1. **总入口调度**：进入项目或承接任务时先读 `AGENTS.md`，按当前开发阶段精确加载对应 `SKILL.md`。
2. **严格阶段门禁**：禁止跳阶段流转——前置环境自检未通过不写业务代码，测试未通过不提交代码，无准出交付物不得跨阶段推进。
3. **清晰优先级裁决**：`用户即时指令 > 已确认需求基线 > 阶段 SKILL.md > AGENTS.md > 通用经验`。
4. **自然工程师沟通**：强调高密度、务实的工程交流表达，剔除冗长客套与无意义的免责声明。
5. **可审计的确认口径**：要求明确记录用户确认方式（显式同意或授权按默认决策推进），避免隐式假设失控。

## 00~07 全生命周期研发流程

```text
[00 前置检查] ──> [01 需求分析] ──> [02 架构分析] ──> [03 PRD 撰写]
                                                          │
                                                          ▼
[06 实现与测试] <── [05 接口规范] <── [04 UI/UX 设计]
       │
       ▼
[07 提交规范]
```

| 阶段 | 名称 | 核心职责 | 准出交付物 |
| :---: | :--- | :--- | :--- |
| **00** | 前置检查 | 环境基线探测、受限网络与 Clash 代理应急 | 会话内环境基线报告 |
| **01** | 需求分析 | 业务目标拆解、设计决策质询与边界确认 | `docs/decisions-requirements.md` |
| **02** | 架构分析 | 真实约束提取、多方案比选与模块划分 | `docs/decisions-architecture.md` |
| **03** | PRD 撰写 | 结构化输出需求说明、用户故事与验收标准 | `docs/prd/<主题>.md` |
| **04** | UI/UX 设计 | 视觉系统规划、交互链路与 **Google Stitch MCP** 自动原型生成 | `DESIGN.md`、`docs/stitch/` |
| **05** | 接口规范 | RESTful 接口契约、数据结构与错误码定义 | `docs/api/openapi.yaml` |
| **06** | 实现与测试 | 编码实现、单元与集成验证、真实验收 | 通过的测试命令与零失败用例清单 |
| **07** | 提交规范 | 原子化提交与 Conventional Commits 约束 | 规范化的 Git 提交记录 |

> 本仓库只承载工作流规范，上述交付物统一落在目标开发项目根目录。

## 仓库目录结构

```text
personal-development-workflow/
├── AGENTS.md       # AI 调度中枢：阶段索引、门禁与交付物清单
├── README.md       # 工作流设计理念与 Stitch MCP 接入指南
├── skills/         # 00~07 八个阶段专属 Skill（preflight ~ git-commit）
├── references/     # 参考理念归档（gpt-with-taste / grill-me / architect）
├── scripts/        # 辅助校验与自动化脚本
└── .githooks/      # 本地 Git Hooks 质量门禁
```

## 理念参考与致谢

工作流在人机沟通、需求拷打和架构推演环节吸收并内化了以下 MIT 开源项目理念：

- [gpt-with-taste](https://github.com/NB-Corp/gpt-with-taste)：高品味、高密度自然工程师沟通方式；
- [grill-me](https://github.com/mattpocock/skills/tree/main/skills/productivity)：通过多轮深度追问与设计树推演消除隐式假设；
- [architect](https://github.com/nagi-studio/skills/tree/main/skills/pondering/architect)：基于真实约束做 2–3 套成熟方案比选并给出明确推荐理由。

## 相关延伸阅读

如果你想了解这套工作流在实际开发工具链中的配合方式，也可以参考本站的 [从零开始：工作流实战指南](/guide/workflow/codex-ccswitch-workflow)。

## 开源项目

完整规范文档与 00~07 阶段 Skill 均保存在 GitHub 仓库：

[https://github.com/Estrellahb/personal-development-workflow](https://github.com/Estrellahb/personal-development-workflow)
