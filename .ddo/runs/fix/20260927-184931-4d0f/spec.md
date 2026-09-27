# ddo-web 对 ddo-code-flow 描述修正 Spec

> 本文档用于确认 agent 是否正确理解用户关于「修正 web 站对 ddo-code-flow 的失真描述」的需求。

---

## 对齐摘要

- 用户目标：ddo-web 站点对 ddo-code-flow 的介绍与真实仓库现状（v2 状态机架构）一致，消除停留在旧「v4 黑板架构」的失真描述。
- 期望交付：`products.ts` 版本徽章修正 + `CodeFlow.tsx` 内容按事实重写（含删除虚构的 Studio 区块），lint 与 build 通过。
- 关键边界：失真内容经全站扫描确认只存在于 `products.ts` 与 `CodeFlow.tsx` 两个文件；不改动首页与 Ddo-Code-Flow 仓库本身。
- 当前确认状态：无阻塞问题，可批准。

---

## 用户目标

- 修正失真：页面描述要跟得上 worktree 里实际开发出的现状（用户原话：「web项目对我的worktree的描述已经失真了」）。
- 期望价值：访客在站点上读到的 ddo-code-flow 机制、命令、预设、数字均可对照真实仓库核验。

---

## 范围与非目标

### In Scope

- `src/lib/products.ts`：code-flow 版本徽章 `v4.0.0` → `v2`。
- `src/routes/products/CodeFlow.tsx`：全部事实性内容按 Ddo-Code-Flow main（`fd05e0e`）重写——启动方式、流水线预设、核心机制、架构分工、原子任务契约、Run 模型与目录、仓库布局、概览指标。
- 删除虚构的 Studio（`ui/index.html`）区块及随之无引用的样式（`CodeFlow.module.css` 随需最小清理）。
- 改完跑通 `npm run lint` 与 `npm run build`。

### Non-goals

- 不改 `Home.tsx` 与导航结构（已核对：无任何 code-flow 事实引用）。
- 不在页面展示未合并的进行中特性（PR 交付收尾、worktree 创建时机、交互协议闭环三个在跑 run 的产出）。
- 不做视觉改版或设计语言调整，仅按事实修正内容与最小组件适配。
- 不改动 Ddo-Code-Flow 仓库本身。

---

## 需求对齐

