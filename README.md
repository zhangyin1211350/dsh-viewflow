# Viewflow

Viewflow 把一次会话里的主 Agent、子 Agent 和工作流成员画成一张可交互的蓝图：每个 Agent 一张卡片，连线来自真实的父子关系或手动编排；卡片右上角显示含全部后代的 Token 消耗和人民币估算费用，并可直接暂停/继续、创建子 Agent、删除或打开详情编辑。它还支持选择/新建 DSH 工作区、把蓝图保存为模板，并通过 DSH 自动化调度按单次或定期方式运行模板。

## 安装

在 DSH 的插件页面按 GitHub 仓库安装，或使用 DSH CLI：

```sh
dsh plugin --profile <profile> add github:zhangyin1211350/dsh-viewflow
```

插件声明了 `dsh.bundle`，需要 DSH `0.3.0-rc.2` 或更新版本。启用后，左侧栏会出现 **Viewflow** 入口，根会话顶部的视图标签会出现 **工作流蓝图**。

## 打开方式

- **全局入口**：左侧栏的 Viewflow 图标。顶部可选择或新建工作区，再选择该工作区下的工作流根会话（每个视图最多显示 40 个），适合回看已经完成的多 Agent 运行。
- **会话入口**：会话头部 View 标签行中的 **工作流蓝图 / Workflow blueprint**。它固定显示当前会话所在的整棵 Agent 树（如果在子 Agent 的会话中打开，会自动定位到它的根 Agent）。
- **模板 / 自动化**：主面板和会话内视图顶部的同名按钮，打开蓝图模板与自动化任务面板。
- **会话内视图布局**：`conversation.view` 中的 Viewflow 根节点使用 `vf-root-conversation` 类：高度按 DSH 的 `--dsh-conversation-viewport-height`（缺失时回退 620px）减去 `--dsh-composer-height`（缺失时回退 152px）和 12px 间距，并限制在 320–1200px；不会因为 `vf-canvas-scroll` 的内容高度把会话的滚动区域撑到数千像素。一次性“适应宽度”只在根节点已有正宽度时执行，避免隐藏的会话标签页提前消耗 fit 状态；标签页变为可见后会重新计算缩放和滚动位置。

## 画布操作

| 操作 | 效果 |
|---|---|
| **鼠标滚轮** | 在画布视口内滚动即刻缩放（以鼠标位置为锚点，约 35%–250%）；按住空白处拖动可平移画布；右下角也提供放大、缩小、适应宽度按钮。 |
| **拖动卡片任意空白处 / 左上角握柄** | 在桌面宽画布中，按住任意层级 Agent 卡片的空白区域即可自由拖动（按钮、输入框、端口等交互控件会排除，不会误触）；左上角握柄仍可用。松手后保存坐标并刷新连线。拖动后的 click 会被抑制，不会误打开抽屉；仅点击不移动仍会打开选中详情。窄屏堆叠布局不启用自由定位。 |
| **一键树状排列** | 画布右下角缩放工具条新增“横排”“竖排”。`arrange_workflow` 按父子层级重排所有卡片：横排为根在左、子级向右展开并按纵向堆叠；竖排为根在上、子级向下展开并按横向堆叠。同一父节点的子节点按当前坐标保持现有顺序，留出卡片间距并保存 `position`；随后仍可自由拖动。排列会把之前元数据快照（撤销/重做）记入，可撤销最近一次排列。 |
| **多选、框选与批量排列** | `Ctrl/⌘ + 点击`卡片切换多选（不打开详情抽屉）；在空白画布上按住 `Shift` 拖动可框选覆盖的卡片（同时按住 `Ctrl/⌘` 则追加到现有选择），拖动时显示矩形选择框。选中 ≥2 张时，画布底部中央出现批量条：左/右对齐、水平居中、上/下对齐、垂直居中、水平/垂直等距、清除选择；水平/垂直等距需 ≥3 张。拖动任一已选卡片的握柄会整体移动全部已选卡片，通过原子 `set_node_positions` RPC 一次保存（单次撤销即可全部恢复）；对齐/等距同样原子保存并只发送坐标发生变化的卡片。`Esc` 会清空选择。缩放条新增“网格吸附”开关（`aria-pressed`，默认关闭，偏好保存在 localStorage）；开启后卡片拖动吸附到 22px 网格，多选整体拖动以主卡片为锚计算共享偏移以保持组内相对位置。关闭网格吸附时，拖动卡片（或整组）会把选区外框的左、右、中心线与其他卡片对应线在 6px 内自动吸附，并显示竖向/横向蓝色对齐辅助线；松手、取消或切换目标后清除辅助线。拖动期间同时挂接 window 级 pointermove/pointerup/pointercancel 监听并在结束时清理，避免拖动中因 React 重渲染失去 pointer capture 而丢事件。右键菜单提供 **“整理子树横排”／“整理子树竖排”**：`arrange_subtree` RPC 把指定节点的 `parentId` 子树递归取出并按与全局排列相同的算法布局，子树根保持原位置作为锚点，只移动它的后代，其它工作流节点坐标完全不变；同样进入撤销/重做栈。 |
| **卡片对话** | 每张本地 Agent 卡片底部既有“对话”按钮；点击后在卡片下方展开内嵌对话窗口。**仅显示对话结果**：只保留来源为普通用户的消息与每轮最终的 assistant 回复，忽略 tool call/result、除“首条父级分配任务”以外的 agent-to-agent 指令、schedule 系统消息以及中间过程 assistant 文本（连续 assistant 只保留最后一条，标记“仅显示对话结果”）。子 Agent 会话的第一条有效 user/message 若来自父 Agent，会标为 `sourceKind: 'task'` 并显示为对话中的任务提示（剥离 `Agent … sent a message:` 信封）；后续 parent/agent 消息仍只作为内部消息隐藏，不影响流式结果过滤。每 1.8 秒刷新 transcript。输入后 Enter 发送、Shift+Enter 换行，通过 `send_chat` RPC 直接向对应 Agent 发送真实用户消息（根用 `followup`，子级用 `subagents.sendMessage`）。**滚动不抢焦点**：只有用户本来就位于底部时才自动滚到新消息；用户上滑查看历史后，轮询和新消息都不会把滚动位置弹回底部，滚回底部后恢复自动滚动。窗口是附加的绝对定位面板，不改变卡片布局几何；**第一次打开宽度与卡片同宽（320px），默认高 300px**，尺寸范围 260×180 到 960×720。窗口提供可见的右边缘、下边缘和右下角三个拉伸手柄（用鼠标拖边调整，不依赖浏览器原生 resize 角标），拖动量按当前画布 zoom 换算。尺寸按 `rootId + nodeId` 存入 localStorage（key v2，含内存兜底），关闭再打开或重新加载后恢复上次尺寸；旧的 v1 自动记忆值会被忽略，从而新默认宽度生效。**右上角“常驻显示”复选框**：勾选后窗口不响应外部点击/滚轮自动关闭，滚轮交给画布正常缩放，窗口持续保留；取消勾选恢复自动关闭。该选择按卡片持久化（localStorage + 内存兜底），默认自动关闭。暂停中的 Agent 仍受 pre-step 门控保留消息；外部 Agent 或不可继续子 Agent 不显示对话入口。 |
| **点击卡片** | 打开右侧详情抽屉，默认显示 **任务设置** 页签；页签顺序为 **任务设置 → 对话进展**。 |
| **输出接口 → 输入接口** | 从卡片右侧的蓝色输出接口按住拖到另一张卡片左侧的输入接口，松手即建立手动连接；拖动时 `Esc` 取消。 |
| **暂停 / 继续 / 重新开始** | 每张本地 Agent 卡片底部都有随状态变化的按钮：运行中显示“暂停”，已中断显示“继续”，其余（已完成、空闲、错误、已取消）显示“重新开始”。暂停会中断当前轮、保留待处理输入并启用 pre-step 门控；继续发送恢复指令；重新开始会打开选项对话框（可重置进度、任务或模型），然后发送新的执行消息。外部 Agent 没有这类按钮。父级点击时默认级联控制其本地后代，并把对应的暂停/继续/重新开始命令写入每个被控制 Agent 自己的对话。 |
| **彻底停止** | 运行中或已中断的本地 Agent 卡片上有停止图标：中断当前执行、清空其排队输入、解除暂停，卡片仍然保留。它与删除不同，不隐藏卡片，也不删除会话日志。 |
| **＋** | 在该 Agent 下创建子 Agent（真实 DSH 子 Agent）。 |
| **编辑** | **卡片本身切换为行内编辑模式**（不是打开详情抽屉）：只保留名称、负责的任务、调用模型与推理强度；名称、任务与模型一起保存。目标、要求、边界约束可直接写进任务，历史结构化条目在详情“任务设置”的折叠区管理。 |
| **删除** | 从蓝图删除该 Agent 及其子树：非根 Agent 可删除；先停止执行，再隐藏卡片。 |
| **展开进展** | 卡片底部的键盘可聚焦按钮，直接打开详情抽屉的“对话进展”页签。 |

窄屏（容器宽度小于 680px）自动切为纵向卡片列表，此时不显示连线端口，仍可通过抽屉里的“委派关系与手动连线”管理连接。

卡片底部操作区的顺序为：**对话 → 主控制（暂停/继续/重新开始）→ 停止/重新开始图标 → 编辑（图标）→ 新建子 Agent → 删除**；对话按钮位于重新开始对应按钮之前。桌面卡片现在使用 `height:auto` 由内容决定高度（不再给固定高度留下空白）；Host 布局/一键排列使用的名义 `cardHeight` 为 220px，模型信息与进度条合并成两列元数据区（进度只保留进度条和百分比），用量区与状态徽标同排；编辑与“展开进展”改为图标按钮并保留 title/aria-label。卡片对话历史区现在 `flex: 1 1 auto` 填充对话窗口剩余高度（窗口可拉伸），鼠标位于对话面板内时画布滚轮缩放会被禁用，滚轮由 chat log 的 `overscroll-behavior: contain` 限制在历史记录内，可查看既往消息而不会改变画布比例。对话打开时，点击对话面板外任意位置会关闭对话（点击仍可继续触发所点控件；点击本卡片的“对话”按钮仍执行开关切换）；滚轮位于对话框外时会关闭对话框并阻止本次滚轮缩放/滚动，避免“关闭的同时画布又动了一下”。勾选右上角“常驻显示”后取消这一自动关闭行为；滚轮交给画布正常缩放。

