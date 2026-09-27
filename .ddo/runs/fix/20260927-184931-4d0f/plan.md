# ddo-web 对 ddo-code-flow 描述修正 Plan

**revision**: r1 · **模式**: single

## 执行摘要

把 `CodeFlow.tsx` 从虚构的「v4 黑板架构」改写为 Ddo-Code-Flow main（`fd05e0e`）的 v2 状态机事实，`products.ts` 版本改 `v2`。技术上零新组件：全部复用现有 Badge / ButtonLink / Card / CodeBlock / DotNav / Icon / Table / Tabs 与既有 CSS Module 类，只重写页面内的静态数据常量与区块内容；交互配置器保留但换成真实内核命令 `node tools/cli.js run start …`。CSS 仅做无引用类清理。spec 的 PD-1～PD-4 全部在本 plan 技术选型节定案。

## 范围与非目标

| 事项 | 说明 | AI 索引 |
|---|---|---|
| 版本徽章 | `products.ts` 中 code-flow 的 `version: 'v4.0.0'` → `'v2'` | FR-VER-1 / AC-1 |
| 页面重写 | `CodeFlow.tsx` 数据常量与 7 个区块内容按 v2 事实重写；删 Studio 区块 | FR-START/WF/MECH/DIV/ATOM/RUN/REPO/STUDIO/STATS |
| 样式最小清理 | `CodeFlow.module.css` 仅删除改后无引用的类 | FR-STUDIO-1 |
| 工程收口 | `npm run lint` + `npm run build` 通过（nvm exec 22） | AC-10 |
| 非目标 | 不改 Home.tsx / 路由 / Nav；不改 Ddo-Code-Flow 仓库；不含未合并特性 roadmap；不做视觉改版 | spec Non-goals |

## 现有设计与复用基线

| 能力 | 文件路径 | 符号 | 证据类型 | 采用方式 | 适用边界 | AI 索引 |
|---|---|---|---|---|---|---|
| 徽章 | src/components/ui/Badge/Badge.tsx | `Badge`（variant: neutral/warning） | Repository Fact | 复用现有实现 | off 标记、门标记 | DEC-3 |
| 按钮 | src/components/ui/Button/Button.tsx | `ButtonLink` | Repository Fact | 复用现有实现 | Hero 双按钮 | — |
| 卡片 | src/components/ui/Card/Card.tsx | `Card` | Repository Fact | 复用现有实现 | 概念卡 | — |
| 代码块 | src/components/ui/CodeBlock/CodeBlock.tsx | `CodeBlock`（label/copyText） | Repository Fact | 复用现有实现 | 终端演示、命令、布局 | DEC-1 |
| 滚动导航 | src/components/ui/DotNav/DotNav.tsx | `DotNav`（sections） | Repository Fact | 复用现有实现 | sections 数组去 studio 项 | DEC-4 |
| 图标 | src/components/ui/Icon.tsx | `Icon` 注册表 | Repository Fact | 复用现有实现 | 仅用已注册图标 | — |
| 表格 | src/components/ui/Table/Table.tsx | `Table` | Repository Fact | 复用现有实现 | 约定vs结构对比、三方分工 | DEC-3 |
| 页签 | src/components/ui/Tabs/Tabs.tsx | `Tabs`（activeId/onChange） | Repository Fact | 复用现有实现 | basic/standard 切换 | DEC-3 |
| 页面样式 | src/routes/products/CodeFlow.module.css | hero/stats/configGrid/chips/pipeline/atomGroups/runGrid/runFlow/flow 等类 | Repository Fact | 复用现有实现 | 删无引用类，不新增设计 | DEC-3 |
| 全局工具类 | src/styles/global.css | section/container/grid--2/grid--3/mono/eyebrow 等 | Repository Fact | 复用现有实现 | 布局不动 | — |

## 整体架构与流程

页面维持「静态数据常量 + 少量 useState」的现有形态，只换数据与文案；区块流：

```mermaid
flowchart LR
  A["Hero 概览<br/>定位 + /ddo-code-flow 终端演示 + Stats"] --> B["快速开始<br/>点选预设与类型 生成真实命令"]
  B --> C["核心机制<br/>约定式 vs 结构式 对比表"]
  C --> D["架构<br/>三方分工表 + 四概念卡 + 相位节律图"]
  D --> E["流水线<br/>basic/standard 页签 + 自定义链说明"]
  E --> F["原子任务<br/>17 任务按真实目录分组"]
  F --> G["运行模型<br/>真实仓库布局 + run 生命周期"]
```

异常流程不适用（纯静态渲染，无请求与错误路径）。

## 技术选型与方案对比