| ID | Agent 对需求的理解 | 来源 | 成功结果 |
|---|---|---|---|
| FR-VER-1 | 版本徽章从 `v4.0.0` 改为 `v2`，与 SKILL.md「当前状态与边界（v2）」一致。 | 项目事实 | AC-1 |
| FR-FACT-1 | 页面所有事实性陈述（命令、参数、预设、阶段名、目录、数字）与 Ddo-Code-Flow main 可核验一致，不残留任何 v4 黑板架构表述（`--model` 参数、`{{inputs.role}}` 注入、`.state.json.artifacts` 等）。 | 用户原始要求 | AC-2 |
| FR-START-1 | 启动方式按真实机制呈现：`/ddo-code-flow` 斜杠命令触发（附一句话任务描述）+ 启动引导（选预设或商定自定义链、定 run 类型）；删除虚构的 `ddo-code-flow --model <id> --feature/--bugfix` CLI 展示。 | 项目事实 | AC-3 |
| FR-WF-1 | 流水线区块只呈现真实预设：`basic`（requirement → spec → plan → coding → reporting）与 `standard`（10 阶段全链，阶段名以 workflows/*.json 为准，如 `plan` 不是 `planning`），并说明「启动引导动态商定自定义链」机制；不再出现 lightweight / guarded / issue-driven。 | 项目事实 | AC-4 |
| FR-MECH-1 | 核心机制改写为 v2 状态机：`exec`（按相位组装恰好必需的 prompt，位置锁）→ `validate`（产物硬校验）→ `next`（推进 + 确认门拦截，门未关 exit 1）；`.state.json` 为唯一事实源。 | 项目事实 | AC-2, AC-5 |
| FR-DIV-1 | 架构区块改为真实三方分工：CLI（推进/校验/拦截/归档簿记，不做业务判断）、Agent（执行 prompt、呈现门选项、代跑命令，不代用户决议）、用户（确认门决议，决策权在用户）。 | 项目事实 | AC-5 |
| FR-ATOM-1 | 原子任务区块保持 17 个任务，任务名单与分组按真实 `atom-tasks/` 目录（context、issue-fetch、requirement、git-worktree、spec、plan、test-plan、tasking、coding、verification、review、reporting、reflection、remote-gate、delivery-doc、create-pr、cleanup-worktree）；契约描述改为真实形态：`prompt.md` + `config.json`（相位与产物声明）+ 动态上下文钩子 + 输出契约 schema，删除 produces/consumes role 黑板表述。 | 项目事实 | AC-6 |
| FR-RUN-1 | Run 模型区块改为真实目录与生命周期：产物在 `.ddo/runs/<type>/<dirName>/`、`~/.ddo` 全局索引 + `history/` 归档、`resume` 断点重续、`rollback` 归档到 `_del/`、`run finish` 收口；删除 `.ddo/config.json`、配置内存合成、worktree 必建等不实描述（worktree 为可选：`git.worktreePath` 非空才用）。 | 项目事实 | AC-7 |
| FR-REPO-1 | 仓库布局清单改为真实结构：`atom-tasks/`、`workflows/`、`tools/`（cli.js + lib + tests）、`eval/`、`SKILL.md`、`README.md`、`LICENSE`；删除 `config.default.json`、`config.schema.json`、`state.schema.json`、`scripts/metrics/`、`ui/` 等不存在条目。 | 项目事实 | AC-7 |
| FR-STUDIO-1 | 整体删除虚构的 Studio（`ui/index.html` 设计时编辑器）区块及其导航锚点。 | 项目事实 | AC-8 |
| FR-STATS-1 | 概览数字指标改为可核验的真实数字（如 Workflows 2、Atom-Tasks 17），不保留无依据的 Artifact Roles 20 / Runtime v4。 | 项目事实 | AC-9 |

---

## 约束与保留术语

- 项目铁律（CLAUDE.md / DESIGN.md）：颜色/间距/圆角/字号一律 `var(--token)` 禁止裸 hex；组件函数式 + 命名导出；样式用 CSS Modules；图标只用 `Icon.tsx` 注册表。
- 完成标准（CLAUDE.md）：改完必须 `npm run lint` 与 `npm run build` 通过（Node 走 nvm exec 22）。
- 保留术语原样不译：worktree、run、确认门、相位、atom-task、artifact、`/ddo-code-flow`。

---

## 解释与假设

| 类型 | 内容 | 依据或原因 | 若错误的影响 |
|---|---|---|---|
| Interpretation | 「对我的 worktree 的描述失真」指 ddo-web 对 Ddo-Code-Flow 项目（主仓 + 各功能 worktree 所代表的开发现状）的介绍内容过时，根因是页面停留在旧「v4」设计而仓库已定版 v2。 | 对话中的诊断对照：页面机制与 main@fd05e0e 全面矛盾。 | 若用户另有所指（如某个特定 worktree 的文档），修正对象与范围会变。 |
| Assumption | 页面只描述 main 已定版现状，不含未合并的三个在跑 run（PR 交付收尾 / worktree 创建时机 / 交互闭环）的特性介绍。 | 未合并特性写上去会立刻再度失真；保守收窄可避免猜测。 | 若用户希望展示 roadmap，需追加一个区块，范围扩大一节。 |
| Interpretation | 版本徽章文案用 `v2`（仓库已移除 package.json，无 semver，SKILL.md 自述 v2）。 | main 仓库现状。 | 若用户想要 `v2.0.0` 等其他文案，仅改一处字符串，无结构影响。 |

---

## 留给 Planning

- **PD-1**：配置区块（Configure）的形态——保留「点选生成命令」交互但换成真实内核命令（`node tools/cli.js run start …`），还是改为呈现 `/ddo-code-flow` 对话式快速开始（README 的对话示例）。
- **PD-2**：概览 Stats 的具体指标选型（候选：Workflows 2 / Atom-Tasks 17 / 确认门决议制 / 零依赖 Node ≥ 18 等）。
- **PD-3**：相位节律与确认门用何种可视化（复用现有 pipeline 徽章组件，或新增 exec→validate→next 循环图）。
- **PD-4**：删除 Studio 后 DotNav sections 列表与页面锚点的调整方式。

---

## 成功结果

| ID | 用户可观察的结果 | Validates | 来源 |
|---|---|---|---|
| AC-1 | 站点产品徽章显示 `v2`，全站搜索不到 `v4.0.0`。 | FR-VER-1 | 项目事实 |
| AC-2 | 对照 Ddo-Code-Flow main 的 README / SKILL.md 逐项核对页面事实陈述，无一条与仓库现状矛盾。 | FR-FACT-1, FR-MECH-1 | 用户原始要求 |
| AC-3 | 页面呈现的启动方式为 `/ddo-code-flow` 触发 + 启动引导；站内搜索不到 `--model`、`--feature`、`--bugfix` 字样。 | FR-START-1 | 项目事实 |
| AC-4 | 流水线区块阶段链与 `workflows/basic.json`、`standard.json` 完全一致，且说明自定义链机制。 | FR-WF-1 | 项目事实 |
| AC-5 | 架构区块呈现 CLI / Agent / 用户三方分工及边界，核心机制为 exec/validate/next + 确认门。 | FR-MECH-1, FR-DIV-1 | 项目事实 |
| AC-6 | 原子任务区块列出的任务名与 `atom-tasks/` 目录一一对应（17 个），契约描述为 prompt/config/钩子/输出契约。 | FR-ATOM-1 | 项目事实 |
| AC-7 | Run 模型与仓库布局只含真实路径（`.ddo/runs/`、`~/.ddo`、`tools/` 等），搜索不到 `.ddo/config.json`、`ui/`、`scripts/metrics/`。 | FR-RUN-1, FR-REPO-1 | 项目事实 |
| AC-8 | 页面与导航中不存在 Studio 区块。 | FR-STUDIO-1 | 项目事实 |
| AC-9 | 概览 Stats 数字与真实仓库可核验一致。 | FR-STATS-1 | 项目事实 |
| AC-10 | `npm run lint` 与 `npm run build` 均通过。 | 全部 FR | 项目事实（CLAUDE.md 完成标准） |

---

## 用户确认

当前 spec 无阻塞问题，可以批准。用户可以：

- ✅ **同意**：批准当前 spec，进入 Planning。
- ❌ **修改：<反馈>**：修改当前 spec，展示变化后重新确认。
- ❓ **提问：<问题>**：仅答疑；如需据此改动，必须随后明确选择 `修改`。
