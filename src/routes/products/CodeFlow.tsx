import { useState } from 'react'
import { Badge } from '../../components/ui/Badge/Badge'
import { ButtonLink } from '../../components/ui/Button/Button'
import { Card } from '../../components/ui/Card/Card'
import { CodeBlock } from '../../components/ui/CodeBlock/CodeBlock'
import { DotNav } from '../../components/ui/DotNav/DotNav'
import { Icon } from '../../components/ui/Icon'
import { Table } from '../../components/ui/Table/Table'
import { Tabs } from '../../components/ui/Tabs/Tabs'
import styles from './CodeFlow.module.css'

/* ============================ 数据 ============================ */

interface WorkflowDef {
  id: string
  name: string
  desc: string
  gates: string[]
  stages: { name: string; gate?: boolean }[]
}

/** 内置预设（与 Ddo-Code-Flow workflows/*.json 一致；门 = 带 type: human 相位的任务） */
const WORKFLOWS: WorkflowDef[] = [
  {
    id: 'basic',
    name: 'Basic',
    desc: '基础链路：requirement → spec → plan → coding → reporting，五阶段轻量链。',
    gates: ['spec', 'plan'],
    stages: [
      { name: 'requirement' },
      { name: 'spec', gate: true },
      { name: 'plan', gate: true },
      { name: 'coding' },
      { name: 'reporting' },
    ],
  },
  {
    id: 'standard',
    name: 'Standard',
    desc: '标准链路：权威流程全量十阶段，含测试计划、任务拆分、验收、复审与复盘。',
    gates: ['spec', 'plan', 'test-plan', 'reflection'],
    stages: [
      { name: 'requirement' },
      { name: 'spec', gate: true },
      { name: 'plan', gate: true },
      { name: 'test-plan', gate: true },
      { name: 'tasking' },
      { name: 'coding' },
      { name: 'verification' },
      { name: 'review' },
      { name: 'reporting' },
      { name: 'reflection', gate: true },
    ],
  },
]

interface WorkflowOption {
  id: string
  name: string
  desc: string
  flag: string
}

/** 启动选项 = 内置预设 + 自定义链 */
const WORKFLOW_OPTIONS: WorkflowOption[] = [
  {
    id: 'basic',
    name: 'Basic',
    desc: '基础链路：requirement → spec → plan → coding → reporting，适合小改动与快速迭代。',
    flag: '--workflow basic',
  },
  {
    id: 'standard',
    name: 'Standard',
    desc: '标准链路：全量十阶段，适合需要测试计划、任务拆分与复审的正式开发任务。',
    flag: '--workflow standard',
  },
  {
    id: 'custom',
    name: '自定义链',
    desc: '冷启动引导从 17 个原子任务商定阶段链与依赖（DAG），写临时预设启动、物化进 state 后自包含。',
    flag: '引导商定',
  },
]

interface RunType {
  id: 'feat' | 'fix' | 'docs'
  label: string
  flag: string
}

const RUN_TYPES: RunType[] = [
  { id: 'feat', label: '新功能', flag: '--type feat' },
  { id: 'fix', label: '修 Bug', flag: '--type fix' },
  { id: 'docs', label: '文档', flag: '--type docs' },
]

/** 约定式 vs 结构式（对照 Ddo-Code-Flow README「为什么需要它」） */
const CONTRAST: { prompt: string; structural: string }[] = [
  {
    prompt: '「方案需经我确认后再实现」是 instructions 里的一句话',
    structural: '确认门是 state 中的数据：门未关，next 即被拦截（exit 1），决议留痕可审计',
  },
  {
    prompt: 'agent 一次拿到全量指令与全部历史',
    structural: '每个相位只组装恰好必需的 prompt：指令切片 + 按 state 现算的上下文 + 输出契约',
  },
  {
    prompt: '「做完了」由 agent 自述',
    structural: '产物按输出声明硬校验：文件缺失、必填 section 缺失、残留占位符一律 exit 1',
  },
  {
    prompt: '重做上一步依赖会话记忆与人工整理',
    structural: '阶段级回滚：路径整体重置，作废产物移入 _del/ 归档隔离，重做产新文件',
  },
  {
    prompt: '会话一断就失忆',
    structural: '.state.json 唯一事实源，resume 跨会话、跨项目断点接续',
  },
]