**不受卡片范围限制的画布视口**：画布四周初始各有 600 世界像素的空白扩展区（canvasPad），滚动接近边缘 80px 时 `onScroll` 自动再向四边各增加 600 世界像素，并把当前滚动位置同步平移 `600 * zoom`，可反复进行，不需要视口外已有卡片。节点坐标现在允许负数（范围放宽到 ±1,000,000；`update_node`/位置持久化同步支持），客户端的 `bounds` 同时计算 `minX/minY` 和内容跨度；拖到负坐标时，Canvas 会扩展 `canvasPad` 并同步调整滚动位置，保留 240 世界像素的操作边距，节点不会被负坐标边界裁掉。自动适应宽度/“适应宽度”按 `contentWidth` 计算并按内容最小坐标居中/对齐；缩放仍以鼠标位置为锚点并使用逐帧 rAF 更新，防止跳动。初始加载会保证左上至少 120px 可平移空间；窄屏列表不启用该自由画布逻辑。扩展区本身不持久化，刷新后会从 600 重新开始并按需增长。

卡片模型区只显示模型名称（`model.model`）与推理强度，不再显示 `provider/model` 形式的提供方前缀；提供方信息仍保留在详情抽屉/模型编辑器中。模型名称过长会省略并可通过 title 查看。

**顶栏精简**：品牌区只保留 Viewflow 标记与标题；工作区/根选择器隐藏可视标签但保留 `aria-label`/title 与原生选项文本。工作流暂停/继续/停止集中在“运行”下拉菜单，护栏/统计/审计/撤销/重做集中在“更多”下拉菜单；主面板（插件栏入口）的“更多”另有“新建工作区”，会话内“对话 / 轨迹 / 工作流蓝图”视图的“更多”不显示该入口及其分隔线（该视图本身已在工作区会话中）；原先的“在此新建对话”“刷新”菜单项已取消，避免在会话视图中出现长期不可用的灰色入口（刷新仍由 2.5 秒轮询和错误提示中的重试按钮完成）；顶栏只显式保留搜索、运行、模板与更多四个动作入口。**运行 → 模板 → 更多**三个控件视觉排在最前，位于“工作区”下拉框之前，并与工作区/根选择器和搜索保持同一行（工具栏 `flex-wrap: nowrap`，下拉框宽度收紧到 120–190px，窄顶栏时整组 toolbar 换行而不是互相挤散）。`toolbarActions` 已从 JSX 尾部物理移动到 `vf-toolbar` 的第一个 child，删除了 `.vf-toolbar-actions { order: -1 }` 的 CSS 排序 hack，所以视觉顺序、DOM 顺序与 Tab/读屏顺序现在一致；E2E 断言工具栏首个子元素是带 `vf-toolbar-actions` 的节点。下拉面板支持点击外部关闭，菜单项继续带禁用态与角色语义。

**滚轮缩放平滑化**：同一帧内多个 wheel 事件先累计 delta，再用一次 `requestAnimationFrame` 更新缩放；缩放状态提交后由 `useLayoutEffect` 同步修正滚动位置，始终以鼠标位置为锚点，避免连续滚轮事件读到未同步的旧 scrollLeft/旧 zoom 而造成跳动。滚轮位于对话面板外会先关闭对话并拦截该次缩放（见前文）。

**对话摘要、未读与消息操作**：对话窗口收起时，卡片显示一行“最近回复”摘要（读取 `node.lastAssistantText`，单行省略，title 可看全文）；新 assistant 消息数超过上次已读计数时，“对话”按钮显示未读数量徽标。已读计数按 `rootId + nodeId` 存入 localStorage（含内存兜底），首次没有记录时把当前 `stats.assistantMessages` 当作初始已读，避免旧消息变未读；打开对话窗口后立即记为已读。对话窗口内每条消息显示 `HH:mm` 时间和复制按钮；复制使用 `navigator.clipboard.writeText`，不可用时回退到临时 textarea + `execCommand`，复制后按钮短暂显示“已复制”，失败显示错误。**历史分页**：对话窗口初始渲染最近 18 条整理后的对话条目；如果还有更早条目，log 顶部显示“加载更早 N 条”按钮，每次再加 18 条，并用 useLayoutEffect 按增加的 scrollHeight 修正 scrollTop，避免加载时视线跳走；当 Host transcript 被截断且当前已全部载入时显示“仅载入最近 total 条记录”。**重新发送上一条**：输入区上方提供“重新发送上一条”按钮，把当前对话中最后一条普通用户消息再次通过 `send_chat` 发送，且不清空正在输入的新草稿。**停止本次回复**：运行中的 Agent 在对话工具条显示“停止本次回复”按钮，调用既有 `pause_agent` RPC 中断当前轮并置为暂停（随后可通过卡片上的“继续”恢复）；它是暂停语义，不是删除或清空。仍未实现流式事件（当前仍是 1.8 秒轮询）。

**卡片名称编辑**：卡片底部“编辑”打开行内编辑后，第一项为“Agent 名称”；双击卡片名称也可直接进入同一编辑器，选中单张卡片后按 `F2` 同样打开。名称输入会即时校验蓝图内是否已有同名 Agent：冲突时显示红色提示并禁用保存（`aria-invalid`）。输入名称并保存会通过 `update_node` 的 `displayName` 写入根标注，`getGraph` 的节点 `name` 与后代 `fullName` 随之使用该名称。清空名称并保存会恢复自动名称；不修改 DSH 会话标题或底层 Agent 身份。任务/名称一起保存，模型仍由同一“保存名称、任务与模型”按钮提交。名称文本不再作为卡片拖动起点，避免 `pointerdown` 的阻止默认行为吞掉浏览器双击事件；单击名称在短暂延时后仍可打开详情，拖动请使用握柄或卡片其他空白区。

**卡片右键菜单与复制粘贴**：右键任意卡片打开上下文菜单，可“复制卡片配置”“复制整棵子树”“用此卡片创建子 Agent…”“粘贴为子 Agent”“粘贴为同级 Agent”“清除剪贴板”；菜单会显示当前剪贴板来源卡片，子树剪贴板还会显示卡片数量。复制的内容通过模块内存 + `sessionStorage` 保存，包含显示名称、任务、模型 provider/model/reasoningEffort、目标/要求/边界条目（为副本生成新 item id）；不复制对话历史、进度、状态、预算、子 Agent 配额、连线或运行记录。粘贴前会打开已有的 CreateAgentDialog，预填任务和模型并要求确认（会创建真实 DSH 子 Agent、立即开始执行并消耗 Token）；成功后通过 `update_node` 把名称改成 `<原名> 副本`（重名时编号）、同步任务与条目。同级粘贴使用右键卡片的父 Agent 作为父级，子 Agent 粘贴使用右键卡片本身；“用此卡片创建子 Agent…”相当于把该卡片配置作为新子 Agent 的模板。

“复制整棵子树”沿 `subagent` 派生边递归收集该卡片及其所有可见后代（不含手动连线），剪贴板对象含递归 `children` 列表和 `scope: 'subtree'`；粘贴时先创建根副本，再按父→子顺序递归调用 `create_agent`，每张子副本同样预填源任务/模型，创建后用 `update_node` 复制名称（重名自动编号）与条目。部分子 Agent 创建失败时会保留已创建的副本并显示“部分创建”错误；不会回滚已经启动的 Agent。系统剪贴板、快捷键 Ctrl+C/V 与跨页面持久化尚未实现。

## 每张卡片

- **名称与角色**：`lead` 是根 Agent；其余为子 Agent 或工作流成员，可用 `reviewer/checker` 形式显示完整路径。
- **任务**：优先显示你或主 Agent 指定的任务，否则取该 Agent 对话中的首个任务描述。
- **模型**：优先读取最新模型选择；否则显示最新请求实际使用的模型；都没有时显示“未记录”。
- **进度**：手动进度优先，其次由该 Agent 最新的 `todo_write` 待办清单计算，再次按完成状态显示 100%；没有数据时显示不确定或“—”，不会编造百分比。
- **Token 与费用（右上角）**：每张卡片右上角的徽标显示 `Token 数 / 估算费用 ¥`，每 2.5 秒随图谱刷新。**父 Agent 的数字是自身 + 全部后代的合计**（只沿真实的父子/工作流层级汇总，手动连线不参与）；卡片右上角的 `title` 会注明“含子 Agent 合计”。点击卡片后在“对话进展 → Token 与费用”查看输入/输出/缓存读写拆分、本 Agent 单独用量、计价来源和未定价提示。详见下文。
- **子 Agent 数量 / 阶段 / 约束摘要**：卡片显示关键标签，完整编辑在抽屉里。
- **按钮**：暂停/继续/重新开始（随状态变化）、停止（运行中/已中断时）、**编辑**（在卡片内展开行内编辑）、新建子 Agent、删除、展开进展。

## 详情抽屉

点击卡片后默认打开 **任务设置** 页签；菜单顺序是 **任务设置 → 对话进展**。卡片底部的“展开进展”按钮直接打开“对话进展”页签。

### 任务设置

