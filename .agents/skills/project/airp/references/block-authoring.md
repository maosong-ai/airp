# 积木块撰写

按内容形状选 **`type`**，再写对应**积木块**（`blocks` / 嵌套 `children`）。字段、枚举与嵌套以 `../schemas/document.schema.json` 为准；冲突时跟 schema。写块前先读 schema 里对应的 `*Block` def。

v1.1.0 共有 **46** 个 `type`（见 **积木块目录**）。选最贴近的；禁止发明 `type`。用布局块排阅读顺序；短文档可保持扁平——不要硬套固定章节模板。常见顺序：开篇（`hero`? → `lead`）→ 正文（按需 `section`）→ 收尾（`appendix` / `agentNote`）。各 `type` 何时用见下方目录。工作流、`@id`、文档语言、路径与校验 → `../SKILL.md`。

---

## 积木块目录（46）

每行：**用途** · **优先何时用**。属性形状 → 括号内 `$defs`。

### 1. 布局（7）

| `type` | 用途 | 优先何时用 |
|--------|------|------------|
| `hero` | 开篇指标条（可选 badges） | 要并排扫读的 **3–8** 个 KPI；1–2 个通常不值得（`HeroBlock`） |
| `section` | 带标题的主题块（可嵌套） | 需要目录/锚点的大主题；短文档可省略（`SectionBlock`） |
| `group` | 无标题或轻标题的成组 | 相关块聚在一起、不进目录（`GroupBlock`） |
| `appendix` | 附录 | 主阅读路径之外的规格堆、长日志、清单（`AppendixBlock`） |
| `divider` | 视觉/主题分隔（可选 label） | 同一 section 内拆兄弟主题、不必新 `heading`（`DividerBlock`） |
| `spacer` | 垂直留白（`sm` / `md` / `lg`） | 调密度（`SpacerBlock`） |
| `heading` | 独立标题（1–6 级） | section 内再加标题、再嵌一层 `section` 过重时（`HeadingBlock`） |

### 2. 叙事与强调（5）

| `type` | 用途 | 优先何时用 |
|--------|------|------------|
| `paragraph` | 正文（markdown-lite 行内） | 普通说明或叙事（`ParagraphBlock`） |
| `lead` | 一句框定 / 目标 | 开篇或 section 开头；文档开头强烈建议有（`LeadBlock`） |
| `pullQuote` | 短高亮引语（可选署名） | 值得记住的一句（`PullQuoteBlock`） |
| `blockquote` | 较长引用 | 比 pull quote 更长的来源引文（`BlockquoteBlock`） |
| `callout` | 提示框（`info` / `tip` / `success` / `warning` / `danger`） | 必须跳出正文流的警告/提示（`CalloutBlock`） |

### 3. 列表（4）

| `type` | 用途 | 优先何时用 |
|--------|------|------------|
| `bulletList` | 无序列表 | 扁平事实；无状态/勾选语义（`BulletListBlock`） |
| `numberedList` | 有序步骤 / 排序 | 顺序或优先级重要（`NumberedListBlock`） |
| `checklist` | 可勾选行动项 | 执行 / 验收 TODO（`ChecklistBlock`） |
| `definitionList` | 术语 → 定义 | 局部术语；全文词汇表 → `glossary`（`DefinitionListBlock`） |

### 4. 结构化数据与对比（5）

| `type` | 用途 | 优先何时用 |
|--------|------|------------|
| `table` | 列网格（类型化单元格，可选 footer） | ≥ 4 行或 ≥ 3 列需要对齐比较；少量 label/value 行 → `keyValueList` 或列表（`TableBlock`） |
| `comparison` | 前后对照的嵌套块 | 明确的双边变化叙事（`ComparisonBlock`） |
| `collection` | 条目卡片/指标（`card` / `metric` / `stat` / `chip` / `panel` / `compact`） | 同质条目画廊或 KPI 磁贴（不是完整 `hero`）（`CollectionBlock`） |
| `keyValueList` | Label/value 元数据行 | 配置、环境、ID、短元数据；行少时优先于 `table`（`KeyValueListBlock`） |
| `statusBoard` | 带状态/tone 的命名项 | 通过/失败看板、就绪情况（`StatusBoardBlock`） |

### 5. 代码与文件（4）