/** 三方分工（对照 README） */
const DIVISION: { role: string; duty: string; boundary: string }[] = [
  {
    role: 'CLI（tools/cli.js）',
    duty: '推进、校验、门拦截、归档簿记',
    boundary: '不做业务判断',
  },
  {
    role: 'Agent',
    duty: '执行组装出的 prompt；呈现门选项；代跑决议命令',
    boundary: '不修改 state、不代用户决议、不跳过相位',
  },
  {
    role: '用户',
    duty: '在确认门处决议（同意 / 驳回 / 修改 / 提问）',
    boundary: '无需接触 state 文件',
  },
]

interface ConceptCard {
  icon: 'layers' | 'git-branch' | 'cpu' | 'shield'
  title: string
  text: string
  code: string
}

const CONCEPTS: ConceptCard[] = [
  {
    icon: 'layers',
    title: '原子任务',
    text: '最小构建单元，当前 17 个。指令、相位与产物声明、可选上下文钩子、输出契约都在任务目录里。',
    code: 'atom-tasks/<name>/prompt.md · config.json',
  },
  {
    icon: 'git-branch',
    title: 'workflow 预设',
    text: '阶段顺序与 DAG 依赖只属于 workflow JSON；启动时物化进 state，此后状态自包含。',
    code: 'workflows/basic.json · standard.json',
  },
  {
    icon: 'cpu',
    title: '.state.json',
    text: '唯一事实源：当前执行位置（精确到相位）、门、目录声明。命令现读现写，不手工编辑。',
    code: 'currentStage: "spec:01"',
  },
  {
    icon: 'shield',
    title: '确认门',
    text: '任务里 type: human 的相位就是门。进入时门注册进 state，CLI 拦截「未决议就推进」。',
    code: 'next --decision 同意',
  },
]

/** 相位节律（每个相位一个循环） */
const RHYTHM: { label: string; cap: string; board?: boolean }[] = [
  { label: 'exec', cap: '组装当前相位 prompt（位置锁）' },
  { label: 'agent 执行', cap: '产物写入 runDir' },
  { label: 'validate', cap: '按输出契约硬校验' },
  { label: 'next', cap: '推进，或注册确认门' },
  { label: '⛔ 确认门', cap: '用户决议：同意 · 驳回 · 修改 · 提问', board: true },
]

interface AtomTask {
  name: string
  role: string
}

interface AtomGroup {
  group: string
  items: AtomTask[]
}

/** 17 个原子任务（与 Ddo-Code-Flow atom-tasks/ 目录一一对应） */
const ATOM_GROUPS: AtomGroup[] = [
  {
    group: '上下文与需求',
    items: [
      { name: 'context', role: '项目上下文摘要' },
      { name: 'issue-fetch', role: '认领 issue 上下文' },
      { name: 'requirement', role: '需求原文固化' },
      { name: 'git-worktree', role: 'worktree 准备' },
    ],
  },
  {
    group: '规划',
    items: [
      { name: 'spec', role: 'Alignment Spec' },
      { name: 'plan', role: '技术 Plan' },
      { name: 'test-plan', role: '测试计划' },
      { name: 'tasking', role: '任务拆分' },
    ],
  },
  {
    group: '执行',
    items: [
      { name: 'coding', role: '代码实施' },
      { name: 'verification', role: '验收验证' },
      { name: 'review', role: '复审' },
    ],
  },
  {
    group: '报告',
    items: [
      { name: 'reporting', role: '执行报告' },
      { name: 'reflection', role: '复盘' },
    ],
  },
  {
    group: 'PR 交付',
    items: [
      { name: 'remote-gate', role: '远端确认门' },
      { name: 'delivery-doc', role: '交付文档' },
      { name: 'create-pr', role: '创建 PR' },
      { name: 'cleanup-worktree', role: '清理 worktree' },
    ],
  },
]

const STATS = [
  { label: 'Workflows', value: '2' },
  { label: 'Atom-Tasks', value: '17' },
  { label: 'Dependencies', value: '0' },
  { label: 'Node', value: '≥ 18' },
]

const SECTIONS = [
  { id: 'overview', label: '概览' },
  { id: 'quickstart', label: '快速开始' },
  { id: 'concept', label: '核心机制' },
  { id: 'architecture', label: '架构' },
  { id: 'workflows', label: '流水线' },
  { id: 'atom-tasks', label: '原子任务' },
  { id: 'run-model', label: '运行模型' },
]

/* ============================ 页面 ============================ */