- **信息顺序**：任务 →（默认折叠）结构化补充条目 → 完成进度 → 调用模型 → 子 Agent 数量 → 关系与连线 → 同步提示。主界面只保留“负责的任务”一个文本输入，目标、要求、边界约束直接写进任务；先处理任务内容，再处理运行参数。
- **任务**：可编辑、可清空恢复“来自对话”的自动任务。**任务文本上限提升为 16000 字符；此前对话首条任务会在 1000 字符处被截断并加 `…`，现改为按 16000 字符保留完整内容，且输入框不再显示截断的“自动提取”预览。** 行内编辑器和详情抽屉的“负责的任务”输入框都会按内容自动增高（最高约为视口的 65%，更长的文本才会出现内部滚动），打开或输入多行长任务时不再只显示前几行。保存时带任务字段自己的 `taskUpdatedAt` 作为预期版本；如果期间父 Agent 或其他操作更新了任务，会显示“设置刚刚被更新”的冲突框，可选择“载入最新版本”重新取图，或“用我的草稿覆盖”。
- **完成进度**：自动或手动滑杆 / 数字。数字输入使用临时文本状态，清空不会再被立即改写为 0；仅允许 0–100 的整数，非法输入时保存按钮禁用并显示提示。手动进度保存同样带 `progressUpdatedAt` 的乐观并发保护。
- **调用模型**：从当前模型目录选择提供方和模型并真正切换（子 Agent 当前不可用时会给出错误）。若模型能力元数据声明了推理强度，同时显示“推理强度”下拉：默认值为“跟随模型默认”，也可选择模型声明的具体等级（如 low / high / max）。切换模型后若当前等级不受新模型支持，会自动回到跟随默认；无可用等级时下拉禁用并提示。选择“跟随模型默认”时 `set_model` 不携带 `reasoningEffort`，选择具体等级时会携带并写入 `node.model.reasoningEffort`。
- **子 Agent 数量**：设置每个 Agent 的直系子 Agent 配额（0–50，留空不限），显示当前数量和配额内剩余数量；“创建子 Agent”或“按配额补齐”打开创建对话框。配额只限制通过 Viewflow 发起的创建/补齐；**调低配额不会自动删除现有 Agent**。保存低于当前子 Agent 数量的配额时会显示“配额低于当前数量”的提示，但允许保存，之后只限制新建。
- **委派关系与手动连线**：列出与该 Agent 相关的自动连接、工作流连接和手动连接；自动/工作流关系来自 DSH，只读；手动连接是蓝图标注，只在 DAG 模式作为步骤依赖，不改变自动委派关系；可删除手动连接，也可以用两个下拉框新增任意两个可见 Agent 之间的手动连接。下拉选择也纳入未保存保护。
- **结构化补充条目（默认折叠）**：原有目标 / 要求 / 边界约束收进“结构化补充条目（N）”details，默认不展开；展开后仍可增删条目、查看来源、原地编辑（`update_item`），保留条目 id 并标记来源为你。通常无需单独填写，因为都可以写进“负责的任务”；保留该折叠区只为父 Agent `plan`、模板、旧流程和条目化数据兼容。行内编辑器已移除这些重复输入，减少卡片高度和误操作。
- **未保存保护**：任务、进度、模型选择、配额、条目草稿以及连接下拉选择未保存时，关闭抽屉前会先确认；切换页签不会丢失草稿；删除条目会二次确认。
- **保存与批量同步**：任务和条目的保存会进入 900ms 合并队列，同一波操作只发一条最新指令（`sync_instruction`），避免每添加一个条目就唤醒一次 Agent；抽屉底部显示“正在同步 / 已同步 / 同步失败（可重试）”。详情文案不再声称所有字段都会“立即保存”，而是明确需要点击各保存按钮。

### 对话进展

- Token 与费用面板（输入、输出、缓存读取、缓存写入、调用次数、估算费用、计费来源、未定价模型）。
- 该 Agent 的待办清单（读屏可识别状态）。
- 对话时间线：用户 / Agent 消息、助手文本、工具调用和结果（最近最多 160 条，长文本有截断）。

### 卡片内的行内编辑

- 所有层级的本地 Agent 卡片（包括 lead、子 Agent、工作流成员）都有 **编辑** 按钮。点击后卡片在当前画布位置原地展开编辑区（不打开详情抽屉），仅包含名称、任务、调用模型与推理强度，保存后一起提交。目标、要求、边界约束不再在卡片内重复输入，直接写进任务即可；需要维护旧的结构化条目时打开详情抽屉的折叠区。
- 任务可以清空后保存，恢复为来自对话的自动任务；任务保存调用 `update_node`，模型保存调用 `set_model`（会实际切换 Agent 模型）。外部 Agent 或不支持继续的历史子 Agent 不能切换模型，但任务仍可在卡片内编辑；目标/要求/边界条目的维护入口统一在详情抽屉折叠区。
- **推理强度可选**：`models` RPC 现在通过 `ctx.llm.resolveModelInfo(provider, model)` 读取每个模型的能力元数据，在该模型支持时同时返回 `reasoning: { efforts: [{ id, name, description? }], defaultEffort? }`（读取失败或模型没有推理能力时省略该字段，不阻塞模型列表）。卡片行内编辑器和详情抽屉的模型编辑器均提供“推理强度”选择器，显示模型声明的全部等级和模型默认值；“跟随模型默认”使用空值并且不覆盖默认等级。选择具体等级后 `set_model` 的 `selection` 携带 `reasoningEffort`，由 DSH 的 `resolveCallConfig` 校验后写入 Agent 模型选择，并在卡片模型行显示等级徽标；`viewflow` 工具的 `plan`/`set_model` 模型对象同样支持 `reasoningEffort`。
- **任务/目标/要求/边界变更后批量同步到对应对话**：详情抽屉的结构化条目和两个入口的任务编辑通过 `update_node` / `add_item` / `update_item` / `remove_item` 保存元数据时先不立即发送消息，而是进入 900ms 防抖队列；同一 Agent 在同一波中的任务保存和多个条目增删改只调用一次 `sync_instruction`，把当前最新的任务、目标、要求、边界组成一条“指令更新”消息，经根 `followup` 或 `subagents.sendMessage` 发送到该 Agent 自己的对话（各级本地 Agent 都走同一条 `sendAgentChat` 路径）。这避免了连续修改多个条目时反复唤醒 Agent / 增加 Token。抽屉底部显示“正在同步 / 已同步 / 同步失败（可重试）”；行内编辑在同步完成或失败时更新提示。发送失败（例如外部 Agent、不可继续的子 Agent 或离线 Agent）不会回滚已保存的配置，而是显示错误提示。Host 原有的 `syncInstruction: true` 逐次同步路径和 `viewflow plan` 仍保留；发给子 Agent 的 Viewflow 消息与指令消息带 `【Viewflow】` 标记，转录解析会去掉标记并标为普通用户消息，因此在子 Agent 卡片对话中可见，其他 agent-to-agent 内部消息仍隐藏。**父 Agent 通过 `viewflow` 工具的 `plan` 分配或修改任务/目标/要求/边界时**，会比较变更前后的快照，向每个实际变更且可继续的本地目标 Agent 发送完整的最新指令；结果中的 `instructionSyncs` 和 `summary` 会报告成功/失败数量，外部 Agent 与不可继续子 Agent 跳过，不会阻塞卡片元数据更新。
- 行内编辑没有保存时点击“收起编辑”会二次确认；切换根/工作区或关闭目标时会清理编辑状态。此区域的输入框不会冒泡成“打开详情”。卡片宽度不变，内容超过高度上限时在卡片内部滚动。

## 创建、删除、暂停与继续

### 创建子 Agent

卡片上的 **＋** 或抽屉里的“创建子 Agent”会打开创建对话框，填写：

- 任务描述（必填，会作为真实子 Agent 的初始指令立即发送）；
- 数量 1–10（批量时任务中的 `{n}` 会替换为 1、2…）；
- 可选名称（仅单个创建时可用；小写字母、数字、连字符）；
- 可选模型（否则跟随父 Agent / 默认模型）。

提交后调用 `ctx.subagents.startActivation`，在父 Agent 下创建**真实的 DSH 子 Agent 并立即开始执行**，因此会消耗 Token 并产生费用。对话框会明确提示这一点。父 Agent 必须在线（其会话已打开）。

批量创建中途若因运行时容量/深度等限制失败，接口会返回已经创建的 Agent、期望数量与失败序号；界面据此刷新图谱并在顶部提示“已创建 k/N 个”，不会把整批显示为完全失败。请先检查新卡片、等待/删除后再决定是否重试，避免重复创建。

### 删除子 Agent

- 删除前收集整棵可见子树（自动父子连接），**从叶子到根逐个停止**：如果节点是 Viewflow 创建的，调用其 activation 的 `dispose()`；否则调用 `ctx.subagents.interrupt(id, { kind: 'user' })`。随后该子树的所有节点都标记为隐藏，相关手动连接被清理。
- 这样删除父 Agent 不会留下继续运行、继续计费但已不可见的后代。若某个后代的停止调用失败，界面会显示警告列出该后代；它仍会被隐藏，因此属于最佳努力停止。
- 对外部 Agent：仅隐藏卡片。
- 根 Agent 不可删除。
- **不会删除 DSH 会话日志**；隐藏标记保存在 Viewflow 的状态文件里。重启 DSH 后丢失 Viewflow activation 句柄的旧后代只能通过 `interrupt` 尽力停止，不会调用 `dispose()`。

### 暂停、继续、重新开始与停止