| 方案 | 来源 | 仓库适配性 | 代价与风险 | 状态 | 结论 | AI 索引 |
|---|---|---|---|---|---|---|
| 配置器保留点选交互，命令换真实内核 `node tools/cli.js run start --title "…" --workflow <预设> --type <类型>`，自定义链给提示文案 | 初始 Plan（PD-1） | 复用 chips/CodeBlock，交互零改动 | 需保证 flag 与 CLI 实测一致（本 run 已实测） | accepted | 采用；命令字符串由 `cfgWfDef.id` 与所选类型拼装 | DEC-1 |
| 配置器改为纯对话式快速开始示例 | 初始 Plan（PD-1） | 可行但丢交互性，README 已有该示例 | 页面表现力下降 | rejected | 不采用 | DEC-1 |
| Stats = Workflows 2 / Atom-Tasks 17 / Dependencies 0 / Node ≥ 18 | 初始 Plan（PD-2） | 四项均可对照 README badges 与目录核验 | 无 | accepted | 采用 | DEC-2 |
| Stats 保留 Artifact Roles 20 / Runtime v4 | 旧页面现状（PD-2） | 无事实依据 | 失真延续 | rejected | 不采用 | DEC-2 |
| 可视化复用 pipeline 徽章（⛔ 门标记）+ flow 节点样式呈现 exec→validate→next 循环 | 初始 Plan（PD-3） | 样式类已存在 | 无 | accepted | 采用；门标记只落在真实带 human 相位的任务上 | DEC-3 |
| 新增 SVG 流程图组件 | 初始 Plan（PD-3） | 超出最小改动 | 过度设计 | rejected | 不采用 | DEC-3 |
| DotNav sections 数组移除 studio 项，其余锚点 id 不变 | 初始 Plan（PD-4） | 数组驱动，零结构改动 | 无 | accepted | 采用 | DEC-4 |