export function CodeFlow() {
  const [activeWf, setActiveWf] = useState('basic')
  const wf = WORKFLOWS.find((w) => w.id === activeWf) ?? WORKFLOWS[0]

  const [cfgWf, setCfgWf] = useState('basic')
  const [runType, setRunType] = useState<'feat' | 'fix' | 'docs'>('feat')
  const cfgWfDef = WORKFLOW_OPTIONS.find((w) => w.id === cfgWf) ?? WORKFLOW_OPTIONS[0]
  const commandText =
    cfgWf === 'custom'
      ? 'node tools/cli.js list tasks   # 商定阶段链 → 临时预设 → run start --workflows-dir <临时目录> --workflow <名>'
      : `node tools/cli.js run start --title "<一句话任务>" --workflow ${cfgWfDef.id} --type ${runType}`

  return (
    <>
      <DotNav sections={SECTIONS} />
      {/* Hero */}
      <section className={styles.hero} id="overview">
        <div className="container">
          <p className="eyebrow">DDO 产品族 · AI 编码流水线 Skill</p>
          <h1 className={styles.title}>ddo-code-flow</h1>
          <p className={styles.lead}>
            把开发流程写进<strong>状态机与校验器</strong>，而不是 prompt 约定：阶段链按需装配，
            agent 每相位只拿到<em>恰好必需</em>的上下文；人审确认门未决议，推进被结构性拦截；
            <span className="mono">.state.json</span> 唯一事实源，跨会话断点重续。
          </p>
          <div className={styles.actions}>
            <ButtonLink href="#quickstart" variant="primary">
              快速开始
              <Icon name="arrow-right" size={16} />
            </ButtonLink>
            <ButtonLink href="#architecture" variant="tonal">
              了解架构
              <Icon name="info" size={16} />
            </ButtonLink>
          </div>

          <div className={styles.terminal}>
            <CodeBlock label="run · basic">
              <span className="code-prompt">$</span> /ddo-code-flow 给导出函数补充边界处理{'\n'}
              <span className="code-dim">▸ Workflow:</span> basic — requirement → spec → plan →
              coding → reporting{'\n'}
              <span className="code-dim">▸ Run type:</span> fix{'\n'}
              <span className="code-gate">⛔ spec 评审门</span>{' '}
              <span className="code-dim">—— 同意 / 驳回 / 修改 / 提问</span>
            </CodeBlock>
          </div>

          <dl className={styles.stats}>
            {STATS.map((s) => (
              <div key={s.label} className={styles.stat}>
                <dt className={styles.statLabel}>{s.label}</dt>
                <dd className={styles.statValue}>{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 快速开始 */}
      <section className="section" id="quickstart">
        <div className="container">
          <p className="eyebrow">Quickstart</p>
          <h2 className="section-title">配置你的 run</h2>
          <p className="section-lead">
            日常用 <span className="mono">/ddo-code-flow</span> 斜杠命令触发（可直接带一句话任务）；
            下面按选项生成内核启动命令，供手动调试与 CI 参考——推进、校验、门拦截全部由它承担。
          </p>

          <div className={styles.configGrid}>
            <div className={styles.configFields}>
              <div>
                <span className={styles.configLabel}>阶段链</span>
                <div className={styles.chips} role="group" aria-label="阶段链">
                  {WORKFLOW_OPTIONS.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      aria-pressed={cfgWf === w.id}
                      className={[styles.chip, cfgWf === w.id ? styles.chipActive : ''].join(' ')}
                      onClick={() => setCfgWf(w.id)}
                    >
                      {w.name}
                      <span className={styles.chipFlag}>{w.flag}</span>
                    </button>
                  ))}
                </div>
                <p className={styles.configDesc}>{cfgWfDef.desc}</p>
              </div>

              <div>
                <span className={styles.configLabel}>Run 类型</span>
                <div className={styles.chips} role="group" aria-label="Run 类型">
                  {RUN_TYPES.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      aria-pressed={runType === r.id}
                      className={[styles.chip, runType === r.id ? styles.chipActive : ''].join(' ')}
                      onClick={() => setRunType(r.id)}
                    >
                      {r.label}
                      <span className={styles.chipFlag}>{r.flag}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className={styles.configCode}>
              {cfgWf === 'custom' ? (
                <CodeBlock label="内核命令（agent 自动代跑）" copyText={commandText}>
                  <span className="code-prompt">$</span> node tools/cli.js list tasks{'\n'}
                  <span className="code-dim">
                    # 商定阶段链 → 写临时预设 → run start --workflows-dir &lt;临时目录&gt;
                    --workflow &lt;名&gt;
                  </span>
                </CodeBlock>
              ) : (
                <CodeBlock label="内核命令（agent 自动代跑）" copyText={commandText}>
                  <span className="code-prompt">$</span> node tools/cli.js run start --title{' '}
                  <span className="code-str">"一句话任务"</span> --workflow {cfgWfDef.id} --type{' '}
                  {runType}
                </CodeBlock>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 核心机制 */}
      <section className="section" id="concept">
        <div className="container">
          <p className="eyebrow">Core mechanism</p>
          <h2 className="section-title">流程长在结构里，不靠 prompt 约定</h2>
          <p className="section-lead">
            同一套流程可以写进 instructions，也可以写进状态机与校验器。前者的每一条都依赖模型自觉，
            后者的每一条都是结构性保证——这是 ddo-code-flow 与 prompt 级工作流的分界线。
          </p>

          <Table>
            <thead>
              <tr>
                <th>约定式（流程写在 prompt 里）</th>
                <th>ddo-code-flow（流程长在结构里）</th>
              </tr>
            </thead>
            <tbody>
              {CONTRAST.map((row) => (
                <tr key={row.prompt}>
                  <td>{row.prompt}</td>
                  <td>{row.structural}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </section>

      {/* 架构 */}
      <section className="section section--alt" id="architecture">
        <div className="container">
          <p className="eyebrow">Architecture</p>
          <h2 className="section-title">三方分工，边界清晰</h2>
          <p className="section-lead">
            CLI 只做簿记，Agent 只做执行与呈现，决策权保留在用户——谁也不能越界。
          </p>

          <Table>
            <thead>
              <tr>
                <th>角色</th>
                <th>职责</th>
                <th>边界</th>
              </tr>
            </thead>
            <tbody>
              {DIVISION.map((row) => (
                <tr key={row.role}>
                  <td className="cell-mono">{row.role}</td>
                  <td>{row.duty}</td>
                  <td>{row.boundary}</td>
                </tr>
              ))}
            </tbody>
          </Table>

          <h3 className="sub-title">四个核心概念</h3>
          <div className="grid grid--2">
            {CONCEPTS.map((c) => (
              <Card key={c.title} className={styles.feature}>
                <div className={styles.featureIcon}>
                  <Icon name={c.icon} size={20} />
                </div>
                <h3 className={styles.featureTitle}>{c.title}</h3>
                <p className={styles.featureText}>{c.text}</p>
                <pre className={styles.featureCode}>{c.code}</pre>
              </Card>
            ))}
          </div>

          <h3 className="sub-title">相位节律 —— 每相位一个循环</h3>
          <p className="section-lead">
            执行节律由结构保证：命令只服务当前执行位置，不 next 就停在原相位。
          </p>

          <div className={styles.flow}>
            {RHYTHM.map((node, i) => (
              <div key={node.label} className={styles.flowGroup}>
                <div
                  className={[styles.flowNode, node.board ? styles.flowNodeBoard : ''].join(' ')}
                >
                  <span className={styles.flowTag}>{node.label}</span>
                  <span className={styles.flowCap}>{node.cap}</span>
                </div>
                {i < RHYTHM.length - 1 && (
                  <div className={styles.flowArrow} aria-hidden="true">
                    <Icon name="arrow-right" size={16} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 流水线 */}
      <section className="section" id="workflows">
        <div className="container">
          <p className="eyebrow">Workflows</p>
          <h2 className="section-title">两条内置预设，或商定你的链</h2>
          <p className="section-lead">
            通过启动引导选用内置预设，或从 17 个原子任务商定自定义阶段链（DAG）——以临时预设启动，
            物化进 state 后自包含。带 <Badge variant="warning">⛔</Badge> 的阶段带人审确认门。
          </p>

          <Tabs
            aria-label="流水线选择"
            tabs={WORKFLOWS.map((w) => ({ id: w.id, label: w.name }))}
            activeId={activeWf}
            onChange={setActiveWf}
          />

          <div className={styles.workflowPanel}>
            <div className={styles.workflowMeta}>
              <div>
                <h3 className={styles.workflowName}>{wf.name}</h3>
                <p className={styles.workflowDesc}>{wf.desc}</p>
              </div>
              <div className={styles.workflowGates}>
                {wf.gates.map((g) => (
                  <Badge key={g} variant="warning">
                    ⛔ {g}
                  </Badge>
                ))}
              </div>
            </div>
            <ol className={styles.pipeline}>
              {wf.stages.map((stage, i) => (
                <li key={stage.name} className={styles.pipelineItem}>
                  {i > 0 && <span className={styles.pipelineSep}>→</span>}
                  <span
                    className={[
                      styles.pipelineStage,
                      stage.gate ? styles.pipelineGate : '',
                    ].join(' ')}
                  >
                    {stage.name}
                    {stage.gate ? ' ⛔' : ''}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <p className="section-lead">
            内置预设之外，冷启动引导可从 17 个原子任务商定阶段链与依赖：以临时预设启动，
            物化进 <span className="mono">.state.json</span> 后状态自包含，不再回指预设。
          </p>
        </div>
      </section>

      {/* Atom-Tasks */}
      <section className="section section--alt" id="atom-tasks">
        <div className="container">
          <p className="eyebrow">Atom-Tasks</p>
          <h2 className="section-title">17 个原子任务</h2>
          <p className="section-lead">
            每个任务是 <span className="mono">atom-tasks/&lt;name&gt;/</span> 目录：
            <span className="mono">prompt.md</span>（指令）+{' '}
            <span className="mono">config.json</span>（相位与产物声明）+ 可选动态上下文钩子 +
            输出契约 schema。workflow 把它们装配成链，任务之间互不点名。
          </p>

          <div className={styles.atomGroups}>
            {ATOM_GROUPS.map((group) => (
              <div key={group.group} className={styles.atomGroup}>
                <h3 className={styles.atomGroupTitle}>{group.group}</h3>
                <div className={styles.atomGrid}>
                  {group.items.map((task) => (
                    <div key={task.name} className={styles.atomCard}>
                      <div className={styles.atomHead}>
                        <span className={styles.atomName}>{task.name}</span>
                      </div>
                      <div className={styles.atomRole}>{task.role}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Run 模型 */}
      <section className="section" id="run-model">
        <div className="container">
          <p className="eyebrow">Run model</p>
          <h2 className="section-title">一次 run，产物随项目走</h2>
          <p className="section-lead">
            中间产物随项目版控（<span className="mono">.ddo/runs/&lt;type&gt;/&lt;runId&gt;/</span>），
            全局索引在 <span className="mono">~/.ddo</span>；skill 目录运行期只读。中断后{' '}
            <span className="mono">/ddo-code-flow 继续</span> —— resume 跨会话、跨项目接续。
          </p>

          <div className={[styles.runGrid, 'grid', 'grid--2'].join(' ')}>
            <CodeBlock label="仓库布局">
              SKILL.md <span className="code-dim"># 触发与驱动协议</span>
              {'\n'}
              atom-tasks/ <span className="code-dim"># 17 个原子任务</span>
              {'\n'}
              workflows/ <span className="code-dim"># basic / standard 预设</span>
              {'\n'}
              tools/cli.js <span className="code-dim"># 零依赖 Node 内核</span>
              {'\n'}
              tools/lib/ <span className="code-dim"># CLI 内部实现</span>
              {'\n'}
              tools/tests/ <span className="code-dim"># CLI 测试</span>
              {'\n'}
              eval/ <span className="code-dim"># dogfooding 评估</span>
              {'\n'}
              README.md · LICENSE
            </CodeBlock>

            <CodeBlock label="一次 run 的落点">
              project/{'\n'}
              {'  '}
              .ddo/runs/&lt;type&gt;/&lt;runId&gt;/{' '}
              <span className="code-dim"># 产物 + .state.json</span>
              {'\n'}
              ~/.ddo/{'\n'}
              {'  '}
              index.json <span className="code-dim"># 运行中 run 指针</span>
              {'\n'}
              {'  '}
              history/runs.jsonl <span className="code-dim"># 全部历史</span>
              {'\n'}
              {'  '}
              history/&lt;runId&gt;/ <span className="code-dim"># 结束归档 state 副本</span>
            </CodeBlock>
          </div>

          <div className={styles.runFlow}>
            {[
              {
                num: '01',
                title: 'run start',
                text: '物化 .state.json：阶段链、目录声明、runId；注册全局索引。',
              },
              {
                num: '02',
                title: '逐相位循环',
                text: 'exec → validate → next：组装恰好必需的 prompt，产物按输出契约硬校验。',
              },
              {
                num: '03',
                title: '确认门',
                text: 'agent 呈现选项、用户决议；门未关，next 被 exit 1 拦截，决议留痕。',
              },
              {
                num: '04',
                title: 'run finish',
                text: 'state 归档 ~/.ddo/history/，索引移除；rollback 可回滚任意阶段（产物移入 _del/）。',
              },
            ].map((step) => (
              <div key={step.num} className={styles.runStep}>
                <span className={styles.runNum}>{step.num}</span>
                <h4 className={styles.runTitle}>{step.title}</h4>
                <p className={styles.runText}>{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