- **暂停**：运行中且可继续的本地 Agent 显示可用的“暂停”。根 Agent 调用 `agent.cancel({kind:'user'}, {keepInbox:true})`；子 Agent 调用 `ctx.subagents.interrupt(id, {kind:'user'})`。当前轮被中断，但队列中尚未消费的输入会保留。暂停后卡片状态显示“已中断”（英文 Interrupted）。
- **pre-step 暂停门控**：Viewflow 为每个 live Agent 的 `agent.ctx.on('agent/pre-step', …)` 注册门控（新 Agent 通过 `agent/created` 与周期性 sweep 附加；启动时从 `state.json` 的 paused 节点恢复门控）。暂停期间，门控把该步骤刚 claim 的每条消息按原顺序 `prepend` 回 `next-turn` 并返回 `{kind:'reject'}`，模型不会收到这些消息，也不会产生一次模型请求。因此**暂停期间新输入不会让 Agent 重新运行，也不会丢失**；这些输入会在解除暂停后继续处理。被拒绝的 turn 可能以 `blocked` 结束，但卡片仍按持久化暂停标记显示“已中断”。
- **继续**：已中断的 Agent 显示“继续执行”。继续前先移除门控（发送失败时恢复门控与暂停标记），再发送“继续执行”消息：根 Agent 用 `agent.followup()`，子 Agent 用 `ctx.subagents.sendMessage(rootAgent, childId, …, {signal})`。空闲或冷启动的子 Agent 会被唤醒，先前暂停时保留的输入仍在 inbox 中。
- **重新开始**：其余非运行本地 Agent（已完成、空闲、错误、已取消）显示“重新开始”；已中断的卡片还有一个“重新开始”图标按钮。点击后打开选项对话框：
  - **把手动进度重置为 0**：写入手动进度 0。
  - **清除手动任务（恢复自动任务）**：删除任务标注，卡片重新从对话提取任务。
  - **重置为 DSH 默认模型**：读取 `agentDefaultModel.currentSelection()` 并通过现有的 `setAgentModel` 真正切换模型。
  不勾选任何选项就是普通重新开始。随后向该 Agent 发送一条新的“重新开始执行”消息，要求先检查已有进度、避免重复。外部 Agent 没有本地执行会话，不显示按钮；历史不可继续子 Agent 的按钮禁用并说明原因。
- **彻底停止**：运行中或已中断卡片上有一个停止图标。`stop_agent` 会先 `agent.inbox.clear()` 清空 `nextTurn` / `nextStep` 排队输入，再取消当前执行（根 `agent.cancel({kind:'user'}, {keepInbox:false})`；子 Agent 经 `subagents.interrupt`），删除暂停/门控标记并等待 live Agent 退出 running。它不隐藏卡片、不删除会话日志。返回的 `cleared` 是清空的输入条数；卡片操作后顶部会显示带时间的成功反馈（或原有错误条）。
- **可靠性**：暂停/继续/重新开始/停止 RPC 使用 fresh 图而不是缓存，避免卡片状态刚变化时用旧状态误判而报“未运行/未暂停”；暂停后会等待 live agent 退出 running，继续/重新开始会等待状态变为 running（有超时上限），再返回新图。继续/重新开始通过 `sessionController.resolveAgent` 尝试恢复冷的根 Agent。
- 因此“继续/重新开始”是**发送新指令**，不是从被中断工具调用的字节级检查点原地恢复；区别在于暂停门控会在恢复前一直保留输入。若用户通过其他入口让已暂停 Agent 产生新活动，下一次图谱刷新会清除旧暂停标记并移除门控（运行态优先）。
- **控制命令会写入对应对话**：暂停成功后在 Agent 的 session 里追加一条用户消息“`【Viewflow】 （Viewflow 暂停）…`”，不会重新唤醒模型；继续/重新开始的指令文本同样带 `【Viewflow】` 前缀，经根 `agent.followup()` / 子 `subagents.sendMessage()` 送入并被转录解析为用户消息（显示时剥离内部标记）。子 Agent 的普通 Viewflow 对话消息也带同一标记，所以卡片对话里能看到。
- **父级控制级联到后代**：`pause_agent` / `resume_agent` / `restart_agent` 默认 `cascade:true`（客户端显式传入），`cascade:false` 保留旧的单节点行为。
  - **暂停**：先暂停目标，再从深到浅暂停其子树里处于 running 且本地可继续的后代；已暂停、空闲、完成、外部或不可继续后代不处理。
  - **继续**：先恢复目标，再从浅到深恢复子树里处于 paused 且可继续的后代；其它后代不动。
  - **重新开始**：先重启目标；随后对每个非外部且可继续的后代发送“重新开始执行”命令（空闲/已暂停/已完成都可重新开始）。若后代正在 running，先 `stop_agent` 取消当前执行并清空排队输入，再 `restart_agent`。重置进度/任务/模型选项只作用于被点击的目标，不会删除后代的任务或模型。不可继续后代记录在失败列表。
  - 返回 `{ graph, affected, failed }`；UI 提示会写“同时作用于 N 个 Agent”，有失败时列出失败名称。部分后代失败不回滚已成功的目标或其它后代。

## Token 与费用

- `usage` 来自每个 Agent 自己会话中已提交的 `assistant/message` 记录：累加 `inputTokens`、`outputTokens`、`cacheReadTokens`、`cacheWriteTokens`、`totalTokens` 和调用次数。流式输出/工具调用中的中间状态在消息提交前不计数，提交后最多 2.5 秒反映到卡片。
- 每张卡片的 `node.usage` / `node.cost` 仍是**本 Agent 单独**的用量；`node.subtreeUsage` / `node.subtreeCost` 是自身加全部后代的汇总（根 Agent 的 `stats.totalTokens` / `stats.totalCostCny` 也取这个总量，不会对整棵树重复相加）。卡片右上角、工具摘要使用 subtree 数字；详情面板同时展示 subtree 合计与本 Agent 单独一行。
- 若某个后代没有可读的本地用量（外部 Agent，或该会话这次读取失败），`node.usageIncomplete` / `node.subtreeIncomplete` 为 `true`：父卡片会在费用后显示 `+`、详情中给出“合计不完整”的警告，不会把未知用量当成完整的 0。手动汇总只包含能读到 usage 的后代。
- 费用按每次模型调用实际使用的 `provider/model`（取 `message.source`）和该次事件时间估算：

  `cost = (input × input_price + cacheRead × cache_read_price + cacheWrite × cache_write_price + output × output_price) / 1,000,000`

  模型价目表原生单位是 **USD / 百万 Token**；随后按 `USD→CNY` 参考汇率换算并四舍五入显示为 **人民币¥**。缓存价缺失时回退到输入价；`inputTokens` 按 DSH 记录的未缓存输入处理（不重复计算 cacheRead/cacheWrite）。
- **费率来源**：启动时后台获取 `https://models.dev/api.json`，规范化为 `$DSH_HOME/viewflow/model-pricing.json`（6 小时内复用，缓存最多 7 天，失败 5 分钟后重试）。离线或首次失败时使用内置快照（DeepSeek `deepseek-flash` / `deepseek-v4-flash` / `deepseek-v4-pro`）。provider 路由名会归一化（例如 `deepseek-account` → `deepseek`），模型 id 支持 `deepseek-pro` → `deepseek-v4-pro` 的别名回退，并可按 canonical id 后缀匹配。
- **DeepSeek 高峰**：按公开价格表的规则，DeepSeek 模型在 Asia/Shanghai 时区的工作日 09:00–12:00、14:00–18:00 将估算金额乘以 2；周末按非高峰计。
- **人民币汇率**：后台同时获取 `https://api.frankfurter.app/latest?from=USD&to=CNY` 的 `rates.CNY`（公共参考汇率，当前为每日数据），与模型价目表一起写入 `model-pricing.json`（6 小时 TTL，失败 5 分钟后重试）；离线/首次失败使用 7.2 的固定兜底汇率。RPC 的 `pricing` 字段包含 `currency: 'CNY'`、`quoteCurrency: 'USD'`、`fxUsdCny`、`fxSource`、`fxFetchedAt`；费用的 `usd` 与 `cny` 都保留，界面只展示人民币。
- **本地部署模型按免费统计**：调用记录的 `provider` 满足本地提示（id 或显示名含 `local`、`localhost`、`ollama`、`lmstudio`/`lm-studio`、`llama.cpp`/`llamacpp`、`vllm`、`sglang`、`text-generation-webui`、`tabbyapi`、`koboldcpp`、`jan`、`本地`、`自部署`、`内网`），或 provider 配置的 `baseURL` 是回环/私有网络/本地主机（`localhost`、`127.*`、`::1`、`0.0.0.0`、`10.*`、`172.16–31.*`、`192.168.*`、`.local`、`.lan`、`.internal`、`host.docker.internal`）时，归为免费本地调用。`@deepseek-ai/dsh-llm-pi-ai` 的 provider `baseURL` 通过 `ctx.get('config').resolveConfigByPackage(...).providers.get()` 读取，配置服务不可用时仍可用 id/名称提示判断。
  这类调用累加到 `cost.freeCalls` 与 `cost.freeModels`，**不计入 `usd` / `cny` / `pricedCalls`**，也不算 `unpricedCalls`；`known` 仍只取决于是否存在未定价调用，subtree 汇总同步累加。
  当 `freeCalls > 0` 且 `pricedCalls === 0`、`unpricedCalls === 0` 时，卡片右上角、详情费用面板、统计对话框的金额显示“**免费**”（英文 `Free`），详情提示“本地部署模型不计费用：…”。付费与免费调用混合时仍显示付费金额；免费与未知费率混合时仍显示“费率未知”。
- **未知费率的非本地模型**（例如没有公开单价且不属于本地部署的 provider 或外部 Agent）：费用显示“费率未知”/“部分费率未知”，并在详情中列出未定价的 `provider/model`；不会把未知费用当作 0 显示为“免费”。
- 估算不等同于服务商最终账单，也不等同于银行/支付渠道汇率；`models.dev` 或汇率读取失败时在详情中显示错误并继续使用缓存/内置/兜底快照。

## 费用与运行护栏

顶栏“费用护栏”按钮打开设置对话框，保存到根会话的 `guardrails`：