| `type` | 用途 | 优先何时用 |
|--------|------|------------|
| `code` | 单段代码（language / filename / highlight） | 短示例；正文 > **40** 行时包进 `collapsible`（summary 说明原因）（`CodeBlock`） |
| `codeDiff` | Unified 或 before/after diff | 明确的补丁 / 代码前后对照；超过 **40** 行同样走上述 `collapsible` 规则（`CodeDiffBlock`） |
| `fileTree` | 嵌套路径树（可选变更标记） | 展示布局或树形变更（`FileTreeBlock`） |
| `fileChangeList` | 扁平路径变更列表 | 增/删/改摘要、不需要树深度（`FileChangeListBlock`） |

### 6. 图与流程（3）

| `type` | 用途 | 优先何时用 |
|--------|------|------------|
| `mermaid` | Mermaid 源码 | 流程/时序/ER/状态等；每图 ≤10 节点；中等规模 → 在 `section` 里拆多图；撰写 → `mermaid-authoring.md`（`MermaidBlock`） |
| `architectureOverview` | 总览 mermaid + 模块卡片 | 既要地图又要分模块说明的复杂拓扑（`ArchitectureOverviewBlock`） |
| `flowSteps` | 线性编号步骤 | 给人看的流程 / 流水线阶段、不需要图（`FlowStepsBlock`） |

### 7. 治理（5）

| `type` | 用途 | 优先何时用 |
|--------|------|------------|
| `decision` | 决策记录（options、chosen、status） | ADR 风格：proposed / accepted / rejected / …（`DecisionBlock`） |
| `risk` | 风险（severity + 可选 likelihood / mitigation） | 需要跟踪的威胁（`RiskBlock`） |
| `assumption` | 假设（+ 是否已验证） | 未确认就可能错的依赖（`AssumptionBlock`） |
| `constraint` | 硬规则（+ scope / `nonNegotiable`） | 不可打破或必须遵守的限制（`ConstraintBlock`） |
| `openQuestion` | 未决问题（+ `blocking`） | 阻塞或影响下一步的未知项（`OpenQuestionBlock`） |

### 8. 时间与计划（2）

| `type` | 用途 | 优先何时用 |
|--------|------|------------|
| `timeline` | 按时间排列的事件 | 事故史、发版年表、审计轨迹（`TimelineBlock`） |
| `roadmap` | 分阶段计划 + goals | 面向未来的里程碑 / 阶段（`RoadmapBlock`） |

### 9. 工程清单（3）

| `type` | 用途 | 优先何时用 |
|--------|------|------------|
| `requirementTrace` | 需求 ID → 覆盖 / 备注 | 需求到工作的追溯矩阵（`RequirementTraceBlock`） |
| `testResult` | 套件 / 用例结果 | 自动化或手工测试结果（`TestResultBlock`） |
| `apiInventory` | 端点目录 | HTTP/RPC 清单（method、path、notes）（`ApiInventoryBlock`） |

### 10. 引用与媒体（5）

| `type` | 用途 | 优先何时用 |
|--------|------|------------|
| `linkList` | 分组链接 | 相关 URL / 文档索引（`LinkListBlock`） |
| `glossary` | 全文词汇表 | 整份文档共用的术语（`GlossaryBlock`） |
| `citation` | 文献 / 来源引用 | 支撑论断的正式来源（`CitationBlock`） |
| `image` | 图片（必填 `alt`） | 截图、图片文件（`ImageBlock`） |
| `embed` | 外链嵌入 | Figma / 视频 / 看板等（`EmbedBlock`） |

### 11. 密度与多视图（2）

| `type` | 用途 | 优先何时用 |
|--------|------|------------|
| `collapsible` | 可折叠子块 | 次要 / 长材料；`code` / `codeDiff` > 40 行时必用（`CollapsibleBlock`） |
| `tabs` | 并排面板（≥ 2） | 同一主题的多个视图（语言样例、环境变体、备选设计）（`TabsBlock`） |

### 12. 仅代理可见（1）

| `type` | 用途 | 优先何时用 |
|--------|------|------------|
| `agentNote` | 代理备注（`visible` 默认 false） | 内部备注，宜放文档末尾；仅当人必须在渲染里看到时设 `visible: true`（`AgentNoteBlock`） |
