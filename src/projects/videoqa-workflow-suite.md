---
title: VideoQA Workflow & Validation Suite
icon: film
date: 2026-12-03
category:
  - 项目展示
tag:
  - VideoQA
  - Python
  - Vue 3
  - 多模态
  - 飞书机器人
  - AI 工作流
---

# VideoQA Workflow & Validation Suite

VideoQA Workflow & Validation Suite 是一套面向多模态视频问答（VideoQA）生产与评测场景的全链路工程化工作流套件，将视频素材采集、预筛去重、批量出题与难度强化、多模型自动校验、Web 看板队列管理以及飞书机器人协同收发串成完整闭环。

::: tip 项目地址

- [查看 GitHub 仓库（Estrellahb/VQA）](https://github.com/Estrellahb/VQA)

:::

::: info 脱敏公开说明

公开仓库为完整的脱敏导出版本（Sanitized Public Export）：所有 API Key、Token、内网服务器 IP、中转域名、群聊 ID、云盘目录 ID、运行数据库、日志、媒体素材与真实业务数据集均已移除或替换为占位符与 `*.example` 配置模板。

:::

## 核心模块

### 1. 多源视频采集与去重管线（`videoqa_sourcing_pipeline/`）

- 支持 YouTube、PeerTube、PBS、NASA、Vimeo、Archive.org 等多源视频发现；
- 采用**零带宽字幕初筛**与限速下载策略，降低无效拉取成本；
- 内置离线视觉预筛、本地 GPU 预处理以及基于 **SQLite 的 4 重去重机制**。

### 2. 批量出题与难度强化编排（`authoring/`）

- 提供零 Token **SSIM 视觉预筛**（`prescreen_ssim.py`）、原始素材包初筛与接触表预览；
- 通过 `batch_orchestrator.py` 编排 **R1 出题 + R2/R3 字节冻结式外科强化（Surgical Hardening）** 与双模型难度校准；
- 支持并行与串行 Codex CLI 返工池、视觉质检校验注册与远程评测同步。

### 3. 多模型校验引擎（`VideoQA_Validation_Workflow/`）

- 统一封装多模型 Solver 与 Judge 路由配置（`routes.json` / `settings.json`），支持自动化评测、桌面端与生产模式校验。

### 4. Web 看板与解耦队列（`dashboard/`）

- 使用 Python HTTP 服务 + 独立后台队列 Worker（`dashboard.worker`）实现任务解耦；
- 提供分片上传与任务存储、交付审核、云盘上传门禁、题卡编辑器与通用文件存储，前端采用 **Vue 3** 静态界面。

### 5. 飞书机器人与台账交付（`feishu_bridge/`、`registry/`、`scripts/`）

- 通过飞书 WebSocket 机器人自动接收压缩包投递、排入校验队列并推送卡片结果；
- 配套总表/分表台账同步、每日交付打包（`pack_daily_delivery.py`）与交付包审计报告脚本。

### 6. 可复用 Skill 与离线测试

- 沉淀了 `videoqa-case-delivery`、`videoqa-gemini-preflight`、`videoqa-hard-sourcing`、`videoqa-source-screening` 等专项 Skill；
- 为看板、飞书桥接、API 与路由校验模块配备完整的 `unittest` 离线单元测试。

## 仓库目录结构

```text
VQA/
├── dashboard/                   # Web 看板、队列 Worker、题卡编辑与 Vue 3 前端
├── VideoQA_Validation_Workflow/ # 多模型 VideoQA 校验引擎与路由配置
├── feishu_bridge/               # 飞书 WebSocket 机器人自动接包与回报
├── authoring/                   # 批量出题、SSIM 预筛、R1-R3 难度强化与返工池
├── videoqa_sourcing_pipeline/   # 5 源视频采集、字幕初筛与 SQLite 4 重去重
├── astra_qc_scripts/            # 本地 Codex 质检执行器与 tmux 队列巡检
├── registry/                    # 台账同步与飞书状态汇报
├── scripts/                     # 分片上传、云盘同步、每日打包与审计工具
└── videoqa-*/                   # 选片、初筛、预检与交付规范 Skill
```

## 快速启动与测试

依赖 **Python 3.11+ / 3.12**、`uv` 以及 `ffmpeg` / `ffprobe`：

```bash
# 安装依赖
uv sync

# 启动 Web 看板（默认端口 34832）
python -m dashboard.server --host 127.0.0.1 --port 34832

# 启动解耦后台队列 Worker
python -m dashboard.worker

# 检查飞书机器人配置
python -m feishu_bridge.bot --check
```

运行离线单元测试：

```bash
python -m unittest discover -s dashboard -p 'test_*.py' -q
python -m unittest discover -s feishu_bridge -p 'test_*.py' -q
```

## 开源项目

完整代码结构、配置模板与运行文档见 GitHub 仓库：

[https://github.com/Estrellahb/VQA](https://github.com/Estrellahb/VQA)