- **根会话预算上限（¥）**：按根 Agent 的子树合计估算费用计算。达到 50% / 80% 时卡片上的预算徽标变色，超过 100% 标为超预算。
- **单 Agent Token 上限**：按该 Agent 的自身 + 后代 Token 合计；与预算共用“超过时”动作。
- **Agent 总数上限**：包括根 Agent；`create_agent` 与模板运行（逐个 `createSubagents`）超过时返回 `guardrail_limit`，不会调用 provider。
- **最大同时运行 Agent 数**：创建前按当前 `running` 数检查，超过上限同样拒绝。
- **超过预算/Token 的动作**：`warn`（只警告）、`pause`（对运行中的 Agent 自动暂停并保留输入）、`stop`（自动彻底停止并清空输入）。
- **运行方式**：`set_guardrails` RPC 保存设置；图谱刷新会在后台异步调用护栏检查，只对 `running` 的节点触发自动动作，并把 `guardrailEvents`（时间、节点、原因、动作、错误）保存在根标注里。界面显示最近 8 条触发记录。该检查是周期异步执行，不是即时硬性中断。
- **每个 Agent 的独立预算**：节点标注 `budgetCny` 通过 `update_node` patch 设置并由 `getGraph` 返回 `node.budget`；根默认使用根会话预算，单节点预算覆盖自身费用（非根按自身费用）。当前 UI 的“费用护栏”对话框主要编辑根会话预算/并发/Token 护栏；单节点 `budgetCny` 已支持 API 与卡片预算徽标。
- `guardrailEvents`、`budgetCny`、`maxAgents`、`maxRunning`、`maxTokensPerAgent`、`onExceed` 均写入 `state.json`，重载后保留。

## 搜索、审计与撤销/重做

- **Agent 搜索**：顶栏搜索框按 Agent 的 id/名称/任务/状态/模型、目标、要求、边界约束进行不区分大小写搜索，最多显示 12 条结果；点击结果打开该节点的设置抽屉。搜索框为空时不占用画布。
- **操作审计**：`state.roots[rootId].auditLog` 保存最近 200 条成功或失败的 RPC 操作（`at`、`action`、`nodeId/targetId`、`ok`、`error`、`actor`）；顶栏“审计”打开列表，显示最近 100 条。被审计的动作包括任务/条目/边/护栏/模型修改、暂停/继续/停止/重启、创建/删除、模板运行、调度编辑/立即执行、DAG 批准，以及模板克隆/更新/导入等。
- **撤销 / 重做**：对元数据动作 `update_node`、`add_item`、`remove_item`、`add_edge`、`remove_edge`、`set_child_limit`、`set_guardrails` 在成功修改前保存 `{nodes, edges, guardrails}` 快照到 `undoStack`（最多 20 条）；新动作会清空 redo 栈。RPC `undo` / `redo` 会还原快照并返回新图，顶栏按钮按 `graph.canUndo/canRedo` 启用。撤销/重做本身也写审计。此机制**不**撤销 Agent 创建/删除、模型切换、暂停状态变化、DAG 运行记录或调度/审计日志；只还原标注、手动连线与护栏字段，且最多保留最近 20 步，请避免把撤销当作跨 Agent 会话的完整回滚。
- 注意：撤销只恢复快照里的节点标注、边与护栏字段；节点当前的运行时字段 `paused / pausedAt / hidden / stoppedAt` 会被保留，快照之后新建的节点也会保留。如果其间后台任务修改了其他标注字段，仍可能被一并覆盖；用于人工刚做的元数据修改最可靠。快照中的运行时字段会被过滤，避免出现 paused 标记与 pre-step 门控脱节。

## 工作流级控制与运行前预检

- **暂停全部 / 继续全部 / 停止全部**：顶栏按钮调用 `pause_workflow`、`resume_workflow`（`scope` 可选 `root`）、`stop_workflow`。
  - 暂停从最深的运行中后代开始逐个暂停，最后暂停根 Agent，保留 inbox 门控；
  - 继续按根优先顺序恢复所有已暂停且可继续的本地 Agent；`scope:'root'` 只向根 Agent 发继续消息，仍暂停的子 Agent 保持暂停（界面在根和子 Agent 都暂停时额外显示“继续根”）；
  - 停止按最深后代到根的顺序执行彻底停止（清空排队输入），界面有二次确认；
  - 返回 `{graph, affected, failed}`；部分节点失败不会阻止其他节点，界面以成功 banner 报告数量和失败数量。三者都写入审计。
- **运行前预检**：模板运行表单显示：
  - 本次将创建的子 Agent 数量及当前工作流总数；
  - 模板中显式指定的模型（未指定时提示跟随父/默认模型）；
  - 模板预算或根护栏预算；未设置时提示按实际 Token 计费；
  - 当前变量是否已填写，以及 `maxAgents` 护栏是否会在创建前阻塞；
  - 当模板 Agent 数 ≥ 3 或模板带预算时，必须勾选“我已确认将创建 N 个子 Agent，并了解会产生模型费用”后才能运行。否则按钮给出明确错误；
  - 正式运行前 Host 仍会重新校验模板变量、配额、并发、深度与模型可用性；预检是显示与客户端拦截，不是替代 Host 校验。

## 费用与运行统计 / 导出

- 顶栏“统计”打开费用与运行统计对话框：总 Token、估算费用（¥）、Agent 数、总轮次、缓存命中率 `cacheRead/(input+cacheRead)`、平均每轮费用；按子树费用排序的前 5 个 Agent；按模型的 Agent 数、Token、费用与轮次分组。
- 数据全部从当前 `graph.nodes` 的 `usage`、`cost`、`subtreeUsage`、`subtreeCost`、`model`、`turnCount` 客户端汇总，不做额外网络请求；预算/费用缺失或未定价时显示占位，不把未知费用当 0 展示。
- 可导出（浏览器 Blob 下载）：
  - `viewflow-report-*.csv`：每个 Agent 的状态、模型、轮次、自身/子树 Token 与估算费用；
  - `viewflow-report-*.json`：汇总、模型分组、每 Agent 统计；
  - `viewflow-report-*.md`：Markdown 报告（模型表、Agent 费用表）；
  - `viewflow-blueprint-*.json`：当前完整图谱 JSON。
- 目前未实现 SVG/PNG 图表和跨运行历史趋势；统计为当前图谱/当前根会话的估算快照。

## 键盘与无障碍

- 已在非输入控件和没有模态对话框打开时提供快捷键：`/` 聚焦 Agent 搜索、`E` 编辑选中的 Agent、`Space` 暂停/继续选中的 Agent（取决于状态）、`R` 打开重新开始对话框、`X` 彻底停止选中 Agent、`Esc` 清空搜索。提示显示在主视图图例下方。
- 操作按钮/输入控件增加 `:focus-visible` 轮廓；成功提示 banner 使用 `role="status"` 与 `aria-live="polite"`；错误 banner 继续 `role="alert"`。既有对话框焦点陷阱、Esc 关闭和 `aria-modal` 保留。
- 说明：快捷键依赖顶层 Agent 选择状态；正在输入或模态对话框打开时会禁用，避免误触。尚未实现跨浏览器全量键盘 E2E 测试；当前主要靠代码级冒烟和键盘事件逻辑检查。

## 模型费用建议

- `models` RPC 的每个模型现在附带 models.dev 已知的基础单价（`price.input/output/cacheRead/cacheWrite`，以及 `peakRule`）。在 Agent 的模型编辑器里，会用当前 Agent 的自身用量（input/output/cacheRead/cacheWrite）按基础单价估算，并显示至多 3 个比当前模型便宜至少 2% 的候选及估算美元金额；不含 DeepSeek 高峰倍率，也不考虑上下文长度/能力差异，仅为费用提示而不是自动切换。
- 只有当前模型能在可用模型列表中找到且有效价、且 Agent 有自身用量时才显示候选。
- 模板编辑器的“模板预算上限”会在运行模板时生效：Viewflow 将根 `guardrails.budgetCny` 设为“现有预算与模板预算的较小值”，若原 `onExceed` 未设置或为 `warn` 则改为 `pause`（设置持久化）；之后正常护栏检查会在超过时自动暂停运行中的 Agent。这仍不是基于历史运行的成本预估。

## 接口、手动连接与蓝图语义

- 每张桌面端卡片有一个**输入接口**（左）和一个**输出接口**（右）；所有连接都从源 Agent 的输出接口指向目标 Agent 的输入接口。
- **自动连接**（`kind: subagent` / `workflow`）来自真实父子关系与工作流记录，不可删除；属于工作流时带阶段标签，运行中的目标有流动动画。
- **手动连接**（`kind: manual`）保存在根会话标注的 `edges` 数组里（每个根最多 200 条），使用主色虚线；可拖动输出端口创建，也可在抽屉的“委派关系与手动连线”中删除或用下拉框添加。手动连线是蓝图标注，仅在 DAG 模式作为步骤依赖，不改变 DSH 自动委派关系。不能连接自己；同方向重复连接会被拒绝。
- **手动连接是可视化编排/依赖标注，不会改变 DSH 的子 Agent 归属、工具权限或自动运行逻辑；也不会影响自动布局的父子布局**。删除手动连线不会停止 Agent；取消/继续/创建/删除才调用 DSH 运行时。
- 自动连接决定树的深度列和纵向布局；手动连线不参与树布局。

## 工作区

- 主面板工具栏有**工作区**下拉框：默认“全部工作区”；选择某个工作区后，根会话列表只保留属于该工作区 `sessionIds` 的根。根会话请求带 `workspaceId` 后由 Host 在 40 条截断之前过滤，所以不会因为最近 40 条之外而漏掉工作区会话。
- **新建工作区**对话框支持：填写绝对路径（`~` 会展开）、可选显示名称、勾选“目录不存在时递归新建”，以及“选择目录…”按钮（通过 DSH 客户端 `uiWorkspace.pickDirectory()` 打开原生目录选择器；不可用时该按钮隐藏）。
- Host 的 `create_workspace` RPC 会校验绝对路径/目录类型；目录不存在且未勾选新建时返回 `workspace_missing`；勾选后用 `mkdir` 递归创建，再调用 `workspaceRegistry.create(path, title)` 注册。成功后会刷新工作区列表并选中新工作区。
- **新建工作区会自动创建第一个对话**：WorkspaceDialog 创建/注册工作区成功后立即调用 Viewflow 的 `create_session` Host RPC，由 `sessionController.create({workspaceId})` 创建会话；新 `sessionId` 自动成为当前选中的根，Viewflow 保持原界面并加载其根 Agent 卡片（不需要 DSH 导航，也不调用 `uiWorkspace.startSession`）。成功后只显示“已新建对话，正在载入 Agent 卡片…”提示；创建会话失败会保留已创建工作区并通过错误 banner 显示原因，不再提供单独的“在此新建对话”菜单重试入口。
- **“更多 → 在此新建对话”与“更多 → 刷新”已取消**：这两项在会话内视图会因主视图状态未载入而长期置灰，现已从“更多”菜单移除；保留“新建工作区”（仍会自动创建第一个对话并调用 `create_session`）以及自动图谱轮询。Host 的 `create_session` 与内部 `openWorkspaceConversation` 仍用于新建工作区流程，不影响其他入口。