**DEC-3 门位置事实**：带 `type: human` 相位的任务 = `spec / plan / test-plan / reflection`（grep atom-tasks/*/config.json）。故 basic 链 2 门（spec ⛔、plan ⛔），standard 链 4 门（spec ⛔、plan ⛔、test-plan ⛔、reflection ⛔）；页面 ⛔ 标记仅落在这四处。

## 数据模型设计

### 实体与字段

页面静态常量（均纯数据，无 IO）：`WorkflowDef{id,name,desc,gates,stages:{name,gate?,custom?}[]}`、`RunType{id:'feat'|'fix'|'docs',label}`、`AtomTask{name,role,off?}`（off 仅 `review` 在 basic 链外默认开启场景使用）、`STATS`、`SECTIONS`。`WORKFLOWS` 固定两条：basic（requirement → spec ⛔ → plan ⛔ → coding → reporting）与 standard（requirement → spec ⛔ → plan ⛔ → test-plan ⛔ → tasking → coding → verification → review → reporting → reflection ⛔）。

### schema 与 DDL（如适用）

不适用——纯静态前端内容，无持久化。

### 状态与不变量

数据层不变量：WORKFLOWS 阶段名与 `workflows/{basic,standard}.json` 逐字一致（`plan` 非 `planning`）；gates ⊆ {spec, plan, test-plan, reflection}；ATOM_GROUPS 任务名与 `atom-tasks/` 目录 17 项一一对应；全文件不含 `--model`、`--feature`、`--bugfix`、`{{inputs.role}}`、`.ddo/config.json`、`ui/`、`scripts/metrics`、`v4` 字样。

### 迁移、兼容与回滚

不适用——无数据迁移；回滚 = git 还原 `products.ts`、`CodeFlow.tsx`、`CodeFlow.module.css` 三文件。

## API 接口设计

| 接口/入口 | 请求 | 响应 | 错误与幂等 | 复用标准 | 实现职责 | AI 索引 |
|---|---|---|---|---|---|---|
| 无对外 API | — | — | — | — | 唯一内部契约是组件 props：Tabs(activeId/onChange)、CodeBlock(label/copyText)、Badge(variant)、DotNav(sections)，全部沿用现有签名，不改组件 | — |

## 算法设计

不适用——无非平凡算法/状态机；渲染为静态映射 + `useState` 切换（页面既有模式，编码照抄现有写法）。

## 文件变更计划

| 文件/目录 | 变更职责 | 复用或依赖 | AI 索引 |
|---|---|---|---|
| src/lib/products.ts | `version: 'v4.0.0'` → `'v2'` | 无 | FR-VER-1 |
| src/routes/products/CodeFlow.tsx | 重写 WORKFLOWS/RUN_TYPES/ATOM_GROUPS/STATS/SECTIONS/FLOW_NODES 等常量与 7 个区块文案：Hero（v2 定位 + `/ddo-code-flow` 终端演示含门选项）、快速开始（真实 run start 命令）、机制对比表、三方分工 + 四概念 + 相位节律、流水线（basic/standard + 自定义链）、17 任务分组、运行模型（真实布局 + 生命周期 + `.ddo/runs` `~/.ddo` resume/rollback/finish）；删除 Studio 区块与 `--model` 配置器逻辑 | 全部现有 UI 组件与样式类 | FR-START/WF/MECH/DIV/ATOM/RUN/REPO/STUDIO/STATS |
| src/routes/products/CodeFlow.module.css | 逐类 grep 引用后删除无引用类（预计：atomRole 黑板相关、studio 专属若存在）；不改既有 token 化样式 | tokens.css 不动 | FR-STUDIO-1 |

## 兼容、稳定性与回滚

| 关注点 | 适用性 | 设计/理由 | 回滚信号 | AI 索引 |
|---|---|---|---|---|
| 路由与导航 | 适用 | `/code-flow` 路由、Nav 自动渲染机制不动 | 路由 404 / Nav 缺项 | — |
| 视觉规范 | 适用 | 颜色/间距全走既有 token 类，不引裸 hex | lint/视觉回归 | AC-10 |
| 事实时效 | 适用 | 页面事实锚定 main@`fd05e0e`；Ddo-Code-Flow 后续演进需再同步 | 仓库机制再变 | FR-FACT-1 |
| 工程收口 | 适用 | lint + build 必须通过 | 任一失败 | AC-10 |

## Verification Anchor

| 需验证契约 | 可观察结果 | 证据位置 | AI 索引 |
|---|---|---|---|
| 徽章 v2 | 站内 grep `v4.0.0` 零命中 | products.ts + 构建产物 | AC-1 |
| 事实零残留 | grep `--model\|--feature\|--bugfix\|inputs.role\|.ddo/config.json\|scripts/metrics\|ui/index` 于 src/ 零命中 | src/ | AC-2/3/7 |
| 预设一致 | 页面阶段链 == workflows/{basic,standard}.json；门 == spec/plan/test-plan/reflection | CodeFlow.tsx vs 仓库 JSON | AC-4 |
| 分工与机制 | 三方分工表 + exec/validate/next + 门拦截描述与 README 一致 | CodeFlow.tsx vs README | AC-5 |
| 任务清单 | 17 个名字与 atom-tasks/ 目录一一对应 | CodeFlow.tsx vs ls | AC-6 |
| Studio 已删 | 页面与 SECTIONS 无 studio | CodeFlow.tsx | AC-8 |
| Stats 可核验 | 2/17/0/≥18 与 README badges、目录计数一致 | CodeFlow.tsx | AC-9 |
| 工程收口 | lint 与 build exit 0 | 终端输出 | AC-10 |

## 开放问题与 Spec 对应

| 问题 | 确定答案或阻塞原因 | 解决位置 | AI 索引 |
|---|---|---|---|
| PD-1 配置区块形态 | 保留点选配置器，命令换真实 `run start` | 技术选型 DEC-1 | — |
| PD-2 Stats 选型 | 2 / 17 / 0 / ≥18 | 技术选型 DEC-2 | — |
| PD-3 可视化 | 复用 pipeline 徽章 + flow 节点；门仅四处 | 技术选型 DEC-3 | — |
| PD-4 导航调整 | SECTIONS 数组删 studio 项，锚点不变 | 技术选型 DEC-4 | — |

无阻塞项。

## 风险与下游交接

- **风险**：CSS 类误删伤及仍被引用样式。缓解：删除前对每个候选类在 tsx 内 grep 引用，零引用才删。
- **风险**：文案走样偏离设计规范（裸 hex / 新图标）。缓解：全部复用既有类与已注册 Icon。
- **Coding 读取范围**：plan.md（single，无分册）+ spec.md + `src/routes/products/CodeFlow.tsx`、`src/lib/products.ts`、`CodeFlow.module.css` + 被复用组件的 props 签名。
- **事实失效处理**：编码时若 Ddo-Code-Flow main 已前进（预设/任务数/门位置变化），以当时 main 重新核对；失准即停止并报告，不凭旧记忆写。

## 用户确认

- ✅ **同意**：批准本 plan，进入 coding。
- ❌ **修改：<反馈>**：修改本 plan，展示变化后重新确认。
- ❓ **提问：<问题>**：仅答疑，不改本 plan。
- 🗄 **归档**：列出可用模板名，不产出文档。
- 🗄 **归档：<模板名>**：按模板名生成 tech-design 归档产物。