## 蓝图模板

通过顶部的 **模板 / 自动化** 打开模板页。内置模板：

1. **单 Agent 执行**：创建一个 `worker` 子 Agent 完成并自检目标。
2. **并行代码审查**：创建 `correctness-reviewer`、`security-reviewer`、`test-reviewer` 三个只读审查者，主 Agent 汇总修复计划。
3. **并行调研与方案**：创建 `context-researcher`、`options-researcher`、`risk-researcher`，主 Agent 整合建议。

- 内置模板的 Agent 都是根 Agent 的直接子级（适配 DSH 默认深度 1 的配置），**并行启动、不强制先后顺序**；适合彼此可并行的工作。手动连线只作为标注，不驱动调度。
- **把当前蓝图保存为模板**：填写名称和说明后，把我当前可见的本地 Agent 子树保存为 `state.templates` 中的用户模板。保存内容包含父子关系、每个非根 Agent 的任务、模型（含 `reasoningEffort`）、目标/要求/边界约束、子 Agent 配额和手动连线；根 Agent 保存任务与条目（不保存根模型/配额）；外部 Agent 不保存。之后可在同一或其他根会话上运行。
- **运行模板**：填写“本次目标”（最多 4000 字符；模板中所有 `{goal}` 占位符会被替换，缺少目标时含占位符的模板会拒绝执行，RPC 和客户端均有校验）。模板可声明额外变量（如 `repo, branch`），任务中用 `{repo}` 占位，运行时为每个变量填写值；`run_template` RPC/工具接受 `variables` 对象，**空白或仅空格的变量值按未填写处理并拒绝运行**（客户端预检和 Host / 调度校验一致）。不使用 `{goal}` 的模板在运行和自动化表单中不再显示无意义的“本次目标”输入，而是明确提示“此模板不使用 {goal}”。每个模板的运行目标/变量在弹窗会话内按模板记忆，切换模板不会丢失；从模板点“设为自动化”会带上当前目标和已填写的变量。运行前预检通过前，“运行模板”按钮保持禁用，避免点击后才报错。运行会更新根 Agent 的任务/目标等，按模板逐个创建**真实 DSH 子 Agent**（获取配额与深度限制的校验）并立即执行，设置其任务/条目，最后按模板重建手动连线。重名会自动加后缀（例如 `worker-2`），使同一模板可以重复运行。重复项按文本去重，不会在每次运行时堆叠同一目标/要求。
- 用户模板可在列表中删除；内置模板不可删除；仍被 Viewflow 自动化任务引用的模板不能删除（先删除任务）。
- **模板可视化编辑**：用户模板卡片显示“编辑模板”，在表单中编辑名称/说明、目标提示、变量、预算上限、根任务与条目、每个子 Agent 的任务/名称/父节点/模型/配额/条目以及手动连线。内置模板显示“复制并编辑”，先调用 `clone_template` 生成用户模板再编辑。保存调用 `update_template`；模板必须仍有有效任务，保存后新运行和直接调度立即使用新模板内容。**变量自动检测**：编辑根任务、Agent 任务或目标/要求/边界条目时，会扫描形如 `{repo}` 的合法占位符（`[a-zA-Z][a-zA-Z0-9_]{0,31}`，最多 10 个；`{goal}` 是内置目标占位符而排除），通过 effect 即时追加到“模板变量”输入框，并在下方显示“已自动检测到占位符”；保存时再次取输入框变量与检测结果的并集，保证新占位符自动出现在运行/调度变量输入区中。**即时模板校验**：编辑器顶部显示“模板校验提示（N）”列表，实时提示重复 Agent key、缺少任务、父节点不存在、模型 provider/model 未成对填写、模型在当前模型目录中不可用、变量名无效、变量超过 10 个、已声明但未在任务/条目中使用的变量；模型目录通过 `fetchModels(false)` 异步加载，加载失败时只保留保守校验。保存前仍会执行原有的阻塞性校验并拒绝缺少任务/无效父节点等非法模板。**模板版本历史**：`state.templateHistory` 在每次 `update_template` 成功前保存上一版快照（每模板最多 20 个、全局最多 500 个）；`template_history` RPC 返回按时间倒序的版本，编辑器中的“历史版本（N）”details 列出名称与时间，可点击“恢复此版本”。`restore_template` 会先把当前内容记入历史再恢复快照，名称冲突时自动加编号，持久化失败会回滚。每个历史条目提供“查看差异／收起差异”：把模板扁平化为 name、description、goalHint、variables、budgetCny、root 任务/条目、agent[key] 的各字段与 model/childLimit、edge 等文本行，然后用 LCS 做行级 diff，以绿色 `+`（草稿新增）和红色 `-`（历史版本有而当前草稿没有）显示相对当前草稿的差异；相同则提示“与当前草稿相同”。另修复了 TemplateEditorDialog 未接收 `rootId` 导致点击“保存模板”时 `update_template` 抛 ReferenceError 的问题。**推理强度编辑**：模板编辑器为每个 Agent 新增“推理强度（可选）”字段；已知模型从 `models` 返回的 `reasoning.efforts` 中给出下拉选项，未知/离线模型允许保留已有文本，模型目录恢复后再校验。保存、克隆、历史快照/差异、导出都会携带 `model.reasoningEffort`，运行/调度创建子 Agent 时传给 DSH 的 `agentOptions`。**校验分级**：重复 key、缺少任务、父节点不存在、模型 provider/model 未成对、变量名无效和变量超过 10 个是红色阻塞项；模型暂不可用、无效推理等级和未使用变量是灰色提示。**未保存保护**：模板编辑器会检测任何字段变更，点击取消、按 Esc 或点击遮罩时若 dirty 会二次确认；底部操作条固定在滚动容器底部。
- **模板管理界面**：模板页顶部支持按名称、说明、变量、模型和推理等级搜索，并提供“全部 / 内置 / 我的”筛选；模板卡片补充模型（含推理等级）与更新时间。用户模板也可“复制并编辑”。导出单个模板使用带 `schemaVersion: 1`、`exportedAt` 的 `{ template }` 信封；顶部“导出全部模板”导出 `{ templates, schemaVersion, exportedAt }` 批量信封。导入兼容旧单个/数组/`{templates}` 格式以及两种新信封，并支持从本地 JSON 文件读入到文本框。仍是“先粘贴/读取，再确认导入”的两步操作，避免误操作。
- **导入 / 导出**：每张模板卡片可导出当前模板为 `.viewflow-template.json`；顶部“导出全部模板”可批量备份。模板页“导入模板 JSON”可粘贴单个模板、数组或 `{templates:[...]}`，也兼容单模板/批量导出信封，并可从本地 JSON 文件读入文本框后确认导入；调用 `import_templates`。导入模板会生成新 id、重名自动加后缀、强制为用户模板，最多 50 个；单个无效会被跳过并在 warnings 中返回。模板的 `variables` 会出现在运行模板和设置自动化任务的表单中，并随调度元数据保存；调度提示也会带 `variables_json` 供模型后备路径使用。
- **DAG 依赖执行器**：运行模板时可勾选“按依赖顺序执行（DAG）”。Viewflow 把模板手动连线（`from -> to`）以及 `parentKey` 当作依赖，做拓扑排序；有循环依赖时拒绝执行。没有未完成依赖的步骤会并行启动，**前序步骤完成后才创建后继 Agent**，而不是先全部创建再等待。支持：
  - 失败重试次数 0–3（失败后重新创建该步骤 Agent，attempts 递增）；
  - 每步超时秒数（0 表示不限；超时会调用停止并记该步失败）；
  - 每步就绪后等待人工确认（`requireApproval`），步骤先进入 `waiting_approval`，在模板页“DAG 运行记录”点“批准”调用 `approve_workflow` 后才创建 Agent；
  - 步骤状态由 Agent 的 `running / done / idle（已有 turn 或已 observe running）/ error / cancelled / stopped` 推断成功或失败；失败依赖会阻塞后续，最终 run 记 `failed`；
  - 运行记录存 `state.roots[rootId].workflowRuns`（最多 20 条），包含步骤、尝试次数、错误、warnings、时间；`getGraph` 返回 `workflowRuns`，模板页展示可批准操作；
  - `run_template` RPC 和 `viewflow` 工具接受 `mode:"dag"`、`retries`、`timeoutSec`、`approval`；运行返回 `run` 记录，界面会保留运行状态并随图谱轮询刷新。
- **DAG 数据交接与跳过**：步骤成功时从该 Agent 的 transcript 提取最后一条 assistant 文本（最多 4000 字符）存入 `step.outputText`；创建后继时把依赖步骤的输出作为“前序步骤输出”追加到任务（若模板任务含 `{input}` 则先替换该占位符，不再重复追加）；无文本输出时标注占位。`skip_workflow_step` RPC（界面按钮）允许跳过失败或等待人工确认的步骤：状态变为 `skipped`，后续依赖把 `skipped` 视为已满足；如果运行已因失败结束，会重新唤醒执行器继续剩余可执行步骤。跳过也会写入审计日志。
- Host 的 `templates` / `save_template` / `delete_template` / `run_template` RPC 和 `viewflow` 工具的 `templates` / `run_template` action 共用这套逻辑。运行是部分容错的：失败会返回 `warnings` 而不是假装成功。

## 自动化调度

“模板与自动化 → 自动化任务”页使用 **DSH 原生调度服务**（`ctx.get('schedule')`）保存与计时，不另起定时器：

- 选择模板、本次目标、任务名称（可空）、执行位置和频率，创建调度任务。创建时生成一条指令提示，要求目标会话的根 Agent 调用 `viewflow` 工具：

  ```json
  { "action": "run_template", "template": "builtin-single", "goal": "本次目标" }
  ```

  只有根 Agent **实际调用该工具后**才会创建子 Agent 和消耗 Token；调度器本身只负责把提示投递到目标会话。
- **执行位置**：当前根会话（重复投递到同一会话）、首次触发时新建会话之后复用（`new_once`）、每次触发都新建会话（`new`）。新建会话可选择工作区目录（取工作区下拉选项的 `path`）或使用 Host 默认项目目录。目标为当前根会话时必须是该根；不允许借 Viewflow 把任务投到其他会话。
- **频率**：单次（浏览器本地日期时间 → UTC ISO 的 `at`）；固定间隔（至少 60 秒）；每日固定时间；五段式 Cron（分 时 日 月 周）。后两者提供 IANA **时区下拉框**（可选全部系统时区，默认浏览器时区）。表单有“预览下次执行”，对单次/固定间隔/每日/常见 Cron 在时区内计算下一次时间并显示；无法预览复杂 Cron 时提示由 DSH 调度器保存后计算。创建后列表显示下次执行时间、上次投递时间、最近直接执行结果和状态。
- 自动化任务列表只展示 DSH `schedule.catalog()` 中、由 Viewflow 关联并记录在 `state.schedules` 的任务；支持 **编辑**、**立即执行**（`schedule.run`）、**暂停/恢复**（`schedule.edit({patch:{active}})`）、**删除**。删除任务不会停止已经创建或正在运行的 Agent。
- “自动化任务”页每 12 秒在打开时刷新一次，也有手动刷新按钮；暂停/恢复/删除会带上列表中读到的 `updatedAt` 作为 `expectedUpdatedAt`，若任务已在别处修改会提示冲突并需刷新重试。
- **新建与编辑自动化任务**：在“自动化任务 / 模板”弹窗的“自动化任务”页先看到“设置定期 / 不定期执行”表单；每个模板卡片还有“设为自动化”按钮可带着模板直接跳到该表单。点既有任务的“编辑任务”会把它的模板、目标、名称、频率、目标投递位置和时区载入同一表单，保存调用 `update_schedule`（底层 `schedule.edit` 的 `title/prompt/timing/target`）：**可以修改既有任务的频率、目标、名称和投递目标**，无需删除重建。若没有改动执行位置，不发送 target，原投递目标保持不变；改动后可绑定当前根会话、首次新建后复用或每次新建（新会话可选工作区目录）。已暂停/已结束的任务可勾选“保存后恢复/启用调度”。不需要在此 UI 支持的频率类型（例如在别处创建的 weekly/rrule）可保持原频率并编辑目标/名称。
- 任务标题在 DSH 中带 `[Viewflow] ` 前缀。创建/更新/删除失败会显示原始错误；编辑/暂停/恢复/删除会带 `expectedUpdatedAt`，任务已在别处修改时返回 `schedule_conflict`，刷新后可重试。
- **运行历史与直接重试**：每次调度原生的直接执行或手动重试都会追加 `runHistory`（最近 20 条，含时间、状态、创建数量、warnings/error、trigger=`schedule|manual`），列表可展开最近 5 条。`run_schedule_direct` RPC 会立即走 `executeViewflowSchedule`（不等待 DSH 调度投递），适合对失败任务一键重试；任务正在执行时返回 `already_running`，目标会话根 Agent 离线时返回 `agent_offline`。任务卡片保留“立即执行”（DSH schedule.run）与“立即直接运行/立即重试”两个入口；直接执行使用与调度拦截相同的 `runTemplate` 逻辑，`lastRun` 仍是最近一次结果。
- **未来多次预览与批量操作**：定时表单除单次预览外新增“预览未来 5 次”，对单次、固定间隔、每日和合法 Cron 扫描 60 天并显示接下来 5 个时间；无法计算的 Cron 仍回退到 DSH 调度器提示。任务列表每项有选择框与“全选任务”，可对选中任务批量暂停、恢复、直接运行或删除；批量删除会先确认，部分失败会列出失败原因。批量操作在客户端逐个调用现有 RPC，不引入事务性原子保证。
- **直接执行（默认，不依赖模型遵循提示）**：Viewflow 的 pre-step 监听器会识别 `source.kind === 'schedule'` 且全部记录都属于 Viewflow `state.schedules` 的提醒。它同时支持一次性格式 `[SCHEDULE REMINDER]`（`schedule_id_json` + `reminder_prompt_json`）和 DSH 对 `session` 目标的周期任务（every / daily / cron，即使只有一条）使用的 `[SCHEDULE REMINDER BATCH]`（整行 `reminders_json`）。当提醒被 Agent claim 时，若该步骤只有这些 Viewflow 提醒，监听器返回 reject；等该 turn 结束后直接调用 `runTemplate(rootId, templateId, goal)`，不交给模型。因此定时触发不再需要模型“记得调用工具”，也不会消耗调度提醒本身的模型请求。若同一 batch 里还包含其他同时 claim 的用户消息，监听器会调用 `next()` 并只把 Viewflow 提醒消息从 decision 中滤掉，让其他消息照常由模型处理而不是滞留；若一个恢复/批次提醒中还包含非 Viewflow 的调度记录，则整条提醒回退到模型后备路径。执行的模板/目标来自 `state.schedules` 的关联，而不是信任提醒文本。`lastRun` 记录 `running / ok / failed`、时间、创建数量、warnings 或错误原因，并显示在任务卡片上；失败不会自动回退到模型。
- 若自定义环境未能安装监听器（如 Agent 在 hook 附加前已经开始运行），生成的任务提示仍会包含 `viewflow run_template` 的调用说明作为后备路径；只有根 Agent 能调用工具的 `run_template`（子 Agent 会收到 `forbidden`）。目标会话被归档、模板被外部删除或 DSH 调度器无法投递时仍会失败；这类信息会出现在 DSH 的错误/状态里。

## 主 Agent 的 `viewflow` 工具

工具和界面操作读写同一份状态：

```json
{
  "action": "plan",
  "nodes": [
    {
      "target": "reviewer",
      "task": "审查界面层的可访问性与窄屏布局",
      "progress": 20,
      "goals": ["确认所有按钮有可读名称"],
      "requirements": ["只读审查，不改代码"],
      "boundaries": ["不要访问网络或修改用户配置"]
    }
  ]
}
```

- `action: "inspect"`：返回当前 Agent 树摘要；每行包含状态、进度、模型、Token、费用和任务。
- `action: "plan"`：按 `target` 更新一个或多个 Agent 的 `task`、`progress`、`goals`、`requirements`、`boundaries`、`model`。
- `action: "set_model"`：切换单个 Agent 的模型。
- `action: "templates"`：列出内置和用户保存的模板（id、名称、说明）。
- `action: "run_template"`：对调用者所在的根树运行模板；需要 `template`（id 或名称）和 `goal`。返回 `created` 与 `warnings`。支持 `variables`；可选 `mode:"dag"`、`retries`、`timeoutSec`、`approval` 启动 DAG 运行；普通运行仍立即创建全部子 Agent。
- `action: "list"`：只列出调用者当前所在的根会话。

浏览器 UI 额外使用 `update_item`（原地修改目标/要求/边界文本并保留条目 id）、`sync_instruction`（按当前完整快照发送一条指令更新，供 900ms 防抖队列调用）。`update_node` 可带可选的 `expectedUpdatedAt`：若 patch 是 `task` 则与 `taskUpdatedAt` 比较，若是 `progress` 则与 `progressUpdatedAt` 比较，不匹配返回 `meta_conflict`；`getGraph` 的节点会暴露这两个字段。未传该字段的旧调用保持兼容。

`target` 接受 `lead`、Agent 名称路径（如 `reviewer` 或 `reviewer/checker`）或会话 id。切换子 Agent 模型使用 `ctx.subagents.selectModel`；根 Agent 使用其在线 `agent.model.select`，并在切换前通过 `ctx.llm.resolveCallConfig` 校验模型。外部 Agent 没有本地会话，不能切换模型、暂停或继续。

**边界**：`viewflow` 工具只能访问调用者所在的 Agent 树。传入属于其他根会话的 `rootId` 会返回 `forbidden`；`list` 也只返回调用者的根，而不是整个工作区的所有会话。工作区级根会话列表只由已认证的浏览器 UI（`roots` RPC）使用。

## 数据来源与存储

Viewflow 不创建新的会话事件类型，也不调用大模型；只读取现有会话日志并驱动上述 DSH 控制接口：

- 父子关系：父会话自己的 `subagent/catalog` 事件（缺省时用 `origin: subagent` 的会话头兜底）。
- 工作流：`tool-workflow/run-start`、`tool-workflow/agent-start`、`tool-workflow/agent-end`、`tool-workflow/run-end`。
- 模型：`model/selection`、`request/header` 及助手消息的来源。
- 进度：`todo/write` 与手动进度。
- 对话：`user/message`、`assistant/message`、`tool/call`、`tool/result`。

状态文件 `$DSH_HOME/viewflow/state.json` 保存标注（任务、进度、条目、位置、配额、手动连接、隐藏/暂停标记等）、用户模板（`templates`）与自动化任务关联（`schedules`）；费率/汇率缓存为同目录 `model-pricing.json`（`fx` 字段）。写入使用临时文件 + 原子重命名，失败时回滚本次内存修改。所有 RPC 走认证的 `connection.fetch` 路由 `/api/viewflow/rpc`，仅在 `connection` 服务可用时注册；浏览器不导入任何 DSH Client 包，界面颜色全部来自 `--dsw-alias-*` 主题变量。会话和元数据每 2.5 秒刷新；上一次读取未完成会跳过本次轮询，不中途取消。手动刷新或任何 RPC 变更会立即合并新图谱。

## 真实浏览器 E2E 回归测试

`tests/browser-e2e.mjs` 用 Playwright-core 驱动本机 Chrome/Edge（headless），加载真实 React 18、真实 `client.js` 与真实浏览器事件；`tests/e2e` 的本地 fixture 只模拟 `/api/viewflow/rpc` 的 roots/workspaces/graph/models/update_node/arrange_workflow/transcript 响应。它不是完整 DSH 认证 Web Shell 的集成测试，但 DOM 布局、CSS、pointer/wheel、React effect 与持久化都走真实浏览器，不再依赖客户端 smoke 的 fake React。

首次运行在 `tests/e2e` 中安装开发依赖（`playwright-core`、`react`、`react-dom`，不下载浏览器），然后在工作区根目录运行 `node tests/browser-e2e.mjs`；Chrome 不在默认路径时可设 `CHROME_PATH`。失败时保存 `tests/e2e/artifacts/failure.png` 与 `failure.txt`。当前覆盖 29 组断言：

- 顶栏运行/模板/更多按钮的实际视觉顺序、与工作区/根选择器和搜索同一行；
- 连续真实 wheel 事件缩放时鼠标下世界坐标锚点不漂移（含 rAF 合并 burst）；
- 点击卡片只选中，不发位置写入；
- 握柄拖动整卡到负坐标、保存、刷新恢复且仍可见；
- 横排/竖排按钮触发真实 `arrange_workflow` RPC 并更新卡片画布位置；
- `Ctrl + 点击`多选、左对齐只发送变化坐标的 `set_node_positions`、选中卡片整体拖动一次原子保存；
- `Shift + 拖动空白`框选矩形、追加第三张卡片后水平等距；
- `双击卡片名称进入编辑器`、同名即时校验阻止保存、保存后名称同步、关闭后 `F2` 重新打开；
- 右键菜单复制卡片、粘贴为子 Agent 后校验预填任务/模型/父级与条目复制、同级粘贴及“用此卡片创建子 Agent…”模板创建；
- 右键“复制整棵子树”后粘贴：根副本与递归子副本按正确父级创建，并验证副本名称与子节点父级；
- 收起对话窗口的最近回复摘要、`assistantMessages` 增长后未读徽标出现并在打开对话后清除、消息时间与真实剪贴板复制；
- 对话窗口初始 18 条历史、点击“加载更早”扩展到 24 条后按钮消失、点击“重新发送上一条”再次调用 `send_chat` 并发送第 12 轮用户消息；
- 顶栏 `vf-toolbar` 的物理首子元素为 `vf-toolbar-actions`；打开“更多”菜单断言不再包含“在此新建对话”和“刷新”，但主面板仍包含“新建工作区”；运行中卡片对话里的“停止本次回复”调用 `pause_agent` 并消失；
- 点击“网格吸附”切换 `aria-pressed`，拖动单卡后的坐标均为 22 的倍数，再次点击关闭吸附；
- 关闭吸附后拖动卡片靠近另一张卡片的左边线时显示 `.vf-align-guide-x` 辅助线并吸附保存，松手后辅助线清除；
- 右键“整理子树横排／竖排”只移动该节点的后代，子树根锚点与其它节点坐标保持不变；
- 卡片行内编辑只保留名称、任务与模型；目标/要求/边界输入从行内消失，抽屉“结构化补充条目（N）”默认折叠并可展开增删、原地编辑。先修改 qa 任务，再在抽屉折叠区加目标与要求后，qa 子对话按批次汇总出现包含最新任务/目标/要求的指令更新消息；根任务修改后根对话出现对应更新；
- 父级 Agent 的暂停/继续/重新开始按钮会级联控制其子级：子 Agent 同样切换状态，且父子各自的对话中出现对应的“Viewflow 暂停/继续执行/重新开始执行”命令消息；
- 本地部署模型费用在卡片右上角和详情费用面板显示“免费”，而不是金额或“费率未知”；
- 子 Agent 的行内编辑器与根 Agent 的详情抽屉都能选择模型声明的推理强度等级，提交 `set_model` 后模型选择中保存 `reasoningEffort` 并显示等级徽标；
- 详情抽屉中任务、两个目标连续保存与目标原地编辑共用防抖批次（同波只产生一条指令，文本包含最终任务与两个目标），模拟外部任务更新触发“设置刚刚被更新”冲突框，可载入最新或用草稿覆盖；非法进度与低配额提示由组件与 Host 校验覆盖；
- 在隐藏的 `conversation.view` 容器里加载图谱后再显示该视图，卡片出现在视口内且根节点高度不会超过会话视口；该会话内视图的“更多”标题不提“工作区”，菜单中没有“新建工作区”，仍包含费用护栏等通用项；
- 打开模板编辑器，在根任务里输入 `{repo}` / `{branch}` 后，变量输入框自动变为 `existing, repo, branch` 并出现自动检测提示；验证未使用变量 `existing` 的警告，以及把模型设为 `missing-provider/missing-model` 后显示“模型在当前模型目录中不可用”；随后填入有效模型并选择推理强度 `high` 保存，验证模板持久化该等级并在重新编辑时恢复选中；再验证历史版本（1）、行级 diff 与恢复旧根任务；模板搜索、全部/内置/我的筛选，以及不使用 `{goal}` 时隐藏本次目标输入并显示说明；
- 卡片对话打开、仅显示结果过滤、位于底部才自动滚动、查看历史时 2 秒轮询不弹回、对话内 wheel 滚动历史而不缩放画布、外部点击关闭、常驻显示切换。

## 配置与兼容性

- 在 DSH `0.3.0-rc.2` 上验证，`engines.dsh` 为 `^0.3.0-rc.2`；版本 `1.48.3`。
- 无额外配置项；`VIEWFLOW_OFFLINE=1` 可禁用费率网络刷新（仅使用缓存/内置快照，便于离线环境）。
- 主机侧依赖 `sessionQuery`、`agents`、`tools`、`llm`；子 Agent 控制与创建依赖 `subagents`，RPC 依赖 `connection`；工作区、自动化调度、冷会话恢复分别可选使用 `workspaceRegistry`、`schedule`、`sessionController`（缺失时相关操作返回明确错误，核心图谱仍可用）。
- 浏览器侧只注册 `main`、`sidebar.panellist` 与 `conversation.view` 插槽。

## 已知限制

- 手动连线是蓝图层的标注，不会同步修改 DSH 自动委派/工作流本身；自动连接不可在 Viewflow 中删除。
- 删除子 Agent 不会删除其 DSH 会话日志；仅隐藏卡片并停止执行。被隐藏的子 Agent 仍可能出现在 DSH 自己的会话/子 Agent 列表中。
- 全局根会话选择器返回最近或在线的 40 个根会话；更早的会话可在其所在会话的 Viewflow 标签页中查看。顶部工作流数量是完整计数；运行概览条只展示最近 4 个，并提示其余数量。
- 暂停通过中断当前轮加 pre-step 门控实现：暂停期间 input 会被保留在 inbox、不发起模型请求；继续会发送新的“继续执行”消息，仍不是字节级检查点恢复。门控依赖在 Agent 上成功注册 `agent/pre-step`；极晚附加的 Agent（尚未安装监听器）可能有一次正常运行机会。若根 Agent 离线，恢复会尝试通过 `sessionController` 重新唤醒。
- 子 Agent 配额仅约束通过 Viewflow 发起的创建/补齐；模型自身通过 `subagent` / `workflow` 工具创建的子 Agent 不受该配额约束，且不会自动删除。
- 费用是估算值：计价依赖 models.dev 公共数据与模型别名映射，服务商账单可能受折扣、税费、阶梯价或区域定价影响。内部/本地模型可能没有价格，此时显示“费率未知”。
- 对话详情只读取各 Agent 自己的事件后缀；`subagent_fork` 继承来的历史不在正文中重复显示。外部 Agent 无本地日志，token/费用显示“无本地日志”，详情中说明不可用。
- 批量创建会立即启动多个真实子 Agent，可能快速消耗 Token 和并发名额；当前单次上限为 10、单父配额上限为 50，仍受 DSH 自己的 `maxActiveSubagents` 与深度设置约束。中途失败时已创建的前缀会保留为真实卡片，界面会显示部分成功信息。
- 价格网络刷新不再阻塞图谱：加载时先使用当前缓存/内置快照，后台刷新成功后下一次轮询得到 models.dev 实时费率；若首次图谱早于价格获取完成，费用会在随后刷新。
- 汇率使用免费公开参考源 `api.frankfurter.app` 的 USD→CNY 值并缓存 6 小时；离线/获取失败时用 7.2 兜底。付款渠道汇率、银行手续费和税费不在估算内。
- 默认（未勾选 DAG）的模板运行仍是并行派发，不会按模板顺序等待前一个 Agent 完成；手动连线只做标注。勾选 DAG 后，手动连线与 `parentKey` 驱动创建顺序，但 DAG 步骤的“完成”依据 Agent 状态/turn 数量推断，不是检查点级精确结果；超时、失败重试和人工确认支持见上文。DAG 的 Agent 仍受模型/工具能力、配额、父 Agent 在线和并发限制。用户模板会保存当前旧任务文本，运行前请检查任务里是否含有需要替换的 `{goal}`。
- 运行模板和创建子 Agent 都会立即调用真实 DSH 运行时并消耗 Token；配额、深度、并发名额和在线状态限制仍然生效，部分失败以 `warnings` 返回。
- 自动化任务由 DSH 调度器到点投递提醒，随后 Viewflow 的 pre-step 拦截器直接执行模板（默认不再依赖模型调用工具）；如果监听器没能附加到目标 Agent，则保留提示词中的后备路径。直接执行仍受配额、深度、并发、模板存在性和对话在线/恢复能力限制；失败会记录在 `lastRun.error`。已支持暂停/恢复/删除/立即执行/编辑频率、目标、名称、投递目标、时区、预览和最近失败原因。
- 新建工作区会创建目录、注册 DSH 工作区并自动创建一个会话；随后由 `getGraph` 载入该会话的根 Agent 卡片。不会自动向新 Agent 发送启动任务，因此卡片初始为空闲/等待状态，可在卡片上对话或运行模板。工作区注册、目录和会话日志不会被 Viewflow 删除。
