/* Viewflow — browser half. Loaded as an installed DSH Client module. */
window.__ModuleLoader__.load({
  id: 'dsh-viewflow',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useState, useEffect, useLayoutEffect, useMemo, useRef, useCallback } = React;
    const NS = 'viewflow';

    /* ------------------------------------------------------------------ */
    /* Dictionaries                                                        */
    /* ------------------------------------------------------------------ */
    const zh = {
      'nav.title': '工作流蓝图',
      'app.title': 'Viewflow',
      'app.subtitle': 'Agent 工作流蓝图',
      'action.refresh': '刷新',
      'action.retry': '重试',
      'action.close': '关闭',
      'action.openSession': '打开会话',
      'action.fit': '适应宽度',
      'action.zoomIn': '放大',
      'action.zoomOut': '缩小',
      'zoom.group': '画布缩放',
      'root.label': '工作流根会话',
      'root.none': '未选择会话',
      'root.placeholder': '选择一个会话…',
      'root.aria': '选择工作流根会话',
      'root.untitled': '未命名会话',
      'root.agents': '{count} 个 Agent',
      'root.empty': '暂无会话',
      'error.title': '加载失败',
      'error.roots': '无法读取会话列表',
      'error.graph': '无法读取工作流图谱',
      'error.transcript': '无法读取对话进展',
      'error.action': '操作失败',
      'error.noSession': '当前槽位没有选定会话。请从左侧选择一个会话，再打开 Viewflow。',
      'loading.graph': '正在读取 Agent 图谱…',
      'loading.transcript': '正在读取对话进展…',
      'empty.noRoots.title': '还没有可显示的会话',
      'empty.noRoots.body': '打开一个会话并开始工作后，Viewflow 会在这里显示该会话及其子 Agent。',
      'empty.noChildren': '尚无子 Agent。主 Agent 可以使用 viewflow 工具规划任务，或通过 subagent / workflow 分派工作。',
      'empty.transcript': '该 Agent 还没有可显示的对话。',
      'empty.transcript.external': '外部 Agent 没有本地会话日志，无法查看对话详情。',
      'empty.items': '尚未添加。',
      'stats.agents': 'Agent',
      'stats.running': '运行中',
      'stats.done': '已完成',
      'stats.workflows': '工作流',
      'stats.avgProgress': '平均进度',
      'stats.notAvailable': '—',
      'runs.title': '工作流运行',
      'runs.members': '{done}/{total} 成员完成',
      'runs.more': '另有 {count} 个较早的运行',
      'run.status.running': '运行中',
      'run.status.completed': '已完成',
      'run.status.failed': '失败',
      'run.status.cancelled': '已取消',
      'run.status.interrupted': '已中断',
      'run.status.unknown': '未知状态',
      'card.role.lead': '主 Agent',
      'card.role.workflow': '工作流成员',
      'card.role.subagent': '子 Agent',
      'card.current': '当前会话',
      'card.external': '外部 Agent',
      'card.taskLabel': '任务',
      'card.noTask': '尚未分配任务',
      'card.noModel': '未记录',
      'card.modelLabel': '模型',
      'card.progressLabel': '进度',
      'card.messages': '{count} 条消息',
      'card.openHint': '展开进展',
      'card.quickEditShort': '编辑',
      'card.quickEditTitle': '编辑名称、任务与调用模型',
      'card.editIntro': '直接在卡片上编辑名称、任务与调用模型；目标、要求、边界约束可直接写进“负责的任务”。结构化条目在详情“任务设置”的折叠区中管理。',
      'card.nameLabel': 'Agent 名称',
      'card.namePlaceholder': '输入卡片显示名称（留空恢复自动名称）',
      'card.nameHint': '只修改 Viewflow 卡片显示名称，不改变 DSH 会话标题或运行身份。',
      'card.nameTaken': '同一蓝图内已有同名 Agent：{name}',
      'card.renameHint': '双击重命名，或选中后按 F2',
      'card.editSaved': '已保存名称、任务/模型更改。',
      'card.editNoChanges': '没有需要保存的任务或模型修改。',
      'card.editDiscardConfirm': '有未保存的任务或模型草稿，确定收起卡片编辑吗？',
      'card.editClose': '收起编辑',
      'card.editApply': '保存名称、任务与模型',
      'card.editRemove': '移除',
      'card.editRemoveConfirm': '移除「{text}」？',
      'instruction.synced': '已把最新任务设置同步到「{name}」的对话。',
      'instruction.syncFailed': '已保存修改，但无法同步到「{name}」的对话：{error}',
      'card.aria': '展开 {name} 的任务与进展',
      'card.drag': '按住卡片任意空白处拖动调整位置（左侧握柄同样可拖）',
      'card.chat': '对话',
      'card.chatTitle': '与这个 Agent 对话',
      'card.chatLoading': '正在加载对话…',
      'card.chatEmpty': '还没有对话，发一条消息开始。',
      'card.chatPlaceholder': '输入消息，Enter 发送，Shift+Enter 换行',
      'card.chatSend': '发送',
      'card.chatSending': '发送中…',
      'card.chatRole.user': '你',
      'card.chatRole.assistant': 'Agent',
      'card.chatRole.agent': 'Agent',
      'card.chatResultsOnly': '仅显示对话结果',
      'card.chatResizeHint': '拖动窗口边缘或右下角调整对话窗口尺寸',
      'card.chatPinnedLabel': '常驻显示',
      'card.chatPinnedTitle': '勾选后，点击或滚动对话窗口外不会自动关闭；取消勾选恢复自动关闭。',
      'card.copyMessage': '复制消息',
      'card.copy': '复制',
      'card.copied': '已复制',
      'card.copyFailed': '复制消息失败。',
      'card.lastReply': '最近回复',
      'card.unreadCount': '{count} 条未读',
      'card.loadEarlier': '加载更早 {count} 条',
      'card.transcriptTruncated': '仅载入最近 {total} 条记录；更早历史未在本次查询范围内。',
      'card.resendLast': '重新发送上一条',
      'card.resendLastHint': '把上一条用户消息再次发送给该 Agent。',
      'card.stopReply': '停止本次回复',
      'card.stopReplyHint': '暂停该 Agent 的当前回复；之后可用卡片上的继续按钮恢复。',
      'layout.horizontal': '横排',
      'layout.vertical': '竖排',
      'layout.arranged': '已按树状结构重新排列，位置已保存。',
      'layout.arranging': '排列中…',
      'layout.horizontalTitle': '按树状从左到右水平排列所有 Agent 卡片',
      'layout.verticalTitle': '按树状从上到下垂直排列所有 Agent 卡片',
      'layout.subtreeHorizontal': '整理子树横排',
      'layout.subtreeVertical': '整理子树竖排',
      'layout.arrangedSubtree': '已整理「{name}」的子树并保存位置。',
      'snap.label': '网格吸附',
      'snap.title': '拖动卡片时吸附到 22px 网格；再次点击关闭',
      'batch.group': '批量排列所选卡片',
      'batch.hint': 'Ctrl/⌘ + 点击多选；Shift + 拖动空白框选；拖动任一已选卡片整体移动。',
      'batch.selected': '已选 {count} 张',
      'batch.clear': '清除选择',
      'batch.align-left': '左对齐',
      'batch.align-right': '右对齐',
      'batch.align-center-x': '水平居中',
      'batch.align-top': '上对齐',
      'batch.align-bottom': '下对齐',
      'batch.align-center-y': '垂直居中',
      'batch.distribute-x': '水平等距',
      'batch.distribute-y': '垂直等距',
      'batch.aligned': '已更新 {count} 张卡片的对齐位置。',
      'batch.distributed': '已更新 {count} 张卡片的等距位置。',
      'batch.done': '已更新 {count} 张卡片的位置。',
      'menu.card': '卡片操作',
      'clipboard.copy': '复制卡片配置',
      'clipboard.copyTree': '复制整棵子树',
      'clipboard.templateChild': '用此卡片创建子 Agent…',
      'clipboard.pasteChild': '粘贴为子 Agent',
      'clipboard.pasteSibling': '粘贴为同级 Agent',
      'clipboard.copied': '已复制 {name} 的卡片配置',
      'clipboard.copiedTree': '已复制 {name} 的子树（{count} 张卡片）',
      'clipboard.copyName': '{name} 副本',
      'clipboard.pasted': '已创建副本：{name}',
      'clipboard.copyMetaFailed': '副本 Agent 已创建，但复制附加配置失败：{message}',
      'clipboard.has': '剪贴板：{name}',
      'clipboard.hasTree': '剪贴板：{name} 子树（{count} 张）',
      'clipboard.empty': '剪贴板为空',
      'clipboard.clear': '清除剪贴板',
      'clipboard.pastedTree': '已创建 {count} 张副本：{name}',
      'clipboard.treeCopyFailed': '副本已部分创建，但复制子树失败：{message}',
      'clipboard.childCreateEmpty': '创建副本子 Agent 没有返回会话 id。',
      'clipboard.defaultTask': '继续执行与「{name}」相同的工作。',
      'card.chip.goal': '目标 {count}',
      'card.chip.requirement': '要求 {count}',
      'card.chip.boundary': '边界 {count}',
      'card.todoSummary': '清单 {done}/{total}',
      'status.running': '运行中',
      'status.idle': '待命',
      'status.done': '已完成',
      'status.error': '出错',
      'status.cancelled': '已取消',
      'status.waiting': '等待中',
      'task.author.user': '人工设定',
      'task.author.agent': '由 Agent 分配',
      'task.source.conversation': '来自对话',
      'task.source.workflow': '来自工作流',
      'task.source.none': '尚未分配',
      'progress.pending': '进行中',
      'progress.source.manual': '手动设置',
      'progress.source.todos': '来自待办清单',
      'progress.source.status': '按完成状态',
      'progress.source.none': '暂无数据',
      'drawer.title': 'Agent 进展',
      'drawer.close': '关闭详情',
      'drawer.tabs.progress': '对话进展',
      'drawer.tabs.settings': '任务设置',
      'drawer.summary.model': '模型',
      'drawer.messagesLabel': '消息',
      'drawer.modelUnknown': '未记录',
      'transcript.truncated': '仅显示最近 {shown} 条，共 {total} 条。',
      'transcript.role.user': '用户',
      'transcript.role.agent': 'Agent 消息',
      'transcript.role.assistant': '助手',
      'transcript.role.tool': '工具',
      'transcript.role.toolResult': '工具结果',
      'transcript.role.notice': '说明',
      'transcript.toolResult': '查看结果',
      'transcript.error': '工具失败',
      'checklist.title': '待办清单',
      'checklist.summary': '{done}/{total} 已完成',
      'settings.task.title': '负责的任务',
      'settings.task.hint': '由主 Agent 或你指定；留空将使用对话中的首个任务描述。目标、要求、边界约束可直接写在这段任务里，无需分开填写条目。',
      'settings.task.placeholder': '描述这个 Agent 负责的具体任务…',
      'settings.task.save': '保存任务',
      'settings.progress.title': '完成进度',
      'settings.progress.auto': '自动计算（优先使用待办清单，其次按状态判断）',
      'settings.progress.manualValue': '手动完成度：{value}%',
      'settings.progress.currentAuto': '当前自动结果：{value}',
      'settings.progress.save': '保存进度',
      'settings.model.title': '调用模型',
      'settings.model.current': '当前使用',
      'settings.model.cheaperAdvice': '按当前自身用量估算，更便宜的候选：{models}（基础单价，不含高峰倍率）',
      'settings.model.provider': '提供方',
      'settings.model.model': '模型',
      'settings.model.apply': '应用模型',
      'settings.model.loading': '正在读取可用模型…',
      'settings.model.hintDefaultEffort': '推理强度留空时跟随模型默认值；可选择该模型支持的推理等级。',
      'settings.model.effort': '推理强度',
      'settings.model.effortUnsupported': '该模型没有可选的推理强度',
      'settings.model.effortDefaultWith': '跟随模型默认（{effort}）',
      'settings.model.effortDefault': '跟随模型默认',
      'settings.model.effortHint': '选择推理强度等级；选择“跟随模型默认”时不覆盖模型默认值。',
      'settings.model.unavailable': '该 Agent 没有可用的本地会话，无法切换模型。',
      'settings.model.notContinuable': '该历史子 Agent 不是可继续模式，不能切换模型。',
      'settings.model.noProviders': '当前没有可用的模型提供方。',
      'settings.model.noAvailable': '当前没有可切换的模型目录。',
      'settings.model.saved': '模型已切换，将从下一步开始生效。',
      'settings.model.partial': '部分提供方的模型目录读取失败，已暂时隐藏：{detail}',
      'settings.items.goal.title': '目标',
      'settings.items.goal.hint': '要达成的结果或要回答的问题。',
      'settings.items.goal.placeholder': '添加一个目标…',
      'settings.items.requirement.title': '要求',
      'settings.items.requirement.hint': '实现方式、质量或交付上的要求。',
      'settings.items.requirement.placeholder': '添加一条要求…',
      'settings.items.boundary.title': '边界约束',
      'settings.items.boundary.hint': '不能越过的范围、禁止事项或风险边界。',
      'settings.items.boundary.placeholder': '添加一条边界约束…',
      'settings.items.add': '添加',
      'settings.items.remove': '删除：{text}',
      'settings.items.confirmRemove': '确定删除这一条吗？\n{text}',
      'settings.items.by.user': '你',
      'settings.items.by.agent': 'Agent',
      'settings.items.count': '{count}/{max}',
      'settings.items.groupTitle': '结构化补充条目（{count}）',
      'settings.items.groupHint': '默认折叠。通常直接写进“负责的任务”即可；这里保留条目化数据，供父 Agent、模板和旧流程兼容使用。',
      'settings.note': '主 Agent 可通过 viewflow 工具更新同一份数据。任务、目标、要求与边界会批量同步到该 Agent 的对话；请在关闭前保存未提交的修改。',
      'settings.syncQueued': '已保存，正在把最新任务设置同步到对话…',
      'settings.syncDone': '最新任务设置已同步到对话。',
      'settings.syncFailed': '已保存，但同步到对话失败：{message}',
      'settings.syncRetry': '重试同步',
      'settings.conflictTitle': '设置刚刚被更新',
      'settings.conflictBody': '该 Agent 的任务设置已被父 Agent 或其他操作更新。请载入最新版本，或用你的草稿覆盖。',
      'settings.conflictReload': '载入最新版本',
      'settings.conflictOverwrite': '用我的草稿覆盖',
      'settings.progress.invalid': '请输入 0–100 的整数。',
      'settings.items.edit': '编辑',
      'settings.items.editSave': '保存',
      'settings.items.editCancel': '取消',
      'confirm.title': '有未保存的修改',
      'confirm.body': '这个 Agent 的任务设置里还有尚未保存的内容。要放弃这些修改吗？',
      'confirm.keep': '继续编辑',
      'confirm.discard': '放弃并关闭',
      'checklist.status.done': '已完成：',
      'checklist.status.doing': '进行中：',
      'checklist.status.todo': '待办：',
      'card.externalHint': '外部 Agent · 无本地日志',
      'error.openSessionUnavailable': '当前页面的会话导航服务不可用，无法打开该会话。',
      'messages.saved': '已保存',
      'messages.saving': '保存中…',
      'warnings.title': '部分分支读取失败',
      'legend.tip': '点击卡片查看具体进展；拖动卡片左上角握柄可调整布局；在视口中滚动鼠标滚轮缩放，按住空白处拖动可平移画布。',
      'action.adding': '添加中…',
      'action.applying': '切换中…',
      'status.paused': '已中断',
      'usage.tokensShort': 'tok',
      'usage.tokensLabel': 'Token',
      'usage.costBudget': '估算费用',
      'usage.costUnknown': '费率未知',
      'usage.free': '免费',
      'usage.freeNote': '本地部署模型不计费用：{models}',
      'usage.costPartial': '部分费率未知',
      'usage.noData': '无本地日志',
      'usage.input': '输入',
      'usage.output': '输出',
      'usage.cacheRead': '缓存读取',
      'usage.cacheWrite': '缓存写入',
      'usage.calls': '{count} 次模型调用',
      'usage.estimatedCost': '估算费用',
      'usage.subtreeTotal': '含子 Agent 合计',
      'usage.ownTotal': '本 Agent 单独',
      'usage.cnyNote': '人民币估算：1 USD = {rate} CNY（参考汇率，来源：{source}）',
      'usage.ownLine': '本 Agent 单独：{tokens} Token · {cost}',
      'usage.incompleteNote': '部分后代没有可读的本地用量（例如外部 Agent 或会话读取失败），合计不完整。数字后的 + 表示还有未计入的用量。',
      'usage.breakdownTitle': 'Token 与费用',
      'usage.rateSource': '计费来源',
      'usage.rateSourceLive': 'models.dev 公开单价（每百万 Token，USD）',
      'usage.rateSourceBundled': '内置单价快照（models.dev，离线）',
      'usage.fetchedAt': '费率更新于 {time}',
      'usage.peakNote': 'DeepSeek 工作日北京时间 09:00–12:00、14:00–18:00 按 2 倍估算。',
      'usage.unpricedNote': '以下模型没有可用单价，费用未计入：{models}',
      'usage.estimateNote': '费用按公开单价与已记录 usage 估算，不等同于服务商最终账单。',
      'usage.zeroNote': '尚无已结算的模型调用。',
      'drawer.costLabel': '估算费用（含子级）',
      'control.pause': '暂停',
      'control.resume': '继续',
      'control.pauseTitle': '暂停：中断当前轮并保留待处理输入；之后点击“继续”会发送一条恢复指令',
      'control.resumeTitle': '继续执行：发送一条“继续执行”的消息',
      'control.restart': '重新开始',
      'control.restarting': '正在重新开始…',
      'control.restartTitle': '重新开始执行：向该 Agent 发送一条“重新开始执行”的消息；已完成或中断的 Agent 都可重新开始',
      'control.pausing': '暂停中…',
      'control.resuming': '继续中…',
      'control.addChild': '新建子 Agent',
      'control.addChildTitle': '在此 Agent 下创建子 Agent',
      'control.delete': '从蓝图删除 Agent',
      'control.confirmDelete': '从 Viewflow 蓝图中删除“{name}”吗？\n将先停止该 Agent 的当前执行；它及其子树的卡片会被隐藏，DSH 会话日志不会被删除。',
      'control.pausedHint': '已中断：点击“继续”发送恢复指令。',
      'control.notContinuable': '该历史子 Agent 不是可继续模式，无法暂停/继续',
      'control.stopFailed': '卡片已隐藏，但以下后代未能确认停止，可能仍在运行：{detail}',
      'control.stopping': '正在停止…',
      'control.stopTitle': '彻底停止：中断当前执行并清空待处理输入（不隐藏卡片）',
      'control.noticePaused': '已暂停 {name}。',
      'control.noticeResumed': '已继续执行 {name}。',
      'control.noticeStopped': '已停止 {name}，清空 {count} 条待处理输入。',
      'control.noticeRestarted': '已重新开始 {name}。',
      'control.cascadeCount': '（同时作用于 {count} 个 Agent）',
      'control.cascadeFailed': '部分下级 Agent 未能完成控制：{names}',
      'restart.title': '重新开始执行 {name}',
      'restart.subtitle': '将向该 Agent 发送一条“重新开始执行”的消息；可先选择要重置的内容。',
      'restart.progress': '把手动进度重置为 0',
      'restart.task': '清除手动任务（恢复自动任务）',
      'restart.model': '重置为 DSH 默认模型',
      'restart.hint': '重置只修改卡片标注和模型选择，不会删除会话历史；不勾选时等同于普通重新开始。',
      'restart.confirm': '重新开始',
      'restart.confirming': '正在重新开始…',
      'wire.outputTitle': '输出接口：按住拖到另一个 Agent 的输入接口以建立连接',
      'wire.inputTitle': '输入接口：把其他 Agent 的输出拖到这里',
      'wire.draftHint': '松开以连接到目标 Agent 的输入接口（Esc 取消）',
      'wire.portIn': '输入接口',
      'wire.portOut': '输出接口',
      'connections.title': '委派关系与手动连线',
      'connections.hint': '自动 / 工作流关系来自 DSH，只读；手动连线用于蓝图标注，并在启用 DAG 时作为步骤依赖。下拉选择和新增手动连线不会修改自动委派关系。',
      'connections.empty': '尚未建立任何连接。',
      'connections.add': '添加手动连接',
      'connections.from': '输出源 Agent',
      'connections.to': '输入目标 Agent',
      'connections.auto': '自动',
      'connections.workflow': '工作流',
      'connections.manual': '手动',
      'connections.remove': '删除手动连接',
      'connections.fromPlaceholder': '选择源 Agent…',
      'connections.toPlaceholder': '选择目标 Agent…',
      'connections.noTargets': '没有可连接的 Agent',
      'connections.self': '不能连接到同一个 Agent',
      'connections.dup': '连接已存在',
      'connections.added': '连接已添加',
      'children.title': '子 Agent 数量',
      'children.current': '当前直系子 Agent：{count} 个',
      'children.limitLabel': '子 Agent 配额',
      'children.unlimited': '留空表示不限',
      'children.save': '保存配额',
      'children.invalid': '配额必须是 0–50 的整数',
      'children.hint': '配额只限制通过 Viewflow 创建的子 Agent（含批量补齐）；调低配额不会自动删除现有 Agent。',
      'children.overQuota': '配额低于当前已有的 {current} 个子 Agent；保存后现有 Agent 不会删除，但不能再创建新的。',
      'children.create': '创建子 Agent',
      'children.fill': '按配额补齐',
      'children.fillHint': '配额内还可创建 {remaining} 个',
      'children.unlimitedHint': '当前没有配额限制',
      'createDialog.title': '创建子 Agent',
      'createDialog.subtitle': '父 Agent：{name}（{path}）',
      'createDialog.task': '任务描述',
      'createDialog.taskPlaceholder': '描述这个子 Agent 要完成的任务…',
      'createDialog.taskHint': '任务会作为初始指令发给每个子 Agent；批量创建时可用 {n} 表示序号。',
      'createDialog.count': '数量',
      'createDialog.countHint': '1–10 个；真实子 Agent 会立即开始运行。',
      'createDialog.name': '名称（可选）',
      'createDialog.namePlaceholder': '仅单个创建时可用，例如 tester',
      'createDialog.nameHint': '小写字母、数字和连字符；留空由运行库自动命名，批量创建自动命名。',
      'createDialog.model': '调用模型（可选）',
      'createDialog.modelInherit': '跟随父 Agent / 默认模型',
      'createDialog.warning': '将创建真实 DSH 子 Agent 并立即发送任务开始执行；这会消耗 Token 并产生费用。',
      'createDialog.cancel': '取消',
      'createDialog.submit': '创建并开始',
      'createDialog.submitting': '正在创建…',
      'createDialog.limit': '配额不足：当前 {current} 个，配额 {limit} 个，本次尝试创建 {count} 个。',
      'createDialog.taskRequired': '请填写任务描述。',
      'createDialog.countInvalid': '数量必须是 1 到 10 的整数。',
      'createDialog.nameInvalid': '名称只能包含小写字母、数字和连字符，且以字母开头。',
      'createDialog.noProviders': '模型目录暂不可用；仍可跟随父 Agent 创建。',
      'createDialog.partial': '已创建 {created}/{expected} 个子 Agent；第 {index} 个失败：{message}。请检查新卡片后再决定是否重试。',
      'workspace.label': '工作区',
      'workspace.aria': '选择工作区',
      'workspace.all': '全部工作区',
      'workspace.new': '新建工作区',
      'workspace.newTitle': '选择已有目录、新建目录并注册为一个 DSH 工作区',
      'workspace.startSession': '在此新建对话',
      'workspace.startSessionTitle': '在当前选中的工作区新建一个对话，不离开 Viewflow',
      'workspace.dialogTitle': '新建工作区',
      'workspace.dialogSub': '指定已有目录，或新建一个目录。新工作区注册后会立即创建第一个对话，并在这里显示它的根 Agent 卡片。',
      'workspace.path': '工作区目录',
      'workspace.pathPlaceholder': '例如 D:\\projects\\my-app 或 ~/projects/my-app',
      'workspace.pathHint': '必须是绝对路径（支持 ~ 展开）；目录可已存在，或按勾选新建。',
      'workspace.pickDirectory': '选择目录…',
      'workspace.title': '显示名称（可选）',
      'workspace.titlePlaceholder': '留空则使用 DSH 默认名称',
      'workspace.createDirectory': '目录不存在时递归新建',
      'workspace.warning': '这里创建/注册工作区后会自动创建第一个对话并载入其根 Agent 卡片，不会跳转到 DSH 的其他界面。',
      'workspace.sessionCreated': '已新建对话，正在载入 Agent 卡片…',
      'workspace.sessionCreateFailed': '新建对话失败：{message}',
      'workspace.sessionCreateEmpty': '新建对话没有返回会话 id。',
      'workspace.creating': '正在创建…',
      'workspace.create': '创建并选择',
      'workspace.pathRequired': '请填写工作区目录。',
      'automation.openShort': '自动化任务 / 模板',
      'automation.openTitle': '工作流蓝图模板与自动化调度',
      'automation.title': '模板与自动化',
      'automation.subtitle': '当前根会话：{root}。运行模板会创建真实子 Agent 并消耗 Token。',
      'automation.templatesTab': '蓝图模板',
      'automation.schedulesTab': '自动化任务（{count}）',
      'automation.loading': '正在加载…',
      'automation.noTemplates': '还没有模板。',
      'automation.builtin': '内置',
      'automation.templateMeta': '{count} 个子 Agent 待创建',
      'automation.run': '使用此模板',
      'automation.runNow': '运行模板',
      'automation.running': '正在运行…',
      'automation.runDone': '模板「{name}」已运行，创建 {count} 个子 Agent。',
      'automation.goal': '本次目标',
      'automation.goalHint': '会替换模板任务中的 {goal}；留空时，含占位符的模板会报错。',
      'automation.goalRequired': '该模板任务包含 {goal} 占位符，请先填写本次目标。',
      'automation.scheduleThis': '设为自动化',
      'automation.createTitle': '设置定期 / 不定期执行',
      'automation.createHint': '选择模板和目标，再设置单次、固定间隔、每日或 Cron 执行频率。也可以从模板卡片直接点“设为自动化”。',
      'automation.editTitle': '编辑自动化任务',
      'automation.editHint': '可直接修改模板、本次目标、名称和频率；保存后不需要删除重建。',
      'automation.editTask': '编辑任务',
      'automation.editTargetNote': '投递目标在创建后保持不变（当前根会话或新建会话的位置），本次只修改模板、目标、名称和频率。',
      'automation.editTargetHint': '当前投递目标会保持不变；只有在下方修改执行位置后才会更新它（当前根会话 / 首次新建后复用 / 每次新建）。',
      'automation.keepTiming': '保持原频率（不修改）',
      'automation.keepTimingHint': '当前频率类型不在下方编辑器中；可直接修改目标或名称，频率保持不变。',
      'automation.timeZone': '时区',
      'automation.timeZoneHint': '每日 / Cron 频率使用的 IANA 时区，例如 Asia/Shanghai 或 UTC。',
      'automation.previewButton': '预览下次执行',
      'automation.previewFive': '预览未来 5 次',
      'automation.select': '选择',
      'automation.selectAll': '全选任务',
      'automation.batchPause': '暂停选中',
      'automation.batchResume': '恢复选中',
      'automation.batchRunDirect': '直接运行选中',
      'automation.batchDelete': '删除选中',
      'automation.batchDeleteConfirm': '删除选中的 {count} 个自动化任务？',
      'automation.batchDone': '已对 {count} 个任务执行操作。',
      'automation.batchPartial': '已完成 {done}/{total} 个；失败：{errors}',
      'automation.previewNext': '下次执行预览：{time}',
      'automation.previewFallback': '下一次执行时间将由 DSH 调度器在保存后计算。',
      'automation.previewInvalid': '请先填写有效的执行时间。',
      'automation.lastRunRunning': '模板正在直接执行…',
      'automation.lastRunOk': '上次模板执行成功，创建 {count} 个子 Agent · {time}',
      'automation.lastRunFailed': '上次模板执行失败：{error} · {time}',
      'automation.lastRunWarn': '执行警告：{warnings}',
      'automation.runHistory': '运行历史（{count} 次）',
      'automation.runHistoryStatus.ok': '成功',
      'automation.runHistoryStatus.failed': '失败',
      'automation.runTrigger.manual': '手动重试',
      'automation.runTrigger.schedule': '调度',
      'automation.runHistoryCreated': '创建 {count} 个',
      'automation.runDirectNow': '立即直接运行',
      'automation.retryDirect': '立即重试',
      'automation.directRunHint': '不经过 DSH 调度投递，立即直接执行该任务的模板（失败后可一键重试）。',
      'automation.directRunStarted': '已启动直接执行：{title}。',
      'guardrails.open': '费用护栏',
      'guardrails.openTitle': '设置费用、Token 与并发护栏',
      'guardrails.title': '费用与运行护栏',
      'guardrails.subtitle': '限制整个根会话及其 Agent 的估算费用、Token 和并发数量。警告会显示在卡片上；超过预算/Token 可选择自动暂停或彻底停止。',
      'guardrails.budgetCny': '根会话预算上限（¥）',
      'guardrails.budgetHint': '按根 Agent 的子树合计估算费用；留空表示不限制。',
      'guardrails.maxAgents': 'Agent 总数上限',
      'guardrails.maxAgentsHint': '包括根 Agent；创建或运行模板超过上限时拒绝。',
      'guardrails.maxRunning': '最大同时运行 Agent 数',
      'guardrails.maxRunningHint': '新建/运行模板前检查；超过上限时拒绝创建。',
      'guardrails.maxTokensPerAgent': '单 Agent Token 上限',
      'guardrails.maxTokensHint': '按该 Agent 的自身+后代 Token 合计；超过时按下方的动作处理。',
      'guardrails.onExceed': '超过预算或 Token 上限时',
      'guardrails.onWarn': '只警告（不自动操作）',
      'guardrails.onPause': '自动暂停（保留待处理输入）',
      'guardrails.onStop': '自动彻底停止（清空待处理输入）',
      'guardrails.onExceedHint': '只对运行中的 Agent 自动执行；已经有暂停标记的 Agent 不会重复触发。',
      'guardrails.warning': '护栏检查随图谱刷新异步执行，不是即时硬性中断；自动操作会记录在下方。',
      'guardrails.saved': '护栏已保存。',
      'guardrails.save': '保存护栏',
      'guardrails.saving': '正在保存…',
      'guardrails.invalid': '{field} 需要是非负数字（或留空）。',
      'guardrails.eventsTitle': '最近护栏操作',
      'guardrails.kind.budget': '预算',
      'guardrails.kind.tokens': 'Token',
      'guardrails.action.pause': '自动暂停',
      'guardrails.action.stop': '自动停止',
      'guardrails.action.failed': '自动操作失败',
      'budget.cardChip': '预算 {pct}%',
      'budget.cardTitle': '预算：已用 {used} / 上限 {limit}',
      'search.placeholder': '搜索 Agent：名称、任务、目标、模型或状态',
      'search.shortPlaceholder': '搜索 Agent…',
      'workflow.menu': '运行',
      'workflow.menuTitle': '工作流控制菜单：暂停全部 / 继续全部 / 停止全部',
      'automation.openMenuShort': '模板',
      'menu.more': '更多',
      'menu.moreTitle': '更多操作：护栏、统计、审计、撤销、重做与工作区',
      'menu.moreTitleConversation': '更多操作：护栏、统计、审计、撤销与重做',
      'search.count': '找到 {count} 个 Agent（最多显示 12 个）',
      'audit.title': '操作审计日志',
      'audit.subtitle': '记录最近的元数据修改、控制操作和调度执行；撤销/重做仅还原节点标注、连线和护栏设置。',
      'audit.empty': '还没有审计记录。',
      'audit.undo': '撤销',
      'audit.redo': '重做',
      'audit.undoTitle': '撤销最近一次元数据修改',
      'audit.redoTitle': '重做最近一次被撤销的元数据修改',
      'audit.open': '审计',
      'audit.openTitle': '查看操作审计日志',
      'audit.undone': '已撤销最近一次元数据修改。',
      'audit.redone': '已重做。',
      'workflow.pauseAll': '暂停全部',
      'workflow.pauseAllTitle': '暂停所有可继续的运行中 Agent（保留待处理输入并启用门控）',
      'workflow.resumeAll': '继续全部',
      'workflow.resumeAllTitle': '向所有已暂停的 Agent 发送继续执行指令',
      'workflow.resumeRoot': '继续根',
      'workflow.resumeRootTitle': '只继续根 Agent，仍暂停的子 Agent 保持暂停',
      'workflow.stopAll': '停止全部',
      'workflow.stopAllTitle': '彻底停止所有运行中/已暂停的 Agent（清空待处理输入，不隐藏卡片）',
      'workflow.stopConfirm': '停止整个工作流？将中断所有运行中的 Agent 并清空排队输入（不隐藏卡片）。',
      'workflow.working': '处理中…',
      'workflow.pause_workflowNotice': '已暂停 {count} 个 Agent。',
      'workflow.resume_workflowNotice': '已继续 {count} 个 Agent。',
      'workflow.stop_workflowNotice': '已停止 {count} 个 Agent。',
      'workflow.failedNotice': '其中 {count} 个失败。',
      'preflight.title': '运行前预检',
      'preflight.summary': '将创建 {count} 个子 Agent（当前工作流共 {total} 个 Agent）。',
      'preflight.models': '指定模型：{models}',
      'preflight.defaultModel': '未指定模型：子 Agent 将跟随父 Agent / DSH 默认模型。',
      'preflight.budget': '费用保护：模板/根会话预算上限 ¥{amount}。',
      'preflight.noBudget': '未设置模板或根会话预算上限；将按实际 Token 计费。',
      'preflight.maxAgentsBlocked': '超过 Agent 总数上限：当前 {current} 个 + 本次 {add} 个 > 上限 {limit} 个。',
      'preflight.variablesMissing': '模板变量 {name} 尚未填写。',
      'preflight.confirmLabel': '我已确认将创建 {count} 个子 Agent，并了解会产生模型费用',
      'preflight.confirmRequired': '批量创建或带模板预算的运行需要先勾选“运行前确认”。',
      'stats.open': '统计',
      'stats.openTitle': '查看费用与运行统计',
      'stats.title': '费用与运行统计',
      'stats.subtitle': '按当前图谱的估算数据汇总：自身/子树、模型、轮次和缓存命中率。',
      'stats.tokens': 'Token 合计',
      'stats.cost': '估算费用（¥）',
      'stats.agents': 'Agent 数',
      'stats.turns': '总轮次',
      'stats.cacheHit': '缓存命中率',
      'stats.avgTurnCost': '平均每轮费用',
      'stats.topAgents': '最贵 Agents（按子树费用）',
      'stats.byModel': '按模型分组',
      'stats.note': '费用来自 models.dev 估算与汇率快照；不完整或未知模型会偏低估，不等于最终账单。导出为浏览器下载。',
      'stats.exportCsv': '导出 CSV',
      'stats.exportJson': '导出 JSON',
      'stats.exportMarkdown': '导出 Markdown',
      'stats.exportBlueprint': '导出蓝图 JSON',
      'stats.unknownModel': '未指定模型',
      'shortcut.hint': '快捷键：/ 搜索 · E 编辑选中 Agent · Space 暂停/继续 · R 重新开始 · X 彻底停止 · Esc 清除搜索',
      'automation.activateOnSave': '保存后恢复/启用调度（清除暂停或已结束状态）',
      'automation.cancelEdit': '取消编辑',
      'automation.saveEdit': '保存修改',
      'automation.scheduleUpdated': '已更新自动化任务并保存：{name}。',
      'automation.goalPlaceholder': '例如：为登录流程补充限流与审计日志',
      'automation.runWarning': '会立即启动真实子 Agent 并发送任务，消耗 Token 和费用。',
      'automation.error': '操作失败：{message}',
      'automation.nameRequired': '请填写模板名称。',
      'automation.saved': '已保存模板「{name}」。',
      'automation.saveCurrent': '把当前蓝图保存为模板',
      'automation.saveClose': '收起保存表单',
      'automation.saveTemplate': '保存模板',
      'automation.saving': '正在保存…',
      'automation.saveHint': '模板会保存当前可见的 Agent 树、任务、模型、目标/要求/约束与手动连线；运行时创建一组新的子 Agent。',
      'automation.templateName': '模板名称',
      'automation.templateNamePlaceholder': '例如：发布前审查流程',
      'automation.templateDescription': '模板说明（可选）',
      'automation.deleteTemplate': '删除模板',
      'automation.deleteTemplateConfirm': '删除模板「{name}」？已经创建的 Agent 不会受影响。',
      'automation.templateDeleted': '已删除模板「{name}」。',
      'automation.cloneEdit': '复制并编辑',
      'automation.editTemplate': '编辑模板',
      'automation.exportTemplate': '导出 JSON',
      'automation.importOpen': '导入模板 JSON',
      'automation.importClose': '收起导入',
      'automation.importHint': '粘贴一个模板 JSON，或模板数组 / {templates:[...]}；导入会生成新的 id，重名自动加后缀。',
      'automation.importPlaceholder': '{"name":"…","agents":[…]}',
      'automation.importButton': '导入 JSON',
      'automation.importing': '正在导入…',
      'automation.importInvalid': 'JSON 无效：{message}',
      'automation.imported': '已导入 {count} 个模板。',
      'automation.importedWithWarnings': '已导入 {count} 个模板，但部分条目被跳过：{warnings}',
      'automation.templateUpdated': '模板已更新：{name}',
      'automation.templateBudget': '预算上限 ¥{amount}',
      'automation.templateVariables': '变量：{vars}',
      'automation.searchPlaceholder': '搜索模板名称、说明或模型…',
      'automation.filterAll': '全部',
      'automation.filterBuiltin': '内置',
      'automation.filterMine': '我的',
      'automation.noMatches': '没有匹配的模板。',
      'automation.templateMetaModels': '模型：{models}',
      'automation.templateUpdatedAt': '更新：{time}',
      'automation.templateRefs': '自动化引用：{count}',
      'automation.exportAll': '导出全部模板',
      'automation.saveSummary': '将保存当前可见蓝图中的 {agents} 个子 Agent，跳过 {external} 个外部 Agent；根 Agent 只保存任务与条目。',
      'automation.goalUnused': '此模板不使用 {goal}；本次目标不会改变模板任务。',
      'automation.runBlocked': '请先处理运行前预检中的问题。',
      'automation.importFile': '从文件选择',
      'automation.dagMode': '按依赖顺序执行（DAG）',
      'automation.dagRetries': '失败重试次数',
      'automation.dagTimeout': '每步超时（秒，0=不限）',
      'automation.dagApproval': '每步就绪后等待人工确认',
      'automation.dagStarted': '已启动 DAG 模板「{name}」，共 {count} 个步骤。',
      'automation.dagRunsTitle': 'DAG 运行记录',
      'automation.dagEmpty': '还没有 DAG 运行记录。勾选“按依赖顺序执行（DAG）”后运行模板可在这里查看进度。',
      'automation.dagRunTime': '开始：{time}',
      'automation.dagStatus.running': '运行中',
      'automation.dagStatus.succeeded': '完成',
      'automation.dagStatus.failed': '失败',
      'automation.dagStep.pending': '等待',
      'automation.dagStep.running': '运行中',
      'automation.dagStep.succeeded': '完成',
      'automation.dagStep.failed': '失败',
      'automation.dagStep.waiting_approval': '等待人工确认',
      'automation.dagStep.skipped': '已跳过',
      'automation.dagAttempts': '尝试 {count} 次',
      'automation.dagApprove': '批准',
      'automation.dagApproved': '已批准，继续执行。',
      'automation.dagSkip': '跳过此步',
      'automation.dagSkipped': '已跳过该步骤，继续执行。',
      'templateEditor.title': '编辑蓝图模板',
      'templateEditor.subtitle': '正在编辑「{name}」；保存后会覆盖当前用户模板。',
      'templateEditor.name': '模板名称',
      'templateEditor.description': '模板说明',
      'templateEditor.goalHint': '本次目标输入提示',
      'templateEditor.variables': '模板变量（逗号分隔）',
      'templateEditor.variablesHint': '例如 repo, branch。任务里使用 {repo} 这样的占位符；运行时需要为每个变量填写值。',
      'templateEditor.variablesDetected': '已自动检测到占位符：{vars}（已加入上面的变量列表；{goal} 是内置目标占位符，不计入）。',
      'templateEditor.validationTitle': '模板校验提示（{count}）',
      'templateEditor.warnDuplicateKey': 'Agent key 重复：{vars}',
      'templateEditor.warnMissingTask': '缺少任务：{vars}',
      'templateEditor.warnMissingParent': '父节点不存在：{vars}',
      'templateEditor.warnIncompleteModel': '模型 provider 与 model 需要同时填写：{vars}',
      'templateEditor.warnUnavailableModel': '模型在当前模型目录中不可用：{vars}',
      'templateEditor.warnInvalidVariables': '变量名无效（字母开头，仅字母、数字、下划线）：{vars}',
      'templateEditor.warnTooManyVariables': '声明了超过 10 个变量，请删减后再保存。',
      'templateEditor.warnUnusedVariables': '变量未在任务或条目中使用：{vars}',
      'templateEditor.historyTitle': '历史版本（{count}）',
      'templateEditor.historyLoading': '正在加载历史版本…',
      'templateEditor.historyEmpty': '还没有历史版本。每次保存修改后，上一版会保留在这里。',
      'templateEditor.restoreVersion': '恢复此版本',
      'templateEditor.restoreConfirm': '确定恢复 {time} 的版本吗？当前内容会作为历史版本保留。',
      'templateEditor.showDiff': '查看差异',
      'templateEditor.hideDiff': '收起差异',
      'templateEditor.diffTitle': '版本差异',
      'templateEditor.diffNone': '与当前草稿相同。',
      'templateEditor.budgetCny': '模板预算上限（¥，可选）',
      'templateEditor.rootTitle': '根 Agent',
      'templateEditor.rootTask': '根 Agent 任务',
      'templateEditor.goals': '目标（每行一条）',
      'templateEditor.requirements': '要求（每行一条）',
      'templateEditor.boundaries': '边界约束（每行一条）',
      'templateEditor.agentsTitle': '子 Agent 定义',
      'templateEditor.agentName': '名称（可选；小写字母/数字/连字符）',
      'templateEditor.agentParent': '父节点',
      'templateEditor.parentRoot': '根 Agent',
      'templateEditor.agentTask': '任务',
      'templateEditor.agentProvider': '模型提供方（可选）',
      'templateEditor.agentModel': '模型 ID（可选）',
      'templateEditor.agentChildLimit': '子 Agent 配额',
      'templateEditor.addAgent': '添加 Agent',
      'templateEditor.removeAgent': '移除 Agent',
      'templateEditor.edges': '手动连线（每行 from -> to）',
      'templateEditor.edgesHint': '例如 root -> agent-1；使用 Agent 的 key 或 root。',
      'templateEditor.save': '保存模板',
      'templateEditor.nameRequired': '模板名称不能为空。',
      'templateEditor.agentKeyRequired': 'Agent key 必须唯一且非空。',
      'templateEditor.agentTaskRequired': 'Agent {key} 的任务不能为空。',
      'templateEditor.parentInvalid': 'Agent {key} 的父节点不存在。',
      'templateEditor.edgesInvalid': '连线格式应为 from -> to。',
      'templateEditor.budgetInvalid': '模板预算必须是非负数字或留空。',
      'templateEditor.agentReasoningEffort': '推理强度（可选）',
      'templateEditor.validationHint': '红色问题会阻止保存；灰色提示只供参考。',
      'templateEditor.warnInvalidEfforts': '推理强度不在当前模型的可选等级中：{vars}',
      'templateEditor.unsavedConfirm': '模板还有未保存的修改，确定关闭吗？',
      'automation.templateRequired': '请先选择模板。',
      'automation.scheduleCreated': '已创建自动化任务：{name}。',
      'automation.deleteScheduleConfirm': '删除自动化任务「{title}」？已经创建或正在运行的 Agent 不会停止。',
      'automation.scheduleRunDone': '已触发自动化任务「{title}」立即执行；交付后由根 Agent 调用模板。',
      'automation.schedulePaused': '已暂停自动化任务「{title}」。',
      'automation.scheduleResumed': '已恢复自动化任务「{title}」。',
      'automation.scheduleDeleted': '已删除自动化任务「{title}」。',
      'automation.scheduleUnavailable': 'DSH 自动化调度服务当前不可用，无法创建或运行定时任务。',
      'automation.template': '工作流蓝图模板',
      'automation.scheduleTitle': '任务名称（可选）',
      'automation.scheduleTitlePlaceholder': '留空使用模板名称',
      'automation.target': '执行位置',
      'automation.targetSession': '当前根会话（重复投递到同一会话）',
      'automation.targetNewOnce': '首次触发时新建会话，之后复用',
      'automation.targetNew': '每次触发都新建会话',
      'automation.targetDirectory': '新会话的工作区目录',
      'automation.targetDefaultDir': 'Host 默认项目目录',
      'automation.timing': '执行频率',
      'automation.once': '单次（指定日期时间）',
      'automation.every': '固定间隔（至少 1 分钟）',
      'automation.dailyMode': '每天固定时间',
      'automation.cronMode': 'Cron 表达式（高级/不定期）',
      'automation.at': '执行时间',
      'automation.atHint': '按当前浏览器时区解释；必须是未来时间。',
      'automation.atRequired': '请选择未来的执行时间。',
      'automation.everyValue': '每隔',
      'automation.everyUnit': '单位',
      'automation.unitMinute': '分钟',
      'automation.unitHour': '小时',
      'automation.unitDay': '天',
      'automation.everyHint': '固定间隔至少 60 秒；从创建/保存时开始计算。',
      'automation.everyInvalid': '间隔至少为 1 分钟。',
      'automation.everySeconds': '每 {seconds} 秒执行',
      'automation.daily': '每天执行时间',
      'automation.dailyHint': '按当前浏览器的时区执行。',
      'automation.dailyRequired': '请选择每天执行时间。',
      'automation.cron': 'Cron 表达式',
      'automation.cronHint': '五段式：分 时 日 月 周，例如 0 9 * * 1-5；按当前浏览器时区解释。',
      'automation.cronRequired': '请填写 Cron 表达式。',
      'automation.createSchedule': '创建自动化任务',
      'automation.creating': '正在创建…',
      'automation.scheduleWarning': '自动化任务只负责调度：触发时 DSH 会把提示发给目标会话，根 Agent 需要调用 viewflow 的 run_template。若目标会话或调度被暂停、不可用，本次触发可能失败。',
      'automation.noSchedules': '还没有由 Viewflow 创建的自动化任务。',
      'automation.next': '下次：{time}',
      'automation.lastOccurrence': '最后一次：{time}',
      'automation.lastDelivery': '上次投递：{time}',
      'automation.pause': '暂停调度',
      'automation.resume': '恢复调度',
      'automation.deleteSchedule': '删除任务',
      'automation.status.active': '进行中',
      'automation.status.paused': '已暂停',
      'automation.status.ended': '已结束',
      'automation.kind.at': '单次',
      'automation.kind.after': '延迟一次',
      'automation.kind.every': '固定间隔',
      'automation.kind.daily': '每天',
      'automation.kind.weekly': '每周',
      'automation.kind.cron': 'Cron',
      'automation.kind.rrule': 'RRULE',
    };
    const en = {
      'nav.title': 'Workflow blueprint',
      'app.title': 'Viewflow',
      'app.subtitle': 'Agent workflow blueprint',
      'action.refresh': 'Refresh',
      'action.retry': 'Retry',
      'action.close': 'Close',
      'action.openSession': 'Open session',
      'action.fit': 'Fit width',
      'action.zoomIn': 'Zoom in',
      'action.zoomOut': 'Zoom out',
      'zoom.group': 'Canvas zoom',
      'root.label': 'Workflow root',
      'root.none': 'No session selected',
      'root.placeholder': 'Choose a session…',
      'root.aria': 'Choose workflow root session',
      'root.untitled': 'Untitled session',
      'root.agents': '{count} agents',
      'root.empty': 'No sessions yet',
      'error.title': 'Could not load',
      'error.roots': 'Could not read the session list',
      'error.graph': 'Could not read the workflow graph',
      'error.transcript': 'Could not read the conversation progress',
      'error.action': 'Action failed',
      'error.noSession': 'No session is selected for this view. Choose a session in the sidebar and open Viewflow again.',
      'loading.graph': 'Reading the Agent graph…',
      'loading.transcript': 'Reading conversation progress…',
      'empty.noRoots.title': 'Nothing to show yet',
      'empty.noRoots.body': 'Open a session and start working. Viewflow will show that session and its subagents here.',
      'empty.noChildren': 'No subagents yet. The lead Agent can plan cards with the viewflow tool, or delegate work with subagent / workflow.',
      'empty.transcript': 'This Agent has no conversation to show yet.',
      'empty.transcript.external': 'External agents have no local session log, so their conversation cannot be shown.',
      'empty.items': 'Nothing added yet.',
      'stats.agents': 'Agents',
      'stats.running': 'Running',
      'stats.done': 'Done',
      'stats.workflows': 'Workflows',
      'stats.avgProgress': 'Avg. progress',
      'stats.notAvailable': '—',
      'runs.title': 'Workflow runs',
      'runs.members': '{done}/{total} members done',
      'runs.more': '{count} older runs not shown',
      'run.status.running': 'Running',
      'run.status.completed': 'Completed',
      'run.status.failed': 'Failed',
      'run.status.cancelled': 'Cancelled',
      'run.status.interrupted': 'Interrupted',
      'run.status.unknown': 'Unknown',
      'card.role.lead': 'Lead',
      'card.role.workflow': 'Workflow member',
      'card.role.subagent': 'Subagent',
      'card.current': 'This session',
      'card.external': 'External agent',
      'card.taskLabel': 'Task',
      'card.noTask': 'No task assigned yet',
      'card.noModel': 'Not recorded',
      'card.modelLabel': 'Model',
      'card.progressLabel': 'Progress',
      'card.messages': '{count} messages',
      'card.openHint': 'Open progress',
      'card.quickEditShort': 'Edit',
      'card.quickEditTitle': 'Edit name, task and model',
      'card.editIntro': 'Edit the name, task and model directly on this card; goals, requirements and boundaries can live in the task text. Structured items are managed in the collapsed section of Task settings in the detail drawer.',
      'card.nameLabel': 'Agent name',
      'card.namePlaceholder': 'Card display name (leave empty to restore the automatic name)',
      'card.nameHint': 'Only changes the Viewflow card display name, not the DSH session title or runtime identity.',
      'card.nameTaken': 'Another Agent in this blueprint already uses the name {name}',
      'card.renameHint': 'Double-click to rename, or select the card and press F2',
      'card.editSaved': 'Name, task/model changes saved.',
      'card.editNoChanges': 'No task or model changes to save.',
      'card.editDiscardConfirm': 'There are unsaved task or model drafts. Close card editing anyway?',
      'card.editClose': 'Close editor',
      'card.editApply': 'Save name, task and model',
      'card.editRemove': 'Remove',
      'card.editRemoveConfirm': 'Remove "{text}"?',
      'instruction.synced': 'Synced the latest task settings to {name}’s conversation.',
      'instruction.syncFailed': 'Changes saved, but could not sync to {name}’s conversation: {error}',
      'card.aria': 'Open tasks and progress for {name}',
      'card.drag': 'Drag anywhere on the card to reposition it (the left grip also works)',
      'card.chat': 'Chat',
      'card.chatTitle': 'Chat with this Agent',
      'card.chatLoading': 'Loading conversation…',
      'card.chatEmpty': 'No messages yet — send one to start.',
      'card.chatPlaceholder': 'Type a message. Enter sends, Shift+Enter inserts a newline',
      'card.chatSend': 'Send',
      'card.chatSending': 'Sending…',
      'card.chatRole.user': 'You',
      'card.chatRole.assistant': 'Agent',
      'card.chatRole.agent': 'Agent',
      'card.chatResultsOnly': 'Results only',
      'card.chatResizeHint': 'Drag the window edge or bottom-right corner to resize the chat window',
      'card.chatPinnedLabel': 'Keep open',
      'card.chatPinnedTitle': 'When checked, clicking or scrolling outside the chat window will not close it. Uncheck to restore auto-close.',
      'card.copyMessage': 'Copy message',
      'card.copy': 'Copy',
      'card.copied': 'Copied',
      'card.copyFailed': 'Could not copy the message.',
      'card.lastReply': 'Last reply',
      'card.unreadCount': '{count} unread',
      'card.loadEarlier': 'Load {count} earlier',
      'card.transcriptTruncated': 'Only the latest {total} records were loaded; older history is outside this query.',
      'card.resendLast': 'Resend previous message',
      'card.resendLastHint': 'Send the previous user message to this Agent again.',
      'card.stopReply': 'Stop this reply',
      'card.stopReplyHint': 'Pause the current reply. Use the card’s resume control to continue afterward.',
      'layout.horizontal': 'Horizontal',
      'layout.vertical': 'Vertical',
      'layout.arranged': 'Arranged the tree positions and saved them.',
      'layout.arranging': 'Arranging…',
      'layout.horizontalTitle': 'Arrange all Agent cards as a left-to-right tree',
      'layout.verticalTitle': 'Arrange all Agent cards as a top-to-bottom tree',
      'layout.subtreeHorizontal': 'Arrange subtree horizontally',
      'layout.subtreeVertical': 'Arrange subtree vertically',
      'layout.arrangedSubtree': 'Arranged the subtree under {name} and saved its positions.',
      'snap.label': 'Snap to grid',
      'snap.title': 'Snap dragged cards to the 22px grid; click again to turn off',
      'batch.group': 'Arrange selected cards',
      'batch.hint': 'Ctrl/Cmd + click to multi-select; Shift + drag empty canvas to marquee-select; drag any selected card to move the whole selection.',
      'batch.selected': '{count} selected',
      'batch.clear': 'Clear selection',
      'batch.align-left': 'Align left',
      'batch.align-right': 'Align right',
      'batch.align-center-x': 'Center horizontally',
      'batch.align-top': 'Align top',
      'batch.align-bottom': 'Align bottom',
      'batch.align-center-y': 'Center vertically',
      'batch.distribute-x': 'Distribute horizontally',
      'batch.distribute-y': 'Distribute vertically',
      'batch.aligned': 'Aligned the positions of {count} cards.',
      'batch.distributed': 'Distributed the positions of {count} cards.',
      'batch.done': 'Updated positions of {count} cards.',
      'menu.card': 'Card actions',
      'clipboard.copy': 'Copy card setup',
      'clipboard.copyTree': 'Copy entire subtree',
      'clipboard.templateChild': 'Create child from this card…',
      'clipboard.pasteChild': 'Paste as child Agent',
      'clipboard.pasteSibling': 'Paste as sibling Agent',
      'clipboard.copied': 'Copied the setup of {name}',
      'clipboard.copiedTree': 'Copied the subtree of {name} ({count} cards)',
      'clipboard.copyName': '{name} copy',
      'clipboard.pasted': 'Created copy: {name}',
      'clipboard.copyMetaFailed': 'The copy Agent was created, but its extra setup could not be copied: {message}',
      'clipboard.has': 'Clipboard: {name}',
      'clipboard.hasTree': 'Clipboard: {name} subtree ({count} cards)',
      'clipboard.empty': 'Clipboard is empty',
      'clipboard.clear': 'Clear clipboard',
      'clipboard.pastedTree': 'Created {count} copies: {name}',
      'clipboard.treeCopyFailed': 'Some copies were created, but copying the subtree failed: {message}',
      'clipboard.childCreateEmpty': 'Creating a copied child Agent returned no session id.',
      'clipboard.defaultTask': 'Continue the same work as “{name}”.',
      'card.chip.goal': 'Goals {count}',
      'card.chip.requirement': 'Reqs {count}',
      'card.chip.boundary': 'Limits {count}',
      'card.todoSummary': 'Todo {done}/{total}',
      'status.running': 'Running',
      'status.idle': 'Idle',
      'status.done': 'Done',
      'status.error': 'Error',
      'status.cancelled': 'Cancelled',
      'status.waiting': 'Waiting',
      'task.author.user': 'Set by you',
      'task.author.agent': 'Assigned by an Agent',
      'task.source.conversation': 'From conversation',
      'task.source.workflow': 'From workflow',
      'task.source.none': 'Unassigned',
      'progress.pending': 'In progress',
      'progress.source.manual': 'Manual',
      'progress.source.todos': 'From todo list',
      'progress.source.status': 'From status',
      'progress.source.none': 'No data yet',
      'drawer.title': 'Agent progress',
      'drawer.close': 'Close details',
      'drawer.tabs.progress': 'Conversation progress',
      'drawer.tabs.settings': 'Task settings',
      'drawer.summary.model': 'Model',
      'drawer.messagesLabel': 'Messages',
      'drawer.modelUnknown': 'Not recorded',
      'transcript.truncated': 'Showing the latest {shown} of {total} entries.',
      'transcript.role.user': 'User',
      'transcript.role.agent': 'Agent message',
      'transcript.role.assistant': 'Assistant',
      'transcript.role.tool': 'Tool',
      'transcript.role.toolResult': 'Tool result',
      'transcript.role.notice': 'Notice',
      'transcript.toolResult': 'View result',
      'transcript.error': 'Tool failed',
      'checklist.title': 'Todo list',
      'checklist.summary': '{done}/{total} done',
      'settings.task.title': 'Assigned task',
      'settings.task.hint': 'Set by the lead Agent or by you. Leave it empty to use the first task description from the conversation. Goals, requirements and boundaries can be written directly inside the task.',
      'settings.task.placeholder': 'Describe what this Agent is responsible for…',
      'settings.task.save': 'Save task',
      'settings.progress.title': 'Completion progress',
      'settings.progress.auto': 'Automatic (prefer the todo list, then fall back to status)',
      'settings.progress.manualValue': 'Manual progress: {value}%',
      'settings.progress.currentAuto': 'Current automatic result: {value}',
      'settings.progress.save': 'Save progress',
      'settings.model.title': 'Model',
      'settings.model.current': 'Currently using',
      'settings.model.cheaperAdvice': 'Cheaper options estimated from current own usage: {models} (base rates, no peak multiplier)',
      'settings.model.provider': 'Provider',
      'settings.model.model': 'Model',
      'settings.model.apply': 'Apply model',
      'settings.model.loading': 'Reading available models…',
      'settings.model.hintDefaultEffort': 'Leave reasoning effort empty to follow the model default; you can select any effort the model supports.',
      'settings.model.effort': 'Reasoning effort',
      'settings.model.effortUnsupported': 'This model exposes no reasoning-effort options',
      'settings.model.effortDefaultWith': 'Follow model default ({effort})',
      'settings.model.effortDefault': 'Follow model default',
      'settings.model.effortHint': 'Choose a reasoning effort level; “Follow model default” leaves the model default untouched.',
      'settings.model.unavailable': 'This Agent has no live local session, so its model cannot be switched here.',
      'settings.model.notContinuable': 'This historical subagent is not resumable, so its model cannot be switched here.',
      'settings.model.noProviders': 'No model providers are available.',
      'settings.model.noAvailable': 'No model catalogs are currently available to choose from.',
      'settings.model.saved': 'Model switched. It takes effect on the next step.',
      'settings.model.partial': 'Model catalogs could not be read for: {detail}',
      'settings.items.goal.title': 'Goals',
      'settings.items.goal.hint': 'Outcomes to reach or questions to answer.',
      'settings.items.goal.placeholder': 'Add a goal…',
      'settings.items.requirement.title': 'Requirements',
      'settings.items.requirement.hint': 'Requirements on approach, quality or delivery.',
      'settings.items.requirement.placeholder': 'Add a requirement…',
      'settings.items.boundary.title': 'Boundaries',
      'settings.items.boundary.hint': 'Scope, prohibitions or risk limits that must not be crossed.',
      'settings.items.boundary.placeholder': 'Add a boundary…',
      'settings.items.add': 'Add',
      'settings.items.remove': 'Remove: {text}',
      'settings.items.confirmRemove': 'Remove this item?\n{text}',
      'settings.items.by.user': 'You',
      'settings.items.by.agent': 'Agent',
      'settings.items.count': '{count}/{max}',
      'settings.items.groupTitle': 'Structured supplementary items ({count})',
      'settings.items.groupHint': 'Collapsed by default. Normally write goals, requirements and boundaries directly in the task; itemized metadata remains here for parent Agents, templates and older workflows.',
      'settings.note': 'The lead Agent updates the same data through the viewflow tool. Task, goal, requirement and boundary changes are synced to this Agent conversation in a batch; save pending edits before closing.',
      'settings.syncQueued': 'Saved. Syncing the latest task settings to the conversation…',
      'settings.syncDone': 'The latest task settings were synced to the conversation.',
      'settings.syncFailed': 'Saved, but syncing to the conversation failed: {message}',
      'settings.syncRetry': 'Retry sync',
      'settings.conflictTitle': 'Settings were just updated',
      'settings.conflictBody': 'These task settings were updated by the lead Agent or another operation. Load the latest version or overwrite it with your draft.',
      'settings.conflictReload': 'Load latest',
      'settings.conflictOverwrite': 'Overwrite with my draft',
      'settings.progress.invalid': 'Enter an integer from 0 to 100.',
      'settings.items.edit': 'Edit',
      'settings.items.editSave': 'Save',
      'settings.items.editCancel': 'Cancel',
      'confirm.title': 'Unsaved changes',
      'confirm.body': 'There are unsaved edits in this Agent\'s task settings. Discard them?',
      'confirm.keep': 'Keep editing',
      'confirm.discard': 'Discard and close',
      'checklist.status.done': 'Done: ',
      'checklist.status.doing': 'In progress: ',
      'checklist.status.todo': 'To do: ',
      'card.externalHint': 'External agent · No local log',
      'error.openSessionUnavailable': 'Session navigation is unavailable on this page, so that session cannot be opened.',
      'messages.saved': 'Saved',
      'messages.saving': 'Saving…',
      'warnings.title': 'Some branches could not be read',
      'legend.tip': 'Click a card for progress. Drag its top-left grip to rearrange; scroll over the viewport to zoom, and drag empty canvas to pan.',
      'action.adding': 'Adding…',
      'action.applying': 'Switching…',
      'status.paused': 'Interrupted',
      'usage.tokensShort': 'tok',
      'usage.tokensLabel': 'Tokens',
      'usage.costBudget': 'Estimated cost',
      'usage.costUnknown': 'Rate unavailable',
      'usage.free': 'Free',
      'usage.freeNote': 'Locally deployed models are free: {models}',
      'usage.costPartial': 'Partial rate',
      'usage.noData': 'No local log',
      'usage.input': 'Input',
      'usage.output': 'Output',
      'usage.cacheRead': 'Cache read',
      'usage.cacheWrite': 'Cache write',
      'usage.calls': '{count} model calls',
      'usage.estimatedCost': 'Estimated cost',
      'usage.subtreeTotal': 'Subtree total',
      'usage.ownTotal': 'This Agent only',
      'usage.cnyNote': 'CNY estimate at 1 USD = {rate} CNY (reference rate from {source})',
      'usage.ownLine': 'This Agent only: {tokens} tokens · {cost}',
      'usage.incompleteNote': 'Some descendants have no readable local usage (for example external Agents or a failed session read), so the total is incomplete. A trailing + means additional usage is not included.',
      'usage.breakdownTitle': 'Tokens & cost',
      'usage.rateSource': 'Rate source',
      'usage.rateSourceLive': 'models.dev public rates (USD per 1M tokens)',
      'usage.rateSourceBundled': 'Bundled rate snapshot (models.dev, offline)',
      'usage.fetchedAt': 'Rates updated {time}',
      'usage.peakNote': 'DeepSeek weekday peak (09:00–12:00, 14:00–18:00 Asia/Shanghai) is estimated at 2×.',
      'usage.unpricedNote': 'No rate is available for these models; their calls are not included in the cost: {models}',
      'usage.estimateNote': 'Cost is estimated from public rates and recorded usage; it is not the provider invoice.',
      'usage.zeroNote': 'No billed model calls recorded yet.',
      'drawer.costLabel': 'Est. cost (subtree)',
      'control.pause': 'Pause',
      'control.resume': 'Continue',
      'control.pauseTitle': 'Pause: interrupt the current turn and keep pending input. Continue later sends a resume instruction.',
      'control.resumeTitle': 'Continue execution by sending a new continuation message',
      'control.restart': 'Restart',
      'control.restarting': 'Restarting…',
      'control.restartTitle': 'Restart execution by sending this Agent a new "restart" message; works for done, idle, failed or cancelled Agents',
      'control.pausing': 'Pausing…',
      'control.resuming': 'Continuing…',
      'control.addChild': 'New subagent',
      'control.addChildTitle': 'Create a subagent under this Agent',
      'control.delete': 'Remove Agent from blueprint',
      'control.confirmDelete': 'Remove "{name}" from the Viewflow blueprint?\nIts execution will be stopped and its card and subtree hidden; the DSH session log is not deleted.',
      'control.pausedHint': 'Interrupted: press Continue to send a resume instruction.',
      'control.notContinuable': 'This historical subagent is not resumable and cannot be paused or continued',
      'control.stopFailed': 'The cards were hidden, but these descendants could not be confirmed stopped and may still be running: {detail}',
      'control.stopping': 'Stopping…',
      'control.stopTitle': 'Stop completely: abort the current run and clear queued input (the card stays visible)',
      'control.noticePaused': 'Paused {name}.',
      'control.noticeResumed': 'Resumed {name}.',
      'control.noticeStopped': 'Stopped {name} and cleared {count} queued input item(s).',
      'control.noticeRestarted': 'Restarted {name}.',
      'control.cascadeCount': '({count} Agents affected)',
      'control.cascadeFailed': 'Some descendant Agents could not be controlled: {names}',
      'restart.title': 'Restart {name}',
      'restart.subtitle': 'A new "restart" message will be sent to this Agent. You may reset some state first.',
      'restart.progress': 'Reset manual progress to 0',
      'restart.task': 'Clear the manual task (restore the automatic task)',
      'restart.model': 'Reset to the DSH default model',
      'restart.hint': 'Resets only change the card annotation and model choice; conversation history is kept. With nothing checked this is a normal restart.',
      'restart.confirm': 'Restart',
      'restart.confirming': 'Restarting…',
      'wire.outputTitle': 'Output port: drag to another Agent\'s input port to create a connection',
      'wire.inputTitle': 'Input port: drop another Agent\'s output here',
      'wire.draftHint': 'Release over a target input port to connect (Esc cancels)',
      'wire.portIn': 'Input port',
      'wire.portOut': 'Output port',
      'connections.title': 'Delegation & manual links',
      'connections.hint': 'Automatic / workflow relationships come from DSH and are read-only. Manual links are blueprint annotations and become step dependencies only in DAG mode. Adding or selecting them here never changes automatic delegation.',
      'connections.empty': 'No connections yet.',
      'connections.add': 'Add manual connection',
      'connections.from': 'Output from',
      'connections.to': 'Input to',
      'connections.auto': 'Derived',
      'connections.workflow': 'Workflow',
      'connections.manual': 'Manual',
      'connections.remove': 'Remove manual connection',
      'connections.fromPlaceholder': 'Choose source Agent…',
      'connections.toPlaceholder': 'Choose target Agent…',
      'connections.noTargets': 'No Agents to connect',
      'connections.self': 'An Agent cannot connect to itself',
      'connections.dup': 'Connection already exists',
      'connections.added': 'Connection added',
      'children.title': 'Subagent count',
      'children.current': 'Current direct subagents: {count}',
      'children.limitLabel': 'Subagent quota',
      'children.unlimited': 'Empty means no limit',
      'children.save': 'Save quota',
      'children.invalid': 'Quota must be an integer from 0 to 50',
      'children.hint': 'The quota limits subagents created through Viewflow (including bulk fill). Lowering it never deletes existing Agents.',
      'children.overQuota': 'This quota is below the {current} existing direct subagents. Saving keeps them but blocks creating new ones.',
      'children.create': 'Create subagent',
      'children.fill': 'Fill to quota',
      'children.fillHint': '{remaining} remaining in quota',
      'children.unlimitedHint': 'No quota set',
      'createDialog.title': 'Create subagents',
      'createDialog.subtitle': 'Parent: {name} ({path})',
      'createDialog.task': 'Task description',
      'createDialog.taskPlaceholder': 'Describe what this subagent should do…',
      'createDialog.taskHint': 'The task is sent as the initial instruction to each subagent. Use {n} for the index in a batch.',
      'createDialog.count': 'Count',
      'createDialog.countHint': '1–10; real subagents start running immediately.',
      'createDialog.name': 'Name (optional)',
      'createDialog.namePlaceholder': 'Single creation only, e.g. tester',
      'createDialog.nameHint': 'Lowercase letters, digits and hyphens; auto-named when empty or in a batch.',
      'createDialog.model': 'Model (optional)',
      'createDialog.modelInherit': 'Follow parent / default model',
      'createDialog.warning': 'Creates real DSH subagents and sends the task immediately; this consumes tokens and incurs cost.',
      'createDialog.cancel': 'Cancel',
      'createDialog.submit': 'Create and start',
      'createDialog.submitting': 'Creating…',
      'createDialog.limit': 'Quota exceeded: {current} current, quota {limit}, creating {count}.',
      'createDialog.taskRequired': 'Enter a task description.',
      'createDialog.countInvalid': 'Count must be an integer from 1 to 10.',
      'createDialog.nameInvalid': 'Name must start with a lowercase letter and contain only lowercase letters, digits and hyphens.',
      'createDialog.noProviders': 'Model catalogs are unavailable; you can still create by following the parent.',
      'createDialog.partial': 'Created {created}/{expected} subagents; number {index} failed: {message}. Review the new cards before retrying.',
      'workspace.label': 'Workspace',
      'workspace.aria': 'Choose workspace',
      'workspace.all': 'All workspaces',
      'workspace.new': 'New workspace',
      'workspace.newTitle': 'Pick an existing directory or create one and register it as a DSH workspace',
      'workspace.startSession': 'New conversation here',
      'workspace.startSessionTitle': 'Create a new conversation in the selected workspace without leaving Viewflow',
      'workspace.dialogTitle': 'New workspace',
      'workspace.dialogSub': 'Point at an existing directory or create a new one. After registering, the first conversation is created immediately and its root Agent card appears here.',
      'workspace.path': 'Workspace directory',
      'workspace.pathPlaceholder': 'For example D:\\projects\\my-app or ~/projects/my-app',
      'workspace.pathHint': 'Use an absolute path (a leading ~ is expanded). The directory may exist or be created with the option below.',
      'workspace.pickDirectory': 'Pick directory…',
      'workspace.title': 'Display name (optional)',
      'workspace.titlePlaceholder': 'Leave empty to use the DSH default title',
      'workspace.createDirectory': 'Create missing directories recursively',
      'workspace.warning': 'After registering the workspace, the first conversation is created automatically and its root Agent card loads here. Viewflow does not navigate to other DSH screens.',
      'workspace.sessionCreated': 'New conversation created; loading its Agent card…',
      'workspace.sessionCreateFailed': 'Could not create a new conversation: {message}',
      'workspace.sessionCreateEmpty': 'New conversation did not return a session id.',
      'workspace.creating': 'Creating…',
      'workspace.create': 'Create and select',
      'workspace.pathRequired': 'Enter a workspace directory.',
      'automation.openShort': 'Automation / templates',
      'automation.openTitle': 'Workflow blueprint templates and automation schedules',
      'automation.title': 'Templates and automation',
      'automation.subtitle': 'Current root: {root}. Running a template creates real subagents and consumes tokens.',
      'automation.templatesTab': 'Blueprint templates',
      'automation.schedulesTab': 'Automation tasks ({count})',
      'automation.loading': 'Loading…',
      'automation.noTemplates': 'No templates yet.',
      'automation.builtin': 'Built-in',
      'automation.templateMeta': '{count} subagent(s) to create',
      'automation.run': 'Use this template',
      'automation.runNow': 'Run template',
      'automation.running': 'Running…',
      'automation.runDone': 'Template "{name}" ran and created {count} subagent(s).',
      'automation.goal': 'Run goal',
      'automation.goalHint': 'Replaces {goal} in template tasks; templates with the placeholder reject an empty goal.',
      'automation.goalRequired': 'This template contains a {goal} placeholder; enter a run goal first.',
      'automation.scheduleThis': 'Set as automation',
      'automation.createTitle': 'Set a periodic / irregular run',
      'automation.createHint': 'Choose a template and goal, then set a one-off, fixed interval, daily or Cron frequency. You can also press "Set as automation" on a template card.',
      'automation.editTitle': 'Edit automation task',
      'automation.editHint': 'Change the template, run goal, name or frequency directly; no need to delete and recreate it.',
      'automation.editTask': 'Edit task',
      'automation.editTargetNote': 'The delivery target stays unchanged after creation (the current root session or where new sessions are created); this edit changes the template, goal, name and frequency.',
      'automation.editTargetHint': 'The current delivery target is kept unless you change the execution position below (current root / create once then reuse / create a fresh session every time).',
      'automation.keepTiming': 'Keep the original frequency (do not change it)',
      'automation.keepTimingHint': 'This schedule kind is not editable with the controls below; you can still change its goal or name and keep its timing.',
      'automation.timeZone': 'Time zone',
      'automation.timeZoneHint': 'IANA time zone used for daily / Cron schedules, for example Asia/Shanghai or UTC.',
      'automation.previewButton': 'Preview next run',
      'automation.previewFive': 'Preview next 5 runs',
      'automation.select': 'Select',
      'automation.selectAll': 'Select all tasks',
      'automation.batchPause': 'Pause selected',
      'automation.batchResume': 'Resume selected',
      'automation.batchRunDirect': 'Run selected directly',
      'automation.batchDelete': 'Delete selected',
      'automation.batchDeleteConfirm': 'Delete {count} selected automation task(s)?',
      'automation.batchDone': 'Applied the action to {count} task(s).',
      'automation.batchPartial': 'Completed {done}/{total}; failures: {errors}',
      'automation.previewNext': 'Next run preview: {time}',
      'automation.previewFallback': 'The DSH scheduler will compute the next run time after saving.',
      'automation.previewInvalid': 'Fill in a valid run time first.',
      'automation.lastRunRunning': 'The template is executing directly…',
      'automation.lastRunOk': 'Last direct template run succeeded with {count} subagent(s) · {time}',
      'automation.lastRunFailed': 'Last direct template run failed: {error} · {time}',
      'automation.lastRunWarn': 'Run warnings: {warnings}',
      'automation.runHistory': 'Run history ({count} run(s))',
      'automation.runHistoryStatus.ok': 'succeeded',
      'automation.runHistoryStatus.failed': 'failed',
      'automation.runTrigger.manual': 'manual retry',
      'automation.runTrigger.schedule': 'schedule',
      'automation.runHistoryCreated': 'created {count}',
      'automation.runDirectNow': 'Run directly now',
      'automation.retryDirect': 'Retry now',
      'automation.directRunHint': 'Execute the template directly without waiting for DSH schedule delivery (for retrying after failure).',
      'automation.directRunStarted': 'Direct execution started: {title}.',
      'guardrails.open': 'Cost guardrails',
      'guardrails.openTitle': 'Set cost, token and concurrency guardrails',
      'guardrails.title': 'Cost and runtime guardrails',
      'guardrails.subtitle': 'Limit estimated cost, tokens and concurrency for the whole root session and its Agents. Warnings appear on cards; exceeding a budget/token limit can auto-pause or fully stop the Agent.',
      'guardrails.budgetCny': 'Root session budget (¥)',
      'guardrails.budgetHint': 'Uses the root subtree estimated cost; leave empty for unlimited.',
      'guardrails.maxAgents': 'Maximum total Agent count',
      'guardrails.maxAgentsHint': 'Includes the root Agent; rejects creation or template runs above the limit.',
      'guardrails.maxRunning': 'Maximum concurrently running Agents',
      'guardrails.maxRunningHint': 'Checked before creating/running; rejects creation above the limit.',
      'guardrails.maxTokensPerAgent': 'Token limit per Agent',
      'guardrails.maxTokensHint': 'Own plus descendant token total; exceeding it triggers the action below.',
      'guardrails.onExceed': 'When budget or token limit is exceeded',
      'guardrails.onWarn': 'Warn only (no automatic action)',
      'guardrails.onPause': 'Auto-pause (keeps pending input)',
      'guardrails.onStop': 'Auto-stop completely (clears pending input)',
      'guardrails.onExceedHint': 'Automatic actions apply only to running Agents; Agents already paused are not re-triggered.',
      'guardrails.warning': 'Guardrail checks run asynchronously with graph refresh; they are not an instant hard interrupt. Automatic actions are recorded below.',
      'guardrails.saved': 'Guardrails saved.',
      'guardrails.save': 'Save guardrails',
      'guardrails.saving': 'Saving…',
      'guardrails.invalid': '{field} must be a non-negative number (or empty).',
      'guardrails.eventsTitle': 'Recent guardrail actions',
      'guardrails.kind.budget': 'budget',
      'guardrails.kind.tokens': 'tokens',
      'guardrails.action.pause': 'auto-pause',
      'guardrails.action.stop': 'auto-stop',
      'guardrails.action.failed': 'automatic action failed',
      'budget.cardChip': 'Budget {pct}%',
      'budget.cardTitle': 'Budget: used {used} / limit {limit}',
      'search.placeholder': 'Search Agents: name, task, goal, model or status',
      'search.shortPlaceholder': 'Search Agents…',
      'workflow.menu': 'Run',
      'workflow.menuTitle': 'Workflow controls: pause all / resume all / stop all',
      'automation.openMenuShort': 'Templates',
      'menu.more': 'More',
      'menu.moreTitle': 'More: guardrails, stats, audit, undo, redo and workspaces',
      'menu.moreTitleConversation': 'More: guardrails, stats, audit, undo and redo',
      'search.count': '{count} Agent(s) found (showing up to 12)',
      'audit.title': 'Operation audit log',
      'audit.subtitle': 'Recent metadata changes, controls and schedule runs. Undo/redo only restores node annotations, wires and guardrails.',
      'audit.empty': 'No audit entries yet.',
      'audit.undo': 'Undo',
      'audit.redo': 'Redo',
      'audit.undoTitle': 'Undo the latest metadata change',
      'audit.redoTitle': 'Redo the latest undone metadata change',
      'audit.open': 'Audit',
      'audit.openTitle': 'View operation audit log',
      'audit.undone': 'Undid the latest metadata change.',
      'audit.redone': 'Redone.',
      'workflow.pauseAll': 'Pause all',
      'workflow.pauseAllTitle': 'Pause all continuable running Agents (keeps pending input behind the pre-step gate)',
      'workflow.resumeAll': 'Resume all',
      'workflow.resumeAllTitle': 'Send a continue message to every paused Agent',
      'workflow.resumeRoot': 'Resume root only',
      'workflow.resumeRootTitle': 'Resume only the root Agent; paused subagents stay paused',
      'workflow.stopAll': 'Stop all',
      'workflow.stopAllTitle': 'Fully stop all running/paused Agents (clear pending input, keep cards visible)',
      'workflow.stopConfirm': 'Stop the whole workflow? All running Agents will be interrupted and queued input cleared (cards stay visible).',
      'workflow.working': 'Working…',
      'workflow.pause_workflowNotice': 'Paused {count} Agent(s).',
      'workflow.resume_workflowNotice': 'Resumed {count} Agent(s).',
      'workflow.stop_workflowNotice': 'Stopped {count} Agent(s).',
      'workflow.failedNotice': '{count} failed.',
      'preflight.title': 'Pre-run check',
      'preflight.summary': 'Will create {count} subagent(s) (current workflow has {total} Agent(s)).',
      'preflight.models': 'Explicit models: {models}',
      'preflight.defaultModel': 'No explicit model: subagents will inherit the parent / DSH default model.',
      'preflight.budget': 'Cost protection: template/root budget limit ¥{amount}.',
      'preflight.noBudget': 'No template or root budget limit set; actual tokens will be billed.',
      'preflight.maxAgentsBlocked': 'Exceeds the Agent total limit: current {current} + this run {add} > limit {limit}.',
      'preflight.variablesMissing': 'Template variable {name} is empty.',
      'preflight.confirmLabel': 'I confirm this will create {count} subagent(s) and may incur model charges',
      'preflight.confirmRequired': 'Bulk creation or template-budget runs require the pre-run confirmation checkbox.',
      'stats.open': 'Stats',
      'stats.openTitle': 'View cost and run statistics',
      'stats.title': 'Cost and run statistics',
      'stats.subtitle': 'Aggregated from the current graph: own/subtree costs, models, turns and cache hit rate.',
      'stats.tokens': 'Total tokens',
      'stats.cost': 'Estimated cost (¥)',
      'stats.agents': 'Agents',
      'stats.turns': 'Total turns',
      'stats.cacheHit': 'Cache hit rate',
      'stats.avgTurnCost': 'Average per turn',
      'stats.topAgents': 'Most expensive Agents (by subtree cost)',
      'stats.byModel': 'By model',
      'stats.note': 'Costs come from models.dev estimates and the FX snapshot; incomplete or unknown models can underestimate and do not equal the final bill. Exports use browser downloads.',
      'stats.exportCsv': 'Export CSV',
      'stats.exportJson': 'Export JSON',
      'stats.exportMarkdown': 'Export Markdown',
      'stats.exportBlueprint': 'Export blueprint JSON',
      'stats.unknownModel': 'No model specified',
      'shortcut.hint': 'Shortcuts: / search · E edit selected Agent · Space pause/resume · R restart · X stop · Esc clear search',
      'automation.activateOnSave': 'Resume/enable the schedule after saving (clear paused or ended state)',
      'automation.cancelEdit': 'Cancel edit',
      'automation.saveEdit': 'Save changes',
      'automation.scheduleUpdated': 'Updated and saved automation task: {name}.',
      'automation.goalPlaceholder': 'For example: add rate limiting and audit logs to the sign-in flow',
      'automation.runWarning': 'Starts real subagents immediately and sends their tasks; this consumes tokens and costs money.',
      'automation.error': 'Action failed: {message}',
      'automation.nameRequired': 'Enter a template name.',
      'automation.saved': 'Saved template "{name}".',
      'automation.saveCurrent': 'Save current blueprint as template',
      'automation.saveClose': 'Collapse save form',
      'automation.saveTemplate': 'Save template',
      'automation.saving': 'Saving…',
      'automation.saveHint': 'The template stores the visible Agent tree, tasks, models, goals/requirements/boundaries and manual wires; each run creates a new group of subagents.',
      'automation.templateName': 'Template name',
      'automation.templateNamePlaceholder': 'For example: pre-release review workflow',
      'automation.templateDescription': 'Template description (optional)',
      'automation.deleteTemplate': 'Delete template',
      'automation.deleteTemplateConfirm': 'Delete template "{name}"? Already created Agents are unaffected.',
      'automation.templateDeleted': 'Deleted template "{name}".',
      'automation.cloneEdit': 'Clone & edit',
      'automation.editTemplate': 'Edit template',
      'automation.exportTemplate': 'Export JSON',
      'automation.importOpen': 'Import template JSON',
      'automation.importClose': 'Close import',
      'automation.importHint': 'Paste one template JSON, an array, or {templates:[...]}; imports get new ids and duplicate names get a suffix.',
      'automation.importPlaceholder': '{"name":"…","agents":[…]}',
      'automation.importButton': 'Import JSON',
      'automation.importing': 'Importing…',
      'automation.importInvalid': 'Invalid JSON: {message}',
      'automation.imported': 'Imported {count} template(s).',
      'automation.importedWithWarnings': 'Imported {count} template(s), but some entries were skipped: {warnings}',
      'automation.templateUpdated': 'Template updated: {name}',
      'automation.templateBudget': 'Budget limit ¥{amount}',
      'automation.templateVariables': 'Variables: {vars}',
      'automation.searchPlaceholder': 'Search template name, description or model…',
      'automation.filterAll': 'All',
      'automation.filterBuiltin': 'Built-ins',
      'automation.filterMine': 'Mine',
      'automation.noMatches': 'No matching templates.',
      'automation.templateMetaModels': 'Models: {models}',
      'automation.templateUpdatedAt': 'Updated: {time}',
      'automation.templateRefs': 'Automation refs: {count}',
      'automation.exportAll': 'Export all templates',
      'automation.saveSummary': 'Saves {agents} subagents from the visible blueprint and skips {external} external Agents; the root saves only its task and items.',
      'automation.goalUnused': 'This template does not use {goal}; this run goal will not change template tasks.',
      'automation.runBlocked': 'Resolve the preflight issues before running.',
      'automation.importFile': 'Choose file',
      'automation.dagMode': 'Run in dependency order (DAG)',
      'automation.dagRetries': 'Retries on failure',
      'automation.dagTimeout': 'Per-step timeout (seconds; 0 = none)',
      'automation.dagApproval': 'Wait for manual approval before each step',
      'automation.dagStarted': 'Started DAG template "{name}" with {count} steps.',
      'automation.dagRunsTitle': 'DAG run history',
      'automation.dagEmpty': 'No DAG runs yet. Enable "Run in dependency order (DAG)" when running a template to see progress here.',
      'automation.dagRunTime': 'Started: {time}',
      'automation.dagStatus.running': 'running',
      'automation.dagStatus.succeeded': 'succeeded',
      'automation.dagStatus.failed': 'failed',
      'automation.dagStep.pending': 'pending',
      'automation.dagStep.running': 'running',
      'automation.dagStep.succeeded': 'succeeded',
      'automation.dagStep.failed': 'failed',
      'automation.dagStep.waiting_approval': 'waiting for approval',
      'automation.dagStep.skipped': 'skipped',
      'automation.dagAttempts': 'attempt(s): {count}',
      'automation.dagApprove': 'Approve',
      'automation.dagApproved': 'Approved; continuing.',
      'automation.dagSkip': 'Skip step',
      'automation.dagSkipped': 'Skipped this step; continuing.',
      'templateEditor.title': 'Edit blueprint template',
      'templateEditor.subtitle': 'Editing "{name}"; saving overwrites this user template.',
      'templateEditor.name': 'Template name',
      'templateEditor.description': 'Template description',
      'templateEditor.goalHint': 'Goal placeholder hint',
      'templateEditor.variables': 'Template variables (comma-separated)',
      'templateEditor.variablesHint': 'For example repo, branch. Use placeholders like {repo} in tasks; each variable needs a value at run time.',
      'templateEditor.variablesDetected': 'Auto-detected placeholders: {vars} (added to the variables list above; {goal} is the built-in goal placeholder and is not counted).',
      'templateEditor.validationTitle': 'Template validation ({count})',
      'templateEditor.warnDuplicateKey': 'Duplicate Agent keys: {vars}',
      'templateEditor.warnMissingTask': 'Missing task: {vars}',
      'templateEditor.warnMissingParent': 'Missing parent node: {vars}',
      'templateEditor.warnIncompleteModel': 'Model provider and model must both be filled: {vars}',
      'templateEditor.warnUnavailableModel': 'Model unavailable in the current model catalog: {vars}',
      'templateEditor.warnInvalidVariables': 'Invalid variable names (start with a letter; letters, digits and underscores only): {vars}',
      'templateEditor.warnTooManyVariables': 'More than 10 variables are declared. Remove some before saving.',
      'templateEditor.warnUnusedVariables': 'Variables not used in any task or item: {vars}',
      'templateEditor.historyTitle': 'Revision history ({count})',
      'templateEditor.historyLoading': 'Loading revision history…',
      'templateEditor.historyEmpty': 'No earlier revisions yet. Each save keeps the previous version here.',
      'templateEditor.restoreVersion': 'Restore this revision',
      'templateEditor.restoreConfirm': 'Restore the revision from {time}? The current content will be kept in history.',
      'templateEditor.showDiff': 'Show changes',
      'templateEditor.hideDiff': 'Hide changes',
      'templateEditor.diffTitle': 'Revision changes',
      'templateEditor.diffNone': 'Identical to the current draft.',
      'templateEditor.budgetCny': 'Template budget limit (¥, optional)',
      'templateEditor.rootTitle': 'Root Agent',
      'templateEditor.rootTask': 'Root Agent task',
      'templateEditor.goals': 'Goals (one per line)',
      'templateEditor.requirements': 'Requirements (one per line)',
      'templateEditor.boundaries': 'Boundaries (one per line)',
      'templateEditor.agentsTitle': 'Subagent definitions',
      'templateEditor.agentName': 'Name (optional; lowercase letters/digits/hyphen)',
      'templateEditor.agentParent': 'Parent node',
      'templateEditor.parentRoot': 'Root Agent',
      'templateEditor.agentTask': 'Task',
      'templateEditor.agentProvider': 'Model provider (optional)',
      'templateEditor.agentModel': 'Model id (optional)',
      'templateEditor.agentChildLimit': 'Subagent quota',
      'templateEditor.addAgent': 'Add Agent',
      'templateEditor.removeAgent': 'Remove Agent',
      'templateEditor.edges': 'Manual wires (one "from -> to" per line)',
      'templateEditor.edgesHint': 'For example root -> agent-1; use Agent keys or root.',
      'templateEditor.save': 'Save template',
      'templateEditor.nameRequired': 'Template name cannot be empty.',
      'templateEditor.agentKeyRequired': 'Agent keys must be unique and non-empty.',
      'templateEditor.agentTaskRequired': 'Agent {key} needs a task.',
      'templateEditor.parentInvalid': 'Agent {key} has a missing parent.',
      'templateEditor.edgesInvalid': 'Each wire must use the "from -> to" format.',
      'templateEditor.budgetInvalid': 'Template budget must be a non-negative number or empty.',
      'templateEditor.agentReasoningEffort': 'Reasoning effort (optional)',
      'templateEditor.validationHint': 'Red issues block saving; gray notes are advisory.',
      'templateEditor.warnInvalidEfforts': 'Reasoning effort is not available for this model: {vars}',
      'templateEditor.unsavedConfirm': 'Discard unsaved template edits?',
      'automation.templateRequired': 'Choose a template first.',
      'automation.scheduleCreated': 'Created automation task: {name}.',
      'automation.deleteScheduleConfirm': 'Delete automation task "{title}"? Agents already created or running will not stop.',
      'automation.scheduleRunDone': 'Triggered automation task "{title}" now; after delivery the root Agent calls the template.',
      'automation.schedulePaused': 'Paused automation task "{title}".',
      'automation.scheduleResumed': 'Resumed automation task "{title}".',
      'automation.scheduleDeleted': 'Deleted automation task "{title}".',
      'automation.scheduleUnavailable': 'The DSH automation scheduler is unavailable, so scheduled tasks cannot be created or run here.',
      'automation.template': 'Workflow blueprint template',
      'automation.scheduleTitle': 'Task name (optional)',
      'automation.scheduleTitlePlaceholder': 'Leave empty to use the template name',
      'automation.target': 'Delivery target',
      'automation.targetSession': 'Current root session (repeat deliveries to one session)',
      'automation.targetNewOnce': 'Create a session at the first run, then reuse it',
      'automation.targetNew': 'Create a fresh session for every run',
      'automation.targetDirectory': 'Workspace directory for new sessions',
      'automation.targetDefaultDir': 'Host default project directory',
      'automation.timing': 'Frequency',
      'automation.once': 'Once (pick date and time)',
      'automation.every': 'Fixed interval (at least 1 minute)',
      'automation.dailyMode': 'Every day at a fixed time',
      'automation.cronMode': 'Cron expression (advanced/irregular)',
      'automation.at': 'Run at',
      'automation.atHint': 'Interpreted in this browser time zone; must be in the future.',
      'automation.atRequired': 'Choose a future run time.',
      'automation.everyValue': 'Every',
      'automation.everyUnit': 'Unit',
      'automation.unitMinute': 'minutes',
      'automation.unitHour': 'hours',
      'automation.unitDay': 'days',
      'automation.everyHint': 'Fixed intervals must be at least 60 seconds and start from creation/save time.',
      'automation.everyInvalid': 'The interval must be at least one minute.',
      'automation.everySeconds': 'Runs every {seconds} seconds',
      'automation.daily': 'Daily time',
      'automation.dailyHint': 'Uses this browser time zone.',
      'automation.dailyRequired': 'Choose a daily time.',
      'automation.cron': 'Cron expression',
      'automation.cronHint': 'Five fields: minute hour day-of-month month weekday, for example 0 9 * * 1-5; uses this browser time zone.',
      'automation.cronRequired': 'Enter a Cron expression.',
      'automation.createSchedule': 'Create automation task',
      'automation.creating': 'Creating…',
      'automation.scheduleWarning': 'This only creates a schedule. On trigger, DSH delivers a prompt to the target session and the root Agent must call viewflow run_template. If the session or schedule is paused/unavailable when due, the run may fail.',
      'automation.noSchedules': 'No automation tasks have been created by Viewflow yet.',
      'automation.next': 'Next: {time}',
      'automation.lastOccurrence': 'Final occurrence: {time}',
      'automation.lastDelivery': 'Last delivery: {time}',
      'automation.pause': 'Pause schedule',
      'automation.resume': 'Resume schedule',
      'automation.deleteSchedule': 'Delete task',
      'automation.status.active': 'Active',
      'automation.status.paused': 'Paused',
      'automation.status.ended': 'Ended',
      'automation.kind.at': 'Once',
      'automation.kind.after': 'Delayed once',
      'automation.kind.every': 'Fixed interval',
      'automation.kind.daily': 'Daily',
      'automation.kind.weekly': 'Weekly',
      'automation.kind.cron': 'Cron',
      'automation.kind.rrule': 'RRULE',
    };
    const DICTS = { zh, en };
    const MAX_ITEMS = 50;
    const CARD_WIDTH = 320;
    const CARD_HEIGHT = 220;
    const PORT_OFFSET_Y = 78;

    function pickLang(localeService) {
      try {
        const snapshot = localeService?.getLocale?.();
        const active = String(snapshot?.active ?? snapshot?.locale ?? 'en').toLowerCase();
        return active.startsWith('zh') ? 'zh' : 'en';
      } catch {
        return 'en';
      }
    }

    function tr(lang, key, vars) {
      const table = DICTS[lang] || DICTS.en;
      let text = table[key] ?? DICTS.en[key] ?? key;
      if (vars) {
        for (const [name, value] of Object.entries(vars)) text = text.split(`{${name}}`).join(String(value));
      }
      return text;
    }

    function errorText(error) {
      if (error instanceof Error) return error.message;
      return String(error ?? 'Unknown error');
    }

    function shortId(id) {
      return String(id ?? '').replace(/^session-/, '').slice(0, 8);
    }

    function clipText(text, max) {
      const value = String(text ?? '');
      return value.length > max ? `${value.slice(0, max - 1)}…` : value;
    }

    function formatTokens(count) {
      if (typeof count !== 'number' || !Number.isFinite(count)) return '—';
      if (count >= 1_000_000_000) return `${(count / 1_000_000_000).toFixed(2)}B`;
      if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(count >= 10_000_000 ? 1 : 2)}M`;
      if (count >= 1_000) return `${(count / 1_000).toFixed(count >= 100_000 ? 0 : 1)}K`;
      return String(Math.round(count));
    }

    function formatUsd(cost) {
      if (typeof cost !== 'number' || !Number.isFinite(cost)) return null;
      if (cost === 0) return '$0.0000';
      if (cost < 0.0001) return '<$0.0001';
      if (cost < 1) return `$${cost.toFixed(5)}`;
      if (cost < 100) return `$${cost.toFixed(4)}`;
      return `$${cost.toFixed(2)}`;
    }

    function formatCny(cost) {
      if (typeof cost !== 'number' || !Number.isFinite(cost)) return null;
      if (cost === 0) return '¥0.0000';
      if (cost < 0.0001) return '<¥0.0001';
      if (cost < 1) return `¥${cost.toFixed(4)}`;
      if (cost < 100) return `¥${cost.toFixed(3)}`;
      return `¥${cost.toFixed(2)}`;
    }

    function isFreeOnlyCost(costInfo) {
      return Boolean(costInfo)
        && (costInfo.freeCalls || 0) > 0
        && (costInfo.pricedCalls || 0) === 0
        && (costInfo.unpricedCalls || 0) === 0;
    }

    function formatCostText(costInfo, t) {
      if (!costInfo) return t('usage.noData');
      if (isFreeOnlyCost(costInfo)) return t('usage.free');
      const cny = typeof costInfo.cny === 'number' ? costInfo.cny : costInfo.usd * 7.2;
      const money = formatCny(cny);
      if (money === null) return t('usage.noData');
      if (costInfo.known === false || costInfo.unpricedCalls > 0) {
        if (costInfo.pricedCalls === 0 && costInfo.unpricedCalls > 0) return t('usage.costUnknown');
        return `${money}+`;
      }
      return money;
    }

    function formatCostTextWithIncomplete(costInfo, t, incomplete) {
      const base = formatCostText(costInfo, t);
      if (!incomplete) return base;
      if (base === t('usage.free')) return base;
      const unknown = !costInfo || costInfo.known === false || costInfo.unpricedCalls > 0;
      return unknown || base.endsWith('+') ? base : `${base}+`;
    }

    function formatDateTime(time, lang) {
      if (typeof time !== 'number' || !Number.isFinite(time) || time <= 0) return '';
      try {
        return new Intl.DateTimeFormat(lang === 'zh' ? 'zh-CN' : 'en-US', {
          year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
        }).format(new Date(time));
      } catch {
        return '';
      }
    }

    function formatClock(time, lang) {
      if (typeof time !== 'number' || !Number.isFinite(time)) return '';
      try {
        return new Intl.DateTimeFormat(lang === 'zh' ? 'zh-CN' : 'en-US', {
          month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
        }).format(new Date(time));
      } catch {
        return '';
      }
    }

    async function callRpc(action, payload = {}, signal) {
      let response;
      try {
        response = await fetch('api/viewflow/rpc', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ action, ...payload }),
          signal,
        });
      } catch (error) {
        if (error && error.name === 'AbortError') throw error;
        throw new Error(`Viewflow RPC unavailable: ${errorText(error)}`);
      }
      let data = null;
      try {
        data = await response.json();
      } catch {
        // handled below
      }
      if (!response.ok || !data || data.ok !== true) {
        const message = data?.error?.message || `HTTP ${response.status}`;
        const error = new Error(message);
        if (data?.error?.code) error.code = data.error.code;
        throw error;
      }
      return data.value;
    }

    const queuedInstructionSyncs = new Map();
    function queueInstructionSync(rootId, nodeId, onDone) {
      const key = `${rootId}\u0000${nodeId}`;
      const pending = queuedInstructionSyncs.get(key);
      if (pending) clearTimeout(pending.timer);
      const timer = setTimeout(async () => {
        queuedInstructionSyncs.delete(key);
        try {
          const value = await callRpc('sync_instruction', { rootId, nodeId });
          onDone?.(value?.graph || null, null, value?.instructionSync || null);
        } catch (error) {
          onDone?.(null, error, null);
        }
      }, 900);
      queuedInstructionSyncs.set(key, { timer });
    }

    function fitTaskTextarea(element, maxHeight = 600) {
      if (!element) return;
      element.style.height = 'auto';
      const contentHeight = element.scrollHeight;
      if (!Number.isFinite(contentHeight) || contentHeight <= 0) return;
      const limit = Math.max(160, Math.min(maxHeight, Math.floor(window.innerHeight * 0.65)));
      element.style.height = `${Math.min(contentHeight + 2, limit)}px`;
      element.style.overflowY = contentHeight > limit ? 'auto' : 'hidden';
    }

    function useTaskTextareaAutoHeight(ref, value, active = true, maxHeight = 600) {
      useLayoutEffect(() => {
        if (!active) return undefined;
        const element = ref.current;
        if (!element) return undefined;
        const fit = () => fitTaskTextarea(element, maxHeight);
        fit();
        window.addEventListener('resize', fit);
        return () => window.removeEventListener('resize', fit);
      }, [value, active, maxHeight]);
      return undefined;
    }

    function useLang(ctx) {
      const locale = ctx.locale;
      const subscribe = useCallback((callback) => {
        if (typeof locale?.subscribe === 'function') return locale.subscribe(callback);
        return () => {};
      }, [locale]);
      const get = useCallback(() => pickLang(locale), [locale]);
      return React.useSyncExternalStore(subscribe, get, get);
    }

    function Svg({ size = 16, className, children, viewBox = '0 0 24 24', strokeWidth = 1.8 }) {
      return h('svg', {
        width: size, height: size, viewBox, fill: 'none', stroke: 'currentColor',
        strokeWidth, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': true, focusable: false, className,
      }, children);
    }
    const IconFlow = (p) => h(Svg, { ...p, viewBox: '0 0 36 36' },
      h('rect', { x: 3, y: 13, width: 10, height: 10, rx: 2.5, fill: 'currentColor', stroke: 'none' }),
      h('rect', { x: 23, y: 5, width: 10, height: 10, rx: 2.5, stroke: 'currentColor', strokeWidth: 2 }),
      h('rect', { x: 23, y: 21, width: 10, height: 10, rx: 2.5, stroke: 'currentColor', strokeWidth: 2 }),
      h('path', { d: 'M13 18 C17 18 18 10 23 10', strokeWidth: 1.8 }),
      h('path', { d: 'M13 18 C17 18 18 26 23 26', strokeWidth: 1.8 }),
      h('circle', { cx: 28, cy: 10, r: 2, fill: 'currentColor', stroke: 'none' }),
      h('circle', { cx: 28, cy: 26, r: 2, fill: 'currentColor', stroke: 'none' }),
    );
    const IconRefresh = (p) => h(Svg, p, h('path', { d: 'M20 11a8 8 0 1 0 .7 5' }), h('path', { d: 'M20 4v7h-7' }));
    const IconPlus = (p) => h(Svg, p, h('path', { d: 'M12 5v14M5 12h14' }));
    const IconMinus = (p) => h(Svg, p, h('path', { d: 'M5 12h14' }));
    const IconClose = (p) => h(Svg, p, h('path', { d: 'M6 6l12 12M18 6L6 18' }));
    const IconFit = (p) => h(Svg, p, h('path', { d: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5' }));
    const IconOpen = (p) => h(Svg, p, h('path', { d: 'M14 4h6v6M20 4l-9 9M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6' }));
    const IconChevron = (p) => h(Svg, p, h('path', { d: 'M9 6l6 6-6 6' }));
    const IconGrip = (p) => h(Svg, p, h('circle', { cx: 9, cy: 6, r: 1.2, fill: 'currentColor' }), h('circle', { cx: 15, cy: 6, r: 1.2, fill: 'currentColor' }), h('circle', { cx: 9, cy: 12, r: 1.2, fill: 'currentColor' }), h('circle', { cx: 15, cy: 12, r: 1.2, fill: 'currentColor' }), h('circle', { cx: 9, cy: 18, r: 1.2, fill: 'currentColor' }), h('circle', { cx: 15, cy: 18, r: 1.2, fill: 'currentColor' }));
    const IconChip = (p) => h(Svg, p, h('rect', { x: 6, y: 6, width: 12, height: 12, rx: 2 }), h('path', { d: 'M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4' }));
    const IconChat = (p) => h(Svg, p, h('path', { d: 'M20 15a2 2 0 0 1-2 2H9l-5 4V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2z' }));
    const IconTrash = (p) => h(Svg, p, h('path', { d: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6' }));
    const IconCheck = (p) => h(Svg, p, h('path', { d: 'M5 12.5l4.2 4.2L19 7' }));
    const IconAlert = (p) => h(Svg, p, h('path', { d: 'M12 3l10 18H2zM12 9v5M12 17.5v.5' }));
    const IconBranch = (p) => h(Svg, p, h('circle', { cx: 6, cy: 5, r: 2 }), h('circle', { cx: 6, cy: 19, r: 2 }), h('circle', { cx: 18, cy: 12, r: 2 }), h('path', { d: 'M6 7v10M8 5c6 0 4 7 8 7M8 19c6 0 4-7 8-7' }));
    const IconPause = (p) => h(Svg, p, h('path', { d: 'M8 5v14M16 5v14', strokeWidth: 2.4 }));
    const IconPlay = (p) => h(Svg, p, h('path', { d: 'M7 4.5l12 7.5-12 7.5z', fill: 'currentColor', stroke: 'none' }));
    const IconStop = (p) => h(Svg, p, h('rect', { x: 6.5, y: 6.5, width: 11, height: 11, rx: 2, fill: 'currentColor', stroke: 'none' }));
    const IconEdit = (p) => h(Svg, p, h('path', { d: 'M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3zM13.5 7.5l3 3' }));
    const IconCoins = (p) => h(Svg, p, h('ellipse', { cx: 12, cy: 6, rx: 7.5, ry: 3 }), h('path', { d: 'M4.5 6v6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6M4.5 12v6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-6' }));
    const IconLink = (p) => h(Svg, p, h('path', { d: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2' }));

    const CSS = `
.vf-root, .vf-root *, .vf-root *::before, .vf-root *::after { box-sizing: border-box; }
.vf-root { position: relative; display: flex; flex-direction: column; width: 100%; height: 100%; min-height: 560px; overflow: hidden; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; line-height: 1.5; }
.vf-root.vf-root-conversation { height: clamp(320px, calc(var(--dsh-conversation-viewport-height, 620px) - var(--dsh-composer-height, 152px) - 12px), 1200px); min-height: 0; }
.vf-root button, .vf-root select, .vf-root input, .vf-root textarea { font: inherit; color: inherit; }
.vf-root button { cursor: pointer; }
.vf-root button:disabled { opacity: 0.5; cursor: not-allowed; }
.vf-root button:focus-visible, .vf-root [role="button"]:focus-visible, .vf-root select:focus-visible, .vf-root input:focus-visible, .vf-root textarea:focus-visible, .vf-root summary:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.vf-sr { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
.vf-topbar { display: flex; align-items: center; flex-wrap: wrap; gap: 12px; padding: 14px 20px 10px; }
.vf-brand { display: flex; align-items: center; gap: 10px; min-width: 0; margin-right: auto; }
.vf-brand-mark { display: inline-flex; align-items: center; justify-content: center; width: 34px; height: 34px; flex: 0 0 34px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; color: var(--dsw-alias-brand-primary); background: var(--dsw-alias-bg-layer-1); }
.vf-brand-text { display: flex; flex-direction: column; min-width: 0; }
.vf-brand-title { font-size: 18px; font-weight: 650; letter-spacing: -0.01em; line-height: 1.2; }
.vf-brand-sub { margin-top: 2px; color: var(--dsw-alias-label-secondary); font-size: 12px; }
.vf-toolbar { display: flex; align-items: center; flex-wrap: nowrap; gap: 8px; }
.vf-toolbar-actions { display: flex; align-items: center; gap: 6px; }
.vf-toolbar .vf-select { max-width: 190px; min-width: 120px; }
.vf-toolbar .vf-search-input { max-width: 190px; min-width: 120px; }
.vf-menu-wrap { position: relative; }
.vf-menu-caret { margin-left: 2px; font-size: 9px; opacity: .65; }
.vf-menu-panel { position: absolute; z-index: 60; top: calc(100% + 6px); right: 0; display: flex; flex-direction: column; gap: 2px; min-width: 190px; padding: 6px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); box-shadow: 0 8px 24px color-mix(in srgb, var(--dsw-alias-label-primary) 18%, transparent); }
.vf-menu-item { display: flex; align-items: center; width: 100%; padding: 7px 10px; border: 0; border-radius: 7px; background: transparent; color: var(--dsw-alias-label-primary); font-size: 12px; text-align: left; cursor: pointer; }
.vf-menu-item:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
.vf-menu-item:disabled { opacity: .45; cursor: default; }
.vf-menu-item-danger { color: var(--dsw-alias-state-error-primary); }
.vf-context-menu { position: fixed; z-index: 120; display: flex; flex-direction: column; gap: 2px; min-width: 240px; max-width: 280px; padding: 6px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); box-shadow: 0 10px 28px color-mix(in srgb, var(--dsw-alias-label-primary) 20%, transparent); }
.vf-context-menu-title { padding: 4px 10px 6px; margin-bottom: 2px; border-bottom: 1px solid var(--dsw-alias-border-l1); font-size: 12px; font-weight: 650; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vf-context-menu-note { padding: 3px 10px; color: var(--dsw-alias-label-secondary); font-size: 10.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vf-menu-sep { height: 1px; margin: 4px 2px; background: var(--dsw-alias-border-l1); }
.vf-root-select-wrap { display: flex; align-items: center; gap: 8px; min-width: 0; max-width: 100%; }
.vf-root-label { color: var(--dsw-alias-label-secondary); font-size: 12px; white-space: nowrap; }
.vf-select { max-width: 280px; min-width: 140px; height: 32px; padding: 0 28px 0 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); text-overflow: ellipsis; }
.vf-root-pill { display: inline-flex; align-items: center; gap: 7px; max-width: 360px; padding: 5px 10px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 999px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 12px; }
.vf-root-pill strong { max-width: 260px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-primary); font-weight: 550; }
.vf-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 32px; padding: 5px 12px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font-size: 12.5px; font-weight: 550; white-space: nowrap; transition: background .15s ease, border-color .15s ease; }
.vf-btn:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); border-color: var(--dsw-alias-border-l2); }
.vf-btn-accent { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 50%, var(--dsw-alias-border-l2)); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 13%, var(--dsw-alias-bg-layer-1)); }
.vf-btn-small { min-height: 28px; padding: 3px 9px; font-size: 12px; }
.vf-btn-block { width: 100%; }
.vf-icon-btn { display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; padding: 0; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); }
.vf-icon-btn:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
.vf-icon-btn-bare { border-color: transparent; background: transparent; }
.vf-icon-btn-bare:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
.vf-btn-label { display: inline; }
.vf-summary-strip { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 18px; padding: 0 20px 12px; color: var(--dsw-alias-label-secondary); font-size: 12.5px; }
.vf-stat { display: inline-flex; align-items: baseline; gap: 6px; }
.vf-stat strong { color: var(--dsw-alias-label-primary); font-size: 15px; font-weight: 650; font-variant-numeric: tabular-nums; }
.vf-stat-running strong { color: var(--dsw-alias-brand-primary); }
.vf-stat-done strong { color: var(--dsw-alias-state-success-primary); }
.vf-sep { width: 1px; height: 14px; background: var(--dsw-alias-border-l1); }
.vf-runs { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; min-width: 0; }
.vf-runs-title { color: var(--dsw-alias-label-secondary); font-size: 12px; }
.vf-run-chip { display: inline-flex; align-items: center; gap: 6px; max-width: 320px; padding: 3px 9px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 999px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 11.5px; }
.vf-run-chip strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-primary); font-weight: 550; }
.vf-run-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--dsw-alias-state-idle-primary); flex: 0 0 6px; }
.vf-run-dot.vf-run-running { background: var(--dsw-alias-brand-primary); }
.vf-run-dot.vf-run-completed { background: var(--dsw-alias-state-success-primary); }
.vf-run-dot.vf-run-failed { background: var(--dsw-alias-state-error-primary); }
.vf-run-dot.vf-run-cancelled { background: var(--dsw-alias-state-warn-primary); }
.vf-run-dot.vf-run-interrupted { background: var(--dsw-alias-state-warn-primary); }
.vf-banner { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; margin: 0 20px 10px; padding: 8px 12px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 9px; background: var(--dsw-alias-bg-layer-1); font-size: 12.5px; }
.vf-banner-error { border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 45%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, var(--dsw-alias-bg-layer-1)); }
.vf-banner-warning { border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 45%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 7%, var(--dsw-alias-bg-layer-1)); }
.vf-banner-success { border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 45%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 8%, var(--dsw-alias-bg-layer-1)); }
.vf-banner-icon { flex: 0 0 auto; color: var(--dsw-alias-state-error-primary); }
.vf-banner-warning .vf-banner-icon { color: var(--dsw-alias-state-warn-primary); }
.vf-banner-success .vf-banner-icon { color: var(--dsw-alias-state-success-primary); }
.vf-banner-text { flex: 1 1 220px; min-width: 0; overflow-wrap: anywhere; }
.vf-banner-title { margin: 0 20px 8px; color: var(--dsw-alias-label-secondary); font-size: 12px; }
.vf-legend { margin: 0 20px 10px; color: var(--dsw-alias-label-secondary); font-size: 12px; }
.vf-content { display: flex; flex-direction: column; flex: 1 1 auto; min-height: 0; }
.vf-canvas-wrap { position: relative; display: flex; flex: 1 1 auto; min-height: 0; }
.vf-canvas-wrap .vf-canvas-scroll { width: 100%; }
.vf-spin { animation: vf-rotate .9s linear infinite; }
@keyframes vf-rotate { to { transform: rotate(360deg); } }
.vf-arrow { fill: var(--dsw-alias-border-l2); }
.vf-arrow-active { fill: var(--dsw-alias-brand-primary); }
.vf-canvas-scroll { position: relative; flex: 1 1 auto; min-height: 420px; overflow: auto; border-top: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-base); scrollbar-color: var(--dsw-alias-border-l2) transparent; cursor: grab; }
.vf-canvas-scroll:active { cursor: grabbing; }
.vf-canvas-space { position: relative; min-width: 100%; min-height: 100%; }
.vf-canvas { position: absolute; left: 0; top: 0; transform-origin: 0 0; background-image: radial-gradient(circle, var(--dsw-alias-border-l1) 1px, transparent 1.2px); background-size: 22px 22px; }
.vf-edges { position: absolute; left: 0; top: 0; overflow: visible; pointer-events: none; }
.vf-edge-path { fill: none; stroke: var(--dsw-alias-border-l2); stroke-width: 1.8; transition: stroke .18s ease; }
.vf-edge.vf-edge-active .vf-edge-path { stroke: var(--dsw-alias-brand-primary); stroke-width: 2.2; }
.vf-edge.vf-edge-running .vf-edge-path { stroke-dasharray: 6 8; animation: vf-dash 1.1s linear infinite; }
.vf-edge.vf-edge-manual .vf-edge-path { stroke: var(--dsw-alias-brand-primary); stroke-dasharray: 5 4; }
.vf-edge.vf-edge-manual.vf-edge-active .vf-edge-path { stroke-width: 2.4; }
.vf-wire-draft { fill: none; stroke: var(--dsw-alias-brand-primary); stroke-width: 2.2; stroke-dasharray: 5 5; stroke-linecap: round; pointer-events: none; animation: vf-dash 1s linear infinite; }
.vf-wire-hint { position: absolute; left: 50%; bottom: 62px; z-index: 4; transform: translateX(-50%); max-width: calc(100% - 36px); padding: 5px 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-overlay); color: var(--dsw-alias-label-primary); font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; pointer-events: none; box-shadow: 0 4px 14px color-mix(in srgb, var(--dsw-alias-label-primary) 12%, transparent); }
.vf-edge-label { fill: var(--dsw-alias-label-secondary); font-size: 11px; font-weight: 500; paint-order: stroke; stroke: var(--dsw-alias-bg-base); stroke-width: 4px; stroke-linejoin: round; }
.vf-edge.vf-edge-active .vf-edge-label { fill: var(--dsw-alias-brand-primary); }
@keyframes vf-dash { to { stroke-dashoffset: -28; } }
.vf-zoom { position: absolute; right: 16px; bottom: 16px; z-index: 3; display: flex; align-items: center; gap: 4px; padding: 4px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 94%, transparent); box-shadow: 0 4px 18px color-mix(in srgb, var(--dsw-alias-label-primary) 12%, transparent); }
.vf-marquee { position: absolute; z-index: 6; border: 1px solid var(--dsw-alias-brand-primary); border-radius: 4px; background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent); pointer-events: none; }
.vf-align-guide { position: absolute; z-index: 5; background: var(--dsw-alias-brand-primary); opacity: .8; pointer-events: none; }
.vf-align-guide-x { width: 1px; }
.vf-align-guide-y { height: 1px; }
.vf-batch-bar { position: absolute; z-index: 5; left: 50%; bottom: 64px; transform: translateX(-50%); display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 4px; max-width: calc(100% - 32px); padding: 6px 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 12px; background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 96%, transparent); box-shadow: 0 4px 18px color-mix(in srgb, var(--dsw-alias-label-primary) 12%, transparent); }
.vf-batch-count { margin-right: 4px; color: var(--dsw-alias-label-secondary); font-size: 11.5px; white-space: nowrap; }
.vf-batch-clear { margin-left: 4px; }
.vf-zoom-pct { min-width: 42px; padding: 0 2px; text-align: center; color: var(--dsw-alias-label-secondary); font-size: 11.5px; font-variant-numeric: tabular-nums; }
.vf-zoom .vf-icon-btn { width: 30px; height: 30px; border-color: transparent; background: transparent; }
.vf-zoom .vf-icon-btn:hover { background: var(--dsw-alias-bg-layer-2); }
.vf-card { position: absolute; display: flex; flex-direction: column; width: 320px; height: auto; gap: 6px; padding: 11px 12px 9px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 14px; background: var(--dsw-alias-bg-layer-1); box-shadow: 0 2px 8px color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent); cursor: grab; overflow: visible; transition: border-color .16s ease, box-shadow .16s ease, transform .16s ease; user-select: none; }
.vf-card:active { cursor: grabbing; }
.vf-card button, .vf-card a, .vf-card [role="button"] { cursor: pointer; }
.vf-card input, .vf-card textarea, .vf-card select { cursor: auto; }
.vf-card-chat-open { z-index: 8; }
.vf-card-chat { position: absolute; z-index: 9; left: 0; top: calc(100% + 8px); display: flex; flex-direction: column; gap: 6px; padding: 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); box-shadow: 0 8px 24px color-mix(in srgb, var(--dsw-alias-label-primary) 18%, transparent); cursor: default; resize: none; overflow: hidden; min-width: 260px; min-height: 180px; max-width: 960px; max-height: 720px; }
.vf-card-chat-head { display: flex; align-items: center; flex-wrap: wrap; row-gap: 4px; justify-content: space-between; gap: 8px; font-size: 12px; }
.vf-card-chat-head-actions { display: flex; align-items: center; gap: 4px; margin-left: auto; }
.vf-chat-pin { display: inline-flex; align-items: center; gap: 3px; white-space: nowrap; color: var(--dsw-alias-label-secondary); font-size: 10.5px; cursor: pointer; }
.vf-chat-pin input { margin: 0; }
.vf-chat-pin input:checked + span { color: var(--dsw-alias-brand-primary); font-weight: 600; }
.vf-card-chat-log { display: flex; flex-direction: column; flex: 1 1 auto; min-height: 60px; gap: 5px; overflow: auto; padding: 2px; overscroll-behavior: contain; scrollbar-color: var(--dsw-alias-border-l2) transparent; }
.vf-chat-msg { display: flex; flex-direction: column; gap: 2px; max-width: 96%; padding: 5px 7px; border-radius: 7px; background: var(--dsw-alias-bg-layer-2); font-size: 11.5px; line-height: 1.45; }
.vf-chat-user { align-self: flex-end; background: color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, var(--dsw-alias-bg-layer-1)); }
.vf-chat-role { font-size: 10px; color: var(--dsw-alias-label-secondary); }
.vf-chat-msg-meta { display: flex; align-items: center; gap: 6px; }
.vf-chat-time { color: var(--dsw-alias-label-secondary); font-size: 10px; opacity: .8; }
.vf-chat-copy { margin-left: auto; padding: 0 2px; border: 0; background: transparent; color: var(--dsw-alias-label-secondary); font-size: 10px; cursor: pointer; }
.vf-chat-copy:hover { color: var(--dsw-alias-brand-primary); text-decoration: underline; }
.vf-chat-load-earlier { align-self: center; margin: 2px auto 4px; padding: 2px 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 10.5px; cursor: pointer; }
.vf-chat-load-earlier:hover { background: var(--dsw-alias-bg-layer-2); }
.vf-chat-tools { display: flex; justify-content: flex-end; gap: 6px; margin-top: -2px; }
.vf-chat-tool-btn { padding: 2px 6px; border: 0; background: transparent; color: var(--dsw-alias-brand-primary); font-size: 10.5px; cursor: pointer; }
.vf-chat-tool-btn:disabled { opacity: .45; cursor: default; }
.vf-chat-tool-btn:hover:not(:disabled) { text-decoration: underline; }
.vf-chat-tool-btn.vf-chat-tool-danger { color: var(--dsw-alias-state-error-primary); }
.vf-chat-text { white-space: pre-wrap; overflow-wrap: anywhere; }
.vf-card-chat-compose { display: flex; align-items: flex-end; gap: 6px; }
.vf-chat-input { flex: 1 1 auto; min-height: 42px; resize: vertical; font-size: 11.5px; }
.vf-chat-resize { position: absolute; z-index: 4; touch-action: none; }
.vf-chat-resize-e { right: 0; top: 28px; bottom: 18px; width: 8px; cursor: ew-resize; }
.vf-chat-resize-s { left: 14px; right: 18px; bottom: 0; height: 7px; cursor: ns-resize; }
.vf-chat-resize-se { right: 0; bottom: 0; width: 18px; height: 18px; cursor: nwse-resize; }
.vf-chat-resize-se::after { content: ""; position: absolute; right: 4px; bottom: 4px; width: 8px; height: 8px; border-right: 1.5px solid var(--dsw-alias-label-secondary); border-bottom: 1.5px solid var(--dsw-alias-label-secondary); opacity: .55; }
.vf-chat-resize-se:hover::after { opacity: 1; }
.vf-card:hover { border-color: var(--dsw-alias-border-l2); box-shadow: 0 6px 18px color-mix(in srgb, var(--dsw-alias-label-primary) 11%, transparent); }
.vf-card-selected { border-color: var(--dsw-alias-brand-primary); box-shadow: 0 0 0 1px color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, transparent), 0 8px 22px color-mix(in srgb, var(--dsw-alias-label-primary) 13%, transparent); }
.vf-card-current { border-top: 2px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 70%, var(--dsw-alias-border-l1)); padding-top: 12px; }
.vf-card-running { border-left: 3px solid var(--dsw-alias-brand-primary); padding-left: 12px; }
.vf-card-paused { border-left: 3px solid var(--dsw-alias-state-warn-primary); padding-left: 12px; }
.vf-card-top { display: flex; align-items: flex-start; gap: 6px; min-width: 0; }
.vf-card-top-right { display: flex; flex-direction: row; align-items: flex-start; justify-content: flex-end; gap: 5px; flex: 0 0 auto; }
.vf-top-usage { display: flex; flex-direction: column; align-items: flex-end; gap: 1px; padding: 2px 5px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 7px; background: var(--dsw-alias-bg-base); }
.vf-top-tokens { display: inline-flex; align-items: center; gap: 4px; color: var(--dsw-alias-label-secondary); font-size: 10.5px; line-height: 1.35; white-space: nowrap; font-variant-numeric: tabular-nums; }
.vf-top-cost { color: var(--dsw-alias-state-success-primary); font-size: 12px; font-weight: 650; line-height: 1.35; white-space: nowrap; font-variant-numeric: tabular-nums; }
.vf-top-cost.vf-usage-cost-unknown { color: var(--dsw-alias-label-secondary); font-weight: 500; }
.vf-card.vf-card-editing { height: auto; max-height: 700px; overflow-y: auto; z-index: 40; }
.vf-card-edit-body { display: flex; flex-direction: column; gap: 8px; margin-top: 7px; padding-top: 9px; border-top: 1px dashed var(--dsw-alias-border-l2); }
.vf-card-edit-field { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.vf-card-edit-label { color: var(--dsw-alias-label-primary); font-size: 11.5px; font-weight: 650; }
.vf-card-edit-body .vf-textarea { min-height: 58px; font-size: 12px; line-height: 1.45; resize: vertical; }
.vf-card-edit-body .vf-select { width: 100%; max-width: none; min-width: 0; }
.vf-card-edit-body .vf-current-model { margin: 0; font-size: 11px; }
.vf-card-edit-model { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
.vf-card-edit-kind { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.vf-card-edit-kind-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.vf-card-edit-items { display: flex; flex-direction: column; gap: 3px; max-height: 88px; overflow-y: auto; margin: 0; padding: 0; list-style: none; }
.vf-card-edit-items li { display: flex; align-items: flex-start; gap: 4px; min-width: 0; padding: 3px 5px; border-radius: 5px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font-size: 11px; line-height: 1.4; }
.vf-card-edit-itemtext { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; }
.vf-card-edit-remove { flex: 0 0 auto; border: 0; background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; font-size: 15px; line-height: 1; padding: 0 2px; }
.vf-card-edit-remove:hover { color: var(--dsw-alias-state-danger-primary); }
.vf-card-edit-add { display: flex; align-items: center; gap: 5px; }
.vf-card-edit-add .vf-input { flex: 1 1 auto; min-width: 0; height: 27px; font-size: 11.5px; }
.vf-card-edit-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 6px; }
.vf-grip { flex: 0 0 20px; display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 24px; margin-left: -7px; padding: 0; border: 0; border-radius: 5px; background: transparent; color: var(--dsw-alias-label-secondary); cursor: grab !important; touch-action: none; }
.vf-grip:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.vf-grip:active { cursor: grabbing !important; }
.vf-card-ident { flex: 1 1 auto; min-width: 0; }
.vf-card-name { display: flex; align-items: center; gap: 6px; min-width: 0; }
.vf-name-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 15px; font-weight: 650; letter-spacing: -0.01em; }
.vf-current-chip { flex: 0 0 auto; padding: 1px 5px; border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 40%, var(--dsw-alias-border-l1)); border-radius: 4px; color: var(--dsw-alias-brand-primary); font-size: 10px; line-height: 1.5; }
.vf-card-role { overflow: hidden; margin-top: 1px; color: var(--dsw-alias-label-secondary); font-size: 11.5px; text-overflow: ellipsis; white-space: nowrap; }
.vf-path { color: var(--dsw-alias-label-secondary); opacity: .8; }
.vf-status { display: inline-flex; align-items: center; gap: 5px; flex: 0 0 auto; padding: 2px 7px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 999px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); font-size: 11px; font-weight: 550; line-height: 1.5; white-space: nowrap; }
.vf-status-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--dsw-alias-state-idle-primary); }
.vf-status-running { color: var(--dsw-alias-brand-primary); border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 35%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 9%, var(--dsw-alias-bg-layer-1)); }
.vf-status-running .vf-status-dot { background: var(--dsw-alias-brand-primary); animation: vf-pulse 1.3s ease-in-out infinite; }
.vf-status-done { color: var(--dsw-alias-state-success-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 35%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 8%, var(--dsw-alias-bg-layer-1)); }
.vf-status-done .vf-status-dot { background: var(--dsw-alias-state-success-primary); }
.vf-status-error { color: var(--dsw-alias-state-error-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 35%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, var(--dsw-alias-bg-layer-1)); }
.vf-status-error .vf-status-dot { background: var(--dsw-alias-state-error-primary); }
.vf-status-cancelled { color: var(--dsw-alias-state-warn-primary); }
.vf-status-cancelled .vf-status-dot { background: var(--dsw-alias-state-warn-primary); }
.vf-status-paused { color: var(--dsw-alias-state-warn-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 38%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 9%, var(--dsw-alias-bg-layer-1)); }
.vf-status-paused .vf-status-dot { background: var(--dsw-alias-state-warn-primary); }
@keyframes vf-pulse { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.5); opacity: .6; } }
.vf-task-block { min-height: 0; }
.vf-block-head { display: flex; align-items: center; gap: 6px; margin-bottom: 3px; }
.vf-kicker { color: var(--dsw-alias-label-secondary); font-size: 10.5px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; }
.vf-source-chip { padding: 1px 6px; border-radius: 4px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); font-size: 10px; line-height: 1.55; }
.vf-source-user { color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, var(--dsw-alias-bg-layer-1)); }
.vf-source-agent { color: var(--dsw-alias-state-success-primary); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 10%, var(--dsw-alias-bg-layer-1)); }
.vf-task-text { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; color: var(--dsw-alias-label-primary); font-size: 12.5px; line-height: 1.42; overflow-wrap: anywhere; }
.vf-last-reply { display: flex; align-items: baseline; gap: 6px; min-width: 0; padding: 4px 6px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 6px; background: var(--dsw-alias-bg-base); font-size: 11px; line-height: 1.4; }
.vf-last-reply .vf-kicker { flex: 0 0 auto; }
.vf-last-reply-text { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-secondary); }
.vf-unread-badge { display: inline-flex; align-items: center; justify-content: center; min-width: 16px; height: 16px; padding: 0 4px; border-radius: 999px; background: var(--dsw-alias-brand-primary); color: #fff; font-size: 9.5px; font-weight: 700; line-height: 1; }
.vf-muted-italic { color: var(--dsw-alias-label-secondary); font-style: italic; }
.vf-model-row { display: flex; align-items: center; gap: 6px; min-width: 0; min-height: 20px; color: var(--dsw-alias-label-secondary); font-size: 11.5px; }
.vf-model-row svg { flex: 0 0 auto; }
.vf-model-provider { flex: 0 0 auto; max-width: 96px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-secondary); font-size: 10.5px; }
.vf-model-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-primary); font-size: 11.5px; font-weight: 550; }
.vf-effort { flex: 0 0 auto; padding: 0 4px; border-radius: 4px; background: var(--dsw-alias-bg-layer-2); font-size: 10px; }
.vf-progress-row { display: flex; flex-direction: column; gap: 4px; }
.vf-card-meta-grid { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, .85fr); align-items: center; gap: 8px; min-width: 0; }
.vf-card-meta-grid .vf-progress-head { display: none; }
.vf-card-meta-grid .vf-progress-row { gap: 0; min-width: 0; }
.vf-progress-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.vf-progress-note { overflow: hidden; color: var(--dsw-alias-label-secondary); font-size: 10.5px; text-overflow: ellipsis; white-space: nowrap; }
.vf-progress { display: flex; align-items: center; gap: 8px; }
.vf-bar { position: relative; flex: 1 1 auto; height: 7px; overflow: hidden; border-radius: 999px; background: var(--dsw-alias-bg-layer-2); }
.vf-bar-fill { height: 100%; border-radius: inherit; background: var(--dsw-alias-brand-primary); transition: width .25s ease; }
.vf-bar-indeterminate { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, var(--dsw-alias-bg-layer-2)); }
.vf-bar-shimmer { width: 42%; background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--dsw-alias-brand-primary) 70%, transparent), transparent); animation: vf-shimmer 1.5s ease-in-out infinite; }
@keyframes vf-shimmer { 0% { transform: translateX(-130%); } 100% { transform: translateX(330%); } }
.vf-progress-pct { flex: 0 0 auto; min-width: 36px; text-align: right; color: var(--dsw-alias-label-primary); font-size: 11px; font-weight: 600; font-variant-numeric: tabular-nums; }
.vf-usage-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 25px; padding: 3px 7px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 7px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-secondary); font-size: 11px; }
.vf-usage-left { display: inline-flex; align-items: center; gap: 5px; min-width: 0; white-space: nowrap; font-variant-numeric: tabular-nums; }
.vf-usage-left svg { flex: 0 0 auto; }
.vf-usage-cost { flex: 0 0 auto; color: var(--dsw-alias-state-success-primary); font-weight: 650; white-space: nowrap; font-variant-numeric: tabular-nums; }
.vf-usage-cost-unknown { color: var(--dsw-alias-label-secondary); font-weight: 500; }
.vf-port { position: absolute; top: 69px; z-index: 3; display: inline-flex; align-items: center; justify-content: center; width: 18px; height: 18px; border: 2px solid var(--dsw-alias-bg-layer-1); border-radius: 50%; background: var(--dsw-alias-border-l2); box-shadow: 0 0 0 1px var(--dsw-alias-border-l2); color: var(--dsw-alias-bg-layer-1); touch-action: none; transition: box-shadow .15s ease, transform .15s ease, background .15s ease; }
.vf-port::after { content: ""; display: block; width: 6px; height: 6px; border-radius: 50%; background: var(--dsw-alias-bg-layer-1); }
.vf-port-in { left: -10px; cursor: crosshair; }
.vf-port-out { right: -10px; background: var(--dsw-alias-brand-primary); box-shadow: 0 0 0 1px var(--dsw-alias-brand-primary); cursor: crosshair; }
.vf-port-out:hover, .vf-port-out.vf-port-active { transform: scale(1.15); box-shadow: 0 0 0 4px color-mix(in srgb, var(--dsw-alias-brand-primary) 24%, transparent); }
.vf-port-in.vf-port-hover { background: var(--dsw-alias-brand-primary); box-shadow: 0 0 0 4px color-mix(in srgb, var(--dsw-alias-brand-primary) 24%, transparent); transform: scale(1.15); }
.vf-chips { display: flex; align-items: center; flex-wrap: nowrap; gap: 4px; min-height: 18px; max-height: 21px; overflow: hidden; }
.vf-chip { display: inline-flex; align-items: center; gap: 4px; max-width: 100%; padding: 1px 6px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 5px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-secondary); font-size: 10.5px; line-height: 1.55; white-space: nowrap; }
.vf-chip > span { overflow: hidden; text-overflow: ellipsis; }
.vf-chip-workflow { max-width: 165px; border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 30%, var(--dsw-alias-border-l1)); color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 8%, var(--dsw-alias-bg-layer-1)); }
.vf-chip-goal { color: var(--dsw-alias-brand-primary); }
.vf-chip-requirement { color: var(--dsw-alias-state-success-primary); }
.vf-chip-boundary { color: var(--dsw-alias-state-warn-primary); }
.vf-card-foot { display: flex; align-items: center; justify-content: space-between; gap: 4px; margin-top: auto; padding-top: 4px; border-top: 1px solid var(--dsw-alias-border-l1); color: var(--dsw-alias-label-secondary); font-size: 10.5px; min-width: 0; }
.vf-card-actions { display: flex; align-items: center; flex-wrap: nowrap; gap: 3px; min-width: 0; }
.vf-foot-btn { display: inline-flex; align-items: center; justify-content: center; gap: 3px; height: 25px; padding: 0 6px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 6px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font-size: 10.5px; font-weight: 550; line-height: 1; white-space: nowrap; }
.vf-foot-btn:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
.vf-foot-btn-accent { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, var(--dsw-alias-border-l2)); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 11%, var(--dsw-alias-bg-layer-1)); color: var(--dsw-alias-brand-primary); }
.vf-foot-btn-warn { border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 48%, var(--dsw-alias-border-l2)); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 12%, var(--dsw-alias-bg-layer-1)); color: var(--dsw-alias-state-warn-primary); }
.vf-foot-btn-icon { width: 25px; padding: 0; }
.vf-foot-btn-danger:hover:not(:disabled) { border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 45%, var(--dsw-alias-border-l2)); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, var(--dsw-alias-bg-layer-1)); color: var(--dsw-alias-state-error-primary); }
.vf-foot-meta { display: inline-flex; align-items: center; gap: 4px; min-width: 0; white-space: nowrap; }
.vf-foot-open { display: inline-flex; align-items: center; gap: 2px; padding: 2px 0; border: 0; background: transparent; color: var(--dsw-alias-brand-primary); font: inherit; font-weight: 550; white-space: nowrap; cursor: pointer; }
.vf-list { display: flex; flex-direction: column; gap: 12px; padding: 12px 16px 24px; overflow: auto; flex: 1 1 auto; min-height: 420px; }
.vf-list .vf-card { position: relative; width: 100%; height: auto; min-height: 0; flex: 0 0 auto; }
.vf-list .vf-port { display: none; }
.vf-list .vf-task-text { -webkit-line-clamp: 4; }
.vf-empty-state, .vf-loading-state { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; flex: 1 1 auto; min-height: 380px; padding: 28px; text-align: center; color: var(--dsw-alias-label-secondary); }
.vf-empty-icon { display: inline-flex; align-items: center; justify-content: center; width: 46px; height: 46px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 13px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-brand-primary); }
.vf-empty-title { margin: 0; color: var(--dsw-alias-label-primary); font-size: 16px; font-weight: 600; }
.vf-empty-body { max-width: 460px; margin: 0; font-size: 13px; }
.vf-skeleton { display: flex; flex-direction: column; gap: 10px; padding: 20px; flex: 1 1 auto; }
.vf-skel-line { height: 14px; border-radius: 6px; background: color-mix(in srgb, var(--dsw-alias-label-secondary) 14%, var(--dsw-alias-bg-base)); animation: vf-breathe 1.4s ease-in-out infinite; }
.vf-skel-card { height: 118px; border-radius: 12px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); }
@keyframes vf-breathe { 0%, 100% { opacity: .55; } 50% { opacity: .95; } }
.vf-empty-note { margin: 12px 16px 0; padding: 8px 12px; border: 1px dashed var(--dsw-alias-border-l2); border-radius: 9px; color: var(--dsw-alias-label-secondary); font-size: 12px; }
.vf-drawer-layer { position: fixed; inset: 0; z-index: 1000; display: flex; justify-content: flex-end; background: color-mix(in srgb, var(--dsw-alias-label-primary) 26%, transparent); animation: vf-fade-in .14s ease-out; }
.vf-drawer { display: flex; flex-direction: column; width: min(560px, 100vw); height: 100%; border-left: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); box-shadow: -8px 0 30px color-mix(in srgb, var(--dsw-alias-label-primary) 16%, transparent); outline: none; animation: vf-slide-in .2s ease-out; }
@keyframes vf-fade-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes vf-slide-in { from { transform: translateX(22px); opacity: .55; } to { transform: translateX(0); opacity: 1; } }
.vf-drawer-head { display: flex; align-items: flex-start; gap: 12px; padding: 16px 18px 10px; }
.vf-drawer-ident { flex: 1 1 auto; min-width: 0; }
.vf-drawer-name-row { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; }
.vf-drawer-name { margin: 0; font-size: 19px; font-weight: 650; letter-spacing: -0.01em; overflow-wrap: anywhere; }
.vf-drawer-sub { margin-top: 2px; color: var(--dsw-alias-label-secondary); font-size: 12px; overflow-wrap: anywhere; }
.vf-drawer-head-actions { display: flex; align-items: center; flex: 0 0 auto; gap: 6px; }
.vf-drawer-summary { display: flex; flex-direction: column; gap: 9px; margin: 0 18px 12px; padding: 11px 12px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; background: var(--dsw-alias-bg-base); }
.vf-drawer-task { min-width: 0; }
.vf-drawer-task p { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; margin: 3px 0 0; font-size: 13px; line-height: 1.5; overflow-wrap: anywhere; }
.vf-drawer-metrics { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr) minmax(0, 1fr); gap: 10px; }
.vf-metric { min-width: 0; }
.vf-metric-label { display: block; color: var(--dsw-alias-label-secondary); font-size: 10.5px; letter-spacing: .04em; text-transform: uppercase; }
.vf-metric-value { display: block; margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-primary); font-size: 12px; font-weight: 550; }
.vf-metric .vf-progress { margin-top: 4px; }
.vf-tabs { display: flex; align-items: center; gap: 4px; margin: 0 18px; padding: 0 0 0 0; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.vf-tab { position: relative; padding: 8px 10px 9px; border: 0; border-radius: 7px 7px 0 0; background: transparent; color: var(--dsw-alias-label-secondary); font-size: 13px; font-weight: 550; }
.vf-tab:hover { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-2); }
.vf-tab[aria-selected="true"] { color: var(--dsw-alias-label-primary); }
.vf-tab[aria-selected="true"]::after { content: ""; position: absolute; left: 10px; right: 10px; bottom: -1px; height: 2px; border-radius: 2px; background: var(--dsw-alias-brand-primary); }
.vf-drawer-body { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 14px 18px 24px; scrollbar-color: var(--dsw-alias-border-l2) transparent; }
.vf-drawer-body[hidden] { display: none; }
.vf-panel-section { margin-bottom: 16px; }
.vf-checklist { display: flex; flex-direction: column; gap: 3px; margin: 0; padding: 0; list-style: none; }
.vf-checklist li { display: flex; align-items: flex-start; gap: 7px; padding: 3px 0; color: var(--dsw-alias-label-primary); font-size: 12.5px; line-height: 1.5; }
.vf-check { flex: 0 0 15px; display: inline-flex; align-items: center; justify-content: center; width: 15px; height: 15px; margin-top: 2px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 4px; color: transparent; }
.vf-check-done { border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 55%, var(--dsw-alias-border-l2)); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 14%, transparent); color: var(--dsw-alias-state-success-primary); }
.vf-check-doing { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-brand-primary); }
.vf-check-doing::after { content: ""; width: 5px; height: 5px; border-radius: 50%; background: var(--dsw-alias-brand-primary); }
.vf-check-todo .vf-checklist-text { color: var(--dsw-alias-label-secondary); }
.vf-checklist-text { min-width: 0; overflow-wrap: anywhere; }
.vf-msgs { display: flex; flex-direction: column; gap: 9px; }
.vf-msg { padding: 9px 10px 9px 11px; border: 1px solid var(--dsw-alias-border-l1); border-left-width: 3px; border-radius: 8px; background: var(--dsw-alias-bg-base); }
.vf-msg-user { border-left-color: var(--dsw-alias-brand-primary); }
.vf-msg-agent { border-left-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 55%, var(--dsw-alias-state-idle-primary)); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 4%, var(--dsw-alias-bg-base)); }
.vf-msg-assistant { border-left-color: var(--dsw-alias-state-success-primary); }
.vf-msg-tool, .vf-msg-tool-result { border-left-color: var(--dsw-alias-state-idle-primary); background: var(--dsw-alias-bg-layer-2); }
.vf-msg-head { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; margin-bottom: 4px; color: var(--dsw-alias-label-secondary); font-size: 11px; }
.vf-msg-role { color: var(--dsw-alias-label-primary); font-weight: 600; }
.vf-msg-time { margin-left: auto; font-size: 10.5px; white-space: nowrap; }
.vf-msg-model { overflow: hidden; max-width: 100%; text-overflow: ellipsis; white-space: nowrap; font-size: 10.5px; }
.vf-msg-text { margin: 0; color: var(--dsw-alias-label-primary); font-size: 12.5px; line-height: 1.58; white-space: pre-wrap; overflow-wrap: anywhere; }
.vf-tool-name { padding: 1px 5px; border-radius: 4px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 11px; }
.vf-tool-preview { margin: 0; color: var(--dsw-alias-label-secondary); font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 11.5px; line-height: 1.5; white-space: pre-wrap; overflow-wrap: anywhere; }
.vf-tool-result { margin-top: 6px; }
.vf-tool-result summary { cursor: pointer; color: var(--dsw-alias-label-secondary); font-size: 11.5px; user-select: none; }
.vf-tool-result summary:hover { color: var(--dsw-alias-label-primary); }
.vf-tool-result pre { margin: 6px 0 0; padding: 7px 8px; border-radius: 6px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font: 11.5px/1.5 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; white-space: pre-wrap; overflow-wrap: anywhere; }
.vf-tool-error { color: var(--dsw-alias-state-error-primary); }
.vf-notice { margin: 0; padding: 10px 12px; border: 1px dashed var(--dsw-alias-border-l2); border-radius: 9px; color: var(--dsw-alias-label-secondary); font-size: 12.5px; line-height: 1.55; background: var(--dsw-alias-bg-base); }
.vf-inline-error { margin: 8px 0 0; color: var(--dsw-alias-state-error-primary); font-size: 12px; overflow-wrap: anywhere; }
.vf-inline-ok { margin: 8px 0 0; color: var(--dsw-alias-state-success-primary); font-size: 12px; }
.vf-section { padding: 12px 0 15px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.vf-structured-items { margin: 4px 0 2px; padding: 10px 12px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; background: var(--dsw-alias-bg-base); }
.vf-structured-items > summary { cursor: pointer; color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 600; }
.vf-structured-items[open] > summary { margin-bottom: 8px; }
.vf-structured-items .vf-section { padding: 10px 0 12px; }
.vf-structured-items .vf-section:last-of-type { border-bottom: 0; padding-bottom: 2px; }
.vf-section:first-child { padding-top: 0; }
.vf-section:last-of-type { border-bottom: 0; }
.vf-section-title { display: flex; align-items: center; gap: 6px; margin: 0 0 4px; color: var(--dsw-alias-label-primary); font-size: 13.5px; font-weight: 650; }
.vf-section-count { margin-left: auto; color: var(--dsw-alias-label-secondary); font-size: 11px; font-weight: 500; }
.vf-section-hint { margin: 0 0 8px; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.5; }
.vf-section-note { margin-top: 12px; color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.55; }
.vf-textarea, .vf-input { display: block; width: 100%; min-width: 0; padding: 8px 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font-size: 13px; line-height: 1.5; }
.vf-textarea { resize: vertical; min-height: 86px; }
.vf-textarea.vf-task-grow { resize: none; overflow-y: hidden; }
.vf-input::placeholder, .vf-textarea::placeholder { color: var(--dsw-alias-label-secondary); opacity: .75; }
.vf-field-row { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.vf-form-row { display: flex; align-items: center; gap: 7px; }
.vf-form-row .vf-input { flex: 1 1 auto; }
.vf-checkbox-row { display: flex; align-items: flex-start; gap: 8px; margin: 4px 0 9px; color: var(--dsw-alias-label-primary); font-size: 12.5px; line-height: 1.45; cursor: pointer; }
.vf-checkbox-row input { flex: 0 0 auto; width: 15px; height: 15px; margin: 2px 0 0; accent-color: var(--dsw-alias-brand-primary); }
.vf-range-row { display: flex; align-items: center; gap: 10px; }
.vf-range-row input[type="range"] { flex: 1 1 auto; min-width: 0; accent-color: var(--dsw-alias-brand-primary); }
.vf-number { flex: 0 0 66px; width: 66px; padding: 5px 7px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 7px; background: var(--dsw-alias-bg-base); }
.vf-auto-value { margin: 0 0 4px; color: var(--dsw-alias-label-secondary); font-size: 12px; }
.vf-form-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; margin-top: 9px; }
.vf-hint-inline { color: var(--dsw-alias-label-secondary); font-size: 11.5px; }
.vf-current-model { margin: 0 0 9px; color: var(--dsw-alias-label-secondary); font-size: 12px; overflow-wrap: anywhere; }
.vf-current-model strong { color: var(--dsw-alias-label-primary); font-weight: 550; }
.vf-item-list { display: flex; flex-direction: column; gap: 5px; margin: 0 0 9px; padding: 0; list-style: none; }
.vf-item { display: flex; align-items: flex-start; gap: 7px; padding: 6px 7px 6px 9px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 7px; background: var(--dsw-alias-bg-base); }
.vf-item-goal { border-left: 3px solid var(--dsw-alias-brand-primary); }
.vf-item-requirement { border-left: 3px solid var(--dsw-alias-state-success-primary); }
.vf-item-boundary { border-left: 3px solid var(--dsw-alias-state-warn-primary); }
.vf-item-main { flex: 1 1 auto; min-width: 0; }
.vf-item-text { display: block; color: var(--dsw-alias-label-primary); font-size: 12.5px; line-height: 1.5; overflow-wrap: anywhere; }
.vf-item-meta { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 2px; color: var(--dsw-alias-label-secondary); font-size: 10.5px; }
.vf-item-remove { flex: 0 0 auto; display: inline-flex; align-items: center; justify-content: center; width: 30px; height: 30px; padding: 0; border: 0; border-radius: 6px; background: transparent; color: var(--dsw-alias-label-secondary); }
.vf-item-remove:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 11%, transparent); color: var(--dsw-alias-state-error-primary); }
.vf-item-edit:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 11%, transparent); color: var(--dsw-alias-brand-primary); }
.vf-item-editing { align-items: flex-start; }
.vf-item-edit-actions { display: flex; flex: 0 0 auto; flex-wrap: wrap; gap: 4px; justify-content: flex-end; }
.vf-conflict-box { margin-top: 8px; padding: 9px 10px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 45%, var(--dsw-alias-border-l2)); border-radius: 8px; background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 7%, var(--dsw-alias-bg-base)); }
.vf-conflict-box p { margin: 4px 0 7px; font-size: 12px; line-height: 1.5; }
.vf-sync-notice { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; padding: 8px 10px; border-radius: 8px; font-size: 12px; line-height: 1.5; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); }
.vf-sync-notice.vf-sync-error { color: var(--dsw-alias-state-error-primary); border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 35%, transparent); }
.vf-banner + .vf-content { min-height: 0; }
.vf-confirm { display: flex; flex-direction: column; gap: 8px; margin: 0 18px 10px; padding: 10px 12px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 55%, var(--dsw-alias-border-l1)); border-radius: 9px; background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 9%, var(--dsw-alias-bg-layer-1)); }
.vf-confirm-title { margin: 0; color: var(--dsw-alias-label-primary); font-size: 13px; font-weight: 650; }
.vf-confirm-body { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.5; }
.vf-confirm-actions { display: flex; flex-wrap: wrap; gap: 7px; }
.vf-usage-panel { display: flex; flex-direction: column; gap: 10px; margin-bottom: 16px; padding: 11px 12px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; background: var(--dsw-alias-bg-base); }
.vf-cost-total { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
.vf-cost-total strong { color: var(--dsw-alias-label-primary); font-size: 20px; font-weight: 650; font-variant-numeric: tabular-nums; }
.vf-cost-total span { color: var(--dsw-alias-label-secondary); font-size: 11.5px; text-align: right; }
.vf-usage-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
.vf-usage-cell { min-width: 0; padding: 6px 7px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 7px; background: var(--dsw-alias-bg-layer-1); }
.vf-usage-cell-label { display: block; color: var(--dsw-alias-label-secondary); font-size: 10.5px; white-space: nowrap; }
.vf-usage-cell-value { display: block; margin-top: 2px; color: var(--dsw-alias-label-primary); font-size: 12.5px; font-weight: 600; font-variant-numeric: tabular-nums; white-space: nowrap; }
.vf-cost-notes { display: flex; flex-direction: column; gap: 4px; margin: 0; padding: 0; list-style: none; color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.55; }
.vf-cost-notes li { margin: 0; }
.vf-cost-warning { color: var(--dsw-alias-state-warn-primary); overflow-wrap: anywhere; }
.vf-conn-list { display: flex; flex-direction: column; gap: 5px; margin: 0 0 9px; padding: 0; list-style: none; }
.vf-conn-item { display: flex; align-items: center; gap: 6px; min-width: 0; padding: 5px 6px 5px 8px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 7px; background: var(--dsw-alias-bg-base); font-size: 12px; }
.vf-conn-path { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; }
.vf-conn-kind { flex: 0 0 auto; padding: 1px 5px; border-radius: 4px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); font-size: 10px; line-height: 1.55; white-space: nowrap; }
.vf-conn-kind-manual { color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, var(--dsw-alias-bg-layer-1)); }
.vf-conn-kind-workflow { color: var(--dsw-alias-state-success-primary); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 10%, var(--dsw-alias-bg-layer-1)); }
.vf-conn-form { display: flex; flex-direction: column; gap: 7px; margin-top: 8px; padding-top: 9px; border-top: 1px dashed var(--dsw-alias-border-l1); }
.vf-conn-form label { display: flex; flex-direction: column; gap: 3px; color: var(--dsw-alias-label-secondary); font-size: 11px; }
.vf-conn-form .vf-select { width: 100%; max-width: none; min-width: 0; }
.vf-modal-layer { position: fixed; inset: 0; z-index: 1200; display: flex; align-items: center; justify-content: center; padding: 20px; background: color-mix(in srgb, var(--dsw-alias-label-primary) 30%, transparent); animation: vf-fade-in .14s ease-out; }
.vf-dialog { display: flex; flex-direction: column; gap: 12px; width: min(540px, 100%); max-height: calc(100vh - 40px); overflow-y: auto; padding: 18px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 14px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); box-shadow: 0 14px 40px color-mix(in srgb, var(--dsw-alias-label-primary) 22%, transparent); outline: none; }
.vf-dialog-title { margin: 0; font-size: 18px; font-weight: 650; letter-spacing: -0.01em; }
.vf-dialog-sub { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.5; overflow-wrap: anywhere; }
.vf-dialog-field { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.vf-dialog-field-label { color: var(--dsw-alias-label-primary); font-size: 12.5px; font-weight: 600; }
.vf-dialog-field-hint { color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.5; }
.vf-dialog-field-row { display: flex; gap: 10px; align-items: flex-start; flex-wrap: wrap; }
.vf-dialog .vf-select { width: 100%; max-width: none; min-width: 0; }
.vf-dialog .vf-textarea { min-height: 108px; }
.vf-dialog-warning { margin: 0; padding: 8px 10px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 45%, var(--dsw-alias-border-l2)); border-radius: 8px; background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 9%, var(--dsw-alias-bg-layer-1)); color: var(--dsw-alias-label-primary); font-size: 12px; line-height: 1.55; }
.vf-template-validation { padding: 8px 10px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 45%, var(--dsw-alias-border-l2)); border-radius: 8px; background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 9%, var(--dsw-alias-bg-layer-1)); color: var(--dsw-alias-label-primary); font-size: 12px; line-height: 1.5; }
.vf-template-validation strong { display: block; margin-bottom: 4px; }
.vf-template-validation ul { margin: 0; padding-left: 18px; }
.vf-template-history { padding: 6px 10px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; background: var(--dsw-alias-bg-layer-2); font-size: 12px; }
.vf-template-history summary { cursor: pointer; color: var(--dsw-alias-label-secondary); }
.vf-template-history-list { display: flex; flex-direction: column; gap: 6px; margin-top: 6px; }
.vf-template-history-item { display: flex; align-items: center; flex-wrap: wrap; justify-content: space-between; gap: 8px; padding: 6px 0; border-top: 1px solid var(--dsw-alias-border-l1); }
.vf-template-history-meta { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.vf-template-history-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 4px; }
.vf-template-diff { flex: 1 0 100%; max-height: 220px; overflow: auto; padding: 4px 6px; border-radius: 6px; background: var(--dsw-alias-bg-layer-1); font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 11px; line-height: 1.45; white-space: pre-wrap; overflow-wrap: anywhere; }
.vf-template-diff-line.vf-diff-add { color: var(--dsw-alias-state-success-primary); }
.vf-template-diff-line.vf-diff-remove { color: var(--dsw-alias-state-error-primary); }
.vf-dialog-actions { display: flex; justify-content: flex-end; flex-wrap: wrap; gap: 8px; }
.vf-inline-success { margin: 0; color: var(--dsw-alias-state-success-primary); font-size: 12px; }
.vf-field-help { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.5; }
.vf-workspace-select { max-width: 160px; }
.vf-dialog-check { display: flex; align-items: center; gap: 8px; color: var(--dsw-alias-label-primary); font-size: 12.5px; line-height: 1.5; }
.vf-field-inline { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 8px; }
.vf-field-inline .vf-dialog-field { flex: 1 1 140px; }
.vf-automation-dialog { width: min(900px, calc(100vw - 32px)); max-height: min(90vh, 940px); }
.vf-template-editor-dialog { width: min(980px, calc(100vw - 32px)); }
.vf-template-editor-dialog .vf-dialog-actions { position: sticky; bottom: -18px; z-index: 3; margin: 4px -18px -18px; padding: 12px 18px; background: var(--dsw-alias-bg-layer-1); border-top: 1px solid var(--dsw-alias-border-l2); }
.vf-guardrails-dialog { width: min(720px, 100%); }
.vf-dag-runs { display: flex; flex-direction: column; gap: 8px; margin-top: 14px; }
.vf-dag-steps { margin: 4px 0 0; padding-left: 20px; display: flex; flex-direction: column; gap: 4px; font-size: 12px; }
.vf-dag-step { display: list-item; }
.vf-dag-step-failed { color: var(--dsw-alias-state-error-primary); }
.vf-dag-step-succeeded { color: var(--dsw-alias-state-success-primary); }
.vf-dag-step-waiting_approval { color: var(--dsw-alias-state-warn-primary); }
.vf-run-history { font-size: 11.5px; color: var(--dsw-alias-label-secondary); }
.vf-run-history summary { cursor: pointer; }
.vf-run-history ul { margin: 4px 0 0; padding-left: 18px; display: flex; flex-direction: column; gap: 2px; }
.vf-search-input { min-width: 150px; max-width: 240px; padding: 4px 8px; font-size: 12px; }
.vf-search-results { gap: 6px; }
.vf-audit-dialog { width: min(720px, 100%); }
.vf-audit-list { list-style: none; padding: 0; margin: 8px 0; display: flex; flex-direction: column; gap: 4px; max-height: 50vh; overflow: auto; font-size: 12px; }
.vf-preflight { display: flex; flex-direction: column; gap: 4px; margin: 8px 0; padding: 8px 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); }
.vf-cost-dialog { width: min(820px, 100%); }
.vf-stats-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin: 10px 0; }
.vf-stat-card { display: flex; flex-direction: column; gap: 2px; padding: 8px 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); }
.vf-stat-label { font-size: 11px; color: var(--dsw-alias-label-secondary); }
.vf-stat-value { font-size: 17px; }
.vf-cost-list { margin: 4px 0 8px; padding-left: 20px; display: flex; flex-direction: column; gap: 3px; font-size: 12px; }
.vf-btn:focus-visible, .vf-foot-btn:focus-visible, .vf-card:focus-visible, .vf-input:focus-visible, .vf-select:focus-visible, .vf-textarea:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary, currentColor); outline-offset: 1px; }
.vf-guardrail-events ul { margin: 4px 0 0; padding-left: 18px; display: flex; flex-direction: column; gap: 3px; color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.45; }
.vf-budget-warn { color: var(--dsw-alias-state-warn-primary); }
.vf-budget-exceeded { color: var(--dsw-alias-state-error-primary); }
.vf-card.vf-card-budget-exceeded { border-color: var(--dsw-alias-state-error-primary); }
.vf-auto-tabs { display: flex; flex-wrap: wrap; gap: 7px; }
.vf-auto-panel { display: flex; flex-direction: column; gap: 9px; min-width: 0; }
.vf-template-item { display: flex; flex-direction: column; gap: 5px; min-width: 0; padding: 10px 11px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; background: var(--dsw-alias-bg-layer-2); }
.vf-template-head { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; min-width: 0; }
.vf-template-head strong { font-size: 13px; overflow-wrap: anywhere; }
.vf-template-meta { color: var(--dsw-alias-label-secondary); font-size: 11.5px; }
.vf-template-meta { display: flex; flex-wrap: wrap; gap: 3px 0; }
.vf-template-meta span + span::before { content: '·'; margin: 0 5px; opacity: .55; }
.vf-template-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: 8px 0 4px; }
.vf-template-toolbar .vf-input { flex: 1 1 220px; min-width: 0; }
.vf-template-filter { display: flex; flex-wrap: wrap; gap: 4px; }
.vf-template-validation li.vf-validation-blocking { color: var(--dsw-alias-state-error-primary, #b42318); font-weight: 600; }
.vf-template-validation li.vf-validation-advisory { opacity: .78; }
.vf-template-runform { display: flex; flex-direction: column; gap: 8px; margin-top: 4px; padding-top: 9px; border-top: 1px dashed var(--dsw-alias-border-l2); }
.vf-template-runform .vf-dialog-field-hint { font-size: 11px; }
@media (max-width: 680px) {
  .vf-topbar { padding: 12px 14px 8px; gap: 9px; }
  .vf-brand-sub { display: none; }
  .vf-brand-title { font-size: 17px; }
  .vf-summary-strip { padding: 0 14px 10px; gap: 6px 12px; }
  .vf-btn-label { display: none; }
  .vf-btn { padding-left: 9px; padding-right: 9px; }
  .vf-select { max-width: 190px; min-width: 120px; }
  .vf-root-pill { max-width: 100%; }
  .vf-root-pill strong { max-width: 180px; }
  .vf-banner { margin-left: 14px; margin-right: 14px; }
  .vf-drawer-metrics { grid-template-columns: 1fr 1fr; }
  .vf-usage-grid { grid-template-columns: 1fr 1fr; }
  .vf-dialog { padding: 14px; }
  .vf-automation-dialog { width: calc(100vw - 20px); max-height: calc(100vh - 20px); }
  .vf-workspace-select { max-width: 130px; }
  .vf-card.vf-card-editing { width: 100%; max-height: none; overflow-y: visible; }
  .vf-list { padding: 12px 14px 22px; }
  .vf-legend { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .vf-root *, .vf-root *::before, .vf-root *::after { animation-duration: .001ms !important; animation-iteration-count: 1 !important; transition-duration: .001ms !important; }
}
`;

    /* ------------------------------------------------------------------ */
    /* Viewflow components are inserted below.                             */
    /* ------------------------------------------------------------------ */
    function NavGlyph({ size }) {
      const edge = Math.max(16, Math.min(typeof size === 'number' ? size : 20, 24));
      return h('span', { style: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center' } },
        h(IconFlow, { size: edge }));
    }

    function StatusBadge({ status, t }) {
      return h('span', { className: `vf-status vf-status-${status || 'idle'}` },
        h('span', { className: 'vf-status-dot', 'aria-hidden': true }),
        h('span', null, t(`status.${status || 'idle'}`)));
    }

    function ProgressBar({ value, running, t }) {
      const known = typeof value === 'number' && Number.isFinite(value);
      const rounded = known ? Math.round(value) : null;
      return h('div', { className: 'vf-progress' },
        known
          ? h('div', {
              className: 'vf-bar', role: 'progressbar', 'aria-label': t('card.progressLabel'),
              'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': rounded,
            }, h('div', { className: 'vf-bar-fill', style: { width: `${Math.max(0, Math.min(100, rounded))}%` } }))
          : h('div', {
              className: `vf-bar${running ? ' vf-bar-indeterminate' : ''}`, role: 'progressbar',
              'aria-label': t('card.progressLabel'), 'aria-valuetext': running ? t('progress.pending') : t('progress.source.none'),
            }, running ? h('div', { className: 'vf-bar-fill vf-bar-shimmer' }) : null),
        h('span', { className: 'vf-progress-pct' }, known ? `${rounded}%` : (running ? t('progress.pending') : '—')),
      );
    }

    function CardInlineEditor({ node, graph, t, onMutated, onClose }) {
      const [name, setName] = useState(node.name || '');
      const [nameDirty, setNameDirty] = useState(false);
      const [task, setTask] = useState(node.task || '');
      const [taskDirty, setTaskDirty] = useState(false);
      const [models, setModels] = useState(null);
      const [modelError, setModelError] = useState(null);
      const [providerId, setProviderId] = useState(node.model?.provider || '');
      const [modelId, setModelId] = useState(node.model?.model || '');
      const [effortId, setEffortId] = useState(node.model?.reasoningEffort || '');
      const [modelTouched, setModelTouched] = useState(false);
      const [busy, setBusy] = useState(null);
      const [message, setMessage] = useState(null);
      const [failed, setFailed] = useState(false);
      const taskRef = useRef(null);
      useTaskTextareaAutoHeight(taskRef, task, true, 600);
      const modelDisabled = node.external || (node.continuable === false && !node.isRoot);

      useEffect(() => {
        if (!taskDirty) setTask(node.task || '');
      }, [node.task]);
      useEffect(() => {
        if (!nameDirty) setName(node.name || '');
      }, [node.name]);

      useEffect(() => {
        const timer = setTimeout(() => {
          try { taskRef.current?.focus?.(); } catch { /* focus is best-effort */ }
        }, 0);
        return () => clearTimeout(timer);
      }, []);

      useEffect(() => {
        if (modelDisabled) return undefined;
        let alive = true;
        fetchModels(false).then((value) => {
          if (!alive) return;
          setModels(value);
          setModelError(null);
        }).catch((error) => { if (alive) setModelError(errorText(error)); });
        return () => { alive = false; };
      }, [modelDisabled]);

      const providers = Array.isArray(models?.providers) ? models.providers : [];
      const available = providers.filter(provider => Array.isArray(provider.models) && provider.models.length > 0);
      const selectedProvider = available.find(provider => provider.id === providerId) || available[0] || null;
      const selectedModelId = selectedProvider && selectedProvider.models.some(model => model.id === modelId)
        ? modelId : (selectedProvider?.models?.[0]?.id || '');
      const selectedModel = selectedProvider?.models?.find(model => model.id === selectedModelId) || null;
      const reasoningEfforts = Array.isArray(selectedModel?.reasoning?.efforts) ? selectedModel.reasoning.efforts : [];

      useEffect(() => {
        if (!models || modelDisabled) return;
        const preferred = providerId || node.model?.provider || '';
        let provider = available.find(candidate => candidate.id === preferred);
        if (!provider) provider = available.find(candidate => candidate.id === node.model?.provider) || available[0];
        if (!provider) {
          if (providerId !== '') setProviderId('');
          if (modelId !== '') setModelId('');
          return;
        }
        if (provider.id !== providerId) setProviderId(provider.id);
        if (!provider.models.some(model => model.id === modelId)) setModelId(provider.models[0].id);
      }, [models, providerId, modelId, node.model?.provider, modelDisabled]);

      useEffect(() => {
        setEffortId(node.model?.reasoningEffort || '');
      }, [node.model?.provider, node.model?.model, node.model?.reasoningEffort]);

      const currentEffort = node.model?.reasoningEffort || '';
      const selectedEffort = reasoningEfforts.length > 0
        ? (reasoningEfforts.some(effort => effort.id === effortId) ? effortId : '')
        : ((node.model?.provider === selectedProvider?.id && node.model?.model === selectedModelId) ? currentEffort : '');
      const modelDiffers = Boolean(selectedProvider && selectedModelId
        && (!node.model || node.model.provider !== selectedProvider.id || node.model.model !== selectedModelId || selectedEffort !== currentEffort));
      const modelDirty = modelTouched && modelDiffers;
      const hasChanges = nameDirty || taskDirty || modelDirty;
      const trimmedName = name.trim();
      const nameCollision = nameDirty && trimmedName
        ? (graph?.nodes || []).find(other => other.id !== node.id && (other.name || '').trim() === trimmedName) || null
        : null;
      const nameInvalid = Boolean(nameCollision);

      const reloadModels = async () => {
        setModelError(null);
        setModels(null);
        try {
          setModels(await fetchModels(true));
        } catch (error) {
          setModelError(errorText(error));
        }
      };

      const queueInlineInstructionSync = () => {
        queueInstructionSync(graph.rootId, node.id, (updatedGraph, error) => {
          if (updatedGraph) onMutated?.(updatedGraph);
          if (error) {
            setFailed(true);
            setMessage(t('settings.syncFailed', { message: errorText(error) }));
          } else {
            setMessage(t('settings.syncDone'));
          }
        });
      };

      const apply = async () => {
        if (busy) return;
        if (nameInvalid) {
          setFailed(true);
          setMessage(t('card.nameTaken', { name: trimmedName }));
          return;
        }
        if (!hasChanges) {
          setFailed(false);
          setMessage(t('card.editNoChanges'));
          return;
        }
        setBusy('apply');
        setFailed(false);
        setMessage(null);
        let hadError = false;
        if (nameDirty || taskDirty) {
          const patch = {};
          if (nameDirty) patch.displayName = name.trim() ? name.trim() : null;
          if (taskDirty) patch.task = task.trim() ? task : null;
          try {
            const value = await callRpc('update_node', {
              rootId: graph.rootId, nodeId: node.id,
              patch,
            });
            onMutated(value.graph);
            if (nameDirty) setNameDirty(false);
            if (taskDirty) setTaskDirty(false);
            const updated = value.graph?.nodes?.find(candidate => candidate.id === node.id);
            if (updated) {
              setTask(updated.task || '');
              setName(updated.name || '');
            }
            if (taskDirty) queueInlineInstructionSync();
          } catch (error) {
            hadError = true;
            setFailed(true);
            setMessage(errorText(error));
          }
        }
        if (!hadError && modelDirty && selectedProvider && selectedModelId) {
          try {
            const selection = { provider: selectedProvider.id, model: selectedModelId };
            if (selectedEffort) selection.reasoningEffort = selectedEffort;
            const value = await callRpc('set_model', {
              rootId: graph.rootId, nodeId: node.id,
              selection,
            });
            onMutated(value.graph);
            setModelTouched(false);
            const updated = value.graph?.nodes?.find(candidate => candidate.id === node.id);
            if (updated) setEffortId(updated.model?.reasoningEffort || '');
          } catch (error) {
            hadError = true;
            setFailed(true);
            setMessage(errorText(error));
          }
        }
        if (!hadError) setMessage(t('card.editSaved'));
        setBusy(null);
      };

      const requestClose = () => {
        if (hasChanges && typeof window !== 'undefined' && typeof window.confirm === 'function'
          && !window.confirm(t('card.editDiscardConfirm'))) return;
        onClose?.();
      };

      const modelField = modelDisabled
        ? h('p', { className: 'vf-section-hint' }, t(node.external ? 'settings.model.unavailable' : 'settings.model.notContinuable'))
        : !models && !modelError
          ? h('p', { className: 'vf-section-hint' }, t('settings.model.loading'))
          : modelError
            ? h('div', null,
                h('p', { className: 'vf-inline-error', role: 'alert' }, `${t('error.action')}：${modelError}`),
                h('button', { type: 'button', className: 'vf-btn vf-btn-small', onClick: reloadModels }, t('action.retry')))
            : h('div', { className: 'vf-card-edit-model' },
                available.length === 0
                  ? h('p', { className: 'vf-section-hint' }, t('settings.model.noAvailable'))
                  : h(React.Fragment, null,
                      h('select', {
                        className: 'vf-select', value: selectedProvider?.id || '', 'aria-label': t('settings.model.provider'),
                        onChange: (event) => {
                          const nextId = event.target.value;
                          setProviderId(nextId);
                          const nextProvider = available.find(candidate => candidate.id === nextId);
                          const nextModelId = nextProvider?.models?.[0]?.id || '';
                          const nextEfforts = nextProvider?.models?.find(model => model.id === nextModelId)?.reasoning?.efforts || [];
                          setModelId(nextModelId);
                          setEffortId(previous => nextEfforts.some(effort => effort.id === previous) ? previous : '');
                          setModelTouched(true);
                          setMessage(null);
                          setFailed(false);
                        },
                      }, available.map(provider => h('option', { key: provider.id, value: provider.id }, provider.name || provider.id))),
                      selectedProvider ? h('select', {
                        className: 'vf-select', value: selectedModelId, 'aria-label': t('settings.model.model'),
                        onChange: (event) => {
                          const nextId = event.target.value;
                          const nextEfforts = selectedProvider.models.find(model => model.id === nextId)?.reasoning?.efforts || [];
                          setModelId(nextId);
                          setEffortId(previous => nextEfforts.some(effort => effort.id === previous) ? previous : '');
                          setModelTouched(true);
                          setMessage(null);
                          setFailed(false);
                        },
                      }, selectedProvider.models.map(model => h('option', { key: model.id, value: model.id },
                        model.name && model.name !== model.id ? `${model.name} (${model.id})` : model.id))) : null,
                      selectedProvider ? h('select', {
                        className: 'vf-select', value: selectedEffort, 'aria-label': t('settings.model.effort'),
                        disabled: reasoningEfforts.length === 0, title: t('settings.model.effortHint'),
                        onChange: (event) => {
                          setEffortId(event.target.value);
                          setModelTouched(true);
                          setMessage(null);
                          setFailed(false);
                        },
                      }, reasoningEfforts.length === 0
                        ? h('option', { value: '' }, t('settings.model.effortUnsupported'))
                        : [
                            h('option', { key: 'default', value: '' }, selectedModel?.reasoning?.defaultEffort
                              ? t('settings.model.effortDefaultWith', {
                                  effort: reasoningEfforts.find(effort => effort.id === selectedModel.reasoning.defaultEffort)?.name || selectedModel.reasoning.defaultEffort,
                                })
                              : t('settings.model.effortDefault')),
                            ...reasoningEfforts.map(effort => h('option', {
                              key: effort.id, value: effort.id, title: effort.description || undefined,
                            }, effort.name || effort.id)),
                          ]) : null,
                    ));

      return h('div', { className: 'vf-card-edit-body', onClick: (event) => event.stopPropagation() },
        h('p', { className: 'vf-section-hint' }, t('card.editIntro')),
        h('div', { className: 'vf-card-edit-field' },
          h('span', { className: 'vf-card-edit-label' }, t('card.nameLabel')),
          h('input', {
            type: 'text', className: 'vf-input', maxLength: 80, value: name,
            placeholder: t('card.namePlaceholder'), 'aria-label': t('card.nameLabel'),
            'aria-invalid': nameInvalid,
            onChange: (event) => { setName(event.target.value); setNameDirty(true); setMessage(null); setFailed(false); },
            onKeyDown: (event) => { if (event.key === 'Enter') { event.preventDefault(); void apply(); } },
          }),
          nameCollision
            ? h('span', { className: 'vf-inline-error', role: 'alert' }, t('card.nameTaken', { name: trimmedName }))
            : h('span', { className: 'vf-section-hint' }, t('card.nameHint')),
        ),
        h('div', { className: 'vf-card-edit-field' },
          h('span', { className: 'vf-card-edit-label' }, t('settings.task.title')),
          h('textarea', {
            ref: taskRef, className: 'vf-textarea vf-task-grow', rows: 2, maxLength: 16000,
            value: task, placeholder: t('settings.task.placeholder'),
            'aria-label': t('settings.task.title'),
            onChange: (event) => { setTask(event.target.value); setTaskDirty(true); setMessage(null); setFailed(false); },
          }),
        ),
        h('div', { className: 'vf-card-edit-field' },
          h('span', { className: 'vf-card-edit-label' }, t('settings.model.title')),
          h('span', { className: 'vf-current-model' }, `${t('settings.model.current')}：`, h('strong', null,
            node.model ? `${node.model.provider}/${node.model.model}` : t('card.noModel'))),
          modelField,
        ),
        h('div', { className: 'vf-card-edit-actions' },
          h('button', { type: 'button', className: 'vf-btn vf-btn-small', disabled: Boolean(busy), onClick: requestClose }, t('card.editClose')),
          h('button', { type: 'button', className: 'vf-btn vf-btn-small vf-btn-accent', disabled: Boolean(busy) || !hasChanges || nameInvalid, onClick: apply },
            busy === 'apply' ? t('messages.saving') : t('card.editApply')),
        ),
        message ? h('p', { className: failed ? 'vf-inline-error' : 'vf-inline-ok', role: failed ? 'alert' : 'status' }, message) : null,
      );
    }

    const CHAT_DEFAULT_SIZE = { width: 320, height: 300 };
    const CHAT_SIZE_MEMORY = new Map();
    function clampChatSize(width, height) {
      return {
        width: Math.max(260, Math.min(960, Math.round(width))),
        height: Math.max(180, Math.min(720, Math.round(height))),
      };
    }
    function chatSizeKey(rootId, nodeId) {
      return `viewflow.cardChatSize.v2:${rootId}:${nodeId}`;
    }
    function readChatSize(rootId, nodeId) {
      const key = chatSizeKey(rootId, nodeId);
      let size = CHAT_SIZE_MEMORY.get(key) || null;
      if (!size) {
        try {
          if (typeof localStorage !== 'undefined') {
            const raw = localStorage.getItem(key);
            if (raw) size = JSON.parse(raw);
          }
        } catch { /* storage can be unavailable */ }
      }
      if (!size || !Number.isFinite(size.width) || !Number.isFinite(size.height)) return { ...CHAT_DEFAULT_SIZE };
      return clampChatSize(size.width, size.height);
    }
    function writeChatSize(rootId, nodeId, width, height) {
      const key = chatSizeKey(rootId, nodeId);
      const size = clampChatSize(width, height);
      CHAT_SIZE_MEMORY.set(key, size);
      try {
        if (typeof localStorage !== 'undefined') localStorage.setItem(key, JSON.stringify(size));
      } catch { /* storage can be unavailable */ }
    }

    const CHAT_PIN_MEMORY = new Map();
    function chatPinKey(rootId, nodeId) {
      return `viewflow.cardChatPin.v1:${rootId}:${nodeId}`;
    }
    function readChatPinned(rootId, nodeId) {
      const key = chatPinKey(rootId, nodeId);
      if (CHAT_PIN_MEMORY.has(key)) return CHAT_PIN_MEMORY.get(key);
      try {
        if (typeof localStorage !== 'undefined') return localStorage.getItem(key) === '1';
      } catch { /* storage can be unavailable */ }
      return false;
    }
    function writeChatPinned(rootId, nodeId, pinned) {
      const key = chatPinKey(rootId, nodeId);
      CHAT_PIN_MEMORY.set(key, Boolean(pinned));
      try {
        if (typeof localStorage !== 'undefined') localStorage.setItem(key, pinned ? '1' : '0');
      } catch { /* storage can be unavailable */ }
    }

    const CHAT_SEEN_MEMORY = new Map();
    function chatSeenKey(rootId, nodeId) {
      return `viewflow.cardChatSeen.v1:${rootId}:${nodeId}`;
    }
    function readChatSeenCount(rootId, nodeId) {
      const key = chatSeenKey(rootId, nodeId);
      if (CHAT_SEEN_MEMORY.has(key)) return CHAT_SEEN_MEMORY.get(key);
      try {
        if (typeof localStorage !== 'undefined') {
          const raw = localStorage.getItem(key);
          if (raw !== null && raw !== '') {
            const value = Number(raw);
            if (Number.isFinite(value) && value >= 0) return value;
          }
        }
      } catch { /* storage can be unavailable */ }
      return null;
    }
    function writeChatSeenCount(rootId, nodeId, count) {
      const key = chatSeenKey(rootId, nodeId);
      CHAT_SEEN_MEMORY.set(key, count);
      try {
        if (typeof localStorage !== 'undefined') localStorage.setItem(key, String(count));
      } catch { /* storage can be unavailable */ }
    }

    function CardChat({ node, graph, t, onMutated, onClose, panelRef, pinned, onTogglePinned, onPause, pauseBusy }) {
      const [entries, setEntries] = useState([]);
      const [size, setSize] = useState(() => readChatSize(graph.rootId, node.id));
      const [loading, setLoading] = useState(true);
      const [error, setError] = useState(null);
      const [text, setText] = useState('');
      const [sending, setSending] = useState(false);
      const [sendError, setSendError] = useState(null);
      const [copiedId, setCopiedId] = useState(null);
      const [visibleLimit, setVisibleLimit] = useState(18);
      const [transcriptMeta, setTranscriptMeta] = useState({ total: 0, truncated: false });
      const logRef = useRef(null);
      const autoScrollRef = useRef(true);
      const previousVisibleRef = useRef('');
      const earlierAnchorRef = useRef(null);
      const resizeRef = useRef(null);

      useEffect(() => {
        let alive = true;
        const load = async (showLoading) => {
          if (showLoading && alive) setLoading(true);
          try {
            const value = await callRpc('transcript', { rootId: graph.rootId, nodeId: node.id });
            if (!alive) return;
            setEntries(Array.isArray(value?.entries) ? value.entries : []);
            setTranscriptMeta({ total: Number(value?.total) || 0, truncated: Boolean(value?.truncated) });
            setError(null);
          } catch (loadError) {
            if (alive) setError(errorText(loadError));
          } finally {
            if (alive) setLoading(false);
          }
        };
        void load(true);
        const timer = setInterval(() => { void load(false); }, 1800);
        return () => { alive = false; clearInterval(timer); };
      }, [graph.rootId, node.id]);

      useEffect(() => {
        const panel = panelRef?.current;
        if (!panel) return undefined;
        let frame = 0;
        const scheduleFrame = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : (fn) => setTimeout(fn, 16);
        const cancelFrame = typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame : clearTimeout;
        const rememberSize = () => {
          if (frame) cancelFrame(frame);
          frame = scheduleFrame(() => {
            const element = panelRef?.current;
            if (!element) return;
            const width = Math.round(parseFloat(element.style.width) || element.offsetWidth);
            const height = Math.round(parseFloat(element.style.height) || element.offsetHeight);
            if (width < 240 || height < 150) return;
            writeChatSize(graph.rootId, node.id, width, height);
            setSize(previous => previous.width === width && previous.height === height ? previous : { width, height });
          });
        };
        let observer = null;
        if (typeof ResizeObserver === 'function') {
          observer = new ResizeObserver(rememberSize);
          observer.observe(panel);
        }
        if (typeof window !== 'undefined') window.addEventListener('pointerup', rememberSize, true);
        return () => {
          if (frame) cancelFrame(frame);
          observer?.disconnect();
          if (typeof window !== 'undefined') window.removeEventListener('pointerup', rememberSize, true);
        };
      }, [panelRef, graph.rootId, node.id]);

      const conversation = [];
      for (const entry of Array.isArray(entries) ? entries : []) {
        if (entry.kind === 'user') {
          if (entry.sourceKind === undefined || entry.sourceKind === 'user' || entry.sourceKind === 'client' || entry.sourceKind === 'task') conversation.push(entry);
        } else if (entry.kind === 'assistant') {
          if (conversation.length > 0 && conversation[conversation.length - 1].kind === 'assistant') conversation[conversation.length - 1] = entry;
          else conversation.push(entry);
        }
      }
      const recent = conversation.slice(-visibleLimit);
      const visibleKey = recent.map(entry => entry.id).join('|');
      const hiddenConversationCount = Math.max(0, conversation.length - recent.length);
      const lastUserEntry = [...conversation].reverse().find(entry => entry.kind === 'user') || null;
      const canStopReply = node.status === 'running' && typeof onPause === 'function';
      const loadEarlier = () => {
        const element = logRef.current;
        if (!element || hiddenConversationCount <= 0) return;
        earlierAnchorRef.current = { top: element.scrollTop, height: element.scrollHeight };
        autoScrollRef.current = false;
        setVisibleLimit(limit => limit + 18);
      };

      useEffect(() => {
        const element = logRef.current;
        if (!element) return;
        if (visibleKey === previousVisibleRef.current) return;
        previousVisibleRef.current = visibleKey;
        if (autoScrollRef.current) element.scrollTop = element.scrollHeight;
      }, [visibleKey]);

      useLayoutEffect(() => {
        const anchor = earlierAnchorRef.current;
        if (!anchor) return;
        earlierAnchorRef.current = null;
        const element = logRef.current;
        if (element) element.scrollTop = anchor.top + Math.max(0, element.scrollHeight - anchor.height);
      }, [visibleLimit]);

      const sendContent = async (content, clearDraft) => {
        if (!content || sending) return;
        setSending(true);
        setSendError(null);
        autoScrollRef.current = true;
        try {
          const value = await callRpc('send_chat', { rootId: graph.rootId, nodeId: node.id, text: content });
          if (clearDraft) setText('');
          if (value?.graph) onMutated?.(value.graph);
          const transcript = await callRpc('transcript', { rootId: graph.rootId, nodeId: node.id });
          setEntries(Array.isArray(transcript?.entries) ? transcript.entries : []);
        } catch (sendingError) {
          setSendError(errorText(sendingError));
        } finally {
          setSending(false);
        }
      };
      const send = async () => {
        const content = text.trim();
        if (!content || sending) return;
        await sendContent(content, true);
      };
      const resendLast = async () => {
        if (sending || !lastUserEntry?.text) return;
        await sendContent(lastUserEntry.text, false);
      };

      const stop = (event) => event.stopPropagation();
      const formatMessageTime = (time) => {
        if (typeof time !== 'number' || !Number.isFinite(time)) return '';
        try { return new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' }).format(new Date(time)); }
        catch { return ''; }
      };
      const copyMessage = async (entry) => {
        const content = typeof entry.text === 'string' ? entry.text : '';
        if (!content) return;
        try {
          if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            await navigator.clipboard.writeText(content);
          } else {
            const area = document.createElement('textarea');
            area.value = content;
            area.style.position = 'fixed';
            area.style.opacity = '0';
            document.body.appendChild(area);
            area.select();
            const copied = document.execCommand('copy');
            area.remove();
            if (!copied) throw new Error('copy command failed');
          }
          setCopiedId(entry.id || null);
          setTimeout(() => setCopiedId(previous => previous === (entry.id || null) ? null : previous), 1500);
        } catch {
          setSendError(t('card.copyFailed'));
        }
      };
      const beginResize = (event, mode) => {
        if (event.button !== undefined && event.button !== 0) return;
        event.preventDefault();
        event.stopPropagation();
        const panel = panelRef?.current;
        if (!panel) return;
        const rect = panel.getBoundingClientRect();
        const scale = (rect.width / Math.max(1, panel.offsetWidth)) || 1;
        resizeRef.current = {
          mode, pointerId: event.pointerId,
          startX: event.clientX, startY: event.clientY,
          startWidth: size.width, startHeight: size.height, scale,
        };
        try { event.currentTarget.setPointerCapture?.(event.pointerId); } catch { /* pointer capture is optional */ }
      };
      const moveResize = (event) => {
        const resize = resizeRef.current;
        if (!resize || resize.pointerId !== event.pointerId) return;
        event.preventDefault();
        event.stopPropagation();
        const dx = (event.clientX - resize.startX) / resize.scale;
        const dy = (event.clientY - resize.startY) / resize.scale;
        let width = resize.startWidth;
        let height = resize.startHeight;
        if (resize.mode === 'e' || resize.mode === 'se') width += dx;
        if (resize.mode === 's' || resize.mode === 'se') height += dy;
        setSize(clampChatSize(width, height));
      };
      const endResize = (event) => {
        if (!resizeRef.current) return;
        resizeRef.current = null;
        event?.stopPropagation?.();
      };
      const resizeHandle = (mode, className) => h('div', {
        className: `vf-chat-resize ${className}`, title: t('card.chatResizeHint'),
        'aria-hidden': true, 'data-no-drag': 'true',
        onPointerDown: (event) => beginResize(event, mode),
        onPointerMove: moveResize,
        onPointerUp: endResize,
        onPointerCancel: endResize,
        onLostPointerCapture: endResize,
      });
      return h('div', {
        className: 'vf-card-chat', ref: panelRef, 'data-no-drag': 'true', role: 'group', 'aria-label': t('card.chatTitle'),
        style: { width: `${size.width}px`, height: `${size.height}px` },
        onClick: stop, onPointerDown: stop, onPointerUp: stop, onPointerMove: stop, onWheel: stop,
      },
      h('div', { className: 'vf-card-chat-head' },
        h('div', null,
          h('strong', null, t('card.chatTitle')),
          h('span', { className: 'vf-section-hint', style: { fontSize: '10px', marginLeft: '6px' } }, t('card.chatResultsOnly')),
        ),
        h('div', { className: 'vf-card-chat-head-actions' },
          h('label', { className: 'vf-chat-pin', title: t('card.chatPinnedTitle') },
            h('input', {
              type: 'checkbox', checked: Boolean(pinned),
              onChange: (event) => onTogglePinned?.(event.target.checked),
            }),
            h('span', null, t('card.chatPinnedLabel')),
          ),
          h('button', {
            type: 'button', className: 'vf-icon-btn vf-icon-btn-bare', title: t('action.close'), 'aria-label': t('action.close'),
            onClick: (event) => { event.stopPropagation(); onClose?.(); },
          }, h(IconClose, { size: 13 })),
        ),
      ),
      h('div', {
        className: 'vf-card-chat-log', ref: logRef, role: 'log', 'aria-live': 'polite',
        onScroll: (event) => {
          const element = event.currentTarget;
          autoScrollRef.current = element.scrollHeight - element.scrollTop - element.clientHeight < 32;
        },
      },
        !loading && hiddenConversationCount > 0 ? h('button', {
          type: 'button', className: 'vf-chat-load-earlier', onClick: loadEarlier,
        }, t('card.loadEarlier', { count: Math.min(18, hiddenConversationCount) })) : null,
        !loading && transcriptMeta.truncated && hiddenConversationCount === 0
          ? h('p', { className: 'vf-section-hint' }, t('card.transcriptTruncated', { total: transcriptMeta.total }))
          : null,
        loading ? h('p', { className: 'vf-section-hint' }, t('card.chatLoading'))
          : recent.length === 0 ? h('p', { className: 'vf-section-hint' }, t('card.chatEmpty'))
            : recent.map((entry, index) => h('div', {
                key: entry.id || `${index}:${entry.time || ''}`, className: `vf-chat-msg vf-chat-${entry.kind}`,
              },
              h('div', { className: 'vf-chat-msg-meta' },
                h('span', { className: 'vf-chat-role' }, t(`card.chatRole.${entry.kind}`)),
                formatMessageTime(entry.time) ? h('span', { className: 'vf-chat-time' }, formatMessageTime(entry.time)) : null,
                h('button', {
                  type: 'button', className: 'vf-chat-copy',
                  title: t('card.copyMessage'), 'aria-label': t('card.copyMessage'),
                  onClick: (event) => { event.stopPropagation(); void copyMessage(entry); },
                }, copiedId === (entry.id || null) ? t('card.copied') : t('card.copy')),
              ),
              h('span', { className: 'vf-chat-text' }, entry.text || ''),
            )),
      ),
      error ? h('p', { className: 'vf-inline-error', role: 'alert' }, error) : null,
      sendError ? h('p', { className: 'vf-inline-error', role: 'alert' }, sendError) : null,
      lastUserEntry?.text || canStopReply ? h('div', { className: 'vf-chat-tools' },
        h('button', {
          type: 'button', className: 'vf-chat-tool-btn', disabled: sending || !lastUserEntry?.text,
          title: t('card.resendLastHint'), onClick: () => { void resendLast(); },
        }, sending ? t('card.chatSending') : t('card.resendLast')),
        canStopReply ? h('button', {
          type: 'button', className: 'vf-chat-tool-btn vf-chat-tool-danger', disabled: Boolean(pauseBusy) || sending,
          title: t('card.stopReplyHint'), onClick: () => { onPause?.(); },
        }, pauseBusy ? t('control.stopping') : t('card.stopReply')) : null,
      ) : null,
      h('div', { className: 'vf-card-chat-compose' },
        h('textarea', {
          className: 'vf-textarea vf-chat-input', rows: 2, value: text, maxLength: 16000,
          placeholder: t('card.chatPlaceholder'), 'aria-label': t('card.chatPlaceholder'),
          onChange: (event) => setText(event.target.value),
          onKeyDown: (event) => {
            if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); void send(); }
          },
        }),
        h('button', {
          type: 'button', className: 'vf-btn vf-btn-small vf-btn-accent', disabled: sending || !text.trim(),
          onClick: send,
        }, sending ? t('card.chatSending') : t('card.chatSend')),
      ),
      resizeHandle('e', 'vf-chat-resize-e'),
      resizeHandle('s', 'vf-chat-resize-s'),
      resizeHandle('se', 'vf-chat-resize-se'),
      );
    }

    function NodeCard({ node, pos, selected, current, narrow, t, onOpen, onOpenProgress, onGripDown, onGripMove, onGripUp, onPause, onResume, onRestart, onStop, onAddChild, onDelete, onQuickEdit, editing, graph, onMutated, onEditClose, controlBusy, wireActive, wireHover, onWireStart, clickGuardRef, onContextMenu }) {
      const [chatOpen, setChatOpen] = useState(false);
      const chatPanelRef = useRef(null);
      const nameClickTimerRef = useRef(0);
      useEffect(() => () => { clearTimeout(nameClickTimerRef.current); }, []);
      const [chatPinned, setChatPinnedState] = useState(() => readChatPinned(graph?.rootId || '', node.id));
      const setChatPinned = (next) => {
        const value = Boolean(next);
        setChatPinnedState(value);
        writeChatPinned(graph?.rootId || '', node.id, value);
      };
      const assistantCount = typeof node.stats?.assistantMessages === 'number' ? node.stats.assistantMessages : null;
      const [seenAssistantCount, setSeenAssistantCount] = useState(() => readChatSeenCount(graph?.rootId || '', node.id));
      useEffect(() => {
        if (assistantCount === null) return;
        if (seenAssistantCount === null || assistantCount < seenAssistantCount) {
          setSeenAssistantCount(assistantCount);
          writeChatSeenCount(graph?.rootId || '', node.id, assistantCount);
        } else if (chatOpen && assistantCount > seenAssistantCount) {
          setSeenAssistantCount(assistantCount);
          writeChatSeenCount(graph?.rootId || '', node.id, assistantCount);
        }
      }, [assistantCount, chatOpen, seenAssistantCount, graph?.rootId, node.id]);
      const unreadCount = assistantCount !== null && seenAssistantCount !== null && assistantCount > seenAssistantCount
        ? assistantCount - seenAssistantCount : 0;
      const lastReply = !chatOpen && typeof node.lastAssistantText === 'string'
        ? node.lastAssistantText.replace(/\s+/g, ' ').trim() : '';
      const taskText = node.task || t('card.noTask');
      const sourceLabel = node.taskSource === 'manual'
        ? (node.taskAuthor === 'user' ? t('task.author.user') : t('task.author.agent'))
        : node.taskSource === 'conversation' ? t('task.source.conversation')
          : node.taskSource === 'workflow' ? t('task.source.workflow') : t('task.source.none');
      const sourceClass = node.taskSource === 'manual' ? (node.taskAuthor === 'user' ? 'user' : 'agent') : 'auto';
      const progressSource = node.progressSource && node.progressSource !== 'none'
        ? t(`progress.source.${node.progressSource}`) : '';
      const workflowText = node.workflow
        ? ([node.workflow.phase, node.workflow.runName].filter(Boolean).join(' · ') || t('card.role.workflow'))
        : null;
      const checklist = Array.isArray(node.checklist) ? node.checklist : [];
      const todoDone = checklist.filter(item => item.status === 'completed').length;
      const counts = node.itemCounts || {};
      const style = narrow ? undefined : { left: `${pos.x}px`, top: `${pos.y}px` };
      const classes = ['vf-card'];
      if (selected) classes.push('vf-card-selected');
      if (current) classes.push('vf-card-current');
      if (node.status === 'running') classes.push('vf-card-running');
      if (node.status === 'paused') classes.push('vf-card-paused');
      if (node.budget?.exceeded) classes.push('vf-card-budget-exceeded');
      if (chatOpen) classes.push('vf-card-chat-open');
      const canChat = Boolean(node.sessionAvailable) && !node.external && (node.isRoot || node.continuable !== false);
      useEffect(() => {
        if (!chatOpen || !canChat || chatPinned) return undefined;
        const isOwnChatToggle = (target) => Boolean(target && typeof target.closest === 'function'
          && target.closest('[data-vf-chat-toggle]')?.getAttribute('data-vf-chat-toggle') === node.id);
        const onPointerDown = (event) => {
          if (chatPanelRef.current?.contains?.(event.target)) return;
          if (isOwnChatToggle(event.target)) return;
          setChatOpen(false);
        };
        const onWheel = (event) => {
          if (chatPanelRef.current?.contains?.(event.target)) return;
          if (event.target && typeof event.target.closest === 'function' && event.target.closest('.vf-card-chat')) {
            setChatOpen(false);
            return;
          }
          event.preventDefault();
          event.stopPropagation();
          setChatOpen(false);
        };
        window.addEventListener('pointerdown', onPointerDown, true);
        window.addEventListener('wheel', onWheel, { capture: true, passive: false });
        return () => {
          window.removeEventListener('pointerdown', onPointerDown, true);
          window.removeEventListener('wheel', onWheel, true);
        };
      }, [chatOpen, canChat, chatPinned, node.id]);
      const title = taskText;
      const chips = [];
      if (node.budget) {
        const pct = node.budget.pct;
        const budgetLevel = node.budget.exceeded ? 'exceeded' : pct >= 80 ? 'danger' : pct >= 50 ? 'warn' : 'ok';
        chips.push(h('span', {
          className: `vf-chip vf-budget-${budgetLevel}`, key: 'budget',
          title: t('budget.cardTitle', { used: formatCny(node.budget.usedCny), limit: formatCny(node.budget.limitCny) }),
        }, t('budget.cardChip', { pct })));
      }
      if (workflowText) {
        chips.push(h('span', { className: 'vf-chip vf-chip-workflow', key: 'workflow', title: node.workflow?.description || workflowText },
          h('span', null, workflowText)));
      }
      if (counts.goals > 0) chips.push(h('span', { className: 'vf-chip vf-chip-goal', key: 'goals' }, t('card.chip.goal', { count: counts.goals })));
      if (counts.requirements > 0) chips.push(h('span', { className: 'vf-chip vf-chip-requirement', key: 'requirements' }, t('card.chip.requirement', { count: counts.requirements })));
      if (counts.boundaries > 0) chips.push(h('span', { className: 'vf-chip vf-chip-boundary', key: 'boundaries' }, t('card.chip.boundary', { count: counts.boundaries })));
      if (checklist.length > 0) chips.push(h('span', { className: 'vf-chip', key: 'todos' }, t('card.todoSummary', { done: todoDone, total: checklist.length })));
      const visibleChips = chips.slice(0, 2);
      if (chips.length > 2) {
        const hiddenHint = chips.map(chip => (chip.props && typeof chip.props.children === 'string' ? chip.props.children : '')).filter(Boolean).join(' · ');
        visibleChips.push(h('span', { className: 'vf-chip', key: 'more-chips', title: hiddenHint || undefined }, `+${chips.length - 2}`));
      }
      const modelTitle = node.model ? node.model.model : t('card.noModel');
      const usage = node.subtreeUsage ?? node.usage;
      const costInfo = node.subtreeCost ?? node.cost;
      const hasLocalLog = Boolean(usage) && !node.external;
      const usageText = hasLocalLog ? `${formatTokens(usage.totalTokens)} ${t('usage.tokensShort')}` : t('usage.noData');
      const subtreeIncomplete = node.subtreeIncomplete === true;
      const costText = hasLocalLog ? formatCostTextWithIncomplete(costInfo, t, subtreeIncomplete) : '—';
      const costUnknown = !hasLocalLog || !costInfo || costInfo.known === false || (costInfo.pricedCalls === 0 && costInfo.unpricedCalls > 0) || subtreeIncomplete;
      const usageTitle = hasLocalLog
        ? `${(node.childCount ?? 0) > 0 ? `${t('usage.subtreeTotal')} · ` : ''}${t('usage.tokensLabel')}: ${usage.totalTokens.toLocaleString()} · ${t('usage.estimatedCost')}: ${costText}${subtreeIncomplete ? ` · ${t('usage.incompleteNote')}` : ''}`
        : t('usage.noData');
      const controlAllowed = node.isRoot || node.continuable !== false;
      const showControl = Boolean(node.sessionAvailable) && !node.external;
      const canPause = node.status === 'running' && controlAllowed;
      const canResume = node.status === 'paused' && controlAllowed;
      const canRestart = !canPause && !canResume && controlAllowed && showControl;
      const controlLabel = controlBusy === 'pause' ? t('control.pausing')
        : controlBusy === 'resume' ? t('control.resuming')
          : controlBusy === 'stop' ? t('control.stopping')
          : controlBusy === 'restart' ? t('control.restarting')
            : canResume ? t('control.resume') : canPause ? t('control.pause')
              : controlAllowed ? t('control.restart') : t('control.pause');
      const controlTitle = !controlAllowed ? t('control.notContinuable')
        : canResume ? t('control.resumeTitle') : canPause ? t('control.pauseTitle') : t('control.restartTitle');
      const controlIcon = canResume ? IconPlay : canPause ? IconPause : IconRefresh;
      const stop = event => event.stopPropagation();
      const handleCardClick = (event) => {
        if (clickGuardRef?.current) return;
        const target = event.target;
        if (target && typeof target.closest === 'function' && target.closest('.vf-name-text')) {
          if (event.detail >= 2) {
            clearTimeout(nameClickTimerRef.current);
            nameClickTimerRef.current = 0;
            event.preventDefault();
            onQuickEdit?.(node.id);
            return;
          }
          clearTimeout(nameClickTimerRef.current);
          const modifiers = { ctrlKey: event.ctrlKey, metaKey: event.metaKey, shiftKey: event.shiftKey };
          nameClickTimerRef.current = setTimeout(() => {
            nameClickTimerRef.current = 0;
            onOpen(node.id, modifiers);
          }, 500);
          return;
        }
        onOpen(node.id, event);
      };
      const isDragInteractiveTarget = (target) => Boolean(target && typeof target.closest === 'function'
        && target.closest('button, a, input, textarea, select, label, [role="button"], [data-no-drag], [data-vf-input-node], [data-vf-output-node], .vf-port, .vf-name-text'));
      const startCardDrag = (event) => {
        if (isDragInteractiveTarget(event.target)) return;
        clearTimeout(nameClickTimerRef.current);
        nameClickTimerRef.current = 0;
        onGripDown?.(event, node.id);
      };
      if (editing) {
        return h('article', {
          className: `${classes.join(' ')} vf-card-editing`,
          style,
          role: 'group',
          'aria-label': t('card.aria', { name: node.name || shortId(node.id) }),
          'data-vf-node-id': node.id,
          onPointerDown: startCardDrag,
          onPointerMove: onGripMove,
          onPointerUp: onGripUp,
          onPointerCancel: onGripUp,
        },
        h('div', { className: 'vf-card-top' },
          narrow ? null : h('span', {
            className: 'vf-grip', title: t('card.drag'), 'aria-hidden': true,
            onClick: stop,
            onPointerDown: (event) => onGripDown(event, node.id),
            onPointerMove: onGripMove,
            onPointerUp: onGripUp,
            onPointerCancel: onGripUp,
          }, h(IconGrip, { size: 14 })),
          h('div', { className: 'vf-card-ident' },
            h('div', { className: 'vf-card-name' },
              h('span', {
                className: 'vf-name-text', title: t('card.renameHint'),
                onDoubleClick: (event) => { event.preventDefault(); event.stopPropagation(); onQuickEdit?.(node.id); },
              }, node.name || shortId(node.id)),
              current ? h('span', { className: 'vf-current-chip' }, t('card.current')) : null,
            ),
            h('div', { className: 'vf-card-role' },
              t(`card.role.${node.role || 'subagent'}`),
              node.external ? ` · ${t('card.external')}` : null,
              node.fullName && node.fullName !== node.name ? h('span', { className: 'vf-path' }, ` · ${node.fullName}`) : null,
            ),
          ),
          h('div', { className: 'vf-card-top-right' },
            h('div', { className: 'vf-top-usage', title: usageTitle, 'aria-label': usageTitle },
              h('span', { className: 'vf-top-tokens' }, h(IconCoins, { size: 11 }), usageText),
              h('span', { className: `vf-top-cost${costUnknown ? ' vf-usage-cost-unknown' : ''}` }, costText),
            ),
            h(StatusBadge, { status: node.status, t }),
          ),
        ),
        h(CardInlineEditor, { node, graph, t, onMutated, onClose: onEditClose }),
        );
      }
      return h('article', {
        className: classes.join(' '),
        style,
        role: 'group',
        'aria-label': t('card.aria', { name: node.name || shortId(node.id) }),
        'data-vf-node-id': node.id,
        onClick: handleCardClick,
        onContextMenu: (event) => { event.preventDefault(); event.stopPropagation(); onContextMenu?.(event, node.id); },
        onPointerDown: startCardDrag,
        onPointerMove: onGripMove,
        onPointerUp: onGripUp,
        onPointerCancel: onGripUp,
      },
      h('div', { className: 'vf-card-top' },
        narrow ? null : h('span', {
          className: 'vf-grip', title: t('card.drag'), 'aria-hidden': true,
          onClick: stop,
          onPointerDown: (event) => onGripDown(event, node.id),
          onPointerMove: onGripMove,
          onPointerUp: onGripUp,
          onPointerCancel: onGripUp,
        }, h(IconGrip, { size: 14 })),
        h('div', { className: 'vf-card-ident' },
          h('div', { className: 'vf-card-name' },
            h('span', {
                className: 'vf-name-text', title: t('card.renameHint'),
                onDoubleClick: (event) => { event.preventDefault(); event.stopPropagation(); onQuickEdit?.(node.id); },
              }, node.name || shortId(node.id)),
            current ? h('span', { className: 'vf-current-chip' }, t('card.current')) : null,
          ),
          h('div', { className: 'vf-card-role' },
            t(`card.role.${node.role || 'subagent'}`),
            node.external ? ` · ${t('card.external')}` : null,
            node.fullName && node.fullName !== node.name ? h('span', { className: 'vf-path' }, ` · ${node.fullName}`) : null,
          ),
        ),
        h('div', { className: 'vf-card-top-right' },
          h('div', { className: 'vf-top-usage', title: usageTitle, 'aria-label': usageTitle },
            h('span', { className: 'vf-top-tokens' }, h(IconCoins, { size: 11 }), usageText),
            h('span', { className: `vf-top-cost${costUnknown ? ' vf-usage-cost-unknown' : ''}` }, costText),
          ),
          h(StatusBadge, { status: node.status, t }),
        ),
      ),
      h('div', { className: 'vf-task-block' },
        h('div', { className: 'vf-block-head' },
          h('span', { className: 'vf-kicker' }, t('card.taskLabel')),
          h('span', { className: `vf-source-chip vf-source-${sourceClass}` }, sourceLabel),
        ),
        h('div', { className: `vf-task-text${node.task ? '' : ' vf-muted-italic'}`, title }, taskText),
      ),
      lastReply ? h('div', { className: 'vf-last-reply', title: node.lastAssistantText },
        h('span', { className: 'vf-kicker' }, t('card.lastReply')),
        h('span', { className: 'vf-last-reply-text' }, lastReply),
      ) : null,
      h('div', { className: 'vf-card-meta-grid' },
      h('div', { className: 'vf-model-row', title: `${t('card.modelLabel')} · ${modelTitle}` },
        h(IconChip, { size: 14 }),
        h('span', { className: 'vf-model-name' }, node.model ? node.model.model : t('card.noModel')),
        node.model?.reasoningEffort ? h('span', { className: 'vf-effort' }, node.model.reasoningEffort) : null,
      ),
      h('div', { className: 'vf-progress-row' },
        h('div', { className: 'vf-progress-head' },
          h('span', { className: 'vf-kicker' }, t('card.progressLabel')),
          h('span', { className: 'vf-progress-note' }, progressSource),
        ),
        h(ProgressBar, { value: node.progress, running: node.status === 'running', t }),
      ),
      ),
      h('div', { className: 'vf-chips' }, visibleChips),
      h('div', { className: 'vf-card-foot' },
        h('div', { className: 'vf-card-actions' },
          canChat ? h('button', {
            type: 'button', className: `vf-foot-btn${chatOpen ? ' vf-foot-btn-accent' : ''}`,
            'data-vf-chat-toggle': node.id,
            title: t('card.chatTitle'), 'aria-label': t('card.chatTitle'), 'aria-expanded': chatOpen,
            onClick: (event) => { event.stopPropagation(); setChatOpen(value => !value); },
          }, h(IconChat, { size: 12 }), h('span', null, t('card.chat')),
            unreadCount > 0 ? h('span', { className: 'vf-unread-badge', 'aria-label': t('card.unreadCount', { count: unreadCount }) }, unreadCount > 99 ? '99+' : String(unreadCount)) : null,
          ) : null,
          showControl ? h('button', {
            type: 'button',
            className: `vf-foot-btn${canResume ? ' vf-foot-btn-accent' : ''}`,
            disabled: Boolean(controlBusy) || !controlAllowed || (!canPause && !canResume && !canRestart),
            title: controlTitle, 'aria-label': controlTitle,
            onClick: (event) => {
              event.stopPropagation();
              if (canResume) onResume?.(node.id);
              else if (canPause) onPause?.(node.id);
              else if (canRestart) onRestart?.(node.id);
            },
          }, h(controlIcon, { size: 12 }), h('span', null, controlLabel)) : null,
          canPause || canResume ? h('button', {
            type: 'button', className: 'vf-foot-btn vf-foot-btn-icon vf-foot-btn-danger',
            disabled: Boolean(controlBusy) || !controlAllowed,
            title: t('control.stopTitle'), 'aria-label': t('control.stopTitle'),
            onClick: (event) => { event.stopPropagation(); onStop?.(node.id); },
          }, h(IconStop, { size: 12 })) : null,
          canResume ? h('button', {
            type: 'button', className: 'vf-foot-btn vf-foot-btn-icon',
            disabled: Boolean(controlBusy),
            title: t('control.restartTitle'), 'aria-label': t('control.restartTitle'),
            onClick: (event) => { event.stopPropagation(); onRestart?.(node.id); },
          }, h(IconRefresh, { size: 13 })) : null,
          h('button', {
            type: 'button', className: 'vf-foot-btn vf-foot-btn-icon',
            title: t('card.quickEditTitle'), 'aria-label': t('card.quickEditTitle'),
            onClick: (event) => { event.stopPropagation(); onQuickEdit?.(node.id); },
          }, h(IconEdit, { size: 12 })),
          node.sessionAvailable && !node.external ? h('button', {
            type: 'button', className: 'vf-foot-btn vf-foot-btn-icon',
            title: t('control.addChildTitle'), 'aria-label': t('control.addChildTitle'),
            onClick: (event) => { event.stopPropagation(); onAddChild?.(node.id); },
          }, h(IconPlus, { size: 14 })) : null,
          !node.isRoot ? h('button', {
            type: 'button', className: 'vf-foot-btn vf-foot-btn-icon vf-foot-btn-danger',
            title: t('control.delete'), 'aria-label': t('control.delete'),
            onClick: (event) => { event.stopPropagation(); onDelete?.(node.id); },
          }, h(IconTrash, { size: 13 })) : null,
        ),
        h('button', {
          type: 'button', className: 'vf-foot-open', title: t('card.openHint'), 'aria-label': t('card.openHint'),
          onClick: (event) => { event.stopPropagation(); (onOpenProgress || onOpen)(node.id); },
        }, h(IconChevron, { size: 13 })),
      ),
      chatOpen && canChat ? h(CardChat, {
        node, graph, t, onMutated, onClose: () => setChatOpen(false), panelRef: chatPanelRef,
        pinned: chatPinned, onTogglePinned: setChatPinned,
        onPause: onPause ? () => onPause(node.id) : null, pauseBusy: Boolean(controlBusy),
      }) : null,
      narrow ? null : h('span', {
        className: `vf-port vf-port-in${wireHover ? ' vf-port-hover' : ''}`,
        title: t('wire.inputTitle'), 'aria-hidden': true, 'data-vf-input-node': node.id,
        onClick: stop,
      }),
      narrow ? null : h('span', {
        className: `vf-port vf-port-out${wireActive ? ' vf-port-active' : ''}`,
        title: t('wire.outputTitle'), 'aria-hidden': true,
        onClick: stop,
        onPointerDown: (event) => onWireStart?.(event, node.id),
      }),
      );
    }
    function edgeGeometryFor(graph, localPos, layout) {
      if (!graph) return [];
      const byId = new Map(graph.nodes.map(node => [node.id, node]));
      const result = [];
      for (const edge of graph.edges) {
        const from = byId.get(edge.from);
        const to = byId.get(edge.to);
        if (!from || !to) continue;
        const a = localPos[from.id] || from.position;
        const b = localPos[to.id] || to.position;
        const x1 = a.x + layout.cardWidth;
        const y1 = a.y + PORT_OFFSET_Y;
        const x2 = b.x;
        const y2 = b.y + PORT_OFFSET_Y;
        const dx = Math.max(44, (x2 - x1) * 0.5);
        const c1x = x1 + dx;
        const c1y = y1;
        const c2x = x2 - dx;
        const c2y = y2;
        const mx = (x1 + 3 * c1x + 3 * c2x + x2) / 8;
        const my = (y1 + 3 * c1y + 3 * c2y + y2) / 8;
        const label = edge.phase || edge.workflowName || null;
        result.push({
          edge,
          path: `M ${x1} ${y1} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${x2} ${y2}`,
          mx,
          my,
          label: label ? clipText(label, 28) : null,
        });
      }
      return result;
    }

    let modelsCache = null;
    let modelsAt = 0;
    async function fetchModels(force = false) {
      const now = Date.now();
      if (!force && modelsCache && now - modelsAt < 60000) return modelsCache;
      const value = await callRpc('models', {});
      modelsCache = value;
      modelsAt = Date.now();
      return value;
    }

    let AGENT_CLIPBOARD_MEMORY = null;
    const AGENT_CLIPBOARD_STORAGE_KEY = 'viewflow.agentClipboard.v1';
    function readAgentClipboard() {
      if (AGENT_CLIPBOARD_MEMORY) return AGENT_CLIPBOARD_MEMORY;
      try {
        if (typeof sessionStorage !== 'undefined') {
          const raw = sessionStorage.getItem(AGENT_CLIPBOARD_STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && parsed.kind === 'viewflow.agent-card' && parsed.version === 1) {
              AGENT_CLIPBOARD_MEMORY = parsed;
              return parsed;
            }
          }
        }
      } catch { /* session storage can be unavailable */ }
      return null;
    }
    function writeAgentClipboard(value) {
      AGENT_CLIPBOARD_MEMORY = value;
      try {
        if (typeof sessionStorage !== 'undefined') {
          if (value) sessionStorage.setItem(AGENT_CLIPBOARD_STORAGE_KEY, JSON.stringify(value));
          else sessionStorage.removeItem(AGENT_CLIPBOARD_STORAGE_KEY);
        }
      } catch { /* session storage can be unavailable */ }
    }
    function clipboardItemId() {
      try {
        if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
      } catch { /* fall through */ }
      return `clip-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    }

    function Viewflow({ ctx, mode, sessionId }) {
      const lang = useLang(ctx);
      const t = useCallback((key, vars) => tr(lang, key, vars), [lang]);
      const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, '');
      const selectId = `vf-root-select-${uid}`;
      const workspaceSelectId = `vf-workspace-select-${uid}`;
      const rootRef = useRef(null);
      const canvasScrollRef = useRef(null);
      const canvasRef = useRef(null);
      const [canvasPad, setCanvasPad] = useState(600);
      const padGrowAtRef = useRef(0);
      const canvasCenteredRef = useRef(false);
      const [rootWidth, setRootWidth] = useState(0);
      const narrow = rootWidth > 0 && rootWidth < 680;

      const [roots, setRoots] = useState(null);
      const [selectedRootId, setSelectedRootId] = useState(null);
      const [rootsError, setRootsError] = useState(null);
      const [workspaces, setWorkspaces] = useState(null);
      const [workspaceAvailable, setWorkspaceAvailable] = useState(false);
      const [selectedWorkspaceId, setSelectedWorkspaceId] = useState('');
      const [workspaceDialog, setWorkspaceDialog] = useState(false);
      const [automationDialog, setAutomationDialog] = useState(false);
      const [runMenuOpen, setRunMenuOpen] = useState(false);
      const [moreMenuOpen, setMoreMenuOpen] = useState(false);
      const [workspaceSessionBusy, setWorkspaceSessionBusy] = useState(false);
      const pendingRootRef = useRef(null);
      const [graph, setGraph] = useState(null);
      const graphRef = useRef(null);
      useEffect(() => { graphRef.current = graph; }, [graph]);
      useEffect(() => {
        if (!runMenuOpen && !moreMenuOpen) return undefined;
        const onPointerDown = (event) => {
          const target = event.target;
          if (target && typeof target.closest === 'function' && target.closest('.vf-menu-wrap')) return;
          setRunMenuOpen(false);
          setMoreMenuOpen(false);
        };
        window.addEventListener('pointerdown', onPointerDown, true);
        return () => window.removeEventListener('pointerdown', onPointerDown, true);
      }, [runMenuOpen, moreMenuOpen]);
      const [loading, setLoading] = useState(true);
      const [refreshing, setRefreshing] = useState(false);
      const [error, setError] = useState(null);
      const [actionError, setActionError] = useState(null);
      const [actionNotice, setActionNotice] = useState(null);
      const [restartDialog, setRestartDialog] = useState(null);
      const [guardrailsDialog, setGuardrailsDialog] = useState(false);
      const [auditDialog, setAuditDialog] = useState(false);
      const [costDialog, setCostDialog] = useState(false);
      const [searchQuery, setSearchQuery] = useState('');
      const [workflowBusy, setWorkflowBusy] = useState(null);
      const [layoutBusy, setLayoutBusy] = useState(null);
      const searchInputRef = useRef(null);
      useEffect(() => {
        if (!actionNotice) return undefined;
        const timer = setTimeout(() => setActionNotice(null), 7000);
        return () => clearTimeout(timer);
      }, [actionNotice]);
      const [refreshTick, setRefreshTick] = useState(0);
      const [selectedNodeId, setSelectedNodeId] = useState(null);
      const [selectedIds, setSelectedIds] = useState([]);
      const [drawerInitialTab, setDrawerInitialTab] = useState('settings');
      const [editingNodeId, setEditingNodeId] = useState(null);
      const [localPos, setLocalPos] = useState({});
      const [zoom, setZoom] = useState(1);
      const [wireDraft, setWireDraft] = useState(null);
      const [wireHover, setWireHover] = useState(null);
      const [agentDialog, setAgentDialog] = useState(null);
      const [agentClipboard, setAgentClipboard] = useState(() => readAgentClipboard());
      const [cardMenu, setCardMenu] = useState(null);
      const [snapGrid, setSnapGrid] = useState(() => {
        try { return typeof localStorage !== 'undefined' && localStorage.getItem('viewflow.snapGrid.v1') === '1'; }
        catch { return false; }
      });
      const [alignmentGuides, setAlignmentGuides] = useState([]);
      const [controlBusy, setControlBusy] = useState(null);
      const dragRef = useRef(null);
      const panRef = useRef(null);
      const marqueeRef = useRef(null);
      const [marquee, setMarquee] = useState(null);
      const suppressClickRef = useRef(false);
      const zoomRef = useRef(1);
      zoomRef.current = zoom;
      const wheelPendingRef = useRef(null);
      const wheelRafRef = useRef(0);
      const wheelAnchorRef = useRef(null);
      const targetRef = useRef('');
      const fitRootRef = useRef('');

      useEffect(() => {
        if (!cardMenu) return undefined;
        const closeMenu = (event) => {
          const target = event?.target;
          if (target && typeof target.closest === 'function' && target.closest('.vf-context-menu')) return;
          setCardMenu(null);
        };
        const onKey = (event) => { if (event.key === 'Escape') setCardMenu(null); };
        window.addEventListener('pointerdown', closeMenu, true);
        window.addEventListener('wheel', closeMenu, { capture: true, passive: true });
        window.addEventListener('resize', closeMenu);
        window.addEventListener('blur', closeMenu);
        document.addEventListener('keydown', onKey);
        return () => {
          window.removeEventListener('pointerdown', closeMenu, true);
          window.removeEventListener('wheel', closeMenu, true);
          window.removeEventListener('resize', closeMenu);
          window.removeEventListener('blur', closeMenu);
          document.removeEventListener('keydown', onKey);
        };
      }, [cardMenu]);

      useEffect(() => {
        const el = rootRef.current;
        if (!el) return undefined;
        if (typeof ResizeObserver === 'function') {
          const observer = new ResizeObserver((entries) => {
            const width = entries[0]?.contentRect?.width || 0;
            setRootWidth(width);
          });
          observer.observe(el);
          return () => observer.disconnect();
        }
        setRootWidth(el.clientWidth || 0);
        return undefined;
      }, []);

      useEffect(() => {
        if (mode !== 'main') return undefined;
        let alive = true;
        const loadRoots = async () => {
          try {
            const [value, workspaceValue] = await Promise.all([
              callRpc('roots', selectedWorkspaceId ? { workspaceId: selectedWorkspaceId } : {}),
              callRpc('workspaces', {}).catch(() => ({ available: false, workspaces: [] })),
            ]);
            if (!alive) return;
            const list = Array.isArray(value?.roots) ? value.roots : [];
            setRoots(list);
            setRootsError(null);
            const workspaceList = Array.isArray(workspaceValue?.workspaces) ? workspaceValue.workspaces : [];
            setWorkspaces(workspaceList);
            setWorkspaceAvailable(Boolean(workspaceValue?.available));
            setSelectedWorkspaceId(previous => (previous && workspaceList.some(workspace => workspace.id === previous)) ? previous : '');
            setSelectedRootId(previous => {
              const pending = pendingRootRef.current;
              if (pending && list.some(root => root.id === pending)) {
                pendingRootRef.current = null;
                return pending;
              }
              if (pending && previous === pending) return previous;
              if (previous && list.some(root => root.id === previous)) return previous;
              return list[0]?.id ?? null;
            });
          } catch (loadError) {
            if (!alive) return;
            setRootsError(errorText(loadError));
            setRoots(previous => previous ?? []);
          }
        };
        loadRoots();
        const timer = setInterval(() => {
          if (document.visibilityState === 'visible') loadRoots();
        }, 7000);
        return () => { alive = false; clearInterval(timer); };
      }, [mode, refreshTick, selectedWorkspaceId]);

      const activeTarget = mode === 'conversation'
        ? (sessionId ? `s:${sessionId}` : '')
        : (selectedRootId ? `r:${selectedRootId}` : '');

      useEffect(() => {
        if (!activeTarget) {
          targetRef.current = '';
          graphRef.current = null;
          setGraph(null);
          setLoading(false);
          setRefreshing(false);
          setError(null);
          setActionError(null);
          return undefined;
        }
        const targetChanged = targetRef.current !== activeTarget;
        targetRef.current = activeTarget;
        const hasGraph = Boolean(graphRef.current);
        if (targetChanged) {
          graphRef.current = null;
          fitRootRef.current = '';
          setGraph(null);
          setSelectedNodeId(null);
          setSelectedIds([]);
          setEditingNodeId(null);
          setLocalPos({});
          setZoom(1);
          setWireDraft(null);
          setWireHover(null);
          setAgentDialog(null);
          setRestartDialog(null);
          setGuardrailsDialog(false);
          setAuditDialog(false);
          setCostDialog(false);
          setSearchQuery('');
          setControlBusy(null);
          panRef.current = null;
          marqueeRef.current = null;
          setMarquee(null);
          setAlignmentGuides([]);
          setError(null);
          setActionError(null);
          setActionNotice(null);
          setLoading(true);
          setRefreshing(false);
        }
        const manual = !targetChanged && hasGraph && refreshTick > 0;
        if (manual) setRefreshing(true);
        let alive = true;
        let inFlight = false;
        let pendingManual = false;
        let controller = null;
        const payload = mode === 'conversation' ? { sessionId } : { rootId: selectedRootId };
        const load = async (fresh, manualRefresh) => {
          if (!alive) return;
          if (inFlight) {
            if (manualRefresh) {
              pendingManual = true;
              setRefreshing(true);
            }
            return;
          }
          inFlight = true;
          if (manualRefresh) setRefreshing(true);
          controller = new AbortController();
          try {
            const nextGraph = await callRpc('graph', { ...payload, fresh }, controller.signal);
            if (!alive) return;
            setGraph(nextGraph);
            graphRef.current = nextGraph;
            setError(null);
          } catch (loadError) {
            if (loadError?.name === 'AbortError') return;
            if (!alive) return;
            setError(errorText(loadError));
          } finally {
            inFlight = false;
            if (alive) {
              setLoading(false);
              if (manualRefresh) setRefreshing(false);
              if (pendingManual) {
                pendingManual = false;
                load(true, true);
              }
            }
          }
        };
        load(true, manual);
        const timer = setInterval(() => {
          if (document.visibilityState === 'visible' && !inFlight) load(true, false);
        }, 2500);
        const onVisible = () => { if (document.visibilityState === 'visible' && !inFlight) load(true, false); };
        document.addEventListener('visibilitychange', onVisible);
        return () => {
          alive = false;
          clearInterval(timer);
          document.removeEventListener('visibilitychange', onVisible);
          if (controller) controller.abort();
        };
      }, [mode, sessionId, selectedRootId, activeTarget, refreshTick]);

      useEffect(() => {
        if (!graph || narrow) return;
        if (rootWidth <= 0) return;
        if (fitRootRef.current === graph.rootId) return;
        fitRootRef.current = graph.rootId;
        const available = canvasScrollRef.current?.clientWidth || rootWidth || 900;
        const usable = Math.max(240, available - 20);
        const neededPad = Math.max(canvasPad, Math.ceil(Math.max(0, 240 - bounds.minX, 240 - bounds.minY)));
        if (neededPad > canvasPad) setCanvasPad(neededPad);
        const nextZoom = Math.min(1, Math.max(0.35, usable / Math.max(1, bounds.contentWidth)));
        const roundedZoom = Math.round(nextZoom * 100) / 100;
        setZoom(roundedZoom);
        canvasCenteredRef.current = false;
        const center = () => {
          const el = canvasScrollRef.current;
          if (!el) return;
          const contentWidth = bounds.contentWidth * roundedZoom;
          const contentHeight = bounds.contentHeight * roundedZoom;
          const offsetX = Math.max(0, (el.clientWidth - contentWidth) / 2);
          const offsetY = Math.max(0, (el.clientHeight - contentHeight) / 2);
          el.scrollLeft = Math.max(120, (neededPad + bounds.minX) * roundedZoom - offsetX);
          el.scrollTop = Math.max(120, (neededPad + bounds.minY) * roundedZoom - offsetY);
          canvasCenteredRef.current = true;
        };
        if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => requestAnimationFrame(center));
        else setTimeout(center, 0);
      }, [graph, narrow, rootWidth]);

      useEffect(() => {
        if (!selectedNodeId || !graph) return;
        if (!graph.nodes.some(node => node.id === selectedNodeId)) setSelectedNodeId(null);
      }, [graph, selectedNodeId]);

      useEffect(() => {
        if (!graph) return;
        const available = new Set(graph.nodes.map(node => node.id));
        setSelectedIds(previous => {
          const next = previous.filter(id => available.has(id));
          return next.length === previous.length ? previous : next;
        });
      }, [graph]);

      // Wheel-to-zoom is attached natively so the viewport can suppress page
      // scrolling; the zoom is anchored at the pointer position.
      useEffect(() => {
        const el = canvasScrollRef.current;
        if (!el || narrow || !graph) return undefined;
        const flushWheel = () => {
          wheelRafRef.current = 0;
          const pending = wheelPendingRef.current;
          wheelPendingRef.current = null;
          if (!pending) return;
          const container = canvasScrollRef.current;
          if (!container) return;
          const oldZoom = zoomRef.current || 1;
          const factor = Math.exp(-pending.delta * 0.0015);
          const nextZoom = Math.round(Math.min(2.5, Math.max(0.35, oldZoom * factor)) * 100) / 100;
          if (nextZoom === oldZoom) return;
          const rect = container.getBoundingClientRect();
          const pointerX = pending.clientX - rect.left;
          const pointerY = pending.clientY - rect.top;
          wheelAnchorRef.current = {
            x: (container.scrollLeft + pointerX) / oldZoom,
            y: (container.scrollTop + pointerY) / oldZoom,
            pointerX, pointerY,
          };
          zoomRef.current = nextZoom;
          setZoom(nextZoom);
        };
        const onWheel = (event) => {
          if (!graphRef.current) return;
          const wheelTarget = event.target;
          if (wheelTarget && typeof wheelTarget.closest === 'function' && wheelTarget.closest('.vf-card-chat')) return;
          event.preventDefault();
          const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
          if (!delta) return;
          const pending = wheelPendingRef.current;
          if (pending) {
            pending.delta += delta;
            pending.clientX = event.clientX;
            pending.clientY = event.clientY;
          } else {
            wheelPendingRef.current = { delta, clientX: event.clientX, clientY: event.clientY };
          }
          if (!wheelRafRef.current) {
            wheelRafRef.current = typeof requestAnimationFrame === 'function'
              ? requestAnimationFrame(flushWheel) : setTimeout(flushWheel, 16);
          }
        };
        el.addEventListener('wheel', onWheel, { passive: false });
        return () => {
          el.removeEventListener('wheel', onWheel);
          if (wheelRafRef.current) {
            if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(wheelRafRef.current);
            else clearTimeout(wheelRafRef.current);
            wheelRafRef.current = 0;
          }
          wheelPendingRef.current = null;
          wheelAnchorRef.current = null;
        };
      }, [narrow, graph !== null]);

      useLayoutEffect(() => {
        const anchor = wheelAnchorRef.current;
        if (!anchor) return;
        wheelAnchorRef.current = null;
        const el = canvasScrollRef.current;
        if (!el) return;
        el.scrollLeft = Math.max(0, anchor.x * zoom - anchor.pointerX);
        el.scrollTop = Math.max(0, anchor.y * zoom - anchor.pointerY);
      }, [zoom]);

      // Live manual-wire drag: output port -> pointer -> target input port.
      useEffect(() => {
        if (!wireDraft?.fromId) return undefined;
        const fromId = wireDraft.fromId;
        const hitInput = (event) => {
          try {
            return document.elementFromPoint(event.clientX, event.clientY)?.closest?.('[data-vf-input-node]') || null;
          } catch {
            return null;
          }
        };
        const onMove = (event) => {
          const canvas = canvasRef.current;
          if (!canvas) return;
          const rect = canvas.getBoundingClientRect();
          const z = zoomRef.current || 1;
          setWireDraft(previous => previous ? { ...previous, x: (event.clientX - rect.left) / z, y: (event.clientY - rect.top) / z } : previous);
          const hit = hitInput(event);
          setWireHover(hit ? hit.getAttribute('data-vf-input-node') : null);
        };
        const finish = (event) => {
          const hit = hitInput(event);
          const targetId = hit ? hit.getAttribute('data-vf-input-node') : null;
          setWireDraft(null);
          setWireHover(null);
          setTimeout(() => { suppressClickRef.current = false; }, 160);
          const currentGraph = graphRef.current;
          if (!currentGraph || !targetId) return;
          if (targetId === fromId) {
            setActionError(t('connections.self'));
            return;
          }
          setActionError(null);
          callRpc('add_edge', { rootId: currentGraph.rootId, from: fromId, to: targetId })
            .then((value) => { if (value?.graph) onMutated(value.graph); })
            .catch((error) => setActionError(errorText(error)));
        };
        const cancel = () => {
          setWireDraft(null);
          setWireHover(null);
          setTimeout(() => { suppressClickRef.current = false; }, 160);
        };
        const onKey = (event) => { if (event.key === 'Escape') { event.preventDefault(); cancel(); } };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', finish);
        window.addEventListener('pointercancel', cancel);
        window.addEventListener('keydown', onKey);
        window.addEventListener('blur', cancel);
        return () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', finish);
          window.removeEventListener('pointercancel', cancel);
          window.removeEventListener('keydown', onKey);
          window.removeEventListener('blur', cancel);
        };
      }, [wireDraft?.fromId]);

      const layout = graph?.layout || { cardWidth: CARD_WIDTH, cardHeight: CARD_HEIGHT, hGap: 88, vGap: 28, pad: 28 };
      const bounds = useMemo(() => {
        if (!graph) return { width: 480, height: 360, minX: 0, minY: 0, contentWidth: 480, contentHeight: 360 };
        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;
        for (const node of graph.nodes) {
          const pos = localPos[node.id] || node.position;
          minX = Math.min(minX, pos.x);
          minY = Math.min(minY, pos.y);
          maxX = Math.max(maxX, pos.x + layout.cardWidth);
          maxY = Math.max(maxY, pos.y + layout.cardHeight + (editingNodeId === node.id ? 360 : 0));
        }
        if (!Number.isFinite(minX)) { minX = 0; minY = 0; maxX = 480; maxY = 360; }
        return {
          width: Math.max(graph.bounds?.width || 480, maxX + layout.pad),
          height: Math.max(graph.bounds?.height || 360, maxY + layout.pad),
          minX,
          minY,
          contentWidth: Math.max(1, maxX - minX),
          contentHeight: Math.max(1, maxY - minY),
        };
      }, [graph, localPos, layout.cardWidth, layout.cardHeight, layout.pad, editingNodeId]);

      const edgeGeometry = useMemo(() => edgeGeometryFor(graph, localPos, layout),
        [graph, localPos, layout.cardWidth, layout.cardHeight]);

      const nodeById = useMemo(() => new Map((graph?.nodes || []).map(node => [node.id, node])), [graph]);
      const selectedNode = selectedNodeId && graph ? graph.nodes.find(node => node.id === selectedNodeId) || null : null;
      const posOf = useCallback((node) => localPos[node.id] || node.position, [localPos]);
      const openNode = useCallback((nodeId, event) => {
        if (suppressClickRef.current) return;
        if (event && (event.ctrlKey || event.metaKey || event.shiftKey)) {
          setSelectedIds(previous => previous.includes(nodeId)
            ? previous.filter(id => id !== nodeId)
            : [...previous, nodeId]);
          setSelectedNodeId(null);
          return;
        }
        setSelectedIds([nodeId]);
        setDrawerInitialTab('settings');
        setSelectedNodeId(nodeId);
      }, []);
      const openProgress = useCallback((nodeId) => {
        if (suppressClickRef.current) return;
        setSelectedIds([nodeId]);
        setDrawerInitialTab('progress');
        setSelectedNodeId(nodeId);
      }, []);
      const openQuickEdit = useCallback((nodeId) => {
        if (suppressClickRef.current) return;
        setSelectedIds([nodeId]);
        setSelectedNodeId(null);
        setEditingNodeId(nodeId);
      }, []);
      const closeInlineEdit = useCallback(() => setEditingNodeId(null), []);
      useEffect(() => {
        if (editingNodeId && graph && !graph.nodes.some(node => node.id === editingNodeId)) setEditingNodeId(null);
      }, [graph, editingNodeId]);
      const closeNode = useCallback(() => {
        setSelectedNodeId(null);
        setSelectedIds(previous => previous.length > 1 ? previous : []);
      }, []);
      const refreshNow = useCallback(() => setRefreshTick(value => value + 1), []);
      const onMutated = useCallback((nextGraph) => {
        if (!nextGraph) return;
        const syncStatus = nextGraph.instructionSync || null;
        setGraph(nextGraph);
        graphRef.current = nextGraph;
        setError(null);
        if (syncStatus?.ok) {
          setActionNotice({ text: t('instruction.synced', { name: syncStatus.nodeName || '' }), at: Date.now() });
        } else if (syncStatus && syncStatus.ok === false) {
          setActionError(t('instruction.syncFailed', { name: syncStatus.nodeName || '', error: syncStatus.error || '' }));
        }
      }, [t]);
      const undoLast = useCallback(async () => {
        const current = graphRef.current;
        if (!current?.canUndo) return;
        setActionError(null);
        try {
          const value = await callRpc('undo', { rootId: current.rootId });
          if (value?.graph) onMutated(value.graph);
          setActionNotice({ text: t('audit.undone'), at: Date.now() });
        } catch (undoError) {
          setActionError(errorText(undoError));
        }
      }, [onMutated, t]);
      const redoLast = useCallback(async () => {
        const current = graphRef.current;
        if (!current?.canRedo) return;
        setActionError(null);
        try {
          const value = await callRpc('redo', { rootId: current.rootId });
          if (value?.graph) onMutated(value.graph);
          setActionNotice({ text: t('audit.redone'), at: Date.now() });
        } catch (redoError) {
          setActionError(errorText(redoError));
        }
      }, [onMutated, t]);
      const workflowAction = useCallback(async (action, scope) => {
        const current = graphRef.current;
        if (!current || workflowBusy) return;
        if (action === 'stop_workflow' && typeof window !== 'undefined' && typeof window.confirm === 'function'
          && !window.confirm(t('workflow.stopConfirm'))) return;
        setWorkflowBusy(action);
        setActionError(null);
        try {
          const value = await callRpc(action, { rootId: current.rootId, ...(scope ? { scope } : {}) });
          if (value?.graph) onMutated(value.graph);
          const count = value?.affected?.length || 0;
          const failed = value?.failed?.length || 0;
          setActionNotice({
            text: `${t(`workflow.${action}Notice`, { count })}${failed ? ` ${t('workflow.failedNotice', { count: failed })}` : ''}`,
            at: Date.now(),
          });
        } catch (workflowError) {
          setActionError(errorText(workflowError));
        } finally {
          setWorkflowBusy(null);
        }
      }, [onMutated, t, workflowBusy]);
      const arrangeLayout = useCallback(async (direction) => {
        const current = graphRef.current;
        if (!current || layoutBusy) return;
        setLayoutBusy(direction);
        setActionError(null);
        try {
          const value = await callRpc('arrange_workflow', { rootId: current.rootId, direction });
          setLocalPos({});
          if (value?.graph) onMutated(value.graph);
          setActionNotice({ text: t('layout.arranged'), at: Date.now() });
        } catch (layoutError) {
          setActionError(errorText(layoutError));
        } finally {
          setLayoutBusy(null);
        }
      }, [onMutated, t, layoutBusy]);
      const arrangeSubtree = useCallback(async (nodeId, direction) => {
        const current = graphRef.current;
        if (!current || layoutBusy) return;
        const node = current.nodes.find(candidate => candidate.id === nodeId);
        if (!node) return;
        setLayoutBusy(`subtree-${direction}`);
        setActionError(null);
        setCardMenu(null);
        try {
          const value = await callRpc('arrange_subtree', { rootId: current.rootId, nodeId, direction });
          setLocalPos({});
          if (value?.graph) onMutated(value.graph);
          setActionNotice({
            text: t('layout.arrangedSubtree', { name: node.name || node.fullName || shortId(nodeId) }),
            at: Date.now(),
          });
        } catch (layoutError) {
          setActionError(errorText(layoutError));
        } finally {
          setLayoutBusy(null);
        }
      }, [layoutBusy, onMutated, t]);
      const arrangeSelected = useCallback(async (mode) => {
        const current = graphRef.current;
        if (!current || layoutBusy) return;
        const nodes = current.nodes.filter(node => selectedIds.includes(node.id));
        if (nodes.length < 2) return;
        if ((mode === 'distribute-x' || mode === 'distribute-y') && nodes.length < 3) return;
        const positionOf = (node) => {
          const position = localPos[node.id] || node.position;
          return { x: position.x, y: position.y };
        };
        const left = Math.min(...nodes.map(node => positionOf(node).x));
        const right = Math.max(...nodes.map(node => positionOf(node).x + layout.cardWidth));
        const top = Math.min(...nodes.map(node => positionOf(node).y));
        const bottom = Math.max(...nodes.map(node => positionOf(node).y + layout.cardHeight));
        const centerX = (left + right) / 2;
        const centerY = (top + bottom) / 2;
        const positions = {};
        for (const node of nodes) {
          const position = positionOf(node);
          if (mode === 'align-left') position.x = left;
          else if (mode === 'align-right') position.x = right - layout.cardWidth;
          else if (mode === 'align-center-x') position.x = centerX - layout.cardWidth / 2;
          else if (mode === 'align-top') position.y = top;
          else if (mode === 'align-bottom') position.y = bottom - layout.cardHeight;
          else if (mode === 'align-center-y') position.y = centerY - layout.cardHeight / 2;
          positions[node.id] = { x: Math.round(position.x), y: Math.round(position.y) };
        }
        if (mode === 'distribute-x' || mode === 'distribute-y') {
          const horizontal = mode === 'distribute-x';
          const dimension = horizontal ? layout.cardWidth : layout.cardHeight;
          const sorted = nodes.slice().sort((a, b) => {
            const pa = positionOf(a); const pb = positionOf(b);
            return (horizontal ? pa.x - pb.x : pa.y - pb.y);
          });
          const firstCenter = (horizontal ? positionOf(sorted[0]).x : positionOf(sorted[0]).y) + dimension / 2;
          const lastCenter = (horizontal ? positionOf(sorted[sorted.length - 1]).x : positionOf(sorted[sorted.length - 1]).y) + dimension / 2;
          const step = (lastCenter - firstCenter) / (sorted.length - 1);
          sorted.forEach((node, index) => {
            const position = positionOf(node);
            const value = firstCenter + step * index - dimension / 2;
            positions[node.id] = {
              x: Math.round(horizontal ? value : position.x),
              y: Math.round(horizontal ? position.y : value),
            };
          });
        }
        const changed = {};
        for (const node of nodes) {
          const previous = positionOf(node);
          const next = positions[node.id];
          if (next && (next.x !== previous.x || next.y !== previous.y)) changed[node.id] = next;
        }
        if (!Object.keys(changed).length) {
          setActionNotice({ text: t('batch.done', { count: nodes.length }), at: Date.now() });
          return;
        }
        setLayoutBusy(mode);
        setActionError(null);
        setLocalPos(previous => ({ ...previous, ...changed }));
        try {
          const value = await callRpc('set_node_positions', { rootId: current.rootId, positions: changed });
          if (value?.graph) onMutated(value.graph);
          setActionNotice({
            text: t(mode.startsWith('distribute') ? 'batch.distributed' : 'batch.aligned', { count: Object.keys(changed).length }),
            at: Date.now(),
          });
        } catch (alignError) {
          setLocalPos(previous => {
            const next = { ...previous };
            for (const id of Object.keys(changed)) delete next[id];
            return next;
          });
          setActionError(errorText(alignError));
        } finally {
          setLayoutBusy(null);
        }
      }, [layoutBusy, localPos, onMutated, selectedIds, t, layout.cardWidth, layout.cardHeight]);
      const openWorkspaceConversation = useCallback(async (workspaceId) => {
        if (!workspaceId || workspaceSessionBusy) return;
        setWorkspaceSessionBusy(true);
        setActionError(null);
        setRunMenuOpen(false);
        setMoreMenuOpen(false);
        try {
          const created = await callRpc('create_session', { workspaceId });
          if (!created?.sessionId) throw new Error(t('workspace.sessionCreateEmpty'));
          pendingRootRef.current = created.sessionId;
          setSelectedWorkspaceId(workspaceId);
          setSelectedRootId(created.sessionId);
          setRoots(previous => {
            const list = Array.isArray(previous) ? previous : [];
            if (list.some(root => root.id === created.sessionId)) return list;
            return [{ id: created.sessionId, sessionId: created.sessionId, title: t('root.untitled'), nodeCount: 1, live: false }, ...list];
          });
          setRefreshTick(tick => tick + 1);
          setActionNotice({ text: t('workspace.sessionCreated'), at: Date.now() });
        } catch (createError) {
          setActionError(t('workspace.sessionCreateFailed', { message: errorText(createError) }));
        } finally {
          setWorkspaceSessionBusy(false);
        }
      }, [t, workspaceSessionBusy]);
      const openSession = useCallback((nodeId) => {
        try {
          setActionError(null);
          const workspace = ctx.get('uiWorkspace');
          if (!workspace || typeof workspace.openSession !== 'function') {
            setActionError(t('error.openSessionUnavailable'));
            return;
          }
          workspace.openSession({ kind: 'session', sessionId: nodeId });
        } catch (openError) {
          setActionError(errorText(openError));
        }
      }, [ctx, t]);

      const fitNow = useCallback(() => {
        if (!graph) return;
        const available = canvasScrollRef.current?.clientWidth || rootWidth || 900;
        const usable = Math.max(240, available - 20);
        const nextZoom = Math.min(1, Math.max(0.35, usable / Math.max(1, bounds.contentWidth)));
        const roundedZoom = Math.round(nextZoom * 100) / 100;
        setZoom(roundedZoom);
        canvasCenteredRef.current = false;
        const center = () => {
          const el = canvasScrollRef.current;
          if (!el) return;
          const offsetX = Math.max(0, (el.clientWidth - bounds.contentWidth * roundedZoom) / 2);
          const offsetY = Math.max(0, (el.clientHeight - bounds.contentHeight * roundedZoom) / 2);
          el.scrollLeft = Math.max(120, (canvasPad + bounds.minX) * roundedZoom - offsetX);
          el.scrollTop = Math.max(120, (canvasPad + bounds.minY) * roundedZoom - offsetY);
          canvasCenteredRef.current = true;
        };
        if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => requestAnimationFrame(center));
        else setTimeout(center, 0);
      }, [graph, bounds.contentWidth, bounds.contentHeight, bounds.minX, bounds.minY, rootWidth, canvasPad]);

      const handleCanvasScroll = useCallback(() => {
        const el = canvasScrollRef.current;
        if (!el || narrow || !canvasCenteredRef.current) return;
        const nearEdge = el.scrollLeft < 80 || el.scrollTop < 80
          || el.scrollLeft + el.clientWidth > el.scrollWidth - 80
          || el.scrollTop + el.clientHeight > el.scrollHeight - 80;
        if (!nearEdge) return;
        const now = Date.now();
        if (now - padGrowAtRef.current < 120) return;
        padGrowAtRef.current = now;
        const grow = 600;
        const currentZoom = zoomRef.current || 1;
        setCanvasPad(previous => previous + grow);
        const adjust = () => {
          const node = canvasScrollRef.current;
          if (!node) return;
          node.scrollLeft += grow * currentZoom;
          node.scrollTop += grow * currentZoom;
        };
        if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => requestAnimationFrame(adjust));
        else setTimeout(adjust, 0);
      }, [narrow]);

      useEffect(() => {
        if (!graph || narrow || !localPos || Object.keys(localPos).length === 0) return undefined;
        let minX = Infinity;
        let minY = Infinity;
        for (const node of graph.nodes) {
          const pos = localPos[node.id] || node.position;
          minX = Math.min(minX, pos.x);
          minY = Math.min(minY, pos.y);
        }
        if (!Number.isFinite(minX) || !Number.isFinite(minY)) return undefined;
        const neededPad = Math.max(canvasPad, Math.ceil(Math.max(0, 240 - minX, 240 - minY)));
        if (neededPad <= canvasPad + 1) return undefined;
        const grow = neededPad - canvasPad;
        const currentZoom = zoomRef.current || 1;
        setCanvasPad(neededPad);
        const adjust = () => {
          const el = canvasScrollRef.current;
          if (!el) return;
          el.scrollLeft += grow * currentZoom;
          el.scrollTop += grow * currentZoom;
        };
        if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => requestAnimationFrame(adjust));
        else setTimeout(adjust, 0);
        return undefined;
      }, [graph, localPos, canvasPad, narrow]);

      const zoomBy = (factor) => setZoom(value => Math.min(2, Math.max(0.35, Math.round(value * factor * 100) / 100)));
      const toggleSnapGrid = () => {
        setSnapGrid(previous => {
          const next = !previous;
          try { if (typeof localStorage !== 'undefined') localStorage.setItem('viewflow.snapGrid.v1', next ? '1' : '0'); }
          catch { /* storage can be unavailable */ }
          return next;
        });
      };

      const startGrip = (event, nodeId) => {
        if (!graph || narrow) return;
        if (typeof event.button === 'number' && event.button !== 0) return;
        event.preventDefault();
        event.stopPropagation();
        setAlignmentGuides([]);
        const node = graph.nodes.find(candidate => candidate.id === nodeId);
        if (!node) return;
        const selectedSet = new Set(selectedIds);
        const nodeIds = selectedSet.has(nodeId) && selectedSet.size > 1
          ? graph.nodes.filter(candidate => selectedSet.has(candidate.id)).map(candidate => candidate.id)
          : [nodeId];
        if (!nodeIds.includes(nodeId)) nodeIds.push(nodeId);
        const startPositions = {};
        for (const id of nodeIds) {
          const candidate = graph.nodes.find(entry => entry.id === id);
          const start = localPos[id] || candidate?.position;
          if (start) startPositions[id] = { x: start.x, y: start.y };
        }
        dragRef.current = {
          nodeId,
          nodeIds,
          startPositions,
          lastPositions: Object.fromEntries(Object.entries(startPositions).map(([id, position]) => [id, { ...position }])),
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          last: { ...startPositions[nodeId] },
          moved: false,
          zoom,
          snap: snapGrid,
        };
        const onWindowMove = (moveEvent) => { moveGrip(moveEvent); };
        const onWindowUp = (upEvent) => { endGrip(upEvent); };
        if (typeof window !== 'undefined') {
          window.addEventListener('pointermove', onWindowMove);
          window.addEventListener('pointerup', onWindowUp);
          window.addEventListener('pointercancel', onWindowUp);
          dragRef.current.cleanupWindow = () => {
            window.removeEventListener('pointermove', onWindowMove);
            window.removeEventListener('pointerup', onWindowUp);
            window.removeEventListener('pointercancel', onWindowUp);
          };
        }
        try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* pointer capture is optional */ }
      };

      const moveGrip = (event) => {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== event.pointerId) return;
        const dx = (event.clientX - drag.startX) / drag.zoom;
        const dy = (event.clientY - drag.startY) / drag.zoom;
        if (Math.abs(dx) > 0.75 || Math.abs(dy) > 0.75) {
          drag.moved = true;
          suppressClickRef.current = true;
        }
        let effectiveDx = dx;
        let effectiveDy = dy;
        if (drag.snap) {
          const anchor = drag.startPositions[drag.nodeId];
          if (anchor) {
            effectiveDx = Math.round((anchor.x + dx) / 22) * 22 - anchor.x;
            effectiveDy = Math.round((anchor.y + dy) / 22) * 22 - anchor.y;
          }
        }
        const nextPositions = {};
        for (const [id, start] of Object.entries(drag.startPositions)) {
          nextPositions[id] = {
            x: Math.max(-1000000, Math.min(1000000, Math.round(start.x + effectiveDx))),
            y: Math.max(-1000000, Math.min(1000000, Math.round(start.y + effectiveDy))),
          };
        }
        const guides = [];
        if (!drag.snap) {
          let minX = Infinity;
          let maxX = -Infinity;
          let minY = Infinity;
          let maxY = -Infinity;
          for (const position of Object.values(nextPositions)) {
            minX = Math.min(minX, position.x);
            maxX = Math.max(maxX, position.x + layout.cardWidth);
            minY = Math.min(minY, position.y);
            maxY = Math.max(maxY, position.y + layout.cardHeight);
          }
          const movingIds = new Set(Object.keys(nextPositions));
          const others = (graph?.nodes || [])
            .filter(candidate => !movingIds.has(candidate.id))
            .map(candidate => localPos[candidate.id] || candidate.position)
            .filter(Boolean);
          let bestX = null;
          let bestY = null;
          for (const other of others) {
            const otherXAnchors = [other.x, other.x + layout.cardWidth, other.x + layout.cardWidth / 2];
            const otherYAnchors = [other.y, other.y + layout.cardHeight, other.y + layout.cardHeight / 2];
            for (const movingAnchor of [minX, maxX, (minX + maxX) / 2]) {
              for (const otherAnchor of otherXAnchors) {
                const delta = otherAnchor - movingAnchor;
                if (Math.abs(delta) <= 6 && (!bestX || Math.abs(delta) < Math.abs(bestX.delta))) bestX = { delta, value: otherAnchor };
              }
            }
            for (const movingAnchor of [minY, maxY, (minY + maxY) / 2]) {
              for (const otherAnchor of otherYAnchors) {
                const delta = otherAnchor - movingAnchor;
                if (Math.abs(delta) <= 6 && (!bestY || Math.abs(delta) < Math.abs(bestY.delta))) bestY = { delta, value: otherAnchor };
              }
            }
          }
          if (bestX) {
            for (const position of Object.values(nextPositions)) position.x = Math.round(position.x + bestX.delta);
            guides.push({ axis: 'x', value: bestX.value });
          }
          if (bestY) {
            for (const position of Object.values(nextPositions)) position.y = Math.round(position.y + bestY.delta);
            guides.push({ axis: 'y', value: bestY.value });
          }
        }
        setAlignmentGuides(guides);
        drag.lastPositions = nextPositions;
        drag.last = nextPositions[drag.nodeId] || drag.last;
        setLocalPos(previous => ({ ...previous, ...nextPositions }));
      };

      const endGrip = (event) => {
        const drag = dragRef.current;
        if (!drag) return;
        if (typeof event.pointerId === 'number' && drag.pointerId !== event.pointerId && event.type !== 'pointercancel') return;
        drag.cleanupWindow?.();
        dragRef.current = null;
        setAlignmentGuides([]);
        if (!drag.moved) return;
        setTimeout(() => { suppressClickRef.current = false; }, 160);
        if (!graph) return;
        const rootId = graph.rootId;
        setActionError(null);
        const movedIds = drag.nodeIds || [drag.nodeId];
        const positions = drag.lastPositions || { [drag.nodeId]: drag.last };
        const request = movedIds.length > 1
          ? callRpc('set_node_positions', { rootId, positions })
          : callRpc('update_node', { rootId, nodeId: drag.nodeId, patch: { position: { x: drag.last.x, y: drag.last.y } } });
        request.then((value) => {
          if (value?.graph) onMutated(value.graph);
        }).catch((saveError) => {
          setLocalPos(previous => {
            const next = { ...previous };
            for (const id of movedIds) delete next[id];
            return next;
          });
          setActionError(errorText(saveError));
        });
      };

      const controlNoticeText = (text, value) => {
        const affected = Array.isArray(value?.affected) ? value.affected : [];
        const failed = Array.isArray(value?.failed) ? value.failed : [];
        if (failed.length > 0) {
          setActionError(t('control.cascadeFailed', { names: failed.map(item => item.name || item.nodeId).join('、') }));
        }
        return affected.length > 1 ? `${text} ${t('control.cascadeCount', { count: affected.length })}` : text;
      };
      const pauseNode = (nodeId) => {
        if (!graph || controlBusy) return;
        setControlBusy({ nodeId, action: 'pause' });
        setActionError(null);
        setActionNotice(null);
        callRpc('pause_agent', { rootId: graph.rootId, nodeId, cascade: true })
          .then((value) => {
            if (!value?.graph) return;
            onMutated(value.graph);
            const node = value.graph.nodes.find(candidate => candidate.id === nodeId);
            setActionNotice({ text: controlNoticeText(t('control.noticePaused', { name: node?.fullName || node?.name || nodeId }), value), at: Date.now() });
          })
          .catch((error) => setActionError(errorText(error)))
          .finally(() => setControlBusy(null));
      };

      const resumeNode = (nodeId) => {
        if (!graph || controlBusy) return;
        setControlBusy({ nodeId, action: 'resume' });
        setActionError(null);
        setActionNotice(null);
        callRpc('resume_agent', { rootId: graph.rootId, nodeId, cascade: true })
          .then((value) => {
            if (!value?.graph) return;
            onMutated(value.graph);
            const node = value.graph.nodes.find(candidate => candidate.id === nodeId);
            setActionNotice({ text: controlNoticeText(t('control.noticeResumed', { name: node?.fullName || node?.name || nodeId }), value), at: Date.now() });
          })
          .catch((error) => setActionError(errorText(error)))
          .finally(() => setControlBusy(null));
      };
      const openRestart = (nodeId) => {
        if (!graph || controlBusy) return;
        setActionError(null);
        setActionNotice(null);
        setRestartDialog({ nodeId });
      };
      const stopNode = (nodeId) => {
        if (!graph || controlBusy) return;
        setControlBusy({ nodeId, action: 'stop' });
        setActionError(null);
        setActionNotice(null);
        callRpc('stop_agent', { rootId: graph.rootId, nodeId })
          .then((value) => {
            if (!value?.graph) return;
            onMutated(value.graph);
            const node = value.graph.nodes.find(candidate => candidate.id === nodeId);
            setActionNotice({
              text: t('control.noticeStopped', {
                name: node?.fullName || node?.name || nodeId, count: value.cleared || 0,
              }),
              at: Date.now(),
            });
          })
          .catch((error) => setActionError(errorText(error)))
          .finally(() => setControlBusy(null));
      };

      useEffect(() => {
        const onKeyDown = (event) => {
          if (event.defaultPrevented) return;
          const target = event.target;
          const tag = target?.tagName ? target.tagName.toLowerCase() : '';
          if (['input', 'textarea', 'select'].includes(tag) || target?.isContentEditable) return;
          if (event.ctrlKey || event.metaKey || event.altKey) return;
          const modalOpen = Boolean(workspaceDialog || automationDialog || agentDialog || restartDialog || guardrailsDialog || auditDialog || costDialog || editingNodeId);
          if (modalOpen) return;
          if (event.key === '/') {
            event.preventDefault();
            searchInputRef.current?.focus?.();
            return;
          }
          if (event.key === 'Escape') {
            setSearchQuery('');
            if (selectedIds.length || selectedNodeId) {
              setSelectedIds([]);
              setSelectedNodeId(null);
            }
            return;
          }
          if (!graph) return;
          if (event.key === 'F2') {
            const renameId = selectedIds.length === 1 ? selectedIds[0] : (selectedIds.length === 0 ? selectedNodeId : null);
            const targetNode = renameId ? graph.nodes.find(candidate => candidate.id === renameId) : null;
            if (targetNode) {
              event.preventDefault();
              openQuickEdit?.(targetNode.id);
            }
            return;
          }
          if (!selectedNodeId) return;
          const node = graph.nodes.find(candidate => candidate.id === selectedNodeId);
          if (!node || node.external) return;
          const key = event.key.toLowerCase();
          if (key === 'e' && !editingNodeId) {
            event.preventDefault();
            openQuickEdit?.(node.id);
          } else if (key === 'r' && node.sessionAvailable) {
            event.preventDefault();
            openRestart?.(node.id);
          } else if (event.key === ' ') {
            event.preventDefault();
            if (node.status === 'running') pauseNode?.(node.id);
            else if (node.status === 'paused') resumeNode?.(node.id);
          } else if (key === 'x' && (node.status === 'running' || node.status === 'paused')) {
            event.preventDefault();
            stopNode?.(node.id);
          }
        };
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
      }, [selectedNodeId, selectedIds, graph, workspaceDialog, automationDialog, agentDialog, restartDialog, guardrailsDialog, auditDialog, costDialog, editingNodeId, openQuickEdit, pauseNode, resumeNode, openRestart, stopNode]);

      const requestDeleteNode = (nodeId) => {
        if (!graph || controlBusy) return;
        const node = graph.nodes.find(candidate => candidate.id === nodeId);
        if (!node || node.isRoot) return;
        if (typeof window.confirm === 'function' && !window.confirm(t('control.confirmDelete', { name: node.fullName || node.name }))) return;
        setControlBusy({ nodeId, action: 'delete' });
        setActionError(null);
        callRpc('delete_agent', { rootId: graph.rootId, nodeId })
          .then((value) => {
            if (!value?.graph) return;
            setLocalPos(previous => {
              if (!previous[nodeId]) return previous;
              const next = { ...previous };
              delete next[nodeId];
              return next;
            });
            onMutated(value.graph);
            if (Array.isArray(value.stopFailures) && value.stopFailures.length > 0) {
              setActionError(t('control.stopFailed', { detail: value.stopFailures.join('; ') }));
            }
          })
          .catch((error) => setActionError(errorText(error)))
          .finally(() => setControlBusy(null));
      };

      const requestCreateChild = (parentId, fillQuota = false, preset = null) => {
        if (!graph) return;
        const parent = graph.nodes.find(candidate => candidate.id === parentId);
        if (!parent || parent.external || !parent.sessionAvailable) return;
        const current = typeof parent.childCount === 'number' ? parent.childCount : 0;
        const remaining = typeof parent.childLimit === 'number' ? Math.max(0, parent.childLimit - current) : null;
        if (remaining !== null && remaining <= 0) {
          setActionError(t('createDialog.limit', { current, limit: parent.childLimit, count: 1 }));
          return;
        }
        setActionError(null);
        setAgentDialog({
          parentId,
          initialCount: fillQuota && remaining !== null ? Math.min(10, remaining) : 1,
          ...(preset || {}),
        });
      };

      const finishCreate = (value) => {
        setAgentDialog(null);
        setActionError(null);
        if (value?.graph) onMutated(value.graph);
        if (value?.failed) {
          setActionError(t('createDialog.partial', {
            created: Array.isArray(value.created) ? value.created.length : 0,
            expected: value.expected ?? 0,
            index: value.failed.index,
            message: value.failed.message,
          }));
        }
      };

      const snapshotNodeForClipboard = (node) => {
        const stamp = Date.now();
        const items = (list) => (Array.isArray(list) ? list : [])
          .filter(item => item && typeof item.text === 'string' && item.text.trim())
          .map(item => ({
            id: clipboardItemId(), text: item.text, createdAt: stamp,
            source: item.source === 'user' ? 'user' : 'agent',
          }));
        const model = node.model && typeof node.model.provider === 'string' && typeof node.model.model === 'string'
          ? { provider: node.model.provider, model: node.model.model,
              ...(node.model.reasoningEffort ? { reasoningEffort: node.model.reasoningEffort } : {}) }
          : null;
        return {
          kind: 'viewflow.agent-card', version: 1, copiedAt: stamp, scope: 'single', sourceId: node.id,
          sourceRootId: graphRef.current?.rootId || null,
          name: node.name || node.fullName || '', task: node.task || '', model,
          goals: items(node.goals), requirements: items(node.requirements), boundaries: items(node.boundaries),
        };
      };
      const snapshotSubtreeForClipboard = (node) => {
        const current = graphRef.current;
        if (!current) return null;
        const byId = new Map((current.nodes || []).map(candidate => [candidate.id, candidate]));
        const childrenByParent = new Map();
        for (const edge of current.edges || []) {
          if (edge.kind === 'manual') continue;
          const list = childrenByParent.get(edge.from) || [];
          list.push(edge.to);
          childrenByParent.set(edge.from, list);
        }
        const seen = new Set();
        const build = (nodeId) => {
          if (seen.has(nodeId)) return null;
          seen.add(nodeId);
          const candidate = byId.get(nodeId);
          if (!candidate) return null;
          return {
            ...snapshotNodeForClipboard(candidate),
            scope: 'subtree',
            children: (childrenByParent.get(nodeId) || []).map(build).filter(Boolean),
          };
        };
        return build(node.id);
      };
      const clipboardTreeSize = (snapshot) => snapshot
        ? 1 + (Array.isArray(snapshot.children) ? snapshot.children.reduce((total, child) => total + clipboardTreeSize(child), 0) : 0)
        : 0;
      const copyAgentCard = (nodeId) => {
        const current = graphRef.current;
        const node = current?.nodes?.find(candidate => candidate.id === nodeId);
        if (!node) return;
        const snapshot = snapshotNodeForClipboard(node);
        writeAgentClipboard(snapshot);
        setAgentClipboard(snapshot);
        setCardMenu(null);
        setActionNotice({ text: t('clipboard.copied', { name: node.name || shortId(node.id) }), at: Date.now() });
      };
      const copyAgentSubtree = (nodeId) => {
        const node = graphRef.current?.nodes?.find(candidate => candidate.id === nodeId);
        if (!node) return;
        const snapshot = snapshotSubtreeForClipboard(node);
        if (!snapshot) return;
        writeAgentClipboard(snapshot);
        setAgentClipboard(snapshot);
        setCardMenu(null);
        setActionNotice({
          text: t('clipboard.copiedTree', { name: node.name || shortId(node.id), count: clipboardTreeSize(snapshot) }),
          at: Date.now(),
        });
      };
      const clearAgentClipboard = () => {
        writeAgentClipboard(null);
        setAgentClipboard(null);
        setCardMenu(null);
      };
      const openCardMenu = (event, nodeId) => {
        if (!graphRef.current) return;
        const viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1200;
        const viewportHeight = typeof window !== 'undefined' ? window.innerHeight : 800;
        setCardMenu({
          nodeId,
          x: Math.max(8, Math.min(Math.round(event.clientX), Math.max(8, viewportWidth - 268))),
          y: Math.max(8, Math.min(Math.round(event.clientY), Math.max(8, viewportHeight - 430))),
        });
      };
      const clipboardCopyName = (base) => {
        const names = new Set((graphRef.current?.nodes || []).map(node => node.name).filter(Boolean));
        const baseName = t('clipboard.copyName', { name: base });
        if (!names.has(baseName)) return baseName;
        let index = 2;
        while (names.has(`${baseName} ${index}`)) index += 1;
        return `${baseName} ${index}`;
      };
      const copiedNodePatch = (meta, task) => {
        const patch = {};
        if (meta.name) patch.displayName = clipboardCopyName(meta.name);
        const taskValue = task || meta.task;
        if (taskValue) patch.task = taskValue;
        for (const key of ['goals', 'requirements', 'boundaries']) {
          const list = Array.isArray(meta[key]) ? meta[key] : [];
          if (list.length) patch[key] = list;
        }
        return patch;
      };
      const createCopiedDescendants = async (rootId, parentId, children) => {
        for (const child of Array.isArray(children) ? children : []) {
          const task = child.task || t('clipboard.defaultTask', { name: child.name || 'Agent' });
          const value = await callRpc('create_agent', {
            rootId, parentId, count: 1, task,
            ...(child.model ? { model: child.model } : {}),
          });
          if (value?.graph) onMutated(value.graph);
          if (value?.failed) throw new Error(value.failed.message || 'creating copied child failed');
          const childId = value?.created?.[0]?.id;
          if (!childId) throw new Error(t('clipboard.childCreateEmpty'));
          const patch = copiedNodePatch(child, child.task);
          if (Object.keys(patch).length) {
            const updated = await callRpc('update_node', { rootId, nodeId: childId, patch });
            if (updated?.graph) onMutated(updated.graph);
          }
          if (Array.isArray(child.children) && child.children.length > 0) {
            await createCopiedDescendants(rootId, childId, child.children);
          }
        }
      };
      const requestPasteCard = (parentId) => {
        setCardMenu(null);
        if (!agentClipboard) return;
        requestCreateChild(parentId, false, {
          initialTask: agentClipboard.task || '',
          initialModel: agentClipboard.model || null,
          copyMeta: agentClipboard,
        });
      };
      const requestTemplateChild = (nodeId) => {
        const node = graphRef.current?.nodes?.find(candidate => candidate.id === nodeId);
        if (!node) return;
        setCardMenu(null);
        const snapshot = snapshotNodeForClipboard(node);
        requestCreateChild(nodeId, false, {
          initialTask: snapshot.task, initialModel: snapshot.model, copyMeta: snapshot,
        });
      };
      const finishCopiedCreate = async (value, submitted, meta) => {
        setAgentDialog(null);
        setActionError(null);
        if (value?.graph) onMutated(value.graph);
        if (value?.failed) {
          setActionError(t('createDialog.partial', {
            created: Array.isArray(value.created) ? value.created.length : 0,
            expected: value.expected ?? 0,
            index: value.failed.index,
            message: value.failed.message,
          }));
          return;
        }
        const createdId = value?.created?.[0]?.id;
        if (!createdId || !meta) return;
        const rootId = value?.graph?.rootId || graphRef.current?.rootId;
        const patch = copiedNodePatch(meta, submitted?.task);
        if (Object.keys(patch).length) {
          try {
            const updated = await callRpc('update_node', {
              rootId, nodeId: createdId, patch,
            });
            if (updated?.graph) onMutated(updated.graph);
          } catch (copyError) {
            setActionError(t('clipboard.copyMetaFailed', { message: errorText(copyError) }));
            return;
          }
        }
        if (Array.isArray(meta.children) && meta.children.length > 0) {
          try {
            await createCopiedDescendants(rootId, createdId, meta.children);
          } catch (copyError) {
            setActionError(t('clipboard.treeCopyFailed', { message: errorText(copyError) }));
            setSelectedIds([createdId]);
            return;
          }
        }
        setSelectedIds([createdId]);
        setSelectedNodeId(null);
        const copiedTotal = clipboardTreeSize(meta);
        setActionNotice({
          text: copiedTotal > 1
            ? t('clipboard.pastedTree', { name: patch.displayName || meta.name || shortId(createdId), count: copiedTotal })
            : t('clipboard.pasted', { name: patch.displayName || meta.name || shortId(createdId) }),
          at: Date.now(),
        });
      };

      const startWire = (event, fromId) => {
        if (!graph || narrow) return;
        if (typeof event.button === 'number' && event.button !== 0) return;
        event.preventDefault();
        event.stopPropagation();
        const from = graph.nodes.find(candidate => candidate.id === fromId);
        if (!from) return;
        const p = localPos[fromId] || from.position;
        setActionError(null);
        setWireHover(null);
        suppressClickRef.current = true;
        setWireDraft({ fromId, x: p.x + layout.cardWidth, y: p.y + PORT_OFFSET_Y });
      };

      const startPan = (event) => {
        if (narrow || !graph || wireDraft || event.button !== 0) return;
        const target = event.target;
        if (target && typeof target.closest === 'function' && target.closest('.vf-card, .vf-zoom')) return;
        const el = canvasScrollRef.current;
        if (!el) return;
        if (event.shiftKey) {
          const rect = el.getBoundingClientRect();
          marqueeRef.current = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            additive: event.ctrlKey || event.metaKey,
          };
          setMarquee({
            left: event.clientX - rect.left,
            top: event.clientY - rect.top,
            width: 0,
            height: 0,
          });
          event.preventDefault();
          try { el.setPointerCapture?.(event.pointerId); } catch { /* pointer capture is optional */ }
          return;
        }
        panRef.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, left: el.scrollLeft, top: el.scrollTop };
        try { el.setPointerCapture?.(event.pointerId); } catch { /* pointer capture is optional */ }
      };

      const movePan = (event) => {
        const selecting = marqueeRef.current;
        if (selecting) {
          if (selecting.pointerId !== event.pointerId) return;
          const el = canvasScrollRef.current;
          if (!el) return;
          const rect = el.getBoundingClientRect();
          const x = event.clientX - rect.left;
          const y = event.clientY - rect.top;
          setMarquee({
            left: Math.min(selecting.startX - rect.left, x),
            top: Math.min(selecting.startY - rect.top, y),
            width: Math.abs(event.clientX - selecting.startX),
            height: Math.abs(event.clientY - selecting.startY),
          });
          return;
        }
        const pan = panRef.current;
        if (!pan || pan.pointerId !== event.pointerId) return;
        const el = canvasScrollRef.current;
        if (!el) return;
        el.scrollLeft = pan.left - (event.clientX - pan.x);
        el.scrollTop = pan.top - (event.clientY - pan.y);
      };

      const endPan = (event) => {
        const selecting = marqueeRef.current;
        if (selecting && (typeof event.pointerId !== 'number' || selecting.pointerId === event.pointerId)) {
          marqueeRef.current = null;
          setMarquee(null);
          if (event.type !== 'pointercancel') {
            const x1 = Math.min(selecting.startX, event.clientX);
            const x2 = Math.max(selecting.startX, event.clientX);
            const y1 = Math.min(selecting.startY, event.clientY);
            const y2 = Math.max(selecting.startY, event.clientY);
            if (x2 - x1 >= 4 && y2 - y1 >= 4) {
              const ids = Array.from(document.querySelectorAll('.vf-card[data-vf-node-id]')).filter(card => {
                const rect = card.getBoundingClientRect();
                return rect.right >= x1 && rect.left <= x2 && rect.bottom >= y1 && rect.top <= y2;
              }).map(card => card.getAttribute('data-vf-node-id')).filter(Boolean);
              setSelectedIds(previous => selecting.additive ? Array.from(new Set([...previous, ...ids])) : ids);
              setSelectedNodeId(null);
              suppressClickRef.current = true;
              setTimeout(() => { suppressClickRef.current = false; }, 160);
            }
          }
          return;
        }
        const pan = panRef.current;
        if (pan && (typeof event.pointerId !== 'number' || pan.pointerId === event.pointerId)) panRef.current = null;
      };

      const graphErrorBanner = graph && error
        ? h('div', { className: 'vf-banner vf-banner-error', role: 'alert' },
            h(IconAlert, { size: 15, className: 'vf-banner-icon' }),
            h('span', { className: 'vf-banner-text' }, `${t('error.graph')}：${error}`),
            h('button', { type: 'button', className: 'vf-btn vf-btn-small', onClick: refreshNow }, t('action.retry')),
          )
        : null;

      const actionErrorBanner = graph && actionError
        ? h('div', { className: 'vf-banner vf-banner-error', role: 'alert' },
            h(IconAlert, { size: 15, className: 'vf-banner-icon' }),
            h('span', { className: 'vf-banner-text' }, `${t('error.action')}：${actionError}`),
            h('button', {
              type: 'button', className: 'vf-icon-btn vf-icon-btn-bare vf-btn-small', title: t('action.close'),
              'aria-label': t('action.close'), onClick: () => setActionError(null),
            }, h(IconClose, { size: 13 })),
          )
        : null;

      const actionNoticeBanner = graph && actionNotice
        ? h('div', { className: 'vf-banner vf-banner-success', role: 'status', 'aria-live': 'polite' },
            h(IconCheck, { size: 15, className: 'vf-banner-icon' }),
            h('span', { className: 'vf-banner-text' }, `${actionNotice.text}${actionNotice.at ? ` · ${formatClock(actionNotice.at, lang)}` : ''}`),
            h('button', {
              type: 'button', className: 'vf-icon-btn vf-icon-btn-bare vf-btn-small', title: t('action.close'),
              'aria-label': t('action.close'), onClick: () => setActionNotice(null),
            }, h(IconClose, { size: 13 })),
          )
        : null;

      const searchText = searchQuery.trim().toLowerCase();
      const searchMatches = graph && searchText
        ? graph.nodes.filter(node => [
            node.id, node.name, node.fullName, node.task, node.status,
            node.model?.provider, node.model?.model,
            ...(node.goals || []).map(item => item.text),
            ...(node.requirements || []).map(item => item.text),
            ...(node.boundaries || []).map(item => item.text),
          ].filter(Boolean).join(' ').toLowerCase().includes(searchText)).slice(0, 12)
        : [];
      const searchResultsBanner = graph && searchText
        ? h('div', { className: 'vf-banner vf-search-results', role: 'search' },
            h('span', { className: 'vf-banner-text' }, t('search.count', { count: searchMatches.length })),
            ...searchMatches.map(node => h('button', {
              type: 'button', className: 'vf-btn vf-btn-small',
              key: node.id, title: node.task || node.name || node.id,
              onClick: () => { setSelectedIds([node.id]); setSelectedNodeId(node.id); setDrawerInitialTab('settings'); setSearchQuery(''); },
            }, `${node.name || node.id} · ${node.status}`)),
          )
        : null;

      const rootsBanner = rootsError
        ? h('div', { className: 'vf-banner vf-banner-error', role: 'alert' },
            h(IconAlert, { size: 15, className: 'vf-banner-icon' }),
            h('span', { className: 'vf-banner-text' }, `${t('error.roots')}：${rootsError}`),
            h('button', { type: 'button', className: 'vf-btn vf-btn-small', onClick: refreshNow }, t('action.retry')),
          )
        : null;

      const warningsBanner = graph && Array.isArray(graph.warnings) && graph.warnings.length > 0
        ? h('div', { className: 'vf-banner vf-banner-warning', role: 'status' },
            h(IconAlert, { size: 15, className: 'vf-banner-icon' }),
            h('span', { className: 'vf-banner-text' }, `${t('warnings.title')}：${graph.warnings.join(' · ')}`),
          )
        : null;

      let body = null;
      if (mode === 'conversation' && !sessionId) {
        body = h('div', { className: 'vf-empty-state' },
          h('span', { className: 'vf-empty-icon' }, h(IconFlow, { size: 24 })),
          h('p', { className: 'vf-empty-body' }, t('error.noSession')),
        );
      } else if (!graph) {
        const waitingForRoots = mode === 'main' && roots === null && !rootsError;
        if (error || (mode === 'main' && rootsError && Array.isArray(roots) && roots.length === 0)) {
          body = h('div', { className: 'vf-empty-state', role: 'alert' },
            h('span', { className: 'vf-empty-icon' }, h(IconAlert, { size: 22 })),
            h('p', { className: 'vf-empty-title' }, t('error.title')),
            h('p', { className: 'vf-empty-body' }, error || rootsError),
            h('button', { type: 'button', className: 'vf-btn vf-btn-accent', onClick: refreshNow }, t('action.retry')),
          );
        } else if (!waitingForRoots && mode === 'main' && Array.isArray(roots) && roots.length === 0) {
          body = h('div', { className: 'vf-empty-state' },
            h('span', { className: 'vf-empty-icon' }, h(IconFlow, { size: 24 })),
            h('p', { className: 'vf-empty-title' }, t('empty.noRoots.title')),
            h('p', { className: 'vf-empty-body' }, t('empty.noRoots.body')),
            h('button', { type: 'button', className: 'vf-btn', onClick: refreshNow }, t('action.refresh')),
          );
        } else {
          body = h('div', { className: 'vf-skeleton', 'aria-busy': 'true', 'aria-label': t('loading.graph') },
            h('div', { className: 'vf-skel-line', style: { width: '46%' } }),
            h('div', { className: 'vf-skel-line', style: { width: '68%' } }),
            h('div', { style: { display: 'flex', gap: '12px', marginTop: '6px', flexWrap: 'wrap' } },
              h('div', { className: 'vf-skel-card', style: { flex: '1 1 250px', maxWidth: '340px' } }),
              h('div', { className: 'vf-skel-card', style: { flex: '1 1 250px', maxWidth: '340px' } }),
            ),
            h('span', { className: 'vf-hint-inline', style: { marginTop: '4px' } }, t('loading.graph')),
          );
        }
      } else {
        const nodes = graph.nodes;
        const stats = graph.stats || {};
        const runs = Array.isArray(graph.runs) ? graph.runs : [];
        const runTotal = typeof graph.runTotal === 'number' ? graph.runTotal : runs.length;
        const hasNoChildren = nodes.length === 1 && (!graph.edges || graph.edges.length === 0);
        const markerBase = `vf-arrow-${uid}`;
        const markerActive = `vf-arrow-active-${uid}`;
        let content = null;
        if (narrow) {
          content = h('div', { className: 'vf-list' },
            nodes.map(node => h(NodeCard, {
              key: node.id,
              node,
              pos: posOf(node),
              selected: selectedIds.includes(node.id),
              current: mode === 'conversation' && node.id === sessionId,
              narrow: true,
              clickGuardRef: suppressClickRef,
              onContextMenu: openCardMenu,
              t,
              onOpen: openNode,
              onOpenProgress: openProgress,
              editing: editingNodeId === node.id,
              graph,
              onMutated,
              onEditClose: closeInlineEdit,
              onPause: pauseNode,
              onResume: resumeNode,
              onRestart: openRestart,
              onStop: stopNode,
              onAddChild: (id) => requestCreateChild(id, false),
              onDelete: requestDeleteNode,
              onQuickEdit: openQuickEdit,
              controlBusy: controlBusy && controlBusy.nodeId === node.id ? controlBusy.action : null,
            })),
          );
        } else {
          const edgeNodes = edgeGeometry.map((geometry) => {
            const targetNode = nodeById.get(geometry.edge.to);
            const active = geometry.edge.from === selectedNodeId || geometry.edge.to === selectedNodeId;
            const running = targetNode?.status === 'running';
            return h('g', {
              key: geometry.edge.id,
              className: `vf-edge${geometry.edge.kind === 'manual' ? ' vf-edge-manual' : ''}${active ? ' vf-edge-active' : ''}${running ? ' vf-edge-running' : ''}`,
            },
            h('path', {
              className: 'vf-edge-path',
              d: geometry.path,
              markerEnd: `url(#${active || geometry.edge.kind === 'manual' ? markerActive : markerBase})`,
            }),
            geometry.label ? h('text', { className: 'vf-edge-label', x: geometry.mx, y: geometry.my - 7, textAnchor: 'middle' }, geometry.label) : null,
            );
          });
          const draftFrom = wireDraft ? nodeById.get(wireDraft.fromId) : null;
          let draftPath = null;
          if (draftFrom && wireDraft) {
            const p = posOf(draftFrom);
            const x1 = p.x + layout.cardWidth;
            const y1 = p.y + PORT_OFFSET_Y;
            const x2 = wireDraft.x;
            const y2 = wireDraft.y;
            const dx = Math.max(30, Math.abs(x2 - x1) * 0.5);
            draftPath = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
          }
          content = h('div', { className: 'vf-canvas-wrap' },
            h('div', {
              className: 'vf-canvas-scroll', ref: canvasScrollRef,
              onPointerDown: startPan, onPointerMove: movePan, onPointerUp: endPan, onPointerCancel: endPan,
              onScroll: handleCanvasScroll,
            },
              h('div', { className: 'vf-canvas-space', style: {
                width: `${(bounds.width + canvasPad * 2) * zoom}px`,
                height: `${(bounds.height + canvasPad * 2) * zoom}px`,
              } },
                h('div', {
                  className: 'vf-canvas', ref: canvasRef,
                  style: {
                    width: `${bounds.width}px`, height: `${bounds.height}px`,
                    left: `${canvasPad * zoom}px`, top: `${canvasPad * zoom}px`,
                    transform: `scale(${zoom})`,
                  },
                },
                h('svg', { className: 'vf-edges', width: bounds.width, height: bounds.height, 'aria-hidden': true },
                  h('defs', null,
                    h('marker', { id: markerBase, viewBox: '0 0 10 10', refX: 8.5, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' },
                      h('path', { d: 'M 0 0 L 10 5 L 0 10 z', className: 'vf-arrow' })),
                    h('marker', { id: markerActive, viewBox: '0 0 10 10', refX: 8.5, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' },
                      h('path', { d: 'M 0 0 L 10 5 L 0 10 z', className: 'vf-arrow-active' })),
                  ),
                  edgeNodes,
                  draftPath ? h('path', { className: 'vf-wire-draft', d: draftPath }) : null,
                ),
                ...alignmentGuides.map((guide, index) => h('div', {
                  key: `${guide.axis}:${guide.value}:${index}`,
                  className: `vf-align-guide vf-align-guide-${guide.axis}`,
                  'aria-hidden': true,
                  style: guide.axis === 'x'
                    ? { left: `${guide.value}px`, top: '0px', height: '100%' }
                    : { top: `${guide.value}px`, left: '0px', width: '100%' },
                })),
                nodes.map(node => h(NodeCard, {
                  key: node.id,
                  node,
                  pos: posOf(node),
                  selected: selectedIds.includes(node.id),
                  current: mode === 'conversation' && node.id === sessionId,
                  narrow: false,
                  clickGuardRef: suppressClickRef,
              onContextMenu: openCardMenu,
                  t,
                  onOpen: openNode,
                  onOpenProgress: openProgress,
                  editing: editingNodeId === node.id,
                  graph,
                  onMutated,
                  onEditClose: closeInlineEdit,
                  onGripDown: startGrip,
                  onGripMove: moveGrip,
                  onGripUp: endGrip,
                  onPause: pauseNode,
                  onResume: resumeNode,
                  onRestart: openRestart,
                  onStop: stopNode,
                  onAddChild: (id) => requestCreateChild(id, false),
                  onDelete: requestDeleteNode,
                  onQuickEdit: openQuickEdit,
                  controlBusy: controlBusy && controlBusy.nodeId === node.id ? controlBusy.action : null,
                  wireActive: wireDraft?.fromId === node.id,
                  wireHover: wireHover === node.id,
                  onWireStart: startWire,
                })),
                ),
              ),
            ),
            wireDraft ? h('div', { className: 'vf-wire-hint', role: 'status' }, t('wire.draftHint')) : null,
            marquee ? h('div', {
              className: 'vf-marquee', 'aria-hidden': true,
              style: { left: `${marquee.left}px`, top: `${marquee.top}px`, width: `${marquee.width}px`, height: `${marquee.height}px` },
            }) : null,
            selectedIds.length >= 2 ? h('div', {
              className: 'vf-batch-bar', role: 'group', 'aria-label': t('batch.group'), title: t('batch.hint'),
            },
              h('span', { className: 'vf-batch-count' }, t('batch.selected', { count: selectedIds.length })),
              ['align-left', 'align-right', 'align-center-x', 'align-top', 'align-bottom', 'align-center-y', 'distribute-x', 'distribute-y'].map(mode => h('button', {
                key: mode, type: 'button', className: 'vf-btn vf-btn-small', disabled: Boolean(layoutBusy) || (mode.startsWith('distribute') && selectedIds.length < 3),
                title: t(`batch.${mode}`), onClick: () => { void arrangeSelected(mode); },
              }, t(`batch.${mode}`))),
              h('button', {
                type: 'button', className: 'vf-btn vf-btn-small vf-batch-clear',
                onClick: () => { setSelectedIds([]); setSelectedNodeId(null); },
              }, t('batch.clear')),
            ) : null,
            h('div', { className: 'vf-zoom', role: 'group', 'aria-label': t('zoom.group') },
              h('button', { type: 'button', className: 'vf-icon-btn vf-icon-btn-bare', title: t('action.zoomOut'), 'aria-label': t('action.zoomOut'), onClick: () => zoomBy(1 / 1.15) }, h(IconMinus, { size: 14 })),
              h('span', { className: 'vf-zoom-pct' }, `${Math.round(zoom * 100)}%`),
              h('button', { type: 'button', className: 'vf-icon-btn vf-icon-btn-bare', title: t('action.zoomIn'), 'aria-label': t('action.zoomIn'), onClick: () => zoomBy(1.15) }, h(IconPlus, { size: 14 })),
              h('button', { type: 'button', className: 'vf-icon-btn vf-icon-btn-bare', title: t('action.fit'), 'aria-label': t('action.fit'), onClick: fitNow }, h(IconFit, { size: 14 })),
              h('button', {
                type: 'button', className: 'vf-btn vf-btn-small', disabled: Boolean(layoutBusy),
                title: t('layout.horizontalTitle'), onClick: () => arrangeLayout('horizontal'),
              }, layoutBusy === 'horizontal' ? t('layout.arranging') : t('layout.horizontal')),
              h('button', {
                type: 'button', className: 'vf-btn vf-btn-small', disabled: Boolean(layoutBusy),
                title: t('layout.verticalTitle'), onClick: () => arrangeLayout('vertical'),
              }, layoutBusy === 'vertical' ? t('layout.arranging') : t('layout.vertical')),
              h('button', {
                type: 'button', className: `vf-btn vf-btn-small${snapGrid ? ' vf-btn-accent' : ''}`,
                'aria-pressed': snapGrid, title: t('snap.title'), onClick: toggleSnapGrid,
              }, t('snap.label')),
            ),
          );
        }
        const statsRow = h('div', { className: 'vf-summary-strip' },
          h('span', { className: 'vf-stat' }, h('strong', null, stats.agents ?? nodes.length), t('stats.agents')),
          h('span', { className: 'vf-stat vf-stat-running' }, h('strong', null, stats.running ?? 0), t('stats.running')),
          h('span', { className: 'vf-stat vf-stat-done' }, h('strong', null, stats.done ?? 0), t('stats.done')),
          h('span', { className: 'vf-sep', 'aria-hidden': true }),
          h('span', { className: 'vf-stat' }, h('strong', null, runTotal), t('stats.workflows')),
          h('span', { className: 'vf-stat' }, h('strong', null, typeof stats.progressAverage === 'number' ? `${stats.progressAverage}%` : t('stats.notAvailable')), t('stats.avgProgress')),
          runs.length > 0 ? h('span', { className: 'vf-sep', 'aria-hidden': true }) : null,
          runs.length > 0 ? h('div', { className: 'vf-runs' },
            h('span', { className: 'vf-runs-title' }, t('runs.title')),
            runs.slice(-4).reverse().map(run => {
              const statusClass = ['running', 'completed', 'failed', 'cancelled', 'interrupted', 'unknown'].includes(run.status) ? run.status : 'unknown';
              return h('span', { key: `${run.ownerId || ''}:${run.id}`, className: 'vf-run-chip', title: run.description || run.name },
                h('span', { className: `vf-run-dot vf-run-${statusClass}`, 'aria-hidden': true }),
                h('strong', null, clipText(run.name || run.id, 34)),
                `${t('runs.members', { done: run.completed || 0, total: run.total || 0 })} · ${t(`run.status.${statusClass}`)}`,
              );
            }),
            runTotal > 4 ? h('span', { className: 'vf-runs-title' }, t('runs.more', { count: runTotal - 4 })) : null,
          ) : null,
        );
        body = h(React.Fragment, null,
          statsRow,
          warningsBanner,
          graphErrorBanner,
          actionErrorBanner,
          actionNoticeBanner,
          searchResultsBanner,
          narrow ? null : h('div', { className: 'vf-legend' }, t('legend.tip')),
          narrow ? null : h('div', { className: 'vf-legend' }, t('shortcut.hint')),
          h('div', { className: 'vf-content' },
            hasNoChildren ? h('div', { className: 'vf-empty-note' }, t('empty.noChildren')) : null,
            content,
          ),
        );
      }

      const rootsBannerTop = !graph ? rootsBanner : null;
      const toolbarActions = h('div', { className: 'vf-toolbar-actions' },
            h('div', { className: 'vf-menu-wrap' },
              h('button', {
                type: 'button', className: 'vf-btn vf-menu-trigger', disabled: !graph,
                'aria-haspopup': 'menu', 'aria-expanded': runMenuOpen, title: t('workflow.menuTitle'),
                onClick: () => { setMoreMenuOpen(false); setRunMenuOpen(value => !value); },
              }, t('workflow.menu'), h('span', { className: 'vf-menu-caret', 'aria-hidden': true }, '▾')),
              runMenuOpen && graph ? h('div', { className: 'vf-menu-panel', role: 'menu', 'aria-label': t('workflow.menu') },
                h('button', {
                  type: 'button', role: 'menuitem', className: 'vf-menu-item',
                  disabled: Boolean(workflowBusy) || !graph.nodes.some(node => node.status === 'running'),
                  onClick: () => { setRunMenuOpen(false); workflowAction('pause_workflow'); },
                }, workflowBusy === 'pause_workflow' ? t('workflow.working') : t('workflow.pauseAll')),
                h('button', {
                  type: 'button', role: 'menuitem', className: 'vf-menu-item',
                  disabled: Boolean(workflowBusy) || !graph.nodes.some(node => node.status === 'paused'),
                  onClick: () => { setRunMenuOpen(false); workflowAction('resume_workflow'); },
                }, workflowBusy === 'resume_workflow' ? t('workflow.working') : t('workflow.resumeAll')),
                graph.nodes.some(node => node.isRoot && node.status === 'paused') && graph.nodes.some(node => !node.isRoot && node.status === 'paused')
                  ? h('button', {
                      type: 'button', role: 'menuitem', className: 'vf-menu-item', disabled: Boolean(workflowBusy),
                      onClick: () => { setRunMenuOpen(false); workflowAction('resume_workflow', 'root'); },
                    }, t('workflow.resumeRoot')) : null,
                h('button', {
                  type: 'button', role: 'menuitem', className: 'vf-menu-item vf-menu-item-danger',
                  disabled: Boolean(workflowBusy) || !graph.nodes.some(node => node.status === 'running' || node.status === 'paused'),
                  onClick: () => { setRunMenuOpen(false); workflowAction('stop_workflow'); },
                }, workflowBusy === 'stop_workflow' ? t('workflow.working') : t('workflow.stopAll')),
              ) : null,
            ),
            h('button', {
              type: 'button', className: 'vf-btn', disabled: !graph,
              title: t('automation.openTitle'),
              onClick: () => { setRunMenuOpen(false); setMoreMenuOpen(false); setAutomationDialog(true); },
            }, t('automation.openMenuShort')),
            h('div', { className: 'vf-menu-wrap' },
              h('button', {
                type: 'button', className: 'vf-btn vf-menu-trigger', 'aria-haspopup': 'menu', 'aria-expanded': moreMenuOpen,
                title: t(mode === 'main' ? 'menu.moreTitle' : 'menu.moreTitleConversation'),
                onClick: () => { setRunMenuOpen(false); setMoreMenuOpen(value => !value); },
              }, t('menu.more'), h('span', { className: 'vf-menu-caret', 'aria-hidden': true }, '▾')),
              moreMenuOpen ? h('div', { className: 'vf-menu-panel', role: 'menu', 'aria-label': t('menu.more') },
                h('button', { type: 'button', role: 'menuitem', className: 'vf-menu-item', disabled: !graph, onClick: () => { setMoreMenuOpen(false); setGuardrailsDialog(true); } }, t('guardrails.open')),
                h('button', { type: 'button', role: 'menuitem', className: 'vf-menu-item', disabled: !graph, onClick: () => { setMoreMenuOpen(false); setCostDialog(true); } }, t('stats.open')),
                h('button', { type: 'button', role: 'menuitem', className: 'vf-menu-item', disabled: !graph, onClick: () => { setMoreMenuOpen(false); setAuditDialog(true); } }, t('audit.open')),
                h('div', { className: 'vf-menu-sep', role: 'separator' }),
                h('button', { type: 'button', role: 'menuitem', className: 'vf-menu-item', disabled: !graph?.canUndo, onClick: () => { setMoreMenuOpen(false); undoLast(); } }, t('audit.undo')),
                h('button', { type: 'button', role: 'menuitem', className: 'vf-menu-item', disabled: !graph?.canRedo, onClick: () => { setMoreMenuOpen(false); redoLast(); } }, t('audit.redo')),
                mode === 'main' ? h(React.Fragment, null,
                  h('div', { className: 'vf-menu-sep', role: 'separator' }),
                  h('button', { type: 'button', role: 'menuitem', className: 'vf-menu-item', onClick: () => { setMoreMenuOpen(false); setWorkspaceDialog(true); } }, t('workspace.new')),
                ) : null,
              ) : null,
            ),
      );

      const topbar = h('header', { className: 'vf-topbar' },
        h('div', { className: 'vf-brand' },
          h('span', { className: 'vf-brand-mark' }, h(IconFlow, { size: 22 })),
          h('div', { className: 'vf-brand-text' },
            h('div', { className: 'vf-brand-title' }, t('app.title')),
          ),
        ),
        h('div', { className: 'vf-toolbar' },
          toolbarActions,
          mode === 'main'
            ? h(React.Fragment, null,
                h('div', { className: 'vf-root-select-wrap' },
                  h('select', {
                    id: workspaceSelectId, className: 'vf-select vf-workspace-select', value: selectedWorkspaceId,
                    'aria-label': t('workspace.aria'), title: t('workspace.label'), disabled: !Array.isArray(workspaces),
                    onChange: (event) => {
                      pendingRootRef.current = null;
                      setSelectedWorkspaceId(event.target.value);
                      setRoots(null);
                      setSelectedRootId(null);
                    },
                  },
                  h('option', { value: '' }, t('workspace.all')),
                  (workspaces || []).map(workspace => h('option', { key: workspace.id, value: workspace.id },
                    `${workspace.title} · ${workspace.path}`))),
                ),
                h('div', { className: 'vf-root-select-wrap' },
                  h('select', {
                    id: selectId, className: 'vf-select', value: selectedRootId || '', disabled: !Array.isArray(roots) || roots.length === 0,
                    'aria-label': t('root.aria'), title: t('root.label'),
                    onChange: (event) => { pendingRootRef.current = null; setSelectedRootId(event.target.value || null); },
                  }, Array.isArray(roots) && roots.length > 0
                    ? roots.map(root => h('option', { key: root.id, value: root.id },
                        `${root.title || t('root.untitled')} · ${t('root.agents', { count: root.nodeCount || 1 })}`))
                    : h('option', { value: '' }, t('root.empty'))),
                ),
              )
            : h('div', { className: 'vf-root-pill', title: graph?.rootId || '' },
                h(IconBranch, { size: 13 }),
                h('strong', null, graph?.rootTitle || t('root.none')),
              ),
          h('input', {
            type: 'search', className: 'vf-input vf-search-input', value: searchQuery, maxLength: 200, ref: searchInputRef,
            placeholder: t('search.shortPlaceholder'), 'aria-label': t('search.placeholder'),
            onChange: (event) => setSearchQuery(event.target.value),
          }),
        ),
      );

      const restartNode = restartDialog && graph
        ? graph.nodes.find(node => node.id === restartDialog.nodeId) || null
        : null;
      const contextMenuNode = cardMenu && graph ? graph.nodes.find(node => node.id === cardMenu.nodeId) || null : null;
      const contextMenuSibling = contextMenuNode && contextMenuNode.parentId && graph
        ? graph.nodes.find(node => node.id === contextMenuNode.parentId) || null
        : null;
      const contextMenu = contextMenuNode && cardMenu ? h('div', {
        className: 'vf-context-menu', role: 'menu', 'aria-label': t('menu.card'),
        style: { left: `${cardMenu.x}px`, top: `${cardMenu.y}px` },
        onContextMenu: (event) => event.preventDefault(),
      },
        h('div', { className: 'vf-context-menu-title' }, contextMenuNode.name || shortId(contextMenuNode.id)),
        h('button', { type: 'button', role: 'menuitem', className: 'vf-menu-item', onClick: () => copyAgentCard(contextMenuNode.id) }, t('clipboard.copy')),
        h('button', { type: 'button', role: 'menuitem', className: 'vf-menu-item', onClick: () => copyAgentSubtree(contextMenuNode.id) }, t('clipboard.copyTree')),
        h('button', {
          type: 'button', role: 'menuitem', className: 'vf-menu-item',
          disabled: contextMenuNode.external || !contextMenuNode.sessionAvailable,
          onClick: () => requestTemplateChild(contextMenuNode.id),
        }, t('clipboard.templateChild')),
        h('div', { className: 'vf-menu-sep', role: 'separator' }),
        h('button', {
          type: 'button', role: 'menuitem', className: 'vf-menu-item', disabled: Boolean(layoutBusy),
          onClick: () => { void arrangeSubtree(contextMenuNode.id, 'horizontal'); },
        }, t('layout.subtreeHorizontal')),
        h('button', {
          type: 'button', role: 'menuitem', className: 'vf-menu-item', disabled: Boolean(layoutBusy),
          onClick: () => { void arrangeSubtree(contextMenuNode.id, 'vertical'); },
        }, t('layout.subtreeVertical')),
        h('div', { className: 'vf-menu-sep', role: 'separator' }),
        h('button', {
          type: 'button', role: 'menuitem', className: 'vf-menu-item',
          disabled: !agentClipboard || contextMenuNode.external || !contextMenuNode.sessionAvailable,
          onClick: () => requestPasteCard(contextMenuNode.id),
        }, t('clipboard.pasteChild')),
        h('button', {
          type: 'button', role: 'menuitem', className: 'vf-menu-item',
          disabled: !agentClipboard || !contextMenuSibling || contextMenuSibling.external || !contextMenuSibling.sessionAvailable,
          onClick: () => requestPasteCard(contextMenuSibling.id),
        }, t('clipboard.pasteSibling')),
        h('div', { className: 'vf-context-menu-note' },
          agentClipboard
            ? (agentClipboard.scope === 'subtree'
              ? t('clipboard.hasTree', { name: agentClipboard.name || '—', count: clipboardTreeSize(agentClipboard) })
              : t('clipboard.has', { name: agentClipboard.name || '—' }))
            : t('clipboard.empty')),
        agentClipboard ? h('button', {
          type: 'button', role: 'menuitem', className: 'vf-menu-item vf-menu-item-danger',
          onClick: clearAgentClipboard,
        }, t('clipboard.clear')) : null,
      ) : null;

      return h(React.Fragment, null,
        h('style', null, CSS),
        h('div', { className: `vf-root${mode === 'conversation' ? ' vf-root-conversation' : ''}`, ref: rootRef },
          topbar,
          body,
          contextMenu,
          selectedNode && graph ? h(Drawer, {
            key: selectedNode.id,
            node: selectedNode,
            graph,
            lang,
            t,
            onClose: closeNode,
            onMutated,
            onOpenSession: openSession,
            onRequestCreate: requestCreateChild,
            initialTab: drawerInitialTab,
          }) : null,
          agentDialog && graph ? h(CreateAgentDialog, {
            key: `${agentDialog.parentId}:${agentDialog.initialCount}:${agentDialog.copyMeta?.copiedAt || 'new'}`,
            dialog: agentDialog,
            graph,
            lang,
            t,
            onClose: () => setAgentDialog(null),
            onCreated: (value, submitted) => {
              if (agentDialog.copyMeta) void finishCopiedCreate(value, submitted, agentDialog.copyMeta);
              else finishCreate(value);
            },
          }) : null,
          restartNode && graph ? h(RestartDialog, {
            key: restartNode.id,
            node: restartNode,
            graph,
            t,
            lang,
            onClose: () => setRestartDialog(null),
            onMutated,
            onRestarted: (nodeId, nextGraph, info) => {
              const node = nextGraph?.nodes?.find(candidate => candidate.id === nodeId);
              setActionNotice({
                text: controlNoticeText(t('control.noticeRestarted', { name: node?.fullName || node?.name || nodeId }), info),
                at: Date.now(),
              });
            },
          }) : null,
          workspaceDialog ? h(WorkspaceDialog, {
            t, lang, ctx,
            onClose: () => setWorkspaceDialog(false),
            onCreated: (value) => {
              setWorkspaceDialog(false);
              setActionError(null);
              setRoots(null);
              setSelectedRootId(null);
              const workspaceId = value?.workspace?.id || '';
              setSelectedWorkspaceId(workspaceId);
              setRefreshTick(tick => tick + 1);
              void openWorkspaceConversation(workspaceId);
            },
          }) : null,
          guardrailsDialog && graph ? h(GuardrailsDialog, {
            key: graph.rootId,
            graph,
            t,
            lang,
            onClose: () => setGuardrailsDialog(false),
            onMutated,
          }) : null,
          auditDialog && graph ? h(AuditDialog, {
            key: graph.rootId,
            graph,
            t,
            lang,
            onClose: () => setAuditDialog(false),
          }) : null,
          costDialog && graph ? h(CostReportDialog, {
            key: graph.rootId,
            graph,
            t,
            lang,
            onClose: () => setCostDialog(false),
          }) : null,
          automationDialog && graph ? h(AutomationDialog, {
            key: graph.rootId,
            rootId: graph.rootId,
            graph,
            lang,
            t,
            ctx,
            onClose: () => setAutomationDialog(false),
            onMutated,
          }) : null,
        ),
      );
    }

    function MessageItem({ entry, t, lang }) {
      const kind = entry.kind || 'notice';
      const roleKey = kind === 'tool' ? 'tool'
        : kind === 'tool-result' ? 'toolResult'
          : kind === 'agent' ? 'agent'
            : kind === 'assistant' ? 'assistant'
              : kind === 'user' ? 'user' : 'notice';
      const time = formatClock(entry.time, lang);
      const head = h('div', { className: 'vf-msg-head' },
        h('span', { className: 'vf-msg-role' }, t(`transcript.role.${roleKey}`)),
        kind === 'tool' ? h('span', { className: 'vf-tool-name' }, entry.toolName || 'tool') : null,
        entry.model ? h('span', { className: 'vf-msg-model' }, entry.model) : null,
        time ? h('span', { className: 'vf-msg-time' }, time) : null,
      );
      if (kind === 'tool') {
        return h('div', { className: 'vf-msg vf-msg-tool' },
          head,
          h('p', { className: 'vf-tool-preview' }, entry.text || ''),
          entry.result
            ? h('details', { className: 'vf-tool-result' },
                h('summary', { className: entry.isError ? 'vf-tool-error' : undefined },
                  `${entry.isError ? `${t('transcript.error')} · ` : ''}${t('transcript.toolResult')}`),
                h('pre', null, entry.result),
              )
            : (entry.isError ? h('p', { className: 'vf-inline-error' }, t('transcript.error')) : null),
        );
      }
      return h('div', { className: `vf-msg vf-msg-${kind}` },
        head,
        h('p', { className: 'vf-msg-text' }, entry.text || ''),
      );
    }

    function TaskEditor({ node, graph, t, onMutated, onDirtyChange, onInstructionQueued, active = true }) {
      const [draft, setDraft] = useState(node.task || '');
      const [dirty, setDirty] = useState(false);
      const [busy, setBusy] = useState(false);
      const [message, setMessage] = useState(null);
      const [failed, setFailed] = useState(false);
      const [conflict, setConflict] = useState(false);
      const [baseUpdatedAt, setBaseUpdatedAt] = useState(typeof node.taskUpdatedAt === 'number' ? node.taskUpdatedAt : null);
      const taskRef = useRef(null);
      const textareaId = `vf-task-${React.useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
      useTaskTextareaAutoHeight(taskRef, draft, active, 620);

      useEffect(() => {
        if (!dirty) setDraft(node.task || '');
      }, [node.task]);
      useEffect(() => {
        if (!dirty) setBaseUpdatedAt(typeof node.taskUpdatedAt === 'number' ? node.taskUpdatedAt : null);
      }, [node.taskUpdatedAt, dirty]);

      const save = async (force = false) => {
        if (busy || !dirty) return;
        setBusy(true);
        setMessage(null);
        setFailed(false);
        try {
          const value = await callRpc('update_node', {
            rootId: graph.rootId, nodeId: node.id,
            patch: { task: draft.trim() ? draft : null },
            ...(typeof baseUpdatedAt === 'number' && !force ? { expectedUpdatedAt: baseUpdatedAt } : {}),
          });
          const updated = value.graph?.nodes?.find(candidate => candidate.id === node.id);
          onMutated(value.graph);
          setDirty(false);
          setConflict(false);
          onDirtyChange?.(false);
          if (updated) setDraft(updated.task || '');
          if (updated && typeof updated.taskUpdatedAt === 'number') setBaseUpdatedAt(updated.taskUpdatedAt);
          setMessage(t('messages.saved'));
          onInstructionQueued?.();
        } catch (saveError) {
          setFailed(true);
          setMessage(errorText(saveError));
          if (saveError?.code === 'meta_conflict') setConflict(true);
        } finally {
          setBusy(false);
        }
      };

      const reloadLatest = async () => {
        try {
          const value = await callRpc('graph', { rootId: graph.rootId, fresh: true });
          onMutated(value);
          const latest = value.nodes?.find(candidate => candidate.id === node.id);
          setDraft(latest?.task || '');
          setBaseUpdatedAt(latest && typeof latest.taskUpdatedAt === 'number' ? latest.taskUpdatedAt : null);
          setDirty(false);
          setConflict(false);
          onDirtyChange?.(false);
          setMessage(null);
          setFailed(false);
        } catch (reloadError) {
          setFailed(true);
          setMessage(errorText(reloadError));
        }
      };

      return h('section', { className: 'vf-section' },
        h('h3', { className: 'vf-section-title' }, t('settings.task.title')),
        h('p', { className: 'vf-section-hint' }, t('settings.task.hint')),
        h('label', { className: 'vf-sr', htmlFor: textareaId }, t('settings.task.title')),
        h('textarea', {
          ref: taskRef, id: textareaId, className: 'vf-textarea vf-task-grow', rows: 4, maxLength: 16000,
          placeholder: t('settings.task.placeholder'), value: draft,
          onChange: (event) => { setDraft(event.target.value); setDirty(true); onDirtyChange?.(true); setMessage(null); setFailed(false); },
        }),
        h('div', { className: 'vf-form-actions' },
          h('button', { type: 'button', className: 'vf-btn vf-btn-accent', disabled: busy || !dirty || conflict, onClick: () => save() },
            busy ? t('messages.saving') : t('settings.task.save')),
          message && !conflict ? h('span', { className: failed ? 'vf-inline-error' : 'vf-inline-ok', role: failed ? 'alert' : 'status' }, message) : null,
        ),
        conflict ? h('div', { className: 'vf-conflict-box', role: 'alert' },
          h('strong', null, t('settings.conflictTitle')),
          h('p', null, t('settings.conflictBody')),
          h('div', { className: 'vf-form-actions' },
            h('button', { type: 'button', className: 'vf-btn vf-btn-small', disabled: busy, onClick: reloadLatest }, t('settings.conflictReload')),
            h('button', { type: 'button', className: 'vf-btn vf-btn-small vf-btn-accent', disabled: busy, onClick: () => save(true) }, t('settings.conflictOverwrite')),
          ),
        ) : null,
      );
    }

    function ProgressEditor({ node, graph, t, onMutated, onDirtyChange }) {
      const [manual, setManual] = useState(node.progressSource === 'manual');
      const [value, setValue] = useState(typeof node.progress === 'number' ? node.progress : 0);
      const [valueText, setValueText] = useState(String(typeof node.progress === 'number' ? node.progress : 0));
      const [dirty, setDirty] = useState(false);
      const [busy, setBusy] = useState(false);
      const [message, setMessage] = useState(null);
      const [failed, setFailed] = useState(false);
      const [conflict, setConflict] = useState(false);
      const [baseUpdatedAt, setBaseUpdatedAt] = useState(typeof node.progressUpdatedAt === 'number' ? node.progressUpdatedAt : null);

      useEffect(() => {
        if (dirty || busy) return;
        const isManual = node.progressSource === 'manual';
        setManual(isManual);
        const next = typeof node.progress === 'number' ? node.progress : 0;
        setValue(next);
        setValueText(String(next));
      }, [node.progress, node.progressSource]);
      useEffect(() => {
        if (!dirty && !busy) setBaseUpdatedAt(typeof node.progressUpdatedAt === 'number' ? node.progressUpdatedAt : null);
      }, [node.progressUpdatedAt, dirty, busy]);

      const changeValue = (raw) => {
        if (!Number.isFinite(raw)) return;
        const next = Math.max(0, Math.min(100, Math.round(raw)));
        setValue(next);
        setValueText(String(next));
        setDirty(true);
        onDirtyChange?.(true);
        setMessage(null);
        setFailed(false);
      };

      const changeValueText = (raw) => {
        setValueText(raw);
        const parsed = Number(raw);
        if (raw.trim() !== '' && Number.isFinite(parsed) && parsed >= 0 && parsed <= 100) setValue(Math.round(parsed));
        setDirty(true);
        onDirtyChange?.(true);
        setMessage(null);
        setFailed(false);
      };

      const parsedValue = Number(valueText);
      const valueValid = valueText.trim() !== '' && Number.isFinite(parsedValue)
        && parsedValue >= 0 && parsedValue <= 100 && Number.isInteger(parsedValue);

      const save = async (force = false) => {
        if (busy || !dirty) return;
        if (manual && !valueValid) {
          setFailed(true);
          setMessage(t('settings.progress.invalid'));
          return;
        }
        setBusy(true);
        setMessage(null);
        setFailed(false);
        try {
          const valueResult = await callRpc('update_node', {
            rootId: graph.rootId, nodeId: node.id,
            patch: { progress: manual ? parsedValue : null },
            ...(typeof baseUpdatedAt === 'number' && !force ? { expectedUpdatedAt: baseUpdatedAt } : {}),
          });
          onMutated(valueResult.graph);
          setDirty(false);
          setConflict(false);
          const updated = valueResult.graph?.nodes?.find(candidate => candidate.id === node.id);
          if (updated && typeof updated.progressUpdatedAt === 'number') setBaseUpdatedAt(updated.progressUpdatedAt);
          onDirtyChange?.(false);
          setMessage(t('messages.saved'));
        } catch (saveError) {
          setFailed(true);
          setMessage(errorText(saveError));
          if (saveError?.code === 'meta_conflict') setConflict(true);
        } finally {
          setBusy(false);
        }
      };

      const reloadLatest = async () => {
        try {
          const latestGraph = await callRpc('graph', { rootId: graph.rootId, fresh: true });
          onMutated(latestGraph);
          const latest = latestGraph.nodes?.find(candidate => candidate.id === node.id) || node;
          const latestValue = typeof latest.progress === 'number' ? latest.progress : 0;
          setManual(latest.progressSource === 'manual');
          setValue(latestValue);
          setValueText(String(latestValue));
          setBaseUpdatedAt(latest && typeof latest.progressUpdatedAt === 'number' ? latest.progressUpdatedAt : null);
          setDirty(false);
          setConflict(false);
          onDirtyChange?.(false);
          setMessage(null);
          setFailed(false);
        } catch (reloadError) {
          setFailed(true);
          setMessage(errorText(reloadError));
        }
      };

      const autoValue = typeof node.progress === 'number' ? `${node.progress}%` : t('stats.notAvailable');
      return h('section', { className: 'vf-section' },
        h('h3', { className: 'vf-section-title' }, t('settings.progress.title')),
        h('label', { className: 'vf-checkbox-row' },
          h('input', {
            type: 'checkbox', checked: !manual,
            onChange: (event) => { setManual(!event.target.checked); setDirty(true); setConflict(false); onDirtyChange?.(true); setMessage(null); setFailed(false); },
          }),
          h('span', null, t('settings.progress.auto')),
        ),
        manual
          ? h('div', null,
              h('div', { className: 'vf-range-row' },
                h('input', {
                  type: 'range', min: 0, max: 100, step: 1, value, 'aria-label': t('settings.progress.title'),
                  onChange: (event) => changeValue(Number(event.target.value)),
                }),
                h('input', {
                  type: 'number', className: 'vf-number', min: 0, max: 100, step: 1, value: valueText,
                  'aria-label': t('settings.progress.title'),
                  onChange: (event) => changeValueText(event.target.value),
                }),
              ),
              valueValid
                ? h('p', { className: 'vf-auto-value', style: { marginTop: '6px' } }, t('settings.progress.manualValue', { value: parsedValue }))
                : h('p', { className: 'vf-inline-error', role: 'alert' }, t('settings.progress.invalid')),
            )
          : h('p', { className: 'vf-auto-value' }, t('settings.progress.currentAuto', { value: autoValue })),
        h('div', { className: 'vf-form-actions' },
          h('button', { type: 'button', className: 'vf-btn vf-btn-accent', disabled: busy || !dirty || conflict || (manual && !valueValid), onClick: () => save() },
            busy ? t('messages.saving') : t('settings.progress.save')),
          message && !conflict ? h('span', { className: failed ? 'vf-inline-error' : 'vf-inline-ok', role: failed ? 'alert' : 'status' }, message) : null,
        ),
        conflict ? h('div', { className: 'vf-conflict-box', role: 'alert' },
          h('strong', null, t('settings.conflictTitle')),
          h('p', null, t('settings.conflictBody')),
          h('div', { className: 'vf-form-actions' },
            h('button', { type: 'button', className: 'vf-btn vf-btn-small', disabled: busy, onClick: reloadLatest }, t('settings.conflictReload')),
            h('button', { type: 'button', className: 'vf-btn vf-btn-small vf-btn-accent', disabled: busy, onClick: () => save(true) }, t('settings.conflictOverwrite')),
          ),
        ) : null,
      );
    }

    function ModelEditor({ node, graph, t, onMutated, onDirtyChange }) {
      const [models, setModels] = useState(null);
      const [loadError, setLoadError] = useState(null);
      const [providerId, setProviderId] = useState(node.model?.provider || '');
      const [modelId, setModelId] = useState(node.model?.model || '');
      const [effortId, setEffortId] = useState(node.model?.reasoningEffort || '');
      const [busy, setBusy] = useState(false);
      const [message, setMessage] = useState(null);
      const [failed, setFailed] = useState(false);
      const [touched, setTouched] = useState(false);

      const load = useCallback(async (force = false) => {
        setLoadError(null);
        try {
          const value = await fetchModels(force);
          setModels(value);
        } catch (error) {
          setLoadError(errorText(error));
        }
      }, []);

      useEffect(() => {
        if (node.external) return undefined;
        let alive = true;
        fetchModels(false).then((value) => { if (alive) { setModels(value); setLoadError(null); } })
          .catch((error) => { if (alive) setLoadError(errorText(error)); });
        return () => { alive = false; };
      }, [node.external]);

      const providers = Array.isArray(models?.providers) ? models.providers : [];
      const available = providers.filter(provider => Array.isArray(provider.models) && provider.models.length > 0);
      const usage = node.usage;
      const quotePrice = (price) => {
        if (!usage || !price) return null;
        return ((usage.inputTokens || 0) * price.input
          + (usage.cacheReadTokens || 0) * price.cacheRead
          + (usage.cacheWriteTokens || 0) * price.cacheWrite
          + (usage.outputTokens || 0) * price.output) / 1_000_000;
      };
      const currentChoice = available.flatMap(provider => provider.models.map(model => ({ providerId: provider.id, model })))
        .find(item => item.providerId === (node.model?.provider || '') && item.model.id === (node.model?.model || ''));
      const currentQuote = currentChoice ? quotePrice(currentChoice.model.price) : null;
      let cheaperModels = [];
      if (currentQuote !== null) {
        for (const provider of available) {
          for (const model of provider.models) {
            if (!model.price) continue;
            const quote = quotePrice(model.price);
            if (quote !== null && quote < currentQuote * 0.98) {
              cheaperModels.push({ key: `${provider.id}/${model.id}`, quote, label: `${provider.id}/${model.id}` });
            }
          }
        }
        cheaperModels.sort((a, b) => a.quote - b.quote);
        cheaperModels = cheaperModels.slice(0, 3);
      }
      const selectedProvider = available.find(provider => provider.id === providerId) || available[0] || null;
      const selectedModelId = selectedProvider && selectedProvider.models.some(model => model.id === modelId)
        ? modelId : (selectedProvider?.models?.[0]?.id || '');
      const selectedModel = selectedProvider?.models?.find(model => model.id === selectedModelId) || null;
      const reasoningEfforts = Array.isArray(selectedModel?.reasoning?.efforts) ? selectedModel.reasoning.efforts : [];

      useEffect(() => {
        if (!models || node.external) return;
        const preferred = providerId || node.model?.provider || '';
        let provider = available.find(candidate => candidate.id === preferred);
        if (!provider) provider = available.find(candidate => candidate.id === node.model?.provider) || available[0];
        if (!provider) {
          if (providerId !== '') setProviderId('');
          if (modelId !== '') setModelId('');
          return;
        }
        if (provider.id !== providerId) setProviderId(provider.id);
        if (!provider.models.some(model => model.id === modelId)) setModelId(provider.models[0].id);
      }, [models, providerId, modelId, node.model?.provider]);

      useEffect(() => {
        setEffortId(node.model?.reasoningEffort || '');
      }, [node.model?.provider, node.model?.model, node.model?.reasoningEffort]);

      const currentEffort = node.model?.reasoningEffort || '';
      const selectedEffort = reasoningEfforts.length > 0
        ? (reasoningEfforts.some(effort => effort.id === effortId) ? effortId : '')
        : ((node.model?.provider === selectedProvider?.id && node.model?.model === selectedModelId) ? currentEffort : '');
      const changeProvider = (nextId) => {
        setProviderId(nextId);
        const provider = available.find(candidate => candidate.id === nextId);
        const nextModelId = provider?.models?.[0]?.id || '';
        const nextEfforts = provider?.models?.find(model => model.id === nextModelId)?.reasoning?.efforts || [];
        setModelId(nextModelId);
        setEffortId(previous => nextEfforts.some(effort => effort.id === previous) ? previous : '');
        setTouched(true);
        setMessage(null);
        setFailed(false);
      };

      const differsFromCurrent = Boolean(selectedProvider && selectedModelId
        && (!node.model || node.model.provider !== selectedProvider.id || node.model.model !== selectedModelId || selectedEffort !== currentEffort));
      const selectionDirty = touched && differsFromCurrent;
      useEffect(() => { onDirtyChange?.(selectionDirty); }, [selectionDirty]);

      const apply = async () => {
        if (!selectedProvider || !selectedModelId || busy) return;
        setBusy(true);
        setMessage(null);
        setFailed(false);
        try {
          const selection = { provider: selectedProvider.id, model: selectedModelId };
          if (selectedEffort) selection.reasoningEffort = selectedEffort;
          const value = await callRpc('set_model', {
            rootId: graph.rootId, nodeId: node.id,
            selection,
          });
          onMutated(value.graph);
          setTouched(false);
          const updated = value.graph?.nodes?.find(candidate => candidate.id === node.id);
          if (updated) setEffortId(updated.model?.reasoningEffort || '');
          setMessage(t('settings.model.saved'));
        } catch (applyError) {
          setFailed(true);
          setMessage(errorText(applyError));
        } finally {
          setBusy(false);
        }
      };

      const currentText = node.model ? `${node.model.provider}/${node.model.model}` : t('card.noModel');
      const partial = providers.filter(provider => provider.error && (!provider.models || provider.models.length === 0)).map(provider => provider.name || provider.id);
      const canApply = !busy && Boolean(selectedProvider && selectedModelId) && differsFromCurrent;

      return h('section', { className: 'vf-section' },
        h('h3', { className: 'vf-section-title' }, t('settings.model.title')),
        h('p', { className: 'vf-current-model' }, `${t('settings.model.current')}：`, h('strong', null, currentText)),
        cheaperModels.length > 0
          ? h('p', { className: 'vf-section-hint' }, t('settings.model.cheaperAdvice', { models: cheaperModels.map(item => `${item.label} ≈ $${item.quote.toFixed(4)}`).join(' · ') }))
          : null,
        node.external || (node.continuable === false && !node.isRoot)
          ? h('p', { className: 'vf-section-hint' }, t(node.external ? 'settings.model.unavailable' : 'settings.model.notContinuable'))
          : h(React.Fragment, null,
              !models && !loadError ? h('p', { className: 'vf-section-hint' }, t('settings.model.loading')) : null,
              loadError
                ? h('div', null,
                    h('p', { className: 'vf-inline-error', role: 'alert' }, `${t('error.action')}：${loadError}`),
                    h('button', { type: 'button', className: 'vf-btn vf-btn-small', style: { marginTop: '6px' }, onClick: () => load(true) }, t('action.retry')),
                  )
                : null,
              models && providers.length === 0
                ? h('p', { className: 'vf-section-hint' }, t('settings.model.noProviders'))
                : null,
              models && providers.length > 0 && available.length === 0
                ? h('div', null,
                    h('p', { className: 'vf-section-hint' }, t('settings.model.noAvailable')),
                    providers.filter(provider => provider.error).map(provider => h('p', { key: provider.id, className: 'vf-inline-error' },
                      `${provider.name || provider.id}: ${provider.error}`)),
                    h('button', { type: 'button', className: 'vf-btn vf-btn-small', style: { marginTop: '6px' }, onClick: () => load(true) }, t('action.retry')),
                  )
                : null,
              available.length > 0
                ? h(React.Fragment, null,
                    h('div', { className: 'vf-field-row', style: { marginBottom: '8px' } },
                      h('label', { className: 'vf-field-col', style: { flex: '1 1 180px' } },
                        h('span', { className: 'vf-kicker', style: { display: 'block', marginBottom: '3px' } }, t('settings.model.provider')),
                        h('select', {
                          className: 'vf-select', style: { width: '100%', maxWidth: 'none', minWidth: '0' },
                          'aria-label': t('settings.model.provider'), value: selectedProvider?.id || '',
                          onChange: (event) => changeProvider(event.target.value),
                        }, available.map(provider => h('option', { key: provider.id, value: provider.id }, provider.name || provider.id))),
                      ),
                    ),
                    h('div', { className: 'vf-field-row', style: { marginBottom: '8px' } },
                      h('label', { className: 'vf-field-col', style: { flex: '1 1 220px' } },
                        h('span', { className: 'vf-kicker', style: { display: 'block', marginBottom: '3px' } }, t('settings.model.model')),
                        h('select', {
                          className: 'vf-select', style: { width: '100%', maxWidth: 'none', minWidth: '0' },
                          'aria-label': t('settings.model.model'), value: selectedModelId,
                          onChange: (event) => {
                            const nextId = event.target.value;
                            const nextEfforts = (selectedProvider?.models || []).find(model => model.id === nextId)?.reasoning?.efforts || [];
                            setModelId(nextId);
                            setEffortId(previous => nextEfforts.some(effort => effort.id === previous) ? previous : '');
                            setTouched(true);
                            setMessage(null);
                            setFailed(false);
                          },
                        }, (selectedProvider?.models || []).map(model => h('option', { key: model.id, value: model.id },
                          model.name && model.name !== model.id ? `${model.name} (${model.id})` : model.id))),
                      ),
                    ),
                    h('div', { className: 'vf-field-row', style: { marginBottom: '8px' } },
                      h('label', { className: 'vf-field-col', style: { flex: '1 1 220px' } },
                        h('span', { className: 'vf-kicker', style: { display: 'block', marginBottom: '3px' } }, t('settings.model.effort')),
                        h('select', {
                          className: 'vf-select', style: { width: '100%', maxWidth: 'none', minWidth: '0' },
                          'aria-label': t('settings.model.effort'), value: selectedEffort,
                          disabled: reasoningEfforts.length === 0, title: t('settings.model.effortHint'),
                          onChange: (event) => { setEffortId(event.target.value); setTouched(true); setMessage(null); setFailed(false); },
                        }, reasoningEfforts.length === 0
                          ? h('option', { value: '' }, t('settings.model.effortUnsupported'))
                          : [
                              h('option', { key: 'default', value: '' }, selectedModel?.reasoning?.defaultEffort
                                ? t('settings.model.effortDefaultWith', {
                                    effort: reasoningEfforts.find(effort => effort.id === selectedModel.reasoning.defaultEffort)?.name || selectedModel.reasoning.defaultEffort,
                                  })
                                : t('settings.model.effortDefault')),
                              ...reasoningEfforts.map(effort => h('option', {
                                key: effort.id, value: effort.id, title: effort.description || undefined,
                              }, effort.name || effort.id)),
                            ]),
                      ),
                    ),
                    h('p', { className: 'vf-section-hint' }, t('settings.model.hintDefaultEffort')),
                    h('div', { className: 'vf-form-actions' },
                      h('button', { type: 'button', className: 'vf-btn vf-btn-accent', disabled: !canApply, onClick: apply },
                        busy ? t('action.applying') : t('settings.model.apply')),
                      message ? h('span', { className: failed ? 'vf-inline-error' : 'vf-inline-ok', role: failed ? 'alert' : 'status' }, message) : null,
                    ),
                  )
                : null,
              partial.length > 0
                ? h('p', { className: 'vf-section-note' }, t('settings.model.partial', { detail: partial.join(', ') }))
                : null,
            ),
      );
    }

    function ItemsEditor({ kind, node, graph, t, onMutated, onDirtyChange, onInstructionQueued }) {
      const key = `${kind}s`;
      const [draft, setDraft] = useState('');
      const [editingId, setEditingId] = useState(null);
      const [editText, setEditText] = useState('');
      const [busy, setBusy] = useState(false);
      const [message, setMessage] = useState(null);
      const [failed, setFailed] = useState(false);
      const items = Array.isArray(node[key]) ? node[key] : [];

      const add = async () => {
        const text = draft.trim();
        if (!text || busy) return;
        setBusy(true);
        setMessage(null);
        setFailed(false);
        try {
          const value = await callRpc('add_item', { rootId: graph.rootId, nodeId: node.id, kind, text });
          onMutated(value.graph);
          setDraft('');
          onDirtyChange?.(Boolean(editingId));
          onInstructionQueued?.();
        } catch (addError) {
          setFailed(true);
          setMessage(errorText(addError));
        } finally {
          setBusy(false);
        }
      };

      const remove = async (item) => {
        if (busy) return;
        if (typeof window.confirm === 'function' && !window.confirm(t('settings.items.confirmRemove', { text: clipText(item.text, 240) }))) return;
        setBusy(true);
        setMessage(null);
        setFailed(false);
        try {
          const value = await callRpc('remove_item', { rootId: graph.rootId, nodeId: node.id, kind, id: item.id });
          onMutated(value.graph);
          if (editingId === item.id) {
            setEditingId(null);
            setEditText('');
            onDirtyChange?.(Boolean(draft.trim()));
          }
          onInstructionQueued?.();
        } catch (removeError) {
          setFailed(true);
          setMessage(errorText(removeError));
        } finally {
          setBusy(false);
        }
      };

      const startEdit = (item) => {
        setEditingId(item.id);
        setEditText(item.text);
        setMessage(null);
        setFailed(false);
        onDirtyChange?.(true);
      };

      const cancelEdit = () => {
        setEditingId(null);
        setEditText('');
        setMessage(null);
        setFailed(false);
        onDirtyChange?.(Boolean(draft.trim()));
      };

      const saveEdit = async (item) => {
        const text = editText.trim();
        if (!text || busy) return;
        if (text === item.text) {
          cancelEdit();
          return;
        }
        setBusy(true);
        setMessage(null);
        setFailed(false);
        try {
          const value = await callRpc('update_item', {
            rootId: graph.rootId, nodeId: node.id, kind, id: item.id, text,
          });
          onMutated(value.graph);
          setEditingId(null);
          setEditText('');
          onDirtyChange?.(Boolean(draft.trim()));
          setMessage(t('messages.saved'));
          onInstructionQueued?.();
        } catch (editError) {
          setFailed(true);
          setMessage(errorText(editError));
        } finally {
          setBusy(false);
        }
      };

      return h('section', { className: `vf-section vf-items vf-items-${kind}` },
        h('h3', { className: 'vf-section-title' },
          h('span', null, t(`settings.items.${kind}.title`)),
          h('span', { className: 'vf-section-count' }, t('settings.items.count', { count: items.length, max: MAX_ITEMS })),
        ),
        h('p', { className: 'vf-section-hint' }, t(`settings.items.${kind}.hint`)),
        items.length > 0
          ? h('ul', { className: 'vf-item-list' }, items.map(item => {
              const editing = editingId === item.id;
              return h('li', { key: item.id, className: `vf-item vf-item-${kind}${editing ? ' vf-item-editing' : ''}` },
                editing
                  ? h(React.Fragment, null,
                      h('div', { className: 'vf-item-main' },
                        h('input', {
                          type: 'text', className: 'vf-input', maxLength: 1000, value: editText,
                          'aria-label': t('settings.items.edit'),
                          placeholder: t(`settings.items.${kind}.placeholder`),
                          onChange: (event) => setEditText(event.target.value),
                          onKeyDown: (event) => {
                            if (event.key === 'Enter') { event.preventDefault(); void saveEdit(item); }
                            else if (event.key === 'Escape') { event.preventDefault(); cancelEdit(); }
                          },
                        }),
                        h('div', { className: 'vf-item-meta' },
                          h('span', null, item.source === 'user' ? t('settings.items.by.user') : t('settings.items.by.agent')),
                        ),
                      ),
                      h('div', { className: 'vf-item-edit-actions' },
                        h('button', {
                          type: 'button', className: 'vf-btn vf-btn-small', disabled: busy || !editText.trim(),
                          onClick: () => saveEdit(item),
                        }, t('settings.items.editSave')),
                        h('button', {
                          type: 'button', className: 'vf-btn vf-btn-small', disabled: busy,
                          onClick: cancelEdit,
                        }, t('settings.items.editCancel')),
                      ),
                    )
                  : h(React.Fragment, null,
                      h('div', { className: 'vf-item-main' },
                        h('span', { className: 'vf-item-text' }, item.text),
                        h('div', { className: 'vf-item-meta' },
                          h('span', null, item.source === 'user' ? t('settings.items.by.user') : t('settings.items.by.agent')),
                        ),
                      ),
                      h('button', {
                        type: 'button', className: 'vf-item-remove vf-item-edit', disabled: busy,
                        title: t('settings.items.edit'), 'aria-label': t('settings.items.edit'),
                        onClick: () => startEdit(item),
                      }, h(IconEdit, { size: 13 })),
                      h('button', {
                        type: 'button', className: 'vf-item-remove', disabled: busy,
                        title: t('settings.items.remove', { text: clipText(item.text, 30) }),
                        'aria-label': t('settings.items.remove', { text: clipText(item.text, 30) }),
                        onClick: () => remove(item),
                      }, h(IconTrash, { size: 13 })),
                    ),
              );
            }))
          : h('p', { className: 'vf-section-hint', style: { fontStyle: 'italic' } }, t('empty.items')),
        h('form', { className: 'vf-form-row', onSubmit: (event) => { event.preventDefault(); add(); } },
          h('input', {
            type: 'text', className: 'vf-input', maxLength: 1000,
            placeholder: t(`settings.items.${kind}.placeholder`), 'aria-label': t(`settings.items.${kind}.placeholder`),
            value: draft, disabled: busy || items.length >= MAX_ITEMS || Boolean(editingId),
            onChange: (event) => { setDraft(event.target.value); onDirtyChange?.(Boolean(event.target.value.trim() || editingId)); setMessage(null); setFailed(false); },
          }),
          h('button', {
            type: 'submit', className: 'vf-btn vf-btn-small', disabled: busy || !draft.trim() || items.length >= MAX_ITEMS || Boolean(editingId),
          }, busy ? t('action.adding') : t('settings.items.add')),
        ),
        message ? h('p', { className: failed ? 'vf-inline-error' : 'vf-inline-ok', role: failed ? 'alert' : 'status' }, message) : null,
      );
    }

    function UsagePanel({ node, graph, t, lang }) {
      const ownUsage = node.usage;
      const ownCost = node.cost;
      if (node.external || !ownUsage || !ownCost) {
        return h('div', { className: 'vf-usage-panel' },
          h('p', { className: 'vf-cost-notes' }, t('empty.transcript.external')));
      }
      const hasChildren = (node.childCount ?? 0) > 0 && node.subtreeUsage && node.subtreeCost;
      const usage = hasChildren ? node.subtreeUsage : ownUsage;
      const cost = hasChildren ? node.subtreeCost : ownCost;
      const pricing = graph.pricing || {};
      const subtreeIncomplete = node.subtreeIncomplete === true;
      const costText = formatCostTextWithIncomplete(cost, t, subtreeIncomplete);
      const unpriced = cost.known === false || cost.unpricedCalls > 0;
      const sourceLabel = pricing.source === 'bundled' ? t('usage.rateSourceBundled') : t('usage.rateSourceLive');
      const fetched = formatDateTime(pricing.fetchedAt, lang);
      const fxNote = typeof pricing.fxUsdCny === 'number'
        ? t('usage.cnyNote', { rate: Number(pricing.fxUsdCny).toFixed(4), source: pricing.fxSource || 'fallback' })
        : null;
      const ownLine = hasChildren
        ? h('p', { className: 'vf-auto-value' }, t('usage.ownLine', { tokens: formatTokens(ownUsage.totalTokens), cost: formatCostText(ownCost, t) }))
        : null;
      const notes = [];
      if (cost.pricedCalls === 0 && cost.unpricedCalls === 0 && (cost.freeCalls || 0) === 0) notes.push(h('li', { key: 'zero' }, t('usage.zeroNote')));
      if ((cost.freeCalls || 0) > 0) {
        notes.push(h('li', { key: 'free' }, t('usage.freeNote', { models: (cost.freeModels || []).join(', ') || '—' })));
      }
      if (unpriced) {
        notes.push(h('li', { key: 'unpriced', className: 'vf-cost-warning' },
          t('usage.unpricedNote', { models: (cost.unpricedModels || []).join(', ') || '—' })));
      }
      if (subtreeIncomplete) notes.push(h('li', { key: 'incomplete', className: 'vf-cost-warning' }, t('usage.incompleteNote')));
      notes.push(h('li', { key: 'peak' }, t('usage.peakNote')));
      notes.push(h('li', { key: 'estimate' }, t('usage.estimateNote')));
      const cell = (key, value) => h('div', { className: 'vf-usage-cell', key },
        h('span', { className: 'vf-usage-cell-label' }, t(`usage.${key}`)),
        h('span', { className: 'vf-usage-cell-value', title: typeof value === 'number' ? value.toLocaleString() : undefined }, formatTokens(value)),
      );
      return h('section', { className: 'vf-usage-panel', 'aria-label': t('usage.breakdownTitle') },
        h('div', { className: 'vf-cost-total' },
          h('span', { className: 'vf-kicker' }, hasChildren ? t('usage.subtreeTotal') : t('usage.estimatedCost')),
          h('strong', null, costText),
        ),
        h('div', { className: 'vf-usage-grid' },
          cell('input', usage.inputTokens), cell('output', usage.outputTokens),
          cell('cacheRead', usage.cacheReadTokens), cell('cacheWrite', usage.cacheWriteTokens),
        ),
        h('div', { className: 'vf-cost-total' },
          h('span', null, t('usage.calls', { count: usage.calls })),
          h('span', null, `${formatTokens(usage.totalTokens)} ${t('usage.tokensLabel')}`),
        ),
        ownLine,
        h('ul', { className: 'vf-cost-notes' },
          fxNote ? h('li', { key: 'fx' }, fxNote) : null,
          h('li', { key: 'source' }, `${t('usage.rateSource')}：${sourceLabel}${fetched ? ` · ${t('usage.fetchedAt', { time: fetched })}` : ''}`),
          pricing.error ? h('li', { key: 'pricing-error', className: 'vf-cost-warning' }, pricing.error) : null,
          notes,
        ),
      );
    }

    function ChildCountEditor({ node, graph, t, onMutated, onRequestCreate, onDirtyChange }) {
      const initial = typeof node.childLimit === 'number' ? String(node.childLimit) : '';
      const [limitText, setLimitText] = useState(initial);
      const [dirty, setDirty] = useState(false);
      const [busy, setBusy] = useState(false);
      const [message, setMessage] = useState(null);
      const [failed, setFailed] = useState(false);
      const currentCount = typeof node.childCount === 'number' ? node.childCount : 0;
      const limit = typeof node.childLimit === 'number' ? node.childLimit : null;
      const remaining = limit !== null ? Math.max(0, limit - currentCount) : null;
      const quotaFull = remaining !== null && remaining <= 0;
      const draftLimit = limitText.trim() !== '' && Number.isFinite(Number(limitText)) ? Number(limitText) : null;
      const overQuota = draftLimit !== null && Number.isInteger(draftLimit) && draftLimit < currentCount;

      useEffect(() => {
        if (dirty) return;
        setLimitText(typeof node.childLimit === 'number' ? String(node.childLimit) : '');
      }, [node.childLimit]);

      const save = async () => {
        if (busy) return;
        const trimmed = limitText.trim();
        let value = null;
        if (trimmed !== '') {
          const parsed = Number(trimmed);
          if (!Number.isInteger(parsed) || parsed < 0 || parsed > 50) {
            setFailed(true);
            setMessage(t('children.invalid'));
            return;
          }
          value = parsed;
        }
        setBusy(true);
        setMessage(null);
        setFailed(false);
        try {
          const result = await callRpc('set_child_limit', { rootId: graph.rootId, nodeId: node.id, limit: value });
          onMutated(result.graph);
          setDirty(false);
          onDirtyChange?.(false);
          setMessage(t('messages.saved'));
        } catch (error) {
          setFailed(true);
          setMessage(errorText(error));
        } finally {
          setBusy(false);
        }
      };

      return h('section', { className: 'vf-section' },
        h('h3', { className: 'vf-section-title' },
          h('span', null, t('children.title')),
          h('span', { className: 'vf-section-count' }, `${currentCount}${limit !== null ? ` / ${limit}` : ''}`),
        ),
        h('p', { className: 'vf-section-hint' }, t('children.hint')),
        h('p', { className: 'vf-section-hint' }, t('children.current', { count: currentCount })),
        overQuota ? h('p', { className: 'vf-inline-error', role: 'alert' }, t('children.overQuota', { current: currentCount })) : null,
        h('label', { className: 'vf-field-row', style: { alignItems: 'center', marginBottom: '4px' } },
          h('span', { style: { flex: '0 0 auto', fontSize: '12px' } }, t('children.limitLabel')),
          h('input', {
            type: 'number', className: 'vf-input', min: 0, max: 50, step: 1,
            style: { flex: '0 0 92px', width: '92px' },
            placeholder: t('children.unlimited'), value: limitText,
            'aria-label': t('children.limitLabel'),
            onChange: (event) => { setLimitText(event.target.value); setDirty(true); onDirtyChange?.(true); setMessage(null); setFailed(false); },
          }),
          h('button', { type: 'button', className: 'vf-btn vf-btn-small', disabled: busy || !dirty, onClick: save }, t('children.save')),
        ),
        h('p', { className: 'vf-section-hint' },
          remaining !== null ? t('children.fillHint', { remaining }) : t('children.unlimitedHint')),
        h('div', { className: 'vf-form-actions' },
          h('button', {
            type: 'button', className: 'vf-btn vf-btn-accent vf-btn-small', disabled: busy || quotaFull,
            onClick: () => onRequestCreate(node.id, false),
          }, h(IconPlus, { size: 13 }), t('children.create')),
          remaining !== null && remaining > 0
            ? h('button', {
                type: 'button', className: 'vf-btn vf-btn-small', disabled: busy,
                onClick: () => onRequestCreate(node.id, true),
              }, t('children.fill'))
            : null,
          message ? h('span', { className: failed ? 'vf-inline-error' : 'vf-inline-ok', role: failed ? 'alert' : 'status' }, message) : null,
        ),
      );
    }

    function ConnectionsEditor({ node, graph, t, onMutated, onDirtyChange }) {
      const [fromId, setFromId] = useState(node.id);
      const [toId, setToId] = useState('');
      const [busy, setBusy] = useState(false);
      const [message, setMessage] = useState(null);
      const [failed, setFailed] = useState(false);
      const nodes = graph.nodes || [];
      const byId = new Map(nodes.map(candidate => [candidate.id, candidate]));
      const incident = (graph.edges || []).filter(edge => edge.from === node.id || edge.to === node.id);
      const nameOf = (id) => {
        const candidate = byId.get(id);
        return candidate ? (candidate.fullName || candidate.name || shortId(id)) : shortId(id);
      };

      const add = async () => {
        if (busy || !fromId || !toId) return;
        if (fromId === toId) {
          setFailed(true); setMessage(t('connections.self')); return;
        }
        setBusy(true); setMessage(null); setFailed(false);
        try {
          const result = await callRpc('add_edge', { rootId: graph.rootId, from: fromId, to: toId });
          onMutated(result.graph);
          setMessage(t('connections.added'));
          setToId('');
          onDirtyChange?.(false);
        } catch (error) {
          setFailed(true);
          setMessage(errorText(error));
        } finally {
          setBusy(false);
        }
      };

      const remove = async (edge) => {
        if (busy) return;
        setBusy(true); setMessage(null); setFailed(false);
        try {
          const result = await callRpc('remove_edge', { rootId: graph.rootId, edgeId: edge.id });
          onMutated(result.graph);
        } catch (error) {
          setFailed(true);
          setMessage(errorText(error));
        } finally {
          setBusy(false);
        }
      };

      return h('section', { className: 'vf-section' },
        h('h3', { className: 'vf-section-title' },
          h('span', null, t('connections.title')),
          h('span', { className: 'vf-section-count' }, String(incident.length)),
        ),
        h('p', { className: 'vf-section-hint' }, t('connections.hint')),
        incident.length > 0
          ? h('ul', { className: 'vf-conn-list' }, incident.map(edge => {
              const kind = edge.kind === 'manual' ? 'manual' : edge.kind === 'workflow' ? 'workflow' : 'auto';
              return h('li', { key: edge.id, className: 'vf-conn-item' },
                h('span', { className: `vf-conn-kind vf-conn-kind-${kind}` }, t(`connections.${kind}`)),
                h('span', { className: 'vf-conn-path', title: `${nameOf(edge.from)} → ${nameOf(edge.to)}` },
                  `${nameOf(edge.from)} → ${nameOf(edge.to)}${edge.phase ? ` · ${edge.phase}` : ''}`),
                edge.kind === 'manual'
                  ? h('button', {
                      type: 'button', className: 'vf-item-remove', disabled: busy,
                      title: t('connections.remove'), 'aria-label': t('connections.remove'),
                      onClick: () => remove(edge),
                    }, h(IconTrash, { size: 13 }))
                  : null,
              );
            }))
          : h('p', { className: 'vf-section-hint', style: { fontStyle: 'italic' } }, t('connections.empty')),
        h('div', { className: 'vf-conn-form' },
          h('label', null,
            h('span', null, t('connections.from')),
            h('select', {
              className: 'vf-select', value: fromId, 'aria-label': t('connections.from'),
              onChange: (event) => { setFromId(event.target.value); onDirtyChange?.(true); setMessage(null); setFailed(false); },
            }, nodes.map(candidate => h('option', { key: candidate.id, value: candidate.id },
              candidate.fullName || candidate.name || shortId(candidate.id)))),
          ),
          h('label', null,
            h('span', null, t('connections.to')),
            h('select', {
              className: 'vf-select', value: toId, 'aria-label': t('connections.to'),
              onChange: (event) => { setToId(event.target.value); onDirtyChange?.(true); setMessage(null); setFailed(false); },
            },
            h('option', { value: '' }, t('connections.toPlaceholder')),
            nodes.map(candidate => h('option', { key: candidate.id, value: candidate.id },
              candidate.fullName || candidate.name || shortId(candidate.id)))),
          ),
          h('div', { className: 'vf-form-actions' },
            h('button', {
              type: 'button', className: 'vf-btn vf-btn-small', disabled: busy || !fromId || !toId || fromId === toId, onClick: add,
            }, h(IconLink, { size: 13 }), t('connections.add')),
            message ? h('span', { className: failed ? 'vf-inline-error' : 'vf-inline-ok', role: failed ? 'alert' : 'status' }, message) : null,
          ),
        ),
      );
    }

    function RestartDialog({ node, graph, t, lang, onClose, onMutated, onRestarted }) {
      const [resetProgress, setResetProgress] = useState(false);
      const [resetTask, setResetTask] = useState(false);
      const [resetModel, setResetModel] = useState(false);
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState(null);
      const layerRef = useRef(null);
      const dialogRef = useRef(null);
      const onCloseRef = useRef(onClose);
      const busyRef = useRef(false);
      onCloseRef.current = onClose;
      busyRef.current = busy;

      useEffect(() => {
        const layer = layerRef.current;
        const panel = dialogRef.current;
        if (!layer || !panel) return undefined;
        const rootEl = layer.parentElement;
        const previousFocus = typeof document !== 'undefined' ? document.activeElement : null;
        const inerted = [];
        if (rootEl) {
          for (const child of Array.from(rootEl.children)) {
            if (child === layer) continue;
            if (child.hasAttribute?.('inert')) continue;
            if ('inert' in child) { inerted.push({ el: child, inert: child.inert }); child.inert = true; }
            else { inerted.push({ el: child, aria: child.getAttribute('aria-hidden') }); child.setAttribute('aria-hidden', 'true'); }
          }
        }
        try { dialogRef.current?.focus?.(); } catch { /* focus is best-effort */ }
        const selector = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';
        const onKeyDown = (event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            if (!busyRef.current) onCloseRef.current?.();
            return;
          }
          if (event.key !== 'Tab') return;
          const items = Array.from(panel.querySelectorAll(selector)).filter(element => !element.disabled && element.getClientRects().length > 0);
          if (items.length === 0) { event.preventDefault(); panel.focus(); return; }
          const first = items[0];
          const last = items[items.length - 1];
          const active = document.activeElement;
          const contains = panel.contains(active);
          if (event.shiftKey) {
            if (!contains || active === first) { event.preventDefault(); last.focus(); }
          } else if (!contains || active === last) { event.preventDefault(); first.focus(); }
        };
        document.addEventListener('keydown', onKeyDown);
        return () => {
          document.removeEventListener('keydown', onKeyDown);
          for (const entry of inerted) {
            try {
              if (Object.hasOwn(entry, 'inert')) entry.el.inert = entry.inert;
              else if (entry.aria === null) entry.el.removeAttribute('aria-hidden');
              else entry.el.setAttribute('aria-hidden', entry.aria);
            } catch { /* restore is best-effort */ }
          }
          if (previousFocus && previousFocus.isConnected !== false && typeof previousFocus.focus === 'function') {
            try { previousFocus.focus(); } catch { /* focus is best-effort */ }
          }
        };
      }, []);

      const submit = async () => {
        if (busy) return;
        setBusy(true);
        setError(null);
        try {
          const value = await callRpc('restart_agent', {
            rootId: graph.rootId, nodeId: node.id, resetProgress, resetTask, resetModel, cascade: true,
          });
          if (value?.graph) onMutated(value.graph);
          onRestarted?.(node.id, value?.graph, {
            resetProgress, resetTask, resetModel, affected: value?.affected, failed: value?.failed,
          });
          onClose();
        } catch (submitError) {
          setError(errorText(submitError));
        } finally {
          setBusy(false);
        }
      };

      const check = (checked, setChecked, label) => h('label', { className: 'vf-dialog-check' },
        h('input', { type: 'checkbox', checked, disabled: busy, onChange: (event) => setChecked(event.target.checked) }),
        h('span', null, label),
      );

      return h('div', {
        className: 'vf-modal-layer', role: 'presentation', ref: layerRef,
        onMouseDown: (event) => { if (event.target === event.currentTarget && !busy) onClose(); },
      },
      h('div', {
        className: 'vf-dialog', role: 'dialog', 'aria-modal': 'true', ref: dialogRef, tabIndex: -1,
        'aria-label': t('restart.title', { name: node.fullName || node.name || node.id }),
      },
      h('h2', { className: 'vf-dialog-title' }, t('restart.title', { name: node.fullName || node.name || node.id })),
      h('p', { className: 'vf-dialog-sub' }, t('restart.subtitle')),
      check(resetProgress, setResetProgress, t('restart.progress')),
      check(resetTask, setResetTask, t('restart.task')),
      check(resetModel, setResetModel, t('restart.model')),
      h('p', { className: 'vf-dialog-warning' }, t('restart.hint')),
      error ? h('p', { className: 'vf-inline-error', role: 'alert' }, error) : null,
      h('div', { className: 'vf-dialog-actions' },
        h('button', { type: 'button', className: 'vf-btn', disabled: busy, onClick: onClose }, t('createDialog.cancel')),
        h('button', { type: 'button', className: 'vf-btn vf-btn-accent', disabled: busy, onClick: submit },
          busy ? t('restart.confirming') : t('restart.confirm')),
      )));
    }

    function detectTemplateVariables(texts) {
      const found = [];
      const seen = new Set();
      for (const text of Array.isArray(texts) ? texts : [texts]) {
        if (typeof text !== 'string') continue;
        for (const match of text.matchAll(/\{([a-zA-Z][a-zA-Z0-9_]{0,31})\}/g)) {
          const name = match[1];
          if (name === 'goal' || seen.has(name)) continue;
          seen.add(name);
          found.push(name);
          if (found.length >= 10) return found;
        }
      }
      return found;
    }

    function flattenTemplateForDiff(template) {
      const text = (value) => typeof value === 'string' ? value : '';
      const items = (value) => (Array.isArray(value) ? value : [])
        .map(item => typeof item === 'string' ? item : text(item?.text)).filter(Boolean);
      const lines = [];
      if (!template || typeof template !== 'object') return lines;
      lines.push(`name: ${text(template.name)}`);
      lines.push(`description: ${text(template.description)}`);
      lines.push(`goalHint: ${text(template.goalHint)}`);
      lines.push(`variables: ${(template.variables || []).join(', ')}`);
      lines.push(`budgetCny: ${template.budgetCny ?? ''}`);
      const root = template.root || {};
      lines.push(`root.task: ${text(root.task)}`);
      for (const field of ['goals', 'requirements', 'boundaries']) {
        for (const item of items(root[field])) lines.push(`root.${field}: ${item}`);
      }
      for (const rawAgent of Array.isArray(template.agents) ? template.agents : []) {
        const agent = rawAgent || {};
        const key = agent.key || '?';
        lines.push(`agent[${key}].name: ${text(agent.name)}`);
        lines.push(`agent[${key}].parentKey: ${text(agent.parentKey)}`);
        lines.push(`agent[${key}].task: ${text(agent.task)}`);
        lines.push(`agent[${key}].model: ${agent.model && typeof agent.model === 'object'
          ? `${text(agent.model.provider)}/${text(agent.model.model)}` : ''}`);
        lines.push(`agent[${key}].reasoningEffort: ${agent.model?.reasoningEffort ?? ''}`);
        lines.push(`agent[${key}].childLimit: ${agent.childLimit ?? ''}`);
        for (const field of ['goals', 'requirements', 'boundaries']) {
          for (const item of items(agent[field])) lines.push(`agent[${key}].${field}: ${item}`);
        }
      }
      for (const edge of Array.isArray(template.edges) ? template.edges : []) {
        lines.push(`edge: ${text(edge?.from)} -> ${text(edge?.to)}`);
      }
      return lines;
    }

    function templateDiffLines(beforeTemplate, afterTemplate) {
      const before = flattenTemplateForDiff(beforeTemplate);
      const after = flattenTemplateForDiff(afterTemplate);
      const rows = before.length;
      const cols = after.length;
      const table = Array.from({ length: rows + 1 }, () => new Array(cols + 1).fill(0));
      for (let row = rows - 1; row >= 0; row -= 1) {
        for (let col = cols - 1; col >= 0; col -= 1) {
          table[row][col] = before[row] === after[col]
            ? table[row + 1][col + 1] + 1
            : Math.max(table[row + 1][col], table[row][col + 1]);
        }
      }
      const diff = [];
      let row = 0;
      let col = 0;
      while (row < rows && col < cols) {
        if (before[row] === after[col]) {
          row += 1;
          col += 1;
        } else if (table[row + 1][col] >= table[row][col + 1]) {
          diff.push({ kind: 'remove', text: before[row] });
          row += 1;
        } else {
          diff.push({ kind: 'add', text: after[col] });
          col += 1;
        }
      }
      while (row < rows) { diff.push({ kind: 'remove', text: before[row] }); row += 1; }
      while (col < cols) { diff.push({ kind: 'add', text: after[col] }); col += 1; }
      return diff;
    }

    function TemplateEditorDialog({ template, t, lang, onClose, onSaved, rootId }) {
      const [name, setName] = useState(template.name || '');
      const [description, setDescription] = useState(template.description || '');
      const [goalHint, setGoalHint] = useState(template.goalHint || '');
      const [variablesText, setVariablesText] = useState((template.variables || []).join(', '));
      const [budgetText, setBudgetText] = useState(typeof template.budgetCny === 'number' ? String(template.budgetCny) : '');
      const [rootTask, setRootTask] = useState(template.root?.task || '');
      const [rootGoals, setRootGoals] = useState((template.root?.goals || []).join('\n'));
      const [rootRequirements, setRootRequirements] = useState((template.root?.requirements || []).join('\n'));
      const [rootBoundaries, setRootBoundaries] = useState((template.root?.boundaries || []).join('\n'));
      const [agents, setAgents] = useState(() => (template.agents || []).map(agent => ({
        key: agent.key, name: agent.name || '', parentKey: agent.parentKey || '', task: agent.task || '',
        provider: agent.model?.provider || '', modelId: agent.model?.model || '', reasoningEffort: agent.model?.reasoningEffort || '',
        childLimit: typeof agent.childLimit === 'number' ? String(agent.childLimit) : '',
        goals: (agent.goals || []).join('\n'), requirements: (agent.requirements || []).join('\n'),
        boundaries: (agent.boundaries || []).join('\n'),
      })));
      const [edgesText, setEdgesText] = useState((template.edges || []).map(edge => `${edge.from} -> ${edge.to}`).join('\n'));
      const detectedVariables = useMemo(() => detectTemplateVariables([
        goalHint, rootTask, rootGoals, rootRequirements, rootBoundaries,
        ...agents.flatMap(agent => [agent.task, agent.goals, agent.requirements, agent.boundaries]),
      ]), [goalHint, rootTask, rootGoals, rootRequirements, rootBoundaries, agents]);
      useEffect(() => {
        if (!detectedVariables.length) return;
        setVariablesText(previous => {
          const current = previous.split(/[\s,]+/).map(value => value.trim()).filter(Boolean);
          const missing = detectedVariables.filter(name => !current.includes(name));
          if (!missing.length) return previous;
          return [...current, ...missing].slice(0, 10).join(', ');
        });
      }, [detectedVariables]);
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState(null);
      const [knownModels, setKnownModels] = useState(null);
      const [templateHistory, setTemplateHistory] = useState(null);
      const [historyError, setHistoryError] = useState(null);
      const [diffHistoryId, setDiffHistoryId] = useState(null);
      const initialDraftRef = useRef(null);
      if (initialDraftRef.current === null) {
        initialDraftRef.current = JSON.stringify({
          name, description, goalHint, variablesText, budgetText, rootTask, rootGoals, rootRequirements, rootBoundaries,
          agents, edgesText,
        });
      }
      const dirty = JSON.stringify({
        name, description, goalHint, variablesText, budgetText, rootTask, rootGoals, rootRequirements, rootBoundaries,
        agents, edgesText,
      }) !== initialDraftRef.current;
      const dirtyRef = useRef(false);
      const requestCloseRef = useRef(null);
      const layerRef = useRef(null);
      const dialogRef = useRef(null);
      const busyRef = useRef(false);
      const onCloseRef = useRef(onClose);
      busyRef.current = busy;
      onCloseRef.current = onClose;
      dirtyRef.current = dirty;
      requestCloseRef.current = () => {
        if (busyRef.current) return;
        if (dirtyRef.current && typeof window !== 'undefined' && typeof window.confirm === 'function'
          && !window.confirm(t('templateEditor.unsavedConfirm'))) return;
        onCloseRef.current?.();
      };

      useEffect(() => {
        const layer = layerRef.current;
        const panel = dialogRef.current;
        if (!layer || !panel) return undefined;
        const rootEl = layer.parentElement;
        const previousFocus = typeof document !== 'undefined' ? document.activeElement : null;
        const inerted = [];
        if (rootEl) {
          for (const child of Array.from(rootEl.children)) {
            if (child === layer) continue;
            if (child.hasAttribute?.('inert')) continue;
            if ('inert' in child) { inerted.push({ el: child, inert: child.inert }); child.inert = true; }
            else { inerted.push({ el: child, aria: child.getAttribute('aria-hidden') }); child.setAttribute('aria-hidden', 'true'); }
          }
        }
        try { dialogRef.current?.focus?.(); } catch { /* focus is best-effort */ }
        const selector = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';
        const onKeyDown = (event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            requestCloseRef.current?.();
            return;
          }
          if (event.key !== 'Tab') return;
          const items = Array.from(panel.querySelectorAll(selector)).filter(element => !element.disabled && element.getClientRects().length > 0);
          if (items.length === 0) { event.preventDefault(); panel.focus(); return; }
          const first = items[0];
          const last = items[items.length - 1];
          const active = document.activeElement;
          const contains = panel.contains(active);
          if (event.shiftKey) {
            if (!contains || active === first) { event.preventDefault(); last.focus(); }
          } else if (!contains || active === last) { event.preventDefault(); first.focus(); }
        };
        document.addEventListener('keydown', onKeyDown);
        return () => {
          document.removeEventListener('keydown', onKeyDown);
          for (const entry of inerted) {
            try {
              if (Object.hasOwn(entry, 'inert')) entry.el.inert = entry.inert;
              else if (entry.aria === null) entry.el.removeAttribute('aria-hidden');
              else entry.el.setAttribute('aria-hidden', entry.aria);
            } catch { /* restore is best-effort */ }
          }
          if (previousFocus && previousFocus.isConnected !== false && typeof previousFocus.focus === 'function') {
            try { previousFocus.focus(); } catch { /* focus is best-effort */ }
          }
        };
      }, []);
      useEffect(() => {
        let alive = true;
        fetchModels(false).then((value) => { if (alive) setKnownModels(value); })
          .catch(() => { /* validation stays conservative when the model catalog is unavailable */ });
        return () => { alive = false; };
      }, []);
      useEffect(() => {
        let alive = true;
        callRpc('template_history', { templateId: template.id }).then((value) => {
          if (!alive) return;
          setTemplateHistory(Array.isArray(value?.history) ? value.history : []);
          setHistoryError(null);
        }).catch((historyLoadError) => {
          if (!alive) return;
          setTemplateHistory([]);
          setHistoryError(errorText(historyLoadError));
        });
        return () => { alive = false; };
      }, [template.id]);

      const lines = (text) => text.split('\n').map(line => line.trim()).filter(Boolean);
      const setAgent = (index, field, value) => setAgents(list => list.map((agent, idx) => idx === index ? { ...agent, [field]: value } : agent));
      const addAgent = () => setAgents(list => [...list, {
        key: `agent-${Date.now().toString(36)}${list.length}`, name: '', parentKey: '', task: '',
        provider: '', modelId: '', reasoningEffort: '', childLimit: '', goals: '', requirements: '', boundaries: '',
      }]);
      const removeAgent = (index) => {
        const removed = agents[index];
        setAgents(list => list.filter((_, idx) => idx !== index));
        if (removed) {
          setEdgesText(previous => previous.split('\n').filter(line => {
            const parts = line.split(/->|→/).map(part => part.trim());
            return parts[0] !== removed.key && parts[1] !== removed.key;
          }).join('\n'));
        }
      };

      const submit = async () => {
        if (busy) return;
        setError(null);
        try {
          if (!name.trim()) throw new Error(t('templateEditor.nameRequired'));
          const declared = variablesText.split(/[\s,]+/).map(value => value.trim()).filter(Boolean);
          const invalid = declared.filter(name => !/^[a-zA-Z][a-zA-Z0-9_]{0,31}$/.test(name));
          if (invalid.length) throw new Error(t('templateEditor.warnInvalidVariables', { vars: invalid.join(', ') }));
          if (new Set(declared.filter(name => /^[a-zA-Z][a-zA-Z0-9_]{0,31}$/.test(name))).size > 10) {
            throw new Error(t('templateEditor.warnTooManyVariables'));
          }
          if (new Set([...declared.filter(name => /^[a-zA-Z][a-zA-Z0-9_]{0,31}$/.test(name)), ...detectedVariables]).size > 10) {
            throw new Error(t('templateEditor.warnTooManyVariables'));
          }
          const variables = Array.from(new Set([
            ...variablesText.split(/[\s,]+/).map(value => value.trim()).filter(Boolean),
            ...detectedVariables,
          ])).filter(name => /^[a-zA-Z][a-zA-Z0-9_]{0,31}$/.test(name)).slice(0, 10);
          const parsedAgents = [];
          const seenKeys = new Set();
          for (const agent of agents) {
            if (!agent.key || seenKeys.has(agent.key)) throw new Error(t('templateEditor.agentKeyRequired'));
            seenKeys.add(agent.key);
            if (!agent.task.trim()) throw new Error(t('templateEditor.agentTaskRequired', { key: agent.key }));
            const parsed = {
              key: agent.key, task: agent.task.trim(), goals: lines(agent.goals),
              requirements: lines(agent.requirements), boundaries: lines(agent.boundaries),
            };
            if (agent.name.trim()) parsed.name = agent.name.trim();
            if (agent.parentKey) parsed.parentKey = agent.parentKey;
            if (agent.provider.trim() && agent.modelId.trim()) {
              parsed.model = {
                provider: agent.provider.trim(), model: agent.modelId.trim(),
                ...(agent.reasoningEffort.trim() ? { reasoningEffort: agent.reasoningEffort.trim() } : {}),
              };
            }
            if (agent.childLimit.trim()) parsed.childLimit = Number(agent.childLimit);
            parsedAgents.push(parsed);
          }
          for (const agent of parsedAgents) {
            if (agent.parentKey && agent.parentKey !== 'root' && !seenKeys.has(agent.parentKey)) throw new Error(t('templateEditor.parentInvalid', { key: agent.key }));
          }
          const edges = edgesText.split('\n').map(line => line.trim()).filter(Boolean).map(line => {
            const parts = line.split(/->|→/).map(part => part.trim());
            if (parts.length !== 2 || !parts[0] || !parts[1]) throw new Error(t('templateEditor.edgesInvalid'));
            return { from: parts[0], to: parts[1] };
          });
          let budgetCny;
          if (budgetText.trim()) {
            budgetCny = Number(budgetText);
            if (!Number.isFinite(budgetCny) || budgetCny < 0) throw new Error(t('templateEditor.budgetInvalid'));
          }
          setBusy(true);
          const value = await callRpc('update_template', {
            rootId,
            templateId: template.id,
            template: {
              id: template.id, name: name.trim(), description: description.trim(), goalHint: goalHint.trim(), variables,
              ...(budgetCny !== undefined ? { budgetCny } : {}),
              root: { task: rootTask.trim(), goals: lines(rootGoals), requirements: lines(rootRequirements), boundaries: lines(rootBoundaries) },
              agents: parsedAgents, edges,
            },
          });
          onSaved(value);
        } catch (submitError) {
          setError(errorText(submitError));
        } finally {
          setBusy(false);
        }
      };

      const restoreRevision = async (revision) => {
        if (busy) return;
        const when = formatClock(revision.at, lang) || String(revision.at || '');
        if (typeof window !== 'undefined' && typeof window.confirm === 'function'
          && !window.confirm(t('templateEditor.restoreConfirm', { time: when }))) return;
        setBusy(true);
        setError(null);
        try {
          const value = await callRpc('restore_template', {
            rootId, templateId: template.id, historyId: revision.id,
          });
          onSaved?.(value);
        } catch (restoreError) {
          setError(errorText(restoreError));
          setBusy(false);
        }
      };

      const textField = (label, value, setValue, textarea = false, rows = 2) => h('label', { className: 'vf-dialog-field' },
        h('span', { className: 'vf-dialog-field-label' }, label),
        textarea ? h('textarea', {
          className: 'vf-textarea', rows, value, 'aria-label': label,
          onChange: (event) => setValue(event.target.value),
        }) : h('input', {
          type: 'text', className: 'vf-input', value, 'aria-label': label,
          onChange: (event) => setValue(event.target.value),
        }),
      );

      const validVariableName = /^[a-zA-Z][a-zA-Z0-9_]{0,31}$/;
      const declaredVariables = Array.from(new Set(variablesText.split(/[\s,]+/).map(value => value.trim()).filter(Boolean)));
      const invalidVariables = declaredVariables.filter(name => !validVariableName.test(name));
      const validDeclaredVariables = declaredVariables.filter(name => validVariableName.test(name));
      const unusedVariables = validDeclaredVariables.filter(name => !detectedVariables.includes(name));
      const agentKeys = new Set(agents.map(agent => agent.key.trim()).filter(Boolean));
      const keyCounts = new Map();
      for (const agent of agents) {
        const key = agent.key.trim();
        if (key) keyCounts.set(key, (keyCounts.get(key) || 0) + 1);
      }
      const duplicateKeys = [...keyCounts].filter(([, count]) => count > 1).map(([key]) => key);
      const missingParents = agents
        .filter(agent => agent.parentKey.trim() && agent.parentKey.trim() !== 'root' && !agentKeys.has(agent.parentKey.trim()))
        .map(agent => `${agent.key || '?'} → ${agent.parentKey.trim()}`);
      const missingTasks = agents.filter(agent => !agent.task.trim()).map(agent => agent.key || '?');
      const incompleteModels = agents
        .filter(agent => Boolean(agent.provider.trim()) !== Boolean(agent.modelId.trim())
          || (Boolean(agent.reasoningEffort.trim()) && (!agent.provider.trim() || !agent.modelId.trim())))
        .map(agent => agent.key || '?');
      const knownModelByKey = knownModels
        ? new Map((knownModels.providers || []).flatMap(provider =>
            (provider.models || []).map(model => [`${provider.id}/${model.id}`, model])))
        : null;
      const knownModelKeys = knownModelByKey ? new Set(knownModelByKey.keys()) : null;
      const unavailableModels = knownModelKeys
        ? agents
            .filter(agent => agent.provider.trim() && agent.modelId.trim()
              && !knownModelKeys.has(`${agent.provider.trim()}/${agent.modelId.trim()}`))
            .map(agent => `${agent.key || '?'}: ${agent.provider.trim()}/${agent.modelId.trim()}`)
        : [];
      const invalidEfforts = knownModelByKey
        ? agents.filter(agent => {
            const effort = agent.reasoningEffort.trim();
            if (!effort || !agent.provider.trim() || !agent.modelId.trim()) return false;
            const known = knownModelByKey.get(`${agent.provider.trim()}/${agent.modelId.trim()}`);
            return known && !(Array.isArray(known.reasoning?.efforts) && known.reasoning.efforts.some(option => option.id === effort));
          }).map(agent => `${agent.key || '?'}: ${agent.reasoningEffort.trim()}`)
        : [];
      const validationIssues = [];
      const addValidation = (blocking, message) => validationIssues.push({ blocking, message });
      if (duplicateKeys.length) addValidation(true, t('templateEditor.warnDuplicateKey', { vars: duplicateKeys.join(', ') }));
      if (missingTasks.length) addValidation(true, t('templateEditor.warnMissingTask', { vars: missingTasks.join(', ') }));
      if (missingParents.length) addValidation(true, t('templateEditor.warnMissingParent', { vars: missingParents.join(', ') }));
      if (incompleteModels.length) addValidation(true, t('templateEditor.warnIncompleteModel', { vars: incompleteModels.join(', ') }));
      if (invalidVariables.length) addValidation(true, t('templateEditor.warnInvalidVariables', { vars: invalidVariables.join(', ') }));
      if (validDeclaredVariables.length > 10) addValidation(true, t('templateEditor.warnTooManyVariables'));
      if (unavailableModels.length) addValidation(false, t('templateEditor.warnUnavailableModel', { vars: unavailableModels.join(', ') }));
      if (invalidEfforts.length) addValidation(false, t('templateEditor.warnInvalidEfforts', { vars: invalidEfforts.join(', ') }));
      if (unusedVariables.length) addValidation(false, t('templateEditor.warnUnusedVariables', { vars: unusedVariables.join(', ') }));
      const draftTemplate = {
        name: name.trim(), description: description.trim(), goalHint: goalHint.trim(),
        variables: Array.from(new Set([...validDeclaredVariables, ...detectedVariables])).slice(0, 10),
        budgetCny: budgetText.trim() && Number.isFinite(Number(budgetText)) ? Number(budgetText) : null,
        root: {
          task: rootTask.trim(), goals: lines(rootGoals), requirements: lines(rootRequirements), boundaries: lines(rootBoundaries),
        },
        agents: agents.map(agent => ({
          key: agent.key.trim(), name: agent.name.trim(), parentKey: agent.parentKey.trim(), task: agent.task.trim(),
          model: agent.provider.trim() && agent.modelId.trim()
            ? {
                provider: agent.provider.trim(), model: agent.modelId.trim(),
                ...(agent.reasoningEffort.trim() ? { reasoningEffort: agent.reasoningEffort.trim() } : {}),
              } : null,
          childLimit: agent.childLimit.trim() && Number.isFinite(Number(agent.childLimit)) ? Number(agent.childLimit) : null,
          goals: lines(agent.goals), requirements: lines(agent.requirements), boundaries: lines(agent.boundaries),
        })),
        edges: edgesText.split('\n').map(line => line.trim()).filter(Boolean).map(line => {
          const parts = line.split(/->|→/).map(part => part.trim());
          return parts.length === 2 ? { from: parts[0], to: parts[1] } : null;
        }).filter(Boolean),
      };

      return h('div', {
        className: 'vf-modal-layer', role: 'presentation', ref: layerRef,
        onMouseDown: (event) => { if (event.target === event.currentTarget) requestCloseRef.current?.(); },
      },
      h('div', {
        className: 'vf-dialog vf-automation-dialog vf-template-editor-dialog', role: 'dialog', 'aria-modal': 'true', ref: dialogRef, tabIndex: -1,
        'aria-label': t('templateEditor.title'),
      },
      h('h2', { className: 'vf-dialog-title' }, t('templateEditor.title')),
      h('p', { className: 'vf-dialog-sub' }, t('templateEditor.subtitle', { name: template.name })),
      validationIssues.length ? h('div', { className: 'vf-template-validation', role: 'status', 'aria-live': 'polite' },
        h('strong', null, t('templateEditor.validationTitle', { count: validationIssues.length })),
        h('ul', null, ...validationIssues.map((issue, index) => h('li', {
          key: `${index}:${issue.message}`, className: issue.blocking ? 'vf-validation-blocking' : 'vf-validation-advisory',
        }, issue.message))),
        h('p', { className: 'vf-dialog-field-hint' }, t('templateEditor.validationHint')),
      ) : null,
      h('details', { className: 'vf-template-history' },
        h('summary', null, t('templateEditor.historyTitle', { count: Array.isArray(templateHistory) ? templateHistory.length : 0 })),
        templateHistory === null
          ? h('p', { className: 'vf-section-hint' }, t('templateEditor.historyLoading'))
          : historyError
            ? h('p', { className: 'vf-inline-error', role: 'alert' }, historyError)
            : templateHistory.length === 0
              ? h('p', { className: 'vf-section-hint' }, t('templateEditor.historyEmpty'))
              : h('div', { className: 'vf-template-history-list' }, templateHistory.map(revision => {
                  const diff = diffHistoryId === revision.id ? templateDiffLines(revision.template, draftTemplate) : null;
                  return h('div', {
                    className: 'vf-template-history-item', key: revision.id,
                  },
                    h('div', { className: 'vf-template-history-meta' },
                      h('strong', null, revision.template?.name || template.name),
                      h('span', { className: 'vf-section-hint' }, formatClock(revision.at, lang) || String(revision.at || '')),
                    ),
                    h('div', { className: 'vf-template-history-actions' },
                      h('button', {
                        type: 'button', className: 'vf-btn vf-btn-small',
                        onClick: () => setDiffHistoryId(previous => previous === revision.id ? null : revision.id),
                      }, diffHistoryId === revision.id ? t('templateEditor.hideDiff') : t('templateEditor.showDiff')),
                      h('button', {
                        type: 'button', className: 'vf-btn vf-btn-small', disabled: Boolean(busy),
                        onClick: () => { void restoreRevision(revision); },
                      }, t('templateEditor.restoreVersion')),
                    ),
                    diff ? h('div', { className: 'vf-template-diff', role: 'region', 'aria-label': t('templateEditor.diffTitle') },
                      diff.length === 0
                        ? h('p', { className: 'vf-section-hint' }, t('templateEditor.diffNone'))
                        : diff.map((line, index) => h('div', {
                            key: `${revision.id}:${index}`, className: `vf-template-diff-line vf-diff-${line.kind}`,
                          }, `${line.kind === 'add' ? '+' : '-'} ${line.text}`)),
                    ) : null,
                  );
                })),
      ),
      textField(t('templateEditor.name'), name, setName),
      textField(t('templateEditor.description'), description, setDescription),
      textField(t('templateEditor.goalHint'), goalHint, setGoalHint),
      textField(t('templateEditor.variables'), variablesText, setVariablesText),
      h('p', { className: 'vf-dialog-field-hint' }, t('templateEditor.variablesHint')),
      detectedVariables.length ? h('p', { className: 'vf-dialog-field-hint' },
        t('templateEditor.variablesDetected', { vars: detectedVariables.join(', ') })) : null,
      textField(t('templateEditor.budgetCny'), budgetText, setBudgetText),
      h('h3', { className: 'vf-section-title' }, t('templateEditor.rootTitle')),
      textField(t('templateEditor.rootTask'), rootTask, setRootTask, true, 2),
      textField(t('templateEditor.goals'), rootGoals, setRootGoals, true, 2),
      textField(t('templateEditor.requirements'), rootRequirements, setRootRequirements, true, 2),
      textField(t('templateEditor.boundaries'), rootBoundaries, setRootBoundaries, true, 2),
      h('h3', { className: 'vf-section-title' }, t('templateEditor.agentsTitle')),
      ...agents.map((agent, index) => h('div', { className: 'vf-template-item', key: `${agent.key}:${index}` },
        h('div', { className: 'vf-form-actions' },
          h('strong', null, agent.key),
          h('button', { type: 'button', className: 'vf-btn vf-btn-small', onClick: () => removeAgent(index) }, t('templateEditor.removeAgent')),
        ),
        textField(t('templateEditor.agentName'), agent.name, value => setAgent(index, 'name', value)),
        h('label', { className: 'vf-dialog-field' },
          h('span', { className: 'vf-dialog-field-label' }, t('templateEditor.agentParent')),
          h('select', { className: 'vf-select', value: agent.parentKey, onChange: (event) => setAgent(index, 'parentKey', event.target.value) },
            h('option', { value: '' }, t('templateEditor.parentRoot')),
            agents.filter(other => other.key !== agent.key).map(other => h('option', { key: other.key, value: other.key }, other.key)),
          ),
        ),
        textField(t('templateEditor.agentTask'), agent.task, value => setAgent(index, 'task', value), true, 2),
        h('div', { className: 'vf-field-inline' },
          textField(t('templateEditor.agentProvider'), agent.provider, value => setAgent(index, 'provider', value)),
          textField(t('templateEditor.agentModel'), agent.modelId, value => setAgent(index, 'modelId', value)),
        ),
        h('div', { className: 'vf-field-inline' },
          h('label', { className: 'vf-dialog-field' },
            h('span', { className: 'vf-dialog-field-label' }, t('templateEditor.agentReasoningEffort')),
            (knownModelByKey?.get(`${agent.provider.trim()}/${agent.modelId.trim()}`)?.reasoning?.efforts || []).length > 0
              ? h('select', {
                  className: 'vf-select', value: agent.reasoningEffort,
                  'aria-label': t('templateEditor.agentReasoningEffort'),
                  onChange: (event) => setAgent(index, 'reasoningEffort', event.target.value),
                },
                h('option', { value: '' }, t('settings.model.effortDefault')),
                ...(knownModelByKey.get(`${agent.provider.trim()}/${agent.modelId.trim()}`).reasoning.efforts.map(effort =>
                  h('option', { key: effort.id, value: effort.id, title: effort.description || undefined }, effort.name || effort.id))),
              )
              : h('input', {
                  type: 'text', className: 'vf-input', value: agent.reasoningEffort,
                  placeholder: t('settings.model.effortDefault'), 'aria-label': t('templateEditor.agentReasoningEffort'),
                  onChange: (event) => setAgent(index, 'reasoningEffort', event.target.value),
                }),
          ),
          textField(t('templateEditor.agentChildLimit'), agent.childLimit, value => setAgent(index, 'childLimit', value)),
        ),
        textField(t('templateEditor.goals'), agent.goals, value => setAgent(index, 'goals', value), true, 2),
        textField(t('templateEditor.requirements'), agent.requirements, value => setAgent(index, 'requirements', value), true, 2),
        textField(t('templateEditor.boundaries'), agent.boundaries, value => setAgent(index, 'boundaries', value), true, 2),
      )),
      h('div', { className: 'vf-form-actions' },
        h('button', { type: 'button', className: 'vf-btn vf-btn-small', onClick: addAgent }, t('templateEditor.addAgent')),
      ),
      textField(t('templateEditor.edges'), edgesText, setEdgesText, true, 2),
      h('p', { className: 'vf-dialog-field-hint' }, t('templateEditor.edgesHint')),
      error ? h('p', { className: 'vf-inline-error', role: 'alert' }, error) : null,
      h('div', { className: 'vf-dialog-actions' },
        h('button', { type: 'button', className: 'vf-btn', disabled: busy, onClick: () => requestCloseRef.current?.() }, t('automation.cancelEdit')),
        h('button', { type: 'button', className: 'vf-btn vf-btn-accent', disabled: busy, onClick: submit }, busy ? t('automation.saving') : t('templateEditor.save')),
      )));
    }

    function CostReportDialog({ graph, t, lang, onClose }) {
      const layerRef = useRef(null);
      const dialogRef = useRef(null);
      const onCloseRef = useRef(onClose);
      onCloseRef.current = onClose;

      useEffect(() => {
        const layer = layerRef.current;
        const panel = dialogRef.current;
        if (!layer || !panel) return undefined;
        const rootEl = layer.parentElement;
        const previousFocus = typeof document !== 'undefined' ? document.activeElement : null;
        const inerted = [];
        if (rootEl) {
          for (const child of Array.from(rootEl.children)) {
            if (child === layer) continue;
            if (child.hasAttribute?.('inert')) continue;
            if ('inert' in child) { inerted.push({ el: child, inert: child.inert }); child.inert = true; }
            else { inerted.push({ el: child, aria: child.getAttribute('aria-hidden') }); child.setAttribute('aria-hidden', 'true'); }
          }
        }
        try { dialogRef.current?.focus?.(); } catch { /* focus is best-effort */ }
        const selector = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';
        const onKeyDown = (event) => {
          if (event.key === 'Escape') { event.preventDefault(); onCloseRef.current?.(); return; }
          if (event.key !== 'Tab') return;
          const items = Array.from(panel.querySelectorAll(selector)).filter(element => !element.disabled && element.getClientRects().length > 0);
          if (items.length === 0) { event.preventDefault(); panel.focus(); return; }
          const first = items[0];
          const last = items[items.length - 1];
          const active = document.activeElement;
          const contains = panel.contains(active);
          if (event.shiftKey) {
            if (!contains || active === first) { event.preventDefault(); last.focus(); }
          } else if (!contains || active === last) { event.preventDefault(); first.focus(); }
        };
        document.addEventListener('keydown', onKeyDown);
        return () => {
          document.removeEventListener('keydown', onKeyDown);
          for (const entry of inerted) {
            try {
              if (Object.hasOwn(entry, 'inert')) entry.el.inert = entry.inert;
              else if (entry.aria === null) entry.el.removeAttribute('aria-hidden');
              else entry.el.setAttribute('aria-hidden', entry.aria);
            } catch { /* restore is best-effort */ }
          }
          if (previousFocus && previousFocus.isConnected !== false && typeof previousFocus.focus === 'function') {
            try { previousFocus.focus(); } catch { /* focus is best-effort */ }
          }
        };
      }, []);

      const nodes = Array.isArray(graph.nodes) ? graph.nodes : [];
      const rootNode = nodes.find(node => node.isRoot) || null;
      const aggregateUsage = nodes.reduce((acc, node) => {
        const usage = node.usage || {};
        for (const key of ['inputTokens', 'outputTokens', 'cacheReadTokens', 'cacheWriteTokens', 'totalTokens']) acc[key] += usage[key] || 0;
        return acc;
      }, { inputTokens: 0, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0, totalTokens: 0 });
      const aggregateCost = nodes.reduce((sum, node) => sum + (node.cost?.cny || 0), 0);
      const totalUsage = rootNode?.subtreeUsage ?? aggregateUsage;
      const totalCostKnown = rootNode?.subtreeCost && rootNode.subtreeCost.known !== false && rootNode.subtreeIncomplete !== true;
      const totalCostInfo = rootNode?.subtreeCost ?? null;
      const totalCostFree = isFreeOnlyCost(totalCostInfo);
      const totalCost = totalCostKnown ? rootNode.subtreeCost.cny : null;
      const totalTurns = nodes.reduce((sum, node) => sum + (node.turnCount || node.stats?.turns || 0), 0);
      const cacheTotal = aggregateUsage.inputTokens + aggregateUsage.cacheReadTokens;
      const cacheHitPct = cacheTotal > 0 ? Math.round((aggregateUsage.cacheReadTokens / cacheTotal) * 1000) / 10 : null;
      const agentsByCost = [...nodes].sort((a, b) => (b.subtreeCost?.cny || 0) - (a.subtreeCost?.cny || 0));
      const modelMap = new Map();
      for (const node of nodes) {
        const key = node.model ? `${node.model.provider}/${node.model.model}` : (t('stats.unknownModel'));
        if (!modelMap.has(key)) modelMap.set(key, {
          key, agents: 0, tokens: 0, cny: 0, turns: 0,
          freeCalls: 0, pricedCalls: 0, unpricedCalls: 0,
        });
        const row = modelMap.get(key);
        row.agents += 1;
        row.tokens += node.usage?.totalTokens || 0;
        row.cny += node.cost?.cny || 0;
        row.freeCalls += node.cost?.freeCalls || 0;
        row.pricedCalls += node.cost?.pricedCalls || 0;
        row.unpricedCalls += node.cost?.unpricedCalls || 0;
        row.turns += node.turnCount || node.stats?.turns || 0;
      }
      const models = [...modelMap.values()].sort((a, b) => b.cny - a.cny);
      const report = {
        generatedAt: new Date().toISOString(), rootId: graph.rootId, rootTitle: graph.rootTitle,
        totals: {
          tokens: totalUsage.totalTokens || 0, cny: totalCost, turns: totalTurns, cacheHitPct,
          freeCalls: totalCostInfo?.freeCalls || 0,
        },
        models,
        agents: nodes.map(node => ({
          id: node.id, name: node.name, status: node.status,
          model: node.model ? `${node.model.provider}/${node.model.model}` : null,
          turns: node.turnCount || node.stats?.turns || 0,
          ownTokens: node.usage?.totalTokens || 0, ownCny: node.cost?.cny || null,
          subtreeTokens: node.subtreeUsage?.totalTokens || 0, subtreeCny: node.subtreeCost?.cny || null,
        })),
      };
      const costTextForModel = (row) => formatCostText({
        cny: row.cny, pricedCalls: row.pricedCalls, unpricedCalls: row.unpricedCalls,
        freeCalls: row.freeCalls, known: row.unpricedCalls === 0,
      }, t);
      const costTextForNode = (costInfo) => costInfo ? formatCostText(costInfo, t) : '—';
      const totalCostText = totalCostKnown ? formatCostText(totalCostInfo, t) : '未知';
      const stamp = new Date().toISOString().replace(/[:.]/g, '-');
      const download = (filename, text, mime) => {
        try {
          if (typeof document === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined') return;
          const blob = new Blob([text], { type: mime });
          const url = URL.createObjectURL(blob);
          const anchor = document.createElement('a');
          anchor.href = url; anchor.download = filename;
          document.body.appendChild(anchor); anchor.click(); anchor.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        } catch { /* download is best-effort */ }
      };
      const csv = ['id,name,status,model,turns,ownTokens,ownCny,subtreeTokens,subtreeCny',
        ...nodes.map(node => [node.id, node.name || '', node.status || '',
          node.model ? `${node.model.provider}/${node.model.model}` : '',
          node.turnCount || node.stats?.turns || 0, node.usage?.totalTokens || 0, node.cost?.cny ?? '',
          node.subtreeUsage?.totalTokens || 0, node.subtreeCost?.cny ?? ''].map(value => `"${String(value).replaceAll('"', '""')}"`).join(','))].join('\n');
      const markdown = [
        `# Viewflow 报告：${graph.rootTitle || graph.rootId}`,
        '', `生成时间：${report.generatedAt}`, '',
        `- Token：${report.totals.tokens}`, `- 估算费用：${totalCostText}`, `- 总轮次：${totalTurns}`, `- 缓存命中率：${cacheHitPct === null ? '—' : `${cacheHitPct}%`}`, '',
        '## 按模型', '', '| 模型 | Agent 数 | Token | 费用（¥） | 轮次 |', '|---|---:|---:|---:|---:|',
        ...models.map(row => `| ${row.key} | ${row.agents} | ${row.tokens} | ${costTextForModel(row)} | ${row.turns} |`), '',
        '## Agent 费用', '', '| Agent | 子树费用（¥） | 自身费用（¥） | Token（子树） |', '|---|---:|---:|---:|',
        ...agentsByCost.map(node => `| ${node.name || node.id} | ${costTextForNode(node.subtreeCost)} | ${costTextForNode(node.cost)} | ${node.subtreeUsage?.totalTokens || 0} |`),
      ].join('\n');
      const metric = (label, value) => h('div', { className: 'vf-stat-card' },
        h('span', { className: 'vf-stat-label' }, label), h('strong', { className: 'vf-stat-value' }, value));
      return h('div', {
        className: 'vf-modal-layer', role: 'presentation', ref: layerRef,
        onMouseDown: (event) => { if (event.target === event.currentTarget) onClose(); },
      },
      h('div', {
        className: 'vf-dialog vf-cost-dialog', role: 'dialog', 'aria-modal': 'true', ref: dialogRef, tabIndex: -1,
        'aria-label': t('stats.title'),
      },
      h('h2', { className: 'vf-dialog-title' }, t('stats.title')),
      h('p', { className: 'vf-dialog-sub' }, t('stats.subtitle')),
      h('div', { className: 'vf-stats-grid' },
        metric(t('stats.tokens'), (totalUsage.totalTokens || 0).toLocaleString()),
        metric(t('stats.cost'), totalCostKnown ? formatCostText(totalCostInfo, t) : '—'),
        metric(t('stats.agents'), String(nodes.length)),
        metric(t('stats.turns'), String(totalTurns)),
        metric(t('stats.cacheHit'), cacheHitPct === null ? '—' : `${cacheHitPct}%`),
        metric(t('stats.avgTurnCost'), totalCostKnown && totalTurns > 0
          ? (totalCostFree ? t('usage.free') : `¥${(totalCost / totalTurns).toFixed(4)}`) : '—'),
      ),
      h('h3', { className: 'vf-section-title' }, t('stats.topAgents')),
      h('ol', { className: 'vf-cost-list' }, ...agentsByCost.slice(0, 5).map(node => h('li', { key: node.id },
        `${node.name || node.id} · 子树 ${costTextForNode(node.subtreeCost)} · 自身 ${costTextForNode(node.cost)} · ${node.turnCount || node.stats?.turns || 0} 轮`,
      ))),
      h('h3', { className: 'vf-section-title' }, t('stats.byModel')),
      h('ul', { className: 'vf-cost-list' }, ...models.map(row => h('li', { key: row.key },
        `${row.key} · ${row.agents} 个 Agent · ${row.tokens.toLocaleString()} tok · ${costTextForModel(row)}`,
      ))),
      h('p', { className: 'vf-dialog-warning' }, t('stats.note')),
      h('div', { className: 'vf-form-actions' },
        h('button', { type: 'button', className: 'vf-btn vf-btn-small', onClick: () => download(`viewflow-report-${stamp}.csv`, csv, 'text/csv;charset=utf-8') }, t('stats.exportCsv')),
        h('button', { type: 'button', className: 'vf-btn vf-btn-small', onClick: () => download(`viewflow-report-${stamp}.json`, JSON.stringify(report, null, 2), 'application/json') }, t('stats.exportJson')),
        h('button', { type: 'button', className: 'vf-btn vf-btn-small', onClick: () => download(`viewflow-report-${stamp}.md`, markdown, 'text/markdown;charset=utf-8') }, t('stats.exportMarkdown')),
        h('button', { type: 'button', className: 'vf-btn vf-btn-small', onClick: () => download(`viewflow-blueprint-${stamp}.json`, JSON.stringify(graph, null, 2), 'application/json') }, t('stats.exportBlueprint')),
      ),
      h('div', { className: 'vf-dialog-actions' },
        h('button', { type: 'button', className: 'vf-btn', onClick: onClose }, t('action.close')),
      )));
    }

    function AuditDialog({ graph, t, lang, onClose }) {
      const layerRef = useRef(null);
      const dialogRef = useRef(null);
      const onCloseRef = useRef(onClose);
      onCloseRef.current = onClose;

      useEffect(() => {
        const layer = layerRef.current;
        const panel = dialogRef.current;
        if (!layer || !panel) return undefined;
        const rootEl = layer.parentElement;
        const previousFocus = typeof document !== 'undefined' ? document.activeElement : null;
        const inerted = [];
        if (rootEl) {
          for (const child of Array.from(rootEl.children)) {
            if (child === layer) continue;
            if (child.hasAttribute?.('inert')) continue;
            if ('inert' in child) { inerted.push({ el: child, inert: child.inert }); child.inert = true; }
            else { inerted.push({ el: child, aria: child.getAttribute('aria-hidden') }); child.setAttribute('aria-hidden', 'true'); }
          }
        }
        try { dialogRef.current?.focus?.(); } catch { /* focus is best-effort */ }
        const selector = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';
        const onKeyDown = (event) => {
          if (event.key === 'Escape') { event.preventDefault(); onCloseRef.current?.(); return; }
          if (event.key !== 'Tab') return;
          const items = Array.from(panel.querySelectorAll(selector)).filter(element => !element.disabled && element.getClientRects().length > 0);
          if (items.length === 0) { event.preventDefault(); panel.focus(); return; }
          const first = items[0];
          const last = items[items.length - 1];
          const active = document.activeElement;
          const contains = panel.contains(active);
          if (event.shiftKey) {
            if (!contains || active === first) { event.preventDefault(); last.focus(); }
          } else if (!contains || active === last) { event.preventDefault(); first.focus(); }
        };
        document.addEventListener('keydown', onKeyDown);
        return () => {
          document.removeEventListener('keydown', onKeyDown);
          for (const entry of inerted) {
            try {
              if (Object.hasOwn(entry, 'inert')) entry.el.inert = entry.inert;
              else if (entry.aria === null) entry.el.removeAttribute('aria-hidden');
              else entry.el.setAttribute('aria-hidden', entry.aria);
            } catch { /* restore is best-effort */ }
          }
          if (previousFocus && previousFocus.isConnected !== false && typeof previousFocus.focus === 'function') {
            try { previousFocus.focus(); } catch { /* focus is best-effort */ }
          }
        };
      }, []);

      const entries = Array.isArray(graph.auditLog) ? graph.auditLog.slice(-100).reverse() : [];
      return h('div', {
        className: 'vf-modal-layer', role: 'presentation', ref: layerRef,
        onMouseDown: (event) => { if (event.target === event.currentTarget) onClose(); },
      },
      h('div', {
        className: 'vf-dialog vf-audit-dialog', role: 'dialog', 'aria-modal': 'true', ref: dialogRef, tabIndex: -1,
        'aria-label': t('audit.title'),
      },
      h('h2', { className: 'vf-dialog-title' }, t('audit.title')),
      h('p', { className: 'vf-dialog-sub' }, t('audit.subtitle')),
      entries.length === 0
        ? h('p', { className: 'vf-section-hint' }, t('audit.empty'))
        : h('ul', { className: 'vf-audit-list' }, ...entries.map(entry => h('li', { key: entry.id || `${entry.at}:${entry.action}` },
            `${formatDateTime(entry.at, lang)} · ${entry.ok === false ? '✗' : '✓'} ${entry.action}${entry.nodeId ? ` · ${entry.nodeId}` : ''}${entry.error ? ` · ${entry.error}` : ''}`,
          ))),
      h('div', { className: 'vf-dialog-actions' },
        h('button', { type: 'button', className: 'vf-btn', onClick: onClose }, t('action.close')),
      )));
    }

    function GuardrailsDialog({ graph, t, lang, onClose, onMutated }) {
      const initial = graph.guardrails || {};
      const [budgetText, setBudgetText] = useState(typeof initial.budgetCny === 'number' ? String(initial.budgetCny) : '');
      const [maxAgentsText, setMaxAgentsText] = useState(typeof initial.maxAgents === 'number' ? String(initial.maxAgents) : '');
      const [maxRunningText, setMaxRunningText] = useState(typeof initial.maxRunning === 'number' ? String(initial.maxRunning) : '');
      const [maxTokensText, setMaxTokensText] = useState(typeof initial.maxTokensPerAgent === 'number' ? String(initial.maxTokensPerAgent) : '');
      const [onExceed, setOnExceed] = useState(initial.onExceed || 'warn');
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState(null);
      const [message, setMessage] = useState(null);
      const layerRef = useRef(null);
      const dialogRef = useRef(null);
      const onCloseRef = useRef(onClose);
      const busyRef = useRef(false);
      onCloseRef.current = onClose;
      busyRef.current = busy;

      useEffect(() => {
        const layer = layerRef.current;
        const panel = dialogRef.current;
        if (!layer || !panel) return undefined;
        const rootEl = layer.parentElement;
        const previousFocus = typeof document !== 'undefined' ? document.activeElement : null;
        const inerted = [];
        if (rootEl) {
          for (const child of Array.from(rootEl.children)) {
            if (child === layer) continue;
            if (child.hasAttribute?.('inert')) continue;
            if ('inert' in child) { inerted.push({ el: child, inert: child.inert }); child.inert = true; }
            else { inerted.push({ el: child, aria: child.getAttribute('aria-hidden') }); child.setAttribute('aria-hidden', 'true'); }
          }
        }
        try { dialogRef.current?.focus?.(); } catch { /* focus is best-effort */ }
        const selector = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';
        const onKeyDown = (event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            if (!busyRef.current) onCloseRef.current?.();
            return;
          }
          if (event.key !== 'Tab') return;
          const items = Array.from(panel.querySelectorAll(selector)).filter(element => !element.disabled && element.getClientRects().length > 0);
          if (items.length === 0) { event.preventDefault(); panel.focus(); return; }
          const first = items[0];
          const last = items[items.length - 1];
          const active = document.activeElement;
          const contains = panel.contains(active);
          if (event.shiftKey) {
            if (!contains || active === first) { event.preventDefault(); last.focus(); }
          } else if (!contains || active === last) { event.preventDefault(); first.focus(); }
        };
        document.addEventListener('keydown', onKeyDown);
        return () => {
          document.removeEventListener('keydown', onKeyDown);
          for (const entry of inerted) {
            try {
              if (Object.hasOwn(entry, 'inert')) entry.el.inert = entry.inert;
              else if (entry.aria === null) entry.el.removeAttribute('aria-hidden');
              else entry.el.setAttribute('aria-hidden', entry.aria);
            } catch { /* restore is best-effort */ }
          }
          if (previousFocus && previousFocus.isConnected !== false && typeof previousFocus.focus === 'function') {
            try { previousFocus.focus(); } catch { /* focus is best-effort */ }
          }
        };
      }, []);

      const submit = async () => {
        if (busy) return;
        const numberOrNull = (text, name) => {
          if (!text.trim()) return null;
          const value = Number(text);
          if (!Number.isFinite(value) || value < 0) throw new Error(t('guardrails.invalid', { field: name }));
          return value;
        };
        try {
          const guardrails = {
            budgetCny: numberOrNull(budgetText, t('guardrails.budgetCny')),
            maxAgents: numberOrNull(maxAgentsText, t('guardrails.maxAgents')),
            maxRunning: numberOrNull(maxRunningText, t('guardrails.maxRunning')),
            maxTokensPerAgent: numberOrNull(maxTokensText, t('guardrails.maxTokensPerAgent')),
            onExceed,
          };
          if (guardrails.maxAgents !== null && (!Number.isInteger(guardrails.maxAgents) || guardrails.maxAgents < 1 || guardrails.maxAgents > 500)) {
            throw new Error(t('guardrails.invalid', { field: t('guardrails.maxAgents') }));
          }
          if (guardrails.maxRunning !== null && (!Number.isInteger(guardrails.maxRunning) || guardrails.maxRunning < 1 || guardrails.maxRunning > 100)) {
            throw new Error(t('guardrails.invalid', { field: t('guardrails.maxRunning') }));
          }
          if (guardrails.maxTokensPerAgent !== null && (!Number.isInteger(guardrails.maxTokensPerAgent) || guardrails.maxTokensPerAgent < 1000)) {
            throw new Error(t('guardrails.invalid', { field: t('guardrails.maxTokensPerAgent') }));
          }
          setBusy(true);
          setError(null);
          setMessage(null);
          const value = await callRpc('set_guardrails', { rootId: graph.rootId, guardrails });
          if (value?.graph) onMutated(value.graph);
          setMessage(t('guardrails.saved'));
        } catch (submitError) {
          setError(errorText(submitError));
        } finally {
          setBusy(false);
        }
      };

      const events = Array.isArray(graph.guardrailEvents) ? graph.guardrailEvents.slice(-8).reverse() : [];
      const field = (label, value, setValue, placeholder, hint) => h('label', { className: 'vf-dialog-field' },
        h('span', { className: 'vf-dialog-field-label' }, label),
        h('input', {
          type: 'number', className: 'vf-input', value, placeholder, 'aria-label': label,
          onChange: (event) => { setValue(event.target.value); setError(null); setMessage(null); },
        }),
        hint ? h('span', { className: 'vf-dialog-field-hint' }, hint) : null,
      );

      return h('div', {
        className: 'vf-modal-layer', role: 'presentation', ref: layerRef,
        onMouseDown: (event) => { if (event.target === event.currentTarget && !busy) onClose(); },
      },
      h('div', {
        className: 'vf-dialog vf-guardrails-dialog', role: 'dialog', 'aria-modal': 'true', ref: dialogRef, tabIndex: -1,
        'aria-label': t('guardrails.title'),
      },
      h('h2', { className: 'vf-dialog-title' }, t('guardrails.title')),
      h('p', { className: 'vf-dialog-sub' }, t('guardrails.subtitle')),
      h('div', { className: 'vf-field-inline' },
        field(t('guardrails.budgetCny'), budgetText, setBudgetText, '0', t('guardrails.budgetHint')),
        field(t('guardrails.maxRunning'), maxRunningText, setMaxRunningText, '—', t('guardrails.maxRunningHint')),
      ),
      h('div', { className: 'vf-field-inline' },
        field(t('guardrails.maxAgents'), maxAgentsText, setMaxAgentsText, '—', t('guardrails.maxAgentsHint')),
        field(t('guardrails.maxTokensPerAgent'), maxTokensText, setMaxTokensText, '—', t('guardrails.maxTokensHint')),
      ),
      h('label', { className: 'vf-dialog-field' },
        h('span', { className: 'vf-dialog-field-label' }, t('guardrails.onExceed')),
        h('select', { className: 'vf-select', value: onExceed, onChange: (event) => setOnExceed(event.target.value) },
          h('option', { value: 'warn' }, t('guardrails.onWarn')),
          h('option', { value: 'pause' }, t('guardrails.onPause')),
          h('option', { value: 'stop' }, t('guardrails.onStop')),
        ),
        h('span', { className: 'vf-dialog-field-hint' }, t('guardrails.onExceedHint')),
      ),
      h('p', { className: 'vf-dialog-warning' }, t('guardrails.warning')),
      message ? h('p', { className: 'vf-inline-ok', role: 'status' }, message) : null,
      error ? h('p', { className: 'vf-inline-error', role: 'alert' }, error) : null,
      events.length > 0 ? h('div', { className: 'vf-guardrail-events' },
        h('h3', { className: 'vf-section-title' }, t('guardrails.eventsTitle')),
        h('ul', null, events.map((event, index) => h('li', { key: `${event.at}:${event.nodeId}:${index}` },
          `${formatDateTime(event.at, lang)} · ${event.nodeName || event.nodeId} · ${t(`guardrails.kind.${event.kind}`)} → ${t(`guardrails.action.${event.action}`)}${event.error ? ` · ${event.error}` : ''}`,
        ))),
      ) : null,
      h('div', { className: 'vf-dialog-actions' },
        h('button', { type: 'button', className: 'vf-btn', disabled: busy, onClick: onClose }, t('action.close')),
        h('button', { type: 'button', className: 'vf-btn vf-btn-accent', disabled: busy, onClick: submit },
          busy ? t('guardrails.saving') : t('guardrails.save')),
      )));
    }

    const zoneFormatterCache = new Map();

    function AutomationDialog({ rootId, graph, lang, t, onClose, onMutated }) {
      const [tab, setTab] = useState('templates');
      const [templates, setTemplates] = useState(null);
      const [templateQuery, setTemplateQuery] = useState('');
      const [templateFilter, setTemplateFilter] = useState('all');
      const [schedules, setSchedules] = useState(null);
      const [scheduleAvailable, setScheduleAvailable] = useState(true);
      const [workspaces, setWorkspaces] = useState([]);
      const [message, setMessage] = useState(null);
      const [failed, setFailed] = useState(false);
      const [busy, setBusy] = useState(null);
      const [runTemplateId, setRunTemplateId] = useState('');
      const [runGoal, setRunGoal] = useState('');
      const [runVariables, setRunVariables] = useState({});
      const [runDrafts, setRunDrafts] = useState({});
      const [dagMode, setDagMode] = useState(false);
      const [dagRetries, setDagRetries] = useState('0');
      const [dagTimeout, setDagTimeout] = useState('0');
      const [dagApproval, setDagApproval] = useState(false);
      const [runConfirmed, setRunConfirmed] = useState(false);
      const [runResult, setRunResult] = useState(null);
      const [saveOpen, setSaveOpen] = useState(false);
      const [saveName, setSaveName] = useState('');
      const [saveDesc, setSaveDesc] = useState('');
      const [templateEditor, setTemplateEditor] = useState(null);
      const [importOpen, setImportOpen] = useState(false);
      const [importText, setImportText] = useState('');
      const [selectedScheduleIds, setSelectedScheduleIds] = useState([]);
      const [scheduleTemplateId, setScheduleTemplateId] = useState('');
      const [scheduleGoal, setScheduleGoal] = useState('');
      const [scheduleVariables, setScheduleVariables] = useState({});
      const [scheduleTitle, setScheduleTitle] = useState('');
      const [targetKind, setTargetKind] = useState('session');
      const [targetCwd, setTargetCwd] = useState('');
      const [targetDirty, setTargetDirty] = useState(false);
      const [timingKind, setTimingKind] = useState('once');
      const [atLocal, setAtLocal] = useState('');
      const [everyValue, setEveryValue] = useState('30');
      const [everyUnit, setEveryUnit] = useState('minute');
      const [dailyTime, setDailyTime] = useState('09:00');
      const [cronExpr, setCronExpr] = useState('0 9 * * 1-5');
      const [editingScheduleId, setEditingScheduleId] = useState(null);
      const [scheduleTimeZone, setScheduleTimeZone] = useState('');
      const [scheduleActivate, setScheduleActivate] = useState(false);
      const [schedulePreview, setSchedulePreview] = useState(null);
      const zoneOptions = useMemo(() => {
        try {
          const list = typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('timeZone') : null;
          if (Array.isArray(list) && list.length > 0) return list.includes('Asia/Shanghai') ? list : [...list, 'Asia/Shanghai'];
        } catch { /* fall through to a small static list */ }
        return ['Asia/Shanghai', 'UTC', 'Asia/Tokyo', 'Europe/London', 'America/New_York', 'America/Los_Angeles'];
      }, []);
      const layerRef = useRef(null);
      const dialogRef = useRef(null);
      const busyRef = useRef(false);
      const onCloseRef = useRef(onClose);
      busyRef.current = Boolean(busy);
      onCloseRef.current = onClose;

      useEffect(() => {
        let alive = true;
        Promise.all([
          callRpc('templates', {}),
          callRpc('schedules', {}).catch(() => ({ available: false, schedules: [] })),
          callRpc('workspaces', {}).catch(() => ({ workspaces: [] })),
        ]).then(([templateValue, scheduleValue, workspaceValue]) => {
          if (!alive) return;
          const templateList = Array.isArray(templateValue?.templates) ? templateValue.templates : [];
          setTemplates(templateList);
          setSchedules(Array.isArray(scheduleValue?.schedules) ? scheduleValue.schedules : []);
          setScheduleAvailable(Boolean(scheduleValue?.available));
          setWorkspaces(Array.isArray(workspaceValue?.workspaces) ? workspaceValue.workspaces : []);
          setRunTemplateId(previous => previous || templateList[0]?.id || '');
          setScheduleTemplateId(previous => previous || templateList[0]?.id || '');
          setFailed(false);
        }).catch((loadError) => {
          if (!alive) return;
          setTemplates([]);
          setSchedules([]);
          setFailed(true);
          setMessage(errorText(loadError));
        });
        return () => { alive = false; };
      }, []);

      useEffect(() => {
        if (tab !== 'schedules') return undefined;
        let alive = true;
        const timer = setInterval(() => {
          callRpc('schedules', {}).then((value) => {
            if (!alive) return;
            setSchedules(Array.isArray(value?.schedules) ? value.schedules : []);
            setScheduleAvailable(Boolean(value?.available));
          }).catch(() => {});
        }, 12000);
        return () => { alive = false; clearInterval(timer); };
      }, [tab]);

      useEffect(() => {
        const layer = layerRef.current;
        const panel = dialogRef.current;
        if (!layer || !panel) return undefined;
        const rootEl = layer.parentElement;
        const previousFocus = typeof document !== 'undefined' ? document.activeElement : null;
        const inerted = [];
        if (rootEl) {
          for (const child of Array.from(rootEl.children)) {
            if (child === layer) continue;
            if (child.hasAttribute?.('inert')) continue;
            if ('inert' in child) { inerted.push({ el: child, inert: child.inert }); child.inert = true; }
            else { inerted.push({ el: child, aria: child.getAttribute('aria-hidden') }); child.setAttribute('aria-hidden', 'true'); }
          }
        }
        try { dialogRef.current?.focus?.(); } catch { /* focus is best-effort */ }
        const selector = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';
        const onKeyDown = (event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            if (!busyRef.current) onCloseRef.current?.();
            return;
          }
          if (event.key !== 'Tab') return;
          const items = Array.from(panel.querySelectorAll(selector)).filter(element => !element.disabled && element.getClientRects().length > 0);
          if (items.length === 0) { event.preventDefault(); panel.focus(); return; }
          const first = items[0];
          const last = items[items.length - 1];
          const active = document.activeElement;
          const contains = panel.contains(active);
          if (event.shiftKey) {
            if (!contains || active === first) { event.preventDefault(); last.focus(); }
          } else if (!contains || active === last) { event.preventDefault(); first.focus(); }
        };
        document.addEventListener('keydown', onKeyDown);
        return () => {
          document.removeEventListener('keydown', onKeyDown);
          for (const entry of inerted) {
            try {
              if (Object.hasOwn(entry, 'inert')) entry.el.inert = entry.inert;
              else if (entry.aria === null) entry.el.removeAttribute('aria-hidden');
              else entry.el.setAttribute('aria-hidden', entry.aria);
            } catch { /* restore is best-effort */ }
          }
          if (previousFocus && previousFocus.isConnected !== false && typeof previousFocus.focus === 'function') {
            try { previousFocus.focus(); } catch { /* focus is best-effort */ }
          }
        };
      }, []);

      const templateName = (template) => (lang === 'en' && template.builtin && template.nameEn) ? template.nameEn : template.name;
      const templateDescription = (template) => (lang === 'en' && template.builtin && template.descriptionEn) ? template.descriptionEn : (template.description || '');
      const templateGoalHint = (template) => (lang === 'en' && template.builtin && template.goalHintEn) ? template.goalHintEn : (template.goalHint || '');
      const templateNeedsGoal = (template) => /\{goal\}/.test(JSON.stringify({ root: template.root, agents: template.agents }));
      const scheduleTime = (value) => {
        const ms = typeof value === 'string' ? Date.parse(value) : value;
        return formatDateTime(ms, lang) || (typeof value === 'string' ? value : '');
      };
      const refreshSchedules = async () => {
        const value = await callRpc('schedules', {});
        setSchedules(Array.isArray(value?.schedules) ? value.schedules : []);
        setScheduleAvailable(Boolean(value?.available));
        return value;
      };

      const runPreflight = (template) => {
        const agents = Array.isArray(template.agents) ? template.agents.length : 0;
        const total = Array.isArray(graph?.nodes) ? graph.nodes.length : 0;
        const guard = graph?.guardrails || {};
        const blocking = [];
        for (const name of template.variables || []) {
          if (!Object.hasOwn(runVariables, name) || typeof runVariables[name] !== 'string' || !runVariables[name].trim()) blocking.push(t('preflight.variablesMissing', { name }));
        }
        if (typeof guard.maxAgents === 'number' && total + agents > guard.maxAgents) {
          blocking.push(t('preflight.maxAgentsBlocked', { current: total, add: agents, limit: guard.maxAgents }));
        }
        const models = [...new Set((template.agents || []).map(agent => agent.model ? `${agent.model.provider}/${agent.model.model}` : null).filter(Boolean))];
        const budget = typeof template.budgetCny === 'number' ? template.budgetCny : (typeof guard.budgetCny === 'number' ? guard.budgetCny : null);
        return { agents, total, models, budget, blocking, needsConfirm: agents >= 3 || typeof template.budgetCny === 'number' };
      };

      const selectTemplateForRun = (templateId) => {
        if (runTemplateId === templateId) {
          setFailed(false);
          setMessage(null);
          return;
        }
        setRunDrafts(previous => ({
          ...previous,
          ...(runTemplateId ? { [runTemplateId]: { goal: runGoal, variables: { ...runVariables } } } : {}),
        }));
        const draft = runDrafts[templateId];
        setRunTemplateId(templateId);
        setRunGoal(draft?.goal || '');
        setRunVariables(draft?.variables ? { ...draft.variables } : {});
        setRunConfirmed(false);
        setRunResult(null);
        setMessage(null);
        setFailed(false);
        setSaveOpen(false);
      };

      const runTemplateNow = async (template) => {
        if (busy) return;
        const preflight = runPreflight(template);
        if (preflight.blocking.length > 0) {
          setFailed(true); setMessage(preflight.blocking.join(' ')); setRunResult(null); return;
        }
        if (preflight.needsConfirm && !runConfirmed) {
          setFailed(true); setMessage(t('preflight.confirmRequired')); setRunResult(null); return;
        }
        if (templateNeedsGoal(template) && !runGoal.trim()) {
          setFailed(true);
          setMessage(t('automation.goalRequired'));
          setRunResult(null);
          return;
        }
        setBusy(`run:${template.id}`);
        setFailed(false);
        setMessage(null);
        setRunResult(null);
        try {
          const runOptions = dagMode ? {
            mode: 'dag',
            retries: Math.max(0, Math.min(3, Math.floor(Number(dagRetries) || 0))),
            timeoutSec: Math.max(0, Math.floor(Number(dagTimeout) || 0)),
            approval: dagApproval,
          } : {};
          const value = await callRpc('run_template', { rootId, templateId: template.id, goal: runGoal, variables: runVariables, ...runOptions });
          if (value.graph) onMutated(value.graph);
          setRunResult(value);
          if (value.run) {
            setMessage(t('automation.dagStarted', { name: templateName(template), count: value.run.steps?.length || 0 }));
          } else {
            setMessage(t('automation.runDone', { name: templateName(template), count: value.created?.length || 0 }));
          }
          if (value.warnings?.length) {
            setFailed(true);
            setMessage(`${value.run ? t('automation.dagStarted', { name: templateName(template), count: value.run.steps?.length || 0 }) : t('automation.runDone', { name: templateName(template), count: value.created?.length || 0 })} ${value.warnings.join('；')}`);
          }
          setRunConfirmed(false);
        } catch (runError) {
          setFailed(true);
          setMessage(t('automation.error', { message: errorText(runError) }));
        } finally {
          setBusy(null);
        }
      };

      const approveRun = async (runId, stepKey) => {
        if (busy) return;
        setBusy(`approve:${runId}`);
        setFailed(false);
        setMessage(null);
        try {
          const value = await callRpc('approve_workflow', { rootId, runId, ...(stepKey ? { stepKey } : {}) });
          if (value?.graph) onMutated(value.graph);
          setMessage(t('automation.dagApproved'));
        } catch (approveError) {
          setFailed(true);
          setMessage(t('automation.error', { message: errorText(approveError) }));
        } finally {
          setBusy(null);
        }
      };

      const skipRunStep = async (runId, stepKey) => {
        if (busy) return;
        setBusy(`skip:${runId}`);
        setFailed(false);
        setMessage(null);
        try {
          const value = await callRpc('skip_workflow_step', { rootId, runId, stepKey });
          if (value?.graph) onMutated(value.graph);
          setMessage(t('automation.dagSkipped'));
        } catch (skipError) {
          setFailed(true);
          setMessage(t('automation.error', { message: errorText(skipError) }));
        } finally {
          setBusy(null);
        }
      };

      const saveCurrentTemplate = async () => {
        if (busy) return;
        const name = saveName.trim();
        if (!name) { setFailed(true); setMessage(t('automation.nameRequired')); return; }
        setBusy('save');
        setFailed(false);
        setMessage(null);
        try {
          const value = await callRpc('save_template', { rootId, name, description: saveDesc.trim() });
          const list = Array.isArray(value?.templates) ? value.templates : templates;
          setTemplates(list);
          setRunTemplateId(value.template.id);
          setScheduleTemplateId(value.template.id);
          setSaveOpen(false);
          setSaveName('');
          setSaveDesc('');
          setMessage(t('automation.saved', { name: value.template.name }));
        } catch (saveError) {
          setFailed(true);
          setMessage(t('automation.error', { message: errorText(saveError) }));
        } finally {
          setBusy(null);
        }
      };

      const removeTemplate = async (template) => {
        if (busy) return;
        if (typeof window !== 'undefined' && typeof window.confirm === 'function'
          && !window.confirm(t('automation.deleteTemplateConfirm', { name: templateName(template) }))) return;
        setBusy(`delete-template:${template.id}`);
        setFailed(false);
        setMessage(null);
        try {
          const value = await callRpc('delete_template', { rootId, templateId: template.id });
          const list = Array.isArray(value?.templates) ? value.templates : [];
          setTemplates(list);
          setRunTemplateId(previous => previous === template.id ? (list[0]?.id || '') : previous);
          setScheduleTemplateId(previous => previous === template.id ? (list[0]?.id || '') : previous);
          setMessage(t('automation.templateDeleted', { name: templateName(template) }));
        } catch (deleteError) {
          setFailed(true);
          setMessage(t('automation.error', { message: errorText(deleteError) }));
        } finally {
          setBusy(null);
        }
      };

      const cloneForEdit = async (template) => {
        if (busy) return;
        setBusy(`clone:${template.id}`);
        setFailed(false);
        setMessage(null);
        try {
          const value = await callRpc('clone_template', { rootId, templateId: template.id });
          setTemplates(Array.isArray(value?.templates) ? value.templates : templates);
          setTemplateEditor(value.template);
        } catch (error) {
          setFailed(true);
          setMessage(t('automation.error', { message: errorText(error) }));
        } finally {
          setBusy(null);
        }
      };

      const importTemplatesText = async () => {
        if (busy) return;
        let parsed;
        try {
          parsed = JSON.parse(importText);
        } catch (error) {
          setFailed(true);
          setMessage(t('automation.importInvalid', { message: errorText(error) }));
          return;
        }
        const templatesToImport = Array.isArray(parsed)
          ? parsed
          : Array.isArray(parsed?.templates)
            ? parsed.templates
            : parsed && typeof parsed === 'object' && parsed.template && typeof parsed.template === 'object'
              ? [parsed.template]
              : [parsed];
        setBusy('import-templates');
        setFailed(false);
        setMessage(null);
        try {
          const value = await callRpc('import_templates', { rootId, templates: templatesToImport });
          setTemplates(Array.isArray(value?.templates) ? value.templates : templates);
          setImportOpen(false);
          setImportText('');
          if (Array.isArray(value.imported) && value.imported[0]) {
            setRunTemplateId(value.imported[0].id);
            setScheduleTemplateId(value.imported[0].id);
          }
          setMessage(t('automation.imported', { count: value.imported?.length || 0 }));
          if (value.warnings?.length) {
            setFailed(true);
            setMessage(t('automation.importedWithWarnings', { count: value.imported?.length || 0, warnings: value.warnings.join('；') }));
          }
        } catch (error) {
          setFailed(true);
          setMessage(t('automation.error', { message: errorText(error) }));
        } finally {
          setBusy(null);
        }
      };

      const downloadJsonFile = (filename, payload) => {
        if (typeof document === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined') return;
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = filename;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      };

      const downloadTemplate = (template) => {
        try {
          downloadJsonFile(`${(template.name || 'viewflow-template').replace(/[\\/:*?"<>|]+/g, '_')}.viewflow-template.json`, {
            schemaVersion: 1, kind: 'viewflow-template', exportedAt: new Date().toISOString(), template,
          });
        } catch (error) {
          setFailed(true);
          setMessage(t('automation.error', { message: errorText(error) }));
        }
      };

      const downloadAllTemplates = () => {
        try {
          if (!Array.isArray(templates) || templates.length === 0) return;
          downloadJsonFile(`viewflow-templates-${new Date().toISOString().slice(0, 10)}.json`, {
            schemaVersion: 1, kind: 'viewflow-template-bundle', exportedAt: new Date().toISOString(), templates,
          });
        } catch (error) {
          setFailed(true);
          setMessage(t('automation.error', { message: errorText(error) }));
        }
      };

      const localZone = () => {
        try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Shanghai'; } catch { return 'Asia/Shanghai'; }
      };
      const toLocalInput = (value) => {
        const date = new Date(value);
        if (!Number.isFinite(date.getTime())) return '';
        const pad = number => String(number).padStart(2, '0');
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
      };
      const resetScheduleForm = () => {
        setEditingScheduleId(null);
        setScheduleGoal('');
        setScheduleVariables({});
        setScheduleTitle('');
        setScheduleTimeZone('');
        setScheduleActivate(false);
        setTimingKind('once');
        setTargetDirty(false);
        setSchedulePreview(null);
      };
      const loadScheduleForEdit = (schedule) => {
        setEditingScheduleId(schedule.id);
        setScheduleTemplateId(schedule.templateId || '');
        setScheduleGoal(schedule.goal || '');
        setScheduleVariables(schedule.variables || {});
        setScheduleTitle(schedule.title || '');
        setScheduleTimeZone(schedule.timeZone || '');
        setScheduleActivate(schedule.status !== 'active');
        const target = schedule.target || {};
        setTargetKind(target.kind === 'new' || target.kind === 'new_once' ? target.kind : 'session');
        setTargetCwd(target.create?.cwd || '');
        setTargetDirty(false);
        if (schedule.kind === 'at') {
          setTimingKind('once');
          setAtLocal(toLocalInput(schedule.scheduledAt));
        } else if (schedule.kind === 'every') {
          setTimingKind('every');
          const seconds = Number(schedule.everySeconds) || 3600;
          if (seconds % 86400 === 0) { setEveryValue(String(seconds / 86400)); setEveryUnit('day'); }
          else if (seconds % 3600 === 0) { setEveryValue(String(seconds / 3600)); setEveryUnit('hour'); }
          else { setEveryValue(String(Math.round(seconds / 60))); setEveryUnit('minute'); }
        } else if (schedule.kind === 'daily') {
          setTimingKind('daily');
          setDailyTime((schedule.time || '09:00').slice(0, 5));
        } else if (schedule.kind === 'cron') {
          setTimingKind('cron');
          setCronExpr(schedule.expression || schedule.cron?.expression || '');
        } else {
          setTimingKind('keep');
        }
        setTab('schedules');
        setMessage(null);
        setFailed(false);
        setSchedulePreview(null);
      };

      const zoneParts = (date, zone) => {
        try {
          let formatter = zoneFormatterCache.get(zone);
          if (!formatter) {
            formatter = new Intl.DateTimeFormat('en-US', {
              timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
              hour: '2-digit', minute: '2-digit', weekday: 'short',
            });
            zoneFormatterCache.set(zone, formatter);
          }
          const map = {};
          for (const part of formatter.formatToParts(date)) if (part.type !== 'literal') map[part.type] = part.value;
          const weekdays = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
          return {
            month: Number(map.month), day: Number(map.day), hour: Number(map.hour) % 24,
            minute: Number(map.minute), weekday: weekdays[map.weekday] ?? 0,
          };
        } catch {
          return null;
        }
      };
      const parseCronSet = (field, min, max) => {
        const values = new Set();
        for (const part of String(field).split(',')) {
          const pieces = part.split('/');
          if (pieces.length > 2 || !pieces[0]) return null;
          if (pieces.length === 2 && pieces[0] !== '*' && !pieces[0].includes('-')) return null;
          const step = pieces.length === 2 ? Number(pieces[1]) : 1;
          if (!Number.isInteger(step) || step < 1) return null;
          let start;
          let end;
          if (pieces[0] === '*') { start = min; end = max; }
          else if (pieces[0].includes('-')) {
            const range = pieces[0].split('-');
            if (range.length !== 2) return null;
            start = Number(range[0]); end = Number(range[1]);
          } else {
            start = Number(pieces[0]); end = start;
          }
          if (!Number.isInteger(start) || !Number.isInteger(end) || start < min || end > max || start > end) return null;
          for (let value = start; value <= end; value += step) values.add(value);
        }
        return values.size > 0 ? values : null;
      };
      const displayInZone = (ms, zone) => {
        try {
          return new Intl.DateTimeFormat(lang === 'zh' ? 'zh-CN' : 'en-US', {
            timeZone: zone, dateStyle: 'medium', timeStyle: 'short',
          }).format(new Date(ms));
        } catch {
          return scheduleTime(new Date(ms).toISOString());
        }
      };

      const previewNextRun = () => {
        setMessage(null);
        setFailed(false);
        const zone = scheduleTimeZone || localZone();
        let nextMs = null;
        if (timingKind === 'once') {
          const parsed = Date.parse(atLocal);
          if (!Number.isFinite(parsed) || parsed <= Date.now()) { setSchedulePreview(t('automation.previewInvalid')); return; }
          nextMs = parsed;
        } else if (timingKind === 'every') {
          const raw = Number(everyValue);
          const multiplier = everyUnit === 'hour' ? 3600 : everyUnit === 'day' ? 86400 : 60;
          const seconds = Math.round(raw * multiplier);
          if (!Number.isFinite(seconds) || seconds < 60) { setSchedulePreview(t('automation.previewInvalid')); return; }
          nextMs = Date.now() + seconds * 1000;
        } else if (timingKind === 'daily' || timingKind === 'cron') {
          const [dailyHour, dailyMinute] = timingKind === 'daily' ? (dailyTime || '09:00').split(':').map(Number) : [null, null];
          if (timingKind === 'daily' && (!Number.isInteger(dailyHour) || !Number.isInteger(dailyMinute))) {
            setSchedulePreview(t('automation.previewInvalid')); return;
          }
          let fields = null;
          if (timingKind === 'cron') {
            const cronParts = cronExpr.trim().split(/\s+/);
            if (cronParts.length !== 5) { setSchedulePreview(t('automation.previewFallback')); return; }
            fields = {
              minute: parseCronSet(cronParts[0], 0, 59),
              hour: parseCronSet(cronParts[1], 0, 23),
              dom: parseCronSet(cronParts[2], 1, 31),
              month: parseCronSet(cronParts[3], 1, 12),
              dow: parseCronSet(cronParts[4], 0, 7),
            };
            if (!fields.minute || !fields.hour || !fields.dom || !fields.month || !fields.dow) {
              setSchedulePreview(t('automation.previewFallback')); return;
            }
          }
          const start = Math.ceil((Date.now() + 1000) / 60000) * 60000;
          const limit = start + 14 * 24 * 60 * 60000;
          for (let time = start; time < limit; time += 60000) {
            const parts = zoneParts(new Date(time), zone);
            if (!parts) break;
            if (timingKind === 'daily') {
              if (parts.hour === dailyHour && parts.minute === dailyMinute) { nextMs = time; break; }
            } else {
              if (!fields.minute.has(parts.minute) || !fields.hour.has(parts.hour) || !fields.month.has(parts.month)) continue;
              const domMatch = fields.dom.has(parts.day);
              const dowMatch = fields.dow.has(parts.weekday) || (parts.weekday === 0 && fields.dow.has(7));
              const cronParts = cronExpr.trim().split(/\s+/);
              const bothRestricted = !cronParts[2].startsWith('*') && !cronParts[4].startsWith('*');
              const dayMatch = bothRestricted ? (domMatch || dowMatch) : (domMatch && dowMatch);
              if (dayMatch) { nextMs = time; break; }
            }
          }
        }
        if (nextMs === null) { setSchedulePreview(t('automation.previewFallback')); return; }
        setSchedulePreview(t('automation.previewNext', { time: displayInZone(nextMs, zone) }));
      };

      const previewFutureRuns = () => {
        setMessage(null);
        setFailed(false);
        const zone = scheduleTimeZone || localZone();
        const results = [];
        if (timingKind === 'once') {
          const parsed = Date.parse(atLocal);
          if (Number.isFinite(parsed) && parsed > Date.now()) results.push(parsed);
        } else if (timingKind === 'every') {
          const raw = Number(everyValue);
          const multiplier = everyUnit === 'hour' ? 3600 : everyUnit === 'day' ? 86400 : 60;
          const seconds = Math.round(raw * multiplier);
          if (Number.isFinite(seconds) && seconds >= 60) {
            let cursor = Date.now();
            for (let index = 0; index < 5; index += 1) { cursor += seconds * 1000; results.push(cursor); }
          }
        } else if (timingKind === 'daily' || timingKind === 'cron') {
          const [dailyHour, dailyMinute] = timingKind === 'daily' ? (dailyTime || '09:00').split(':').map(Number) : [null, null];
          let fields = null;
          if (timingKind === 'cron') {
            const cronParts = cronExpr.trim().split(/\s+/);
            if (cronParts.length === 5) {
              fields = {
                minute: parseCronSet(cronParts[0], 0, 59), hour: parseCronSet(cronParts[1], 0, 23),
                dom: parseCronSet(cronParts[2], 1, 31), month: parseCronSet(cronParts[3], 1, 12),
                dow: parseCronSet(cronParts[4], 0, 7),
              };
              if (!fields.minute || !fields.hour || !fields.dom || !fields.month || !fields.dow) fields = null;
            }
          }
          if (timingKind === 'daily' && !(Number.isInteger(dailyHour) && Number.isInteger(dailyMinute))) fields = null;
          if (timingKind === 'cron' && !fields) {
            setSchedulePreview(t('automation.previewFallback')); return;
          }
          if (timingKind === 'daily' && !fields) fields = {};
          let start = Math.ceil((Date.now() + 1000) / 60000) * 60000;
          const limit = start + 60 * 24 * 60 * 60000;
          for (let time = start; time < limit && results.length < 5; time += 60000) {
            const parts = zoneParts(new Date(time), zone);
            if (!parts) break;
            if (timingKind === 'daily') {
              if (parts.hour === dailyHour && parts.minute === dailyMinute) results.push(time);
            } else {
              if (!fields.minute.has(parts.minute) || !fields.hour.has(parts.hour) || !fields.month.has(parts.month)) continue;
              const domMatch = fields.dom.has(parts.day);
              const dowMatch = fields.dow.has(parts.weekday) || (parts.weekday === 0 && fields.dow.has(7));
              const cronParts = cronExpr.trim().split(/\s+/);
              const bothRestricted = !cronParts[2].startsWith('*') && !cronParts[4].startsWith('*');
              if (bothRestricted ? (domMatch || dowMatch) : (domMatch && dowMatch)) results.push(time);
            }
          }
        }
        if (results.length === 0) { setSchedulePreview(t('automation.previewFallback')); return; }
        setSchedulePreview(results.map((time, index) => `${index + 1}. ${displayInZone(time, zone)}`).join('\n'));
      };

      const saveSchedule = async () => {
        if (busy) return;
        const editing = Boolean(editingScheduleId);
        const template = (templates || []).find(item => item.id === scheduleTemplateId);
        if (!template) { setFailed(true); setMessage(t('automation.templateRequired')); return; }
        if (templateNeedsGoal(template) && !scheduleGoal.trim()) { setFailed(true); setMessage(t('automation.goalRequired')); return; }
        let timing = null;
        const zone = scheduleTimeZone || localZone();
        if (timingKind === 'once') {
          const parsed = Date.parse(atLocal);
          if (!atLocal || !Number.isFinite(parsed) || parsed <= Date.now()) { setFailed(true); setMessage(t('automation.atRequired')); return; }
          timing = { kind: 'at', at: new Date(parsed).toISOString() };
        } else if (timingKind === 'every') {
          const raw = Number(everyValue);
          const multiplier = everyUnit === 'hour' ? 3600 : everyUnit === 'day' ? 86400 : 60;
          const seconds = Math.round(raw * multiplier);
          if (!Number.isFinite(seconds) || seconds < 60) { setFailed(true); setMessage(t('automation.everyInvalid')); return; }
          timing = { kind: 'every', every_seconds: seconds };
        } else if (timingKind === 'daily') {
          if (!dailyTime) { setFailed(true); setMessage(t('automation.dailyRequired')); return; }
          timing = { kind: 'daily', daily: { time: dailyTime.length === 5 ? `${dailyTime}:00` : dailyTime, time_zone: zone } };
        } else if (timingKind === 'cron') {
          if (!cronExpr.trim()) { setFailed(true); setMessage(t('automation.cronRequired')); return; }
          timing = { kind: 'cron', cron: { expression: cronExpr.trim(), time_zone: zone } };
        } else if (!editing) {
          setFailed(true);
          setMessage(t('automation.cronRequired'));
          return;
        }
        setBusy('save-schedule');
        setFailed(false);
        setMessage(null);
        try {
          if (editing) {
            const editingSchedule = (schedules || []).find(schedule => schedule.id === editingScheduleId);
            const value = await callRpc('update_schedule', {
              rootId, id: editingScheduleId, templateId: template.id, goal: scheduleGoal, variables: scheduleVariables,
              title: scheduleTitle.trim(), ...(timing ? { timing } : {}),
              ...(targetDirty
                ? { target: targetKind === 'session'
                    ? { kind: 'session', sessionId: rootId }
                    : { kind: targetKind, create: targetCwd ? { cwd: targetCwd } : {} } }
                : {}),
              ...(scheduleActivate ? { reactivate: true } : {}),
              ...(editingSchedule?.updatedAt ? { expectedUpdatedAt: editingSchedule.updatedAt } : {}),
            });
            setSchedules(Array.isArray(value?.schedules) ? value.schedules : []);
            setScheduleAvailable(Boolean(value?.available !== false));
            resetScheduleForm();
            setMessage(t('automation.scheduleUpdated', { name: templateName(template) }));
          } else {
            const target = targetKind === 'session'
              ? { kind: 'session', sessionId: rootId }
              : { kind: targetKind, create: targetCwd ? { cwd: targetCwd } : {} };
            const value = await callRpc('create_schedule', {
              rootId, templateId: template.id, goal: scheduleGoal, variables: scheduleVariables,
              title: scheduleTitle.trim(), timing, target,
            });
            setSchedules(Array.isArray(value?.schedules) ? value.schedules : []);
            setScheduleAvailable(Boolean(value?.available !== false));
            setScheduleGoal('');
            setScheduleVariables({});
            setScheduleTitle('');
            setSchedulePreview(null);
            setMessage(t('automation.scheduleCreated', { name: templateName(template) }));
          }
        } catch (scheduleError) {
          setFailed(true);
          setMessage(t('automation.error', { message: errorText(scheduleError) }));
        } finally {
          setBusy(null);
        }
      };

      const actOnSchedule = async (schedule, action) => {
        if (busy) return;
        if (action === 'delete' && typeof window !== 'undefined' && typeof window.confirm === 'function'
          && !window.confirm(t('automation.deleteScheduleConfirm', { title: schedule.title }))) return;
        setBusy(`${action}:${schedule.id}`);
        setFailed(false);
        setMessage(null);
        try {
          const value = action === 'run_now'
            ? await callRpc('run_schedule', { rootId, id: schedule.id })
            : await callRpc('edit_schedule', {
                rootId, id: schedule.id, operation: action,
                ...(schedule.updatedAt ? { expectedUpdatedAt: schedule.updatedAt } : {}),
              });
          if (Array.isArray(value?.schedules)) setSchedules(value.schedules);
          else await refreshSchedules();
          const key = action === 'run_now' ? 'scheduleRunDone'
            : action === 'pause' ? 'schedulePaused'
              : action === 'resume' ? 'scheduleResumed' : 'scheduleDeleted';
          setMessage(t(`automation.${key}`, { title: schedule.title }));
        } catch (actionError) {
          setFailed(true);
          setMessage(t('automation.error', { message: errorText(actionError) }));
        } finally {
          setBusy(null);
        }
      };

      const runScheduleDirect = async (schedule) => {
        if (busy) return;
        setBusy(`run-direct:${schedule.id}`);
        setFailed(false);
        setMessage(null);
        try {
          const value = await callRpc('run_schedule_direct', { rootId, id: schedule.id });
          if (Array.isArray(value?.schedules)) setSchedules(value.schedules);
          else await refreshSchedules();
          setMessage(t('automation.directRunStarted', { title: schedule.title }));
        } catch (directError) {
          setFailed(true);
          setMessage(t('automation.error', { message: errorText(directError) }));
        } finally {
          setBusy(null);
        }
      };

      const batchScheduleAction = async (action) => {
        if (busy) return;
        const selected = (schedules || []).filter(schedule => selectedScheduleIds.includes(schedule.id));
        if (selected.length === 0) return;
        if (action === 'delete' && typeof window !== 'undefined' && typeof window.confirm === 'function'
          && !window.confirm(t('automation.batchDeleteConfirm', { count: selected.length }))) return;
        setBusy(`batch:${action}`);
        setFailed(false);
        setMessage(null);
        const failures = [];
        for (const schedule of selected) {
          try {
            if (action === 'run_direct') await callRpc('run_schedule_direct', { rootId, id: schedule.id });
            else await callRpc('edit_schedule', {
              rootId, id: schedule.id, operation: action,
              ...(schedule.updatedAt ? { expectedUpdatedAt: schedule.updatedAt } : {}),
            });
          } catch (batchError) {
            failures.push(`${schedule.title || schedule.id}: ${errorText(batchError)}`);
          }
        }
        await refreshSchedules().catch(() => null);
        if (failures.length > 0) {
          setFailed(true);
          setMessage(t('automation.batchPartial', { done: selected.length - failures.length, total: selected.length, errors: failures.join('；') }));
        } else {
          setSelectedScheduleIds([]);
          setMessage(t('automation.batchDone', { count: selected.length }));
        }
        setBusy(null);
      };

      const editingSchedule = editingScheduleId && Array.isArray(schedules)
        ? schedules.find(schedule => schedule.id === editingScheduleId) || null
        : null;
      const scheduleTemplate = (templates || []).find(template => template.id === scheduleTemplateId) || null;
      const selectedScheduleCount = (schedules || []).filter(schedule => selectedScheduleIds.includes(schedule.id)).length;
      const dagRuns = Array.isArray(graph?.workflowRuns) ? graph.workflowRuns.slice(-5).reverse() : [];
      const dagRunsPanel = h('div', { className: 'vf-dag-runs' },
        h('h3', { className: 'vf-section-title' }, t('automation.dagRunsTitle')),
        dagRuns.length === 0
          ? h('p', { className: 'vf-section-hint' }, t('automation.dagEmpty'))
          : dagRuns.map(run => h('div', { className: 'vf-template-item', key: run.id },
              h('div', { className: 'vf-template-head' },
                h('strong', null, run.templateName || run.templateId),
                h('span', { className: `vf-chip vf-dag-${run.status}` }, t(`automation.dagStatus.${run.status}`)),
              ),
              h('p', { className: 'vf-section-hint' }, t('automation.dagRunTime', { time: formatDateTime(run.startedAt, lang) })),
              h('ol', { className: 'vf-dag-steps' }, ...(run.steps || []).map(step => h('li', {
                key: step.key, className: `vf-dag-step vf-dag-step-${step.status}`,
              },
                h('span', { className: 'vf-dag-step-label' },
                  `${step.label || step.key} · ${t(`automation.dagStep.${step.status}`)}${step.attempts ? ` · ${t('automation.dagAttempts', { count: step.attempts })}` : ''}${step.error ? ` · ${step.error}` : ''}`),
                step.status === 'waiting_approval' ? h('button', {
                  type: 'button', className: 'vf-btn vf-btn-small', disabled: Boolean(busy),
                  onClick: () => approveRun(run.id, step.key),
                }, t('automation.dagApprove')) : null,
                ['failed', 'waiting_approval'].includes(step.status) && ['running', 'failed'].includes(run.status) ? h('button', {
                  type: 'button', className: 'vf-btn vf-btn-small', disabled: Boolean(busy),
                  onClick: () => skipRunStep(run.id, step.key),
                }, t('automation.dagSkip')) : null,
              ))),
              run.error ? h('p', { className: 'vf-inline-error', role: 'alert' }, run.error) : null,
            )),
      );
      const statusBanner = message
        ? h('p', { className: failed ? 'vf-inline-error' : 'vf-inline-ok', role: failed ? 'alert' : 'status' }, message)
        : null;
      const normalizedTemplateQuery = templateQuery.trim().toLowerCase();
      const filteredTemplates = (templates || []).filter(template => {
        const filterMatches = templateFilter === 'all'
          || (templateFilter === 'builtin' ? template.builtin === true : template.builtin !== true);
        if (!filterMatches) return false;
        if (!normalizedTemplateQuery) return true;
        const haystack = [
          templateName(template), templateDescription(template),
          ...(template.variables || []),
          ...(template.agents || []).flatMap(agent => [
            agent.name || '', agent.task || '',
            agent.model ? `${agent.model.provider}/${agent.model.model}` : '',
            agent.model?.reasoningEffort || '',
          ]),
        ].join('\n').toLowerCase();
        return haystack.includes(normalizedTemplateQuery);
      });
      const templateList = templates === null
        ? h('p', { className: 'vf-section-hint' }, t('automation.loading'))
        : (templates.length === 0 ? h('p', { className: 'vf-section-hint' }, t('automation.noTemplates'))
          : (filteredTemplates.length === 0
            ? h('p', { className: 'vf-section-hint' }, t('automation.noMatches'))
            : filteredTemplates.map((template) => {
              const running = runTemplateId === template.id;
              const preflight = runPreflight(template);
              const needsGoal = templateNeedsGoal(template);
              const templateModels = [...new Set((template.agents || [])
                .map(agent => agent.model ? `${agent.model.provider}/${agent.model.model}${agent.model.reasoningEffort ? ` · ${agent.model.reasoningEffort}` : ''}` : null)
                .filter(Boolean))];
              const templateUpdated = template.updatedAt
                ? new Date(template.updatedAt).toLocaleString(lang === 'en' ? 'en-US' : 'zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })
                : '';
              const templateRefs = (schedules || []).filter(schedule => schedule.templateId === template.id).length;
              return h('div', { className: 'vf-template-item', key: template.id },
                h('div', { className: 'vf-template-head' },
                  h('strong', null, templateName(template)),
                  template.builtin ? h('span', { className: 'vf-chip' }, t('automation.builtin')) : null,
                ),
                templateDescription(template) ? h('p', { className: 'vf-section-hint' }, templateDescription(template)) : null,
                h('div', { className: 'vf-template-meta' },
                  h('span', null, t('automation.templateMeta', { count: template.agents?.length || 0 })),
                  typeof template.budgetCny === 'number' ? h('span', null, t('automation.templateBudget', { amount: template.budgetCny })) : null,
                  template.variables?.length ? h('span', null, t('automation.templateVariables', { vars: template.variables.join(', ') })) : null,
                  templateModels.length ? h('span', null, t('automation.templateMetaModels', { models: clipText(templateModels.join(' · '), 120) })) : null,
                  templateUpdated ? h('span', null, t('automation.templateUpdatedAt', { time: templateUpdated })) : null,
                  templateRefs > 0 ? h('span', null, t('automation.templateRefs', { count: templateRefs })) : null,
                ),
                h('div', { className: 'vf-form-actions' },
                  h('button', {
                    type: 'button', className: 'vf-btn vf-btn-small', disabled: Boolean(busy),
                    onClick: () => selectTemplateForRun(template.id),
                  }, t('automation.run')),
                  h('button', {
                    type: 'button', className: 'vf-btn vf-btn-small', disabled: Boolean(busy),
                    onClick: () => {
                      setEditingScheduleId(null);
                      setScheduleTemplateId(template.id);
                      setScheduleGoal(runGoal);
                      setScheduleVariables({ ...runVariables });
                      setScheduleTitle('');
                      setScheduleTimeZone('');
                      setScheduleActivate(false);
                      setTimingKind('once');
                      setTab('schedules');
                      setMessage(null);
                      setFailed(false);
                    },
                  }, t('automation.scheduleThis')),
                  template.builtin ? h('button', {
                    type: 'button', className: 'vf-btn vf-btn-small', disabled: Boolean(busy),
                    onClick: () => cloneForEdit(template),
                  }, t('automation.cloneEdit')) : h('button', {
                    type: 'button', className: 'vf-btn vf-btn-small', disabled: Boolean(busy),
                    onClick: () => setTemplateEditor(template),
                  }, t('automation.editTemplate')),
                  !template.builtin ? h('button', {
                    type: 'button', className: 'vf-btn vf-btn-small', disabled: Boolean(busy),
                    onClick: () => cloneForEdit(template),
                  }, t('automation.cloneEdit')) : null,
                  h('button', {
                    type: 'button', className: 'vf-btn vf-btn-small', disabled: Boolean(busy),
                    onClick: () => downloadTemplate(template),
                  }, t('automation.exportTemplate')),
                  !template.builtin ? h('button', {
                    type: 'button', className: 'vf-btn vf-btn-small', disabled: Boolean(busy),
                    onClick: () => removeTemplate(template),
                  }, t('automation.deleteTemplate')) : null,
                ),
                running ? h('div', { className: 'vf-template-runform' },
                  needsGoal
                    ? h('label', { className: 'vf-dialog-field' },
                        h('span', { className: 'vf-dialog-field-label' }, t('automation.goal')),
                        h('textarea', {
                          className: 'vf-textarea', rows: 3, value: runGoal, maxLength: 4000,
                          placeholder: templateGoalHint(template) || t('automation.goalPlaceholder'),
                          'aria-label': t('automation.goal'),
                          onChange: (event) => { setRunGoal(event.target.value); setMessage(null); },
                        }),
                        h('span', { className: 'vf-dialog-field-hint' }, t('automation.goalHint')),
                      )
                    : h('p', { className: 'vf-section-hint' }, t('automation.goalUnused', { goal: '{goal}' })),
                  ...((template.variables || []).map(name => h('label', { className: 'vf-dialog-field', key: `run-var:${name}` },
                    h('span', { className: 'vf-dialog-field-label' }, `{${name}}`),
                    h('input', {
                      type: 'text', className: 'vf-input', value: runVariables[name] || '', maxLength: 4000,
                      'aria-label': `{${name}}`,
                      onChange: (event) => setRunVariables(previous => ({ ...previous, [name]: event.target.value })),
                    }),
                  ))),
                  h('div', { className: 'vf-preflight' },
                    h('strong', null, t('preflight.title')),
                    h('p', { className: 'vf-section-hint' }, t('preflight.summary', { count: preflight.agents, total: preflight.total })),
                    h('p', { className: 'vf-section-hint' }, preflight.models.length > 0
                      ? t('preflight.models', { models: preflight.models.join(', ') })
                      : t('preflight.defaultModel')),
                    h('p', { className: 'vf-section-hint' }, preflight.budget !== null
                      ? t('preflight.budget', { amount: preflight.budget })
                      : t('preflight.noBudget')),
                    ...preflight.blocking.map((text, index) => h('p', { className: 'vf-inline-error', role: 'alert', key: `pf:${index}` }, text)),
                    needsGoal && !runGoal.trim() ? h('p', { className: 'vf-inline-error', role: 'alert' }, t('automation.goalRequired')) : null,
                    preflight.needsConfirm ? h('label', { className: 'vf-dialog-check' },
                      h('input', { type: 'checkbox', checked: runConfirmed, onChange: (event) => setRunConfirmed(event.target.checked) }),
                      h('span', null, t('preflight.confirmLabel', { count: preflight.agents })),
                    ) : null,
                  ),
                  h('label', { className: 'vf-dialog-check' },
                    h('input', { type: 'checkbox', checked: dagMode, onChange: (event) => setDagMode(event.target.checked) }),
                    h('span', null, t('automation.dagMode')),
                  ),
                  dagMode ? h('div', { className: 'vf-field-inline' },
                    h('label', { className: 'vf-dialog-field' },
                      h('span', { className: 'vf-dialog-field-label' }, t('automation.dagRetries')),
                      h('input', { type: 'number', className: 'vf-input', min: 0, max: 3, value: dagRetries, onChange: (event) => setDagRetries(event.target.value) }),
                    ),
                    h('label', { className: 'vf-dialog-field' },
                      h('span', { className: 'vf-dialog-field-label' }, t('automation.dagTimeout')),
                      h('input', { type: 'number', className: 'vf-input', min: 0, max: 86400, value: dagTimeout, onChange: (event) => setDagTimeout(event.target.value) }),
                    ),
                    h('label', { className: 'vf-dialog-check' },
                      h('input', { type: 'checkbox', checked: dagApproval, onChange: (event) => setDagApproval(event.target.checked) }),
                      h('span', null, t('automation.dagApproval')),
                    ),
                  ) : null,
                  h('div', { className: 'vf-form-actions' },
                    h('button', {
                      type: 'button', className: 'vf-btn vf-btn-accent',
                      disabled: Boolean(busy) || preflight.blocking.length > 0 || (needsGoal && !runGoal.trim()) || (preflight.needsConfirm && !runConfirmed),
                      onClick: () => runTemplateNow(template),
                    }, busy === `run:${template.id}` ? t('automation.running') : t('automation.runNow')),
                  ),
                  h('p', { className: 'vf-dialog-warning' }, t('automation.runWarning')),
                  runResult && runResult.template?.id === template.id && !(runResult.warnings?.length) ? h('p', { className: 'vf-inline-ok', role: 'status' },
                    t('automation.runDone', { name: templateName(template), count: runResult.created?.length || 0 })) : null,
                ) : null,
              );
            })));

      const scheduleList = schedules === null
        ? h('p', { className: 'vf-section-hint' }, t('automation.loading'))
        : (schedules.length === 0 ? h('p', { className: 'vf-section-hint' }, t('automation.noSchedules'))
          : schedules.map((schedule) => {
              const template = (templates || []).find(item => item.id === schedule.templateId);
              const active = schedule.status === 'active';
              return h('div', { className: 'vf-template-item', key: schedule.id },
                h('div', { className: 'vf-template-head' },
                  h('label', { className: 'vf-dialog-check', title: t('automation.select') },
                    h('input', {
                      type: 'checkbox', checked: selectedScheduleIds.includes(schedule.id),
                      onChange: (event) => setSelectedScheduleIds(previous => event.target.checked
                        ? [...new Set([...previous, schedule.id])] : previous.filter(id => id !== schedule.id)),
                    }),
                    h('span', null, t('automation.select')),
                  ),
                  h('strong', null, schedule.title || templateName(template || { name: schedule.templateId })),
                  h('span', { className: 'vf-chip' }, t(`automation.status.${schedule.status || 'active'}`)),
                ),
                h('p', { className: 'vf-section-hint' },
                  `${template ? templateName(template) : schedule.templateId} · ${t(`automation.kind.${schedule.kind}`)}${schedule.scheduledAt ? ` · ${schedule.status === 'ended' ? t('automation.lastOccurrence', { time: scheduleTime(schedule.scheduledAt) }) : t('automation.next', { time: scheduleTime(schedule.scheduledAt) })}` : ''}`),
                schedule.kind === 'cron' ? h('p', { className: 'vf-section-hint' }, `cron: ${schedule.expression || schedule.cron?.expression || ''}`) : null,
                schedule.kind === 'every' ? h('p', { className: 'vf-section-hint' }, t('automation.everySeconds', { seconds: schedule.everySeconds || 0 })) : null,
                schedule.goal ? h('p', { className: 'vf-section-hint' }, `${t('automation.goal')}: ${clipText(schedule.goal, 180)}`) : null,
                schedule.lastDelivery ? h('p', { className: 'vf-section-hint' }, t('automation.lastDelivery', { time: scheduleTime(schedule.lastDelivery.deliveredAt) })) : null,
                schedule.lastRun
                  ? h('p', {
                      className: schedule.lastRun.status === 'failed' ? 'vf-inline-error' : 'vf-section-hint',
                      role: schedule.lastRun.status === 'failed' ? 'alert' : 'status',
                    }, schedule.lastRun.status === 'running'
                      ? t('automation.lastRunRunning')
                      : schedule.lastRun.status === 'ok'
                        ? t('automation.lastRunOk', { count: schedule.lastRun.created ?? 0, time: scheduleTime(schedule.lastRun.at) })
                        : t('automation.lastRunFailed', { error: schedule.lastRun.error || '—', time: scheduleTime(schedule.lastRun.at) }))
                  : null,
                schedule.lastRun?.status === 'ok' && Array.isArray(schedule.lastRun.warnings) && schedule.lastRun.warnings.length > 0
                  ? h('p', { className: 'vf-section-hint', role: 'status' }, t('automation.lastRunWarn', { warnings: schedule.lastRun.warnings.join('；') }))
                  : null,
                Array.isArray(schedule.runHistory) && schedule.runHistory.length > 0
                  ? h('details', { className: 'vf-run-history' },
                      h('summary', null, t('automation.runHistory', { count: schedule.runHistory.length })),
                      h('ul', null, ...schedule.runHistory.slice(-5).reverse().map((item, index) => h('li', { key: `${item.at}:${index}` },
                        `${scheduleTime(item.at)} · ${t(`automation.runHistoryStatus.${item.status}`)}${item.trigger ? ` · ${t(`automation.runTrigger.${item.trigger}`)}` : ''}${item.created ? ` · ${t('automation.runHistoryCreated', { count: item.created })}` : ''}${item.error ? ` · ${item.error}` : ''}`,
                      ))),
                    )
                  : null,
                h('div', { className: 'vf-form-actions' },
                  h('button', {
                    type: 'button', className: 'vf-btn vf-btn-small', disabled: Boolean(busy) || !scheduleAvailable,
                    onClick: () => loadScheduleForEdit(schedule),
                  }, t('automation.editTask')),
                  h('button', {
                    type: 'button', className: 'vf-btn vf-btn-small', disabled: Boolean(busy) || !scheduleAvailable,
                    onClick: () => actOnSchedule(schedule, 'run_now'),
                  }, busy === `run_now:${schedule.id}` ? t('automation.running') : t('automation.runNow')),
                  h('button', {
                    type: 'button', className: 'vf-btn vf-btn-small', disabled: Boolean(busy) || !scheduleAvailable,
                    onClick: () => runScheduleDirect(schedule),
                    title: t('automation.directRunHint'),
                  }, busy === `run-direct:${schedule.id}` ? t('automation.running') : schedule.lastRun?.status === 'failed' ? t('automation.retryDirect') : t('automation.runDirectNow')),
                  schedule.status !== 'ended' ? h('button', {
                    type: 'button', className: 'vf-btn vf-btn-small', disabled: Boolean(busy) || !scheduleAvailable,
                    onClick: () => actOnSchedule(schedule, active ? 'pause' : 'resume'),
                  }, active ? t('automation.pause') : t('automation.resume')) : null,
                  h('button', {
                    type: 'button', className: 'vf-btn vf-btn-small', disabled: Boolean(busy) || !scheduleAvailable,
                    onClick: () => actOnSchedule(schedule, 'delete'),
                  }, t('automation.deleteSchedule')),
                ),
              );
            }));

      const ruleInputs = timingKind === 'once'
        ? h('label', { className: 'vf-dialog-field' },
            h('span', { className: 'vf-dialog-field-label' }, t('automation.at')),
            h('input', {
              type: 'datetime-local', className: 'vf-input', value: atLocal,
              'aria-label': t('automation.at'), onChange: (event) => setAtLocal(event.target.value),
            }),
            h('span', { className: 'vf-dialog-field-hint' }, t('automation.atHint')),
          )
        : timingKind === 'every'
          ? h('div', { className: 'vf-field-inline' },
              h('label', { className: 'vf-dialog-field' },
                h('span', { className: 'vf-dialog-field-label' }, t('automation.everyValue')),
                h('input', {
                  type: 'number', min: 1, className: 'vf-input', value: everyValue,
                  'aria-label': t('automation.everyValue'), onChange: (event) => setEveryValue(event.target.value),
                }),
              ),
              h('label', { className: 'vf-dialog-field' },
                h('span', { className: 'vf-dialog-field-label' }, t('automation.everyUnit')),
                h('select', { className: 'vf-select', value: everyUnit, onChange: (event) => setEveryUnit(event.target.value) },
                  h('option', { value: 'minute' }, t('automation.unitMinute')),
                  h('option', { value: 'hour' }, t('automation.unitHour')),
                  h('option', { value: 'day' }, t('automation.unitDay')),
                ),
              ),
              h('span', { className: 'vf-dialog-field-hint', style: { width: '100%' } }, t('automation.everyHint')),
            )
          : timingKind === 'daily'
            ? h('label', { className: 'vf-dialog-field' },
                h('span', { className: 'vf-dialog-field-label' }, t('automation.daily')),
                h('input', {
                  type: 'time', className: 'vf-input', value: dailyTime,
                  'aria-label': t('automation.daily'), onChange: (event) => setDailyTime(event.target.value),
                }),
                h('span', { className: 'vf-dialog-field-hint' }, t('automation.dailyHint')),
              )
            : timingKind === 'cron'
              ? h('label', { className: 'vf-dialog-field' },
                  h('span', { className: 'vf-dialog-field-label' }, t('automation.cron')),
                  h('input', {
                    type: 'text', className: 'vf-input', value: cronExpr, maxLength: 200,
                    'aria-label': t('automation.cron'), onChange: (event) => setCronExpr(event.target.value),
                  }),
                  h('span', { className: 'vf-dialog-field-hint' }, t('automation.cronHint')),
                )
              : h('p', { className: 'vf-section-hint' }, t('automation.keepTimingHint'));

      if (templateEditor) {
        return h(TemplateEditorDialog, {
          key: templateEditor.id,
          template: templateEditor,
          rootId,
          t,
          lang,
          onClose: () => setTemplateEditor(null),
          onSaved: (value) => {
            setTemplates(Array.isArray(value?.templates) ? value.templates : templates);
            setRunTemplateId(value?.template?.id || runTemplateId);
            setScheduleTemplateId(value?.template?.id || scheduleTemplateId);
            setTemplateEditor(null);
            setFailed(false);
            setMessage(t('automation.templateUpdated', { name: value?.template?.name || '' }));
          },
        });
      }
      return h('div', {
        className: 'vf-modal-layer', role: 'presentation', ref: layerRef,
        onMouseDown: (event) => { if (event.target === event.currentTarget && !busy) onClose(); },
      },
      h('div', {
        className: 'vf-dialog vf-automation-dialog', role: 'dialog', 'aria-modal': 'true', ref: dialogRef, tabIndex: -1,
        'aria-label': t('automation.title'),
      },
      h('h2', { className: 'vf-dialog-title' }, t('automation.title')),
      h('p', { className: 'vf-dialog-sub' }, t('automation.subtitle', { root: graph.rootTitle || rootId })),
      h('div', { className: 'vf-auto-tabs', role: 'tablist' },
        h('button', {
          type: 'button', role: 'tab', 'aria-selected': tab === 'templates',
          className: `vf-btn vf-btn-small${tab === 'templates' ? ' vf-btn-accent' : ''}`,
          onClick: () => { setTab('templates'); setMessage(null); setFailed(false); },
        }, t('automation.templatesTab')),
        h('button', {
          type: 'button', role: 'tab', 'aria-selected': tab === 'schedules',
          className: `vf-btn vf-btn-small${tab === 'schedules' ? ' vf-btn-accent' : ''}`,
          onClick: () => { setTab('schedules'); setMessage(null); setFailed(false); },
        }, t('automation.schedulesTab', { count: schedules?.length || 0 })),
      ),
      statusBanner,
      tab === 'templates'
        ? h('div', { className: 'vf-auto-panel' },
            h('div', { className: 'vf-form-actions' },
              h('button', {
                type: 'button', className: 'vf-btn vf-btn-small', disabled: Boolean(busy),
                onClick: () => { setSaveOpen(value => !value); setMessage(null); setFailed(false); },
              }, saveOpen ? t('automation.saveClose') : t('automation.saveCurrent')),
              h('button', {
                type: 'button', className: 'vf-btn vf-btn-small', disabled: Boolean(busy),
                onClick: () => { setImportOpen(value => !value); setMessage(null); setFailed(false); },
              }, importOpen ? t('automation.importClose') : t('automation.importOpen')),
              h('button', {
                type: 'button', className: 'vf-btn vf-btn-small',
                disabled: Boolean(busy) || !Array.isArray(templates) || templates.length === 0,
                onClick: downloadAllTemplates,
              }, t('automation.exportAll')),
            ),
            saveOpen ? h('div', { className: 'vf-template-runform' },
              h('label', { className: 'vf-dialog-field' },
                h('span', { className: 'vf-dialog-field-label' }, t('automation.templateName')),
                h('input', {
                  type: 'text', className: 'vf-input', value: saveName, maxLength: 100,
                  placeholder: t('automation.templateNamePlaceholder'),
                  'aria-label': t('automation.templateName'),
                  onChange: (event) => setSaveName(event.target.value),
                }),
              ),
              h('label', { className: 'vf-dialog-field' },
                h('span', { className: 'vf-dialog-field-label' }, t('automation.templateDescription')),
                h('input', {
                  type: 'text', className: 'vf-input', value: saveDesc, maxLength: 600,
                  'aria-label': t('automation.templateDescription'),
                  onChange: (event) => setSaveDesc(event.target.value),
                }),
              ),
              h('p', { className: 'vf-section-hint' }, t('automation.saveSummary', {
                agents: (graph?.nodes || []).filter(node => node.id !== rootId && !node.external).length,
                external: (graph?.nodes || []).filter(node => node.id !== rootId && node.external).length,
              })),
              h('div', { className: 'vf-form-actions' },
                h('button', { type: 'button', className: 'vf-btn vf-btn-accent', disabled: Boolean(busy), onClick: saveCurrentTemplate },
                  busy === 'save' ? t('automation.saving') : t('automation.saveTemplate')),
              ),
              h('p', { className: 'vf-section-hint' }, t('automation.saveHint')),
            ) : null,
            importOpen ? h('div', { className: 'vf-template-runform' },
              h('p', { className: 'vf-section-hint' }, t('automation.importHint')),
              h('textarea', {
                className: 'vf-textarea', rows: 5, value: importText, maxLength: 200000,
                placeholder: t('automation.importPlaceholder'), 'aria-label': t('automation.importPlaceholder'),
                onChange: (event) => setImportText(event.target.value),
              }),
              h('label', { className: 'vf-btn vf-btn-small', style: { alignSelf: 'flex-start', cursor: 'pointer' } },
                t('automation.importFile'),
                h('input', {
                  type: 'file', accept: 'application/json,.json', style: { display: 'none' },
                  onChange: async (event) => {
                    const file = event.target.files?.[0];
                    event.target.value = '';
                    if (!file) return;
                    try {
                      setImportText(await file.text());
                      setMessage(null);
                      setFailed(false);
                    } catch (readError) {
                      setFailed(true);
                      setMessage(t('automation.error', { message: errorText(readError) }));
                    }
                  },
                }),
              ),
              h('div', { className: 'vf-form-actions' },
                h('button', {
                  type: 'button', className: 'vf-btn vf-btn-accent', disabled: Boolean(busy) || !importText.trim(),
                  onClick: importTemplatesText,
                }, busy === 'import-templates' ? t('automation.importing') : t('automation.importButton')),
              ),
            ) : null,
            templates && templates.length > 0 ? h('div', { className: 'vf-template-toolbar' },
              h('input', {
                type: 'search', className: 'vf-input', value: templateQuery,
                placeholder: t('automation.searchPlaceholder'), 'aria-label': t('automation.searchPlaceholder'),
                onChange: (event) => setTemplateQuery(event.target.value),
              }),
              h('div', { className: 'vf-template-filter', role: 'group' },
                ...[['all', 'filterAll'], ['builtin', 'filterBuiltin'], ['mine', 'filterMine']].map(([value, labelKey]) => h('button', {
                  key: value, type: 'button', 'aria-pressed': templateFilter === value,
                  className: `vf-btn vf-btn-small${templateFilter === value ? ' vf-btn-accent' : ''}`,
                  onClick: () => setTemplateFilter(value),
                }, t(`automation.${labelKey}`))),
              ),
            ) : null,
            templateList,
            dagRunsPanel,
          )
        : h('div', { className: 'vf-auto-panel' },
            !scheduleAvailable ? h('p', { className: 'vf-section-hint' }, t('automation.scheduleUnavailable')) : null,
            h('div', { className: 'vf-form-actions' },
              h('button', {
                type: 'button', className: 'vf-btn vf-btn-small', disabled: Boolean(busy),
                onClick: async () => {
                  try {
                    await refreshSchedules();
                    setMessage(null);
                    setFailed(false);
                  } catch (refreshError) {
                    setFailed(true);
                    setMessage(t('automation.error', { message: errorText(refreshError) }));
                  }
                },
              }, t('action.refresh')),
            ),
            h('div', { className: 'vf-form-actions' },
              h('label', { className: 'vf-dialog-check' },
                h('input', {
                  type: 'checkbox', checked: Boolean(schedules?.length) && selectedScheduleCount === schedules.length,
                  disabled: Boolean(busy) || !schedules?.length,
                  onChange: (event) => setSelectedScheduleIds(event.target.checked ? (schedules || []).map(schedule => schedule.id) : []),
                }),
                h('span', null, t('automation.selectAll')),
              ),
              h('button', { type: 'button', className: 'vf-btn vf-btn-small', disabled: Boolean(busy) || !selectedScheduleCount || !scheduleAvailable, onClick: () => batchScheduleAction('pause') }, t('automation.batchPause')),
              h('button', { type: 'button', className: 'vf-btn vf-btn-small', disabled: Boolean(busy) || !selectedScheduleCount || !scheduleAvailable, onClick: () => batchScheduleAction('resume') }, t('automation.batchResume')),
              h('button', { type: 'button', className: 'vf-btn vf-btn-small', disabled: Boolean(busy) || !selectedScheduleCount || !scheduleAvailable, onClick: () => batchScheduleAction('run_direct') }, t('automation.batchRunDirect')),
              h('button', { type: 'button', className: 'vf-btn vf-btn-small', disabled: Boolean(busy) || !selectedScheduleCount || !scheduleAvailable, onClick: () => batchScheduleAction('delete') }, t('automation.batchDelete')),
            ),
            h('h3', { className: 'vf-section-title' }, editingScheduleId ? t('automation.editTitle') : t('automation.createTitle')),
            h('p', { className: 'vf-section-hint' }, editingScheduleId ? t('automation.editHint') : t('automation.createHint')),
            h('div', { className: 'vf-template-runform' },
              h('label', { className: 'vf-dialog-field' },
                h('span', { className: 'vf-dialog-field-label' }, t('automation.template')),
                h('select', {
                  className: 'vf-select', value: scheduleTemplateId, 'aria-label': t('automation.template'),
                  onChange: (event) => { setScheduleTemplateId(event.target.value); setScheduleVariables({}); setSchedulePreview(null); },
                }, (templates || []).map(template => h('option', { key: template.id, value: template.id }, templateName(template)))),
              ),
              scheduleTemplate && templateNeedsGoal(scheduleTemplate)
                ? h('label', { className: 'vf-dialog-field' },
                    h('span', { className: 'vf-dialog-field-label' }, t('automation.goal')),
                    h('textarea', {
                      className: 'vf-textarea', rows: 2, value: scheduleGoal, maxLength: 4000,
                      placeholder: t('automation.goalPlaceholder'), 'aria-label': t('automation.goal'),
                      onChange: (event) => setScheduleGoal(event.target.value),
                    }),
                  )
                : scheduleTemplate ? h('p', { className: 'vf-section-hint' }, t('automation.goalUnused', { goal: '{goal}' })) : null,
              ...((scheduleTemplate?.variables || []).map(name => h('label', { className: 'vf-dialog-field', key: `schedule-var:${name}` },
                h('span', { className: 'vf-dialog-field-label' }, `{${name}}`),
                h('input', {
                  type: 'text', className: 'vf-input', value: scheduleVariables[name] || '', maxLength: 4000,
                  'aria-label': `{${name}}`,
                  onChange: (event) => setScheduleVariables(previous => ({ ...previous, [name]: event.target.value })),
                }),
              ))),
              h('label', { className: 'vf-dialog-field' },
                h('span', { className: 'vf-dialog-field-label' }, t('automation.scheduleTitle')),
                h('input', {
                  type: 'text', className: 'vf-input', value: scheduleTitle, maxLength: 100,
                  placeholder: t('automation.scheduleTitlePlaceholder'),
                  'aria-label': t('automation.scheduleTitle'),
                  onChange: (event) => setScheduleTitle(event.target.value),
                }),
              ),
              editingScheduleId
                ? h('p', { className: 'vf-section-hint' }, t('automation.editTargetHint'))
                : null,
              h('div', { className: 'vf-field-inline' },
                h('label', { className: 'vf-dialog-field' },
                  h('span', { className: 'vf-dialog-field-label' }, t('automation.target')),
                  h('select', {
                    className: 'vf-select', value: targetKind,
                    onChange: (event) => { setTargetKind(event.target.value); setTargetDirty(true); },
                  },
                    h('option', { value: 'session' }, t('automation.targetSession')),
                    h('option', { value: 'new_once' }, t('automation.targetNewOnce')),
                    h('option', { value: 'new' }, t('automation.targetNew')),
                  ),
                ),
                targetKind !== 'session' ? h('label', { className: 'vf-dialog-field' },
                  h('span', { className: 'vf-dialog-field-label' }, t('automation.targetDirectory')),
                  h('select', {
                    className: 'vf-select', value: targetCwd,
                    onChange: (event) => { setTargetCwd(event.target.value); setTargetDirty(true); },
                  },
                    h('option', { value: '' }, t('automation.targetDefaultDir')),
                    workspaces.map(workspace => h('option', { key: workspace.id, value: workspace.path }, `${workspace.title} · ${workspace.path}`)),
                  ),
                ) : null,
              ),
              h('label', { className: 'vf-dialog-field' },
                h('span', { className: 'vf-dialog-field-label' }, t('automation.timing')),
                h('select', { className: 'vf-select', value: timingKind, onChange: (event) => setTimingKind(event.target.value) },
                  h('option', { value: 'once' }, t('automation.once')),
                  h('option', { value: 'every' }, t('automation.every')),
                  h('option', { value: 'daily' }, t('automation.dailyMode')),
                  h('option', { value: 'cron' }, t('automation.cronMode')),
                  editingScheduleId ? h('option', { value: 'keep' }, t('automation.keepTiming')) : null,
                ),
              ),
              (timingKind === 'daily' || timingKind === 'cron')
                ? h('label', { className: 'vf-dialog-field' },
                    h('span', { className: 'vf-dialog-field-label' }, t('automation.timeZone')),
                    h('select', {
                      className: 'vf-select', value: scheduleTimeZone || localZone(),
                      'aria-label': t('automation.timeZone'),
                      onChange: (event) => setScheduleTimeZone(event.target.value),
                    }, zoneOptions.map(zone => h('option', { key: zone, value: zone }, zone))),
                    h('span', { className: 'vf-dialog-field-hint' }, t('automation.timeZoneHint')),
                  )
                : null,
              ruleInputs,
              h('div', { className: 'vf-form-actions' },
                h('button', {
                  type: 'button', className: 'vf-btn vf-btn-small', disabled: Boolean(busy),
                  onClick: previewNextRun,
                }, t('automation.previewButton')),
                h('button', {
                  type: 'button', className: 'vf-btn vf-btn-small', disabled: Boolean(busy),
                  onClick: previewFutureRuns,
                }, t('automation.previewFive')),
                schedulePreview ? h('span', { className: 'vf-section-hint', role: 'status', style: { whiteSpace: 'pre-wrap' } }, schedulePreview) : null,
              ),
              editingScheduleId && editingSchedule && editingSchedule.status !== 'active'
                ? h('label', { className: 'vf-dialog-check' },
                    h('input', {
                      type: 'checkbox', checked: scheduleActivate,
                      onChange: (event) => setScheduleActivate(event.target.checked),
                    }),
                    h('span', null, t('automation.activateOnSave')),
                  )
                : null,
              h('p', { className: 'vf-dialog-warning' }, t('automation.scheduleWarning')),
              h('div', { className: 'vf-form-actions' },
                editingScheduleId ? h('button', {
                  type: 'button', className: 'vf-btn vf-btn-small', disabled: Boolean(busy),
                  onClick: () => { resetScheduleForm(); setMessage(null); setFailed(false); },
                }, t('automation.cancelEdit')) : null,
                h('button', {
                  type: 'button', className: 'vf-btn vf-btn-accent', disabled: Boolean(busy) || !scheduleAvailable,
                  onClick: saveSchedule,
                }, busy === 'save-schedule'
                  ? t(editingScheduleId ? 'automation.saving' : 'automation.creating')
                  : t(editingScheduleId ? 'automation.saveEdit' : 'automation.createSchedule')),
              ),
            ),
            scheduleList,
          ),
      h('div', { className: 'vf-dialog-actions' },
        h('button', { type: 'button', className: 'vf-btn', disabled: Boolean(busy), onClick: onClose }, t('action.close')),
      )));
    }

    function WorkspaceDialog({ t, lang, ctx, onClose, onCreated }) {
      const [path, setPath] = useState('');
      const [title, setTitle] = useState('');
      const [createDirectory, setCreateDirectory] = useState(true);
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState(null);
      const layerRef = useRef(null);
      const dialogRef = useRef(null);
      const pathRef = useRef(null);
      const busyRef = useRef(false);
      const onCloseRef = useRef(onClose);
      busyRef.current = busy;
      onCloseRef.current = onClose;
      const canPick = typeof ctx?.get?.('uiWorkspace')?.pickDirectory === 'function';

      useEffect(() => {
        const layer = layerRef.current;
        const panel = dialogRef.current;
        if (!layer || !panel) return undefined;
        const rootEl = layer.parentElement;
        const previousFocus = typeof document !== 'undefined' ? document.activeElement : null;
        const inerted = [];
        if (rootEl) {
          for (const child of Array.from(rootEl.children)) {
            if (child === layer) continue;
            if (child.hasAttribute?.('inert')) continue;
            if ('inert' in child) { inerted.push({ el: child, inert: child.inert }); child.inert = true; }
            else { inerted.push({ el: child, aria: child.getAttribute('aria-hidden') }); child.setAttribute('aria-hidden', 'true'); }
          }
        }
        try { pathRef.current?.focus?.(); } catch { /* focus is best-effort */ }
        const selector = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';
        const onKeyDown = (event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            if (!busyRef.current) onCloseRef.current?.();
            return;
          }
          if (event.key !== 'Tab') return;
          const items = Array.from(panel.querySelectorAll(selector)).filter(element => !element.disabled && element.getClientRects().length > 0);
          if (items.length === 0) { event.preventDefault(); panel.focus(); return; }
          const first = items[0];
          const last = items[items.length - 1];
          const active = document.activeElement;
          const contains = panel.contains(active);
          if (event.shiftKey) {
            if (!contains || active === first) { event.preventDefault(); last.focus(); }
          } else if (!contains || active === last) { event.preventDefault(); first.focus(); }
        };
        document.addEventListener('keydown', onKeyDown);
        return () => {
          document.removeEventListener('keydown', onKeyDown);
          for (const entry of inerted) {
            try {
              if (Object.hasOwn(entry, 'inert')) entry.el.inert = entry.inert;
              else if (entry.aria === null) entry.el.removeAttribute('aria-hidden');
              else entry.el.setAttribute('aria-hidden', entry.aria);
            } catch { /* restore is best-effort */ }
          }
          if (previousFocus && previousFocus.isConnected !== false && typeof previousFocus.focus === 'function') {
            try { previousFocus.focus(); } catch { /* focus is best-effort */ }
          }
        };
      }, []);

      const chooseDirectory = async () => {
        try {
          const picked = await ctx.get('uiWorkspace').pickDirectory();
          const pickedPath = typeof picked === 'string' ? picked : picked?.path;
          if (pickedPath) { setPath(pickedPath); setError(null); }
        } catch (pickError) {
          setError(errorText(pickError));
        }
      };

      const submit = async () => {
        if (busy) return;
        const pathValue = path.trim();
        if (!pathValue) { setError(t('workspace.pathRequired')); return; }
        setBusy(true);
        setError(null);
        try {
          const value = await callRpc('create_workspace', {
            path: pathValue,
            ...(title.trim() ? { title: title.trim() } : {}),
            createDirectory,
          });
          try {
            const clientWorkspaces = ctx?.get?.('workspaces');
            if (clientWorkspaces && typeof clientWorkspaces.create === 'function') {
              await clientWorkspaces.create({ path: value.workspace.path });
            }
          } catch { /* The Host registry is authoritative; the DSH sidebar may refresh later. */ }
          onCreated(value);
        } catch (submitError) {
          setError(errorText(submitError));
        } finally {
          setBusy(false);
        }
      };

      return h('div', {
        className: 'vf-modal-layer', role: 'presentation', ref: layerRef,
        onMouseDown: (event) => { if (event.target === event.currentTarget && !busy) onClose(); },
      },
      h('div', {
        className: 'vf-dialog', role: 'dialog', 'aria-modal': 'true', ref: dialogRef, tabIndex: -1,
        'aria-label': t('workspace.dialogTitle'),
      },
      h('h2', { className: 'vf-dialog-title' }, t('workspace.dialogTitle')),
      h('p', { className: 'vf-dialog-sub' }, t('workspace.dialogSub')),
      h('label', { className: 'vf-dialog-field' },
        h('span', { className: 'vf-dialog-field-label' }, t('workspace.path')),
        h('input', {
          ref: pathRef, type: 'text', className: 'vf-input', value: path, maxLength: 2048,
          placeholder: t('workspace.pathPlaceholder'), 'aria-label': t('workspace.path'),
          onChange: (event) => { setPath(event.target.value); setError(null); },
        }),
        h('span', { className: 'vf-dialog-field-hint' }, t('workspace.pathHint')),
      ),
      canPick ? h('div', { className: 'vf-form-actions', style: { marginTop: '-4px' } },
        h('button', { type: 'button', className: 'vf-btn vf-btn-small', disabled: busy, onClick: chooseDirectory }, t('workspace.pickDirectory')),
      ) : null,
      h('label', { className: 'vf-dialog-field' },
        h('span', { className: 'vf-dialog-field-label' }, t('workspace.title')),
        h('input', {
          type: 'text', className: 'vf-input', value: title, maxLength: 100,
          placeholder: t('workspace.titlePlaceholder'), 'aria-label': t('workspace.title'),
          onChange: (event) => { setTitle(event.target.value); setError(null); },
        }),
      ),
      h('label', { className: 'vf-dialog-check' },
        h('input', {
          type: 'checkbox', checked: createDirectory,
          onChange: (event) => { setCreateDirectory(event.target.checked); setError(null); },
        }),
        h('span', null, t('workspace.createDirectory')),
      ),
      h('p', { className: 'vf-dialog-warning' }, t('workspace.warning')),
      error ? h('p', { className: 'vf-inline-error', role: 'alert' }, error) : null,
      h('div', { className: 'vf-dialog-actions' },
        h('button', { type: 'button', className: 'vf-btn', disabled: busy, onClick: onClose }, t('createDialog.cancel')),
        h('button', { type: 'button', className: 'vf-btn vf-btn-accent', disabled: busy, onClick: submit },
          busy ? t('workspace.creating') : t('workspace.create')),
      )));
    }

    function CreateAgentDialog({ dialog, graph, lang, t, onClose, onCreated }) {
      const parent = (graph.nodes || []).find(node => node.id === dialog.parentId) || null;
      const [task, setTask] = useState(typeof dialog.initialTask === 'string' ? dialog.initialTask : '');
      const [countText, setCountText] = useState(String(dialog.initialCount || 1));
      const [name, setName] = useState('');
      const [providerId, setProviderId] = useState(dialog.initialModel?.provider || '');
      const [modelId, setModelId] = useState(dialog.initialModel?.model || '');
      const [models, setModels] = useState(null);
      const [modelError, setModelError] = useState(null);
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState(null);
      const layerRef = useRef(null);
      const dialogRef = useRef(null);
      const taskRef = useRef(null);
      const onCloseRef = useRef(onClose);
      const busyRef = useRef(false);
      onCloseRef.current = onClose;
      busyRef.current = busy;

      useEffect(() => {
        let alive = true;
        fetchModels(false).then((value) => { if (alive) { setModels(value); setModelError(null); } })
          .catch((loadError) => { if (alive) setModelError(errorText(loadError)); });
        return () => { alive = false; };
      }, []);

      useEffect(() => {
        const layer = layerRef.current;
        const panel = dialogRef.current;
        if (!layer || !panel) return undefined;
        const rootEl = layer.parentElement;
        const previousFocus = typeof document !== 'undefined' ? document.activeElement : null;
        const inerted = [];
        if (rootEl) {
          for (const child of Array.from(rootEl.children)) {
            if (child === layer) continue;
            if (child.hasAttribute?.('inert')) continue;
            if ('inert' in child) { inerted.push({ el: child, inert: child.inert }); child.inert = true; }
            else { inerted.push({ el: child, aria: child.getAttribute('aria-hidden') }); child.setAttribute('aria-hidden', 'true'); }
          }
        }
        try { taskRef.current?.focus?.(); } catch { /* focus is best-effort */ }
        const selector = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';
        const onKeyDown = (event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            if (!busyRef.current) onCloseRef.current?.();
            return;
          }
          if (event.key !== 'Tab') return;
          const items = Array.from(panel.querySelectorAll(selector))
            .filter(element => !element.disabled && element.getClientRects().length > 0);
          if (items.length === 0) { event.preventDefault(); panel.focus(); return; }
          const first = items[0];
          const last = items[items.length - 1];
          const active = document.activeElement;
          const contains = panel.contains(active);
          if (event.shiftKey) {
            if (!contains || active === first) { event.preventDefault(); last.focus(); }
          } else if (!contains || active === last) { event.preventDefault(); first.focus(); }
        };
        document.addEventListener('keydown', onKeyDown);
        return () => {
          document.removeEventListener('keydown', onKeyDown);
          for (const entry of inerted) {
            try {
              if (Object.hasOwn(entry, 'inert')) entry.el.inert = entry.inert;
              else if (entry.aria === null) entry.el.removeAttribute('aria-hidden');
              else entry.el.setAttribute('aria-hidden', entry.aria);
            } catch { /* restore is best-effort */ }
          }
          if (previousFocus && previousFocus.isConnected !== false && typeof previousFocus.focus === 'function') {
            try { previousFocus.focus(); } catch { /* focus is best-effort */ }
          }
        };
      }, []);

      if (!parent) return null;
      const currentCount = typeof parent.childCount === 'number' ? parent.childCount : 0;
      const limit = typeof parent.childLimit === 'number' ? parent.childLimit : null;
      const remaining = limit !== null ? Math.max(0, limit - currentCount) : null;
      const maxCount = remaining !== null ? Math.min(10, remaining) : 10;
      const count = Number(countText);
      const validCount = Number.isInteger(count) && count >= 1 && count <= 10 ? count : 1;
      const providers = Array.isArray(models?.providers) ? models.providers : [];
      const available = providers.filter(provider => Array.isArray(provider.models) && provider.models.length > 0);
      const selectedProvider = available.find(provider => provider.id === providerId) || null;
      const selectedModelId = selectedProvider && selectedProvider.models.some(model => model.id === modelId)
        ? modelId : (selectedProvider?.models?.[0]?.id || '');

      const submit = async () => {
        if (busy) return;
        const taskValue = task.trim();
        if (!taskValue) { setError(t('createDialog.taskRequired')); return; }
        if (!Number.isInteger(count) || count < 1 || count > 10) { setError(t('createDialog.countInvalid')); return; }
        if (remaining !== null && count > remaining) {
          setError(t('createDialog.limit', { current: currentCount, limit, count }));
          return;
        }
        const nameValue = count === 1 ? name.trim() : '';
        if (nameValue && (!/^[a-z][a-z0-9-]{0,31}$/.test(nameValue) || nameValue === 'lead')) {
          setError(t('createDialog.nameInvalid')); return;
        }
        if (providerId && !selectedModelId) {
          setError(t('settings.model.unavailable')); return;
        }
        setBusy(true);
        setError(null);
        try {
          const payload = {
            rootId: graph.rootId, parentId: parent.id, count, task: taskValue,
            ...(nameValue ? { name: nameValue } : {}),
            ...(selectedProvider ? { model: { provider: selectedProvider.id, model: selectedModelId } } : {}),
          };
          const value = await callRpc('create_agent', payload);
          onCreated(value, {
            task: taskValue,
            model: selectedProvider ? { provider: selectedProvider.id, model: selectedModelId } : null,
          });
        } catch (submitError) {
          setError(errorText(submitError));
        } finally {
          setBusy(false);
        }
      };

      const modal = h('div', {
        className: 'vf-modal-layer', role: 'presentation', ref: layerRef,
        onMouseDown: (event) => { if (event.target === event.currentTarget && !busy) onClose(); },
      },
      h('div', {
        className: 'vf-dialog', role: 'dialog', 'aria-modal': 'true', ref: dialogRef, tabIndex: -1,
        'aria-label': t('createDialog.title'),
      },
      h('h2', { className: 'vf-dialog-title' }, t('createDialog.title')),
      h('p', { className: 'vf-dialog-sub' }, t('createDialog.subtitle', { name: parent.name, path: parent.fullName || parent.name })),
      h('label', { className: 'vf-dialog-field' },
        h('span', { className: 'vf-dialog-field-label' }, t('createDialog.task')),
        h('textarea', {
          ref: taskRef, className: 'vf-textarea', rows: 4, maxLength: 16000,
          placeholder: t('createDialog.taskPlaceholder'), value: task,
          'aria-label': t('createDialog.task'),
          onChange: (event) => { setTask(event.target.value); setError(null); },
        }),
        h('span', { className: 'vf-dialog-field-hint' }, t('createDialog.taskHint')),
      ),
      h('div', { className: 'vf-dialog-field-row' },
        h('label', { className: 'vf-dialog-field', style: { flex: '0 0 118px' } },
          h('span', { className: 'vf-dialog-field-label' }, t('createDialog.count')),
          h('input', {
            type: 'number', className: 'vf-input', min: 1, max: Math.max(1, maxCount), step: 1,
            value: countText, 'aria-label': t('createDialog.count'),
            onChange: (event) => { setCountText(event.target.value); setError(null); },
          }),
          h('span', { className: 'vf-dialog-field-hint' }, t('createDialog.countHint')),
        ),
        validCount === 1 ? h('label', { className: 'vf-dialog-field', style: { flex: '1 1 190px' } },
          h('span', { className: 'vf-dialog-field-label' }, t('createDialog.name')),
          h('input', {
            type: 'text', className: 'vf-input', maxLength: 32, placeholder: t('createDialog.namePlaceholder'),
            'aria-label': t('createDialog.name'), value: name,
            onChange: (event) => { setName(event.target.value); setError(null); },
          }),
          h('span', { className: 'vf-dialog-field-hint' }, t('createDialog.nameHint')),
        ) : null,
      ),
      h('div', { className: 'vf-dialog-field' },
        h('span', { className: 'vf-dialog-field-label' }, t('createDialog.model')),
        !models && !modelError ? h('span', { className: 'vf-dialog-field-hint' }, t('settings.model.loading')) : null,
        modelError || (models && available.length === 0)
          ? h('span', { className: 'vf-dialog-field-hint' }, t('createDialog.noProviders')) : null,
        available.length > 0 ? h(React.Fragment, null,
          h('select', {
            className: 'vf-select', 'aria-label': t('createDialog.model'), value: providerId,
            onChange: (event) => {
              setProviderId(event.target.value); setError(null);
              const provider = available.find(candidate => candidate.id === event.target.value);
              setModelId(provider?.models?.[0]?.id || '');
            },
          },
          h('option', { value: '' }, t('createDialog.modelInherit')),
          available.map(provider => h('option', { key: provider.id, value: provider.id }, provider.name || provider.id))),
          selectedProvider ? h('select', {
            className: 'vf-select', style: { marginTop: '6px' }, 'aria-label': t('settings.model.model'), value: selectedModelId,
            onChange: (event) => { setModelId(event.target.value); setError(null); },
          }, selectedProvider.models.map(model => h('option', { key: model.id, value: model.id },
            model.name && model.name !== model.id ? `${model.name} (${model.id})` : model.id))) : null,
        ) : null,
      ),
      h('p', { className: 'vf-dialog-warning' }, t('createDialog.warning')),
      error ? h('p', { className: 'vf-inline-error', role: 'alert' }, error) : null,
      h('div', { className: 'vf-dialog-actions' },
        h('button', { type: 'button', className: 'vf-btn', disabled: busy, onClick: onClose }, t('createDialog.cancel')),
        h('button', { type: 'button', className: 'vf-btn vf-btn-accent', disabled: busy, onClick: submit },
          busy ? t('createDialog.submitting') : t('createDialog.submit')),
      )));
      return modal;
    }

    function Drawer({ node, graph, lang, t, onClose, onMutated, onOpenSession, onRequestCreate, initialTab = 'settings' }) {
      const [tab, setTab] = useState(initialTab === 'progress' ? 'progress' : 'settings');
      const [transcript, setTranscript] = useState(null);
      const [transcriptLoading, setTranscriptLoading] = useState(!node.external);
      const [transcriptError, setTranscriptError] = useState(null);
      const [transcriptReload, setTranscriptReload] = useState(0);
      const [confirmDiscard, setConfirmDiscard] = useState(false);
      const [syncState, setSyncState] = useState(null);
      const closeRef = useRef(null);
      const drawerRef = useRef(null);
      const keepEditingRef = useRef(null);
      const dirtyRef = useRef(new Set());
      const confirmDiscardRef = useRef(false);
      confirmDiscardRef.current = confirmDiscard;
      const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, '');
      const tabIds = {
        progress: `vf-tab-progress-${uid}`,
        settings: `vf-tab-settings-${uid}`,
        progressPanel: `vf-panel-progress-${uid}`,
        settingsPanel: `vf-panel-settings-${uid}`,
      };
      const markDirty = useCallback((key, value) => {
        if (value) dirtyRef.current.add(key);
        else dirtyRef.current.delete(key);
      }, []);
      const requestClose = useCallback(() => {
        if (dirtyRef.current.size > 0) setConfirmDiscard(true);
        else onClose();
      }, [onClose]);
      const keepEditing = useCallback(() => {
        setConfirmDiscard(false);
        try { closeRef.current?.focus?.(); } catch { /* focus is best-effort */ }
      }, []);
      const queueInstructionUpdate = useCallback(() => {
        setSyncState({ status: 'queued' });
        queueInstructionSync(graph.rootId, node.id, (updatedGraph, error) => {
          if (updatedGraph) onMutated?.(updatedGraph);
          if (error) setSyncState({ status: 'error', message: errorText(error) });
          else setSyncState({ status: 'done' });
        });
      }, [graph.rootId, node.id, onMutated]);

      // Modal focus contract: inert the blueprint behind the drawer, trap Tab,
      // close on Escape, and restore focus to the opening card on unmount.
      useEffect(() => {
        const drawer = drawerRef.current;
        if (!drawer) return undefined;
        const layer = drawer.parentElement;
        const rootEl = layer?.parentElement;
        const previousFocus = typeof document !== 'undefined' ? document.activeElement : null;
        const inerted = [];
        if (rootEl) {
          for (const child of Array.from(rootEl.children)) {
            if (child === layer) continue;
            if (child.hasAttribute?.('inert')) continue;
            if ('inert' in child) {
              inerted.push({ el: child, inert: child.inert });
              child.inert = true;
            } else {
              inerted.push({ el: child, aria: child.getAttribute('aria-hidden') });
              child.setAttribute('aria-hidden', 'true');
            }
          }
        }
        try { closeRef.current?.focus?.(); } catch { /* focus is best-effort */ }
        const focusableSelector = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';
        const onKeyDown = (event) => {
          // A nested creation dialog owns focus and keyboard handling while it
          // is open (for example when creating a child from this drawer).
          if (document.querySelector('.vf-modal-layer')) return;
          if (event.key === 'Escape') {
            event.preventDefault();
            if (confirmDiscardRef.current) {
              setConfirmDiscard(false);
              try { closeRef.current?.focus?.(); } catch { /* focus is best-effort */ }
            } else requestClose();
            return;
          }
          if (event.key !== 'Tab') return;
          const items = Array.from(drawer.querySelectorAll(focusableSelector))
            .filter(element => !element.disabled && element.getAttribute('aria-hidden') !== 'true' && element.getClientRects().length > 0);
          if (items.length === 0) {
            event.preventDefault();
            try { drawer.focus?.(); } catch { /* focus is best-effort */ }
            return;
          }
          const first = items[0];
          const last = items[items.length - 1];
          const active = document.activeElement;
          const contains = drawer.contains(active);
          if (event.shiftKey) {
            if (!contains || active === first) {
              event.preventDefault();
              last.focus();
            }
          } else if (!contains || active === last) {
            event.preventDefault();
            first.focus();
          }
        };
        document.addEventListener('keydown', onKeyDown);
        return () => {
          document.removeEventListener('keydown', onKeyDown);
          for (const entry of inerted) {
            try {
              if (Object.hasOwn(entry, 'inert')) entry.el.inert = entry.inert;
              else if (entry.aria === null) entry.el.removeAttribute('aria-hidden');
              else entry.el.setAttribute('aria-hidden', entry.aria);
            } catch { /* restore is best-effort */ }
          }
          if (previousFocus && previousFocus.isConnected !== false && typeof previousFocus.focus === 'function') {
            try { previousFocus.focus(); } catch { /* focus is best-effort */ }
          }
        };
      }, [onClose, requestClose]);

      useEffect(() => {
        if (!confirmDiscard) return;
        try { keepEditingRef.current?.focus?.(); } catch { /* focus is best-effort */ }
      }, [confirmDiscard]);

      useEffect(() => {
        setTab(initialTab === 'progress' ? 'progress' : 'settings');
        setTranscript(null);
        setTranscriptError(null);
        setTranscriptLoading(!node.external);
        setTranscriptReload(0);
        setConfirmDiscard(false);
        setSyncState(null);
        dirtyRef.current.clear();
      }, [node.id]);

      // Only refetch when this Agent's transcript-bearing counters move, not on
      // every graph poll (graph.generatedAt changes each time).
      useEffect(() => {
        if (tab !== 'progress' || node.external) return undefined;
        let alive = true;
        const controller = new AbortController();
        if (!transcript) setTranscriptLoading(true);
        callRpc('transcript', { rootId: graph.rootId, nodeId: node.id }, controller.signal)
          .then((value) => {
            if (!alive) return;
            setTranscript(value);
            setTranscriptError(null);
          })
          .catch((loadError) => {
            if (!alive || loadError?.name === 'AbortError') return;
            setTranscriptError(errorText(loadError));
          })
          .finally(() => { if (alive) setTranscriptLoading(false); });
        return () => { alive = false; controller.abort(); };
      }, [node.id, node.external, graph.rootId, tab, transcriptReload,
        node.stats?.userMessages, node.stats?.assistantMessages, node.stats?.toolCalls, node.lastActivityAt]);

      const messageCount = (node.stats?.userMessages || 0) + (node.stats?.assistantMessages || 0);
      const checklist = Array.isArray(node.checklist) ? node.checklist : [];
      const todoDone = checklist.filter(item => item.status === 'completed').length;
      const truncated = transcript && transcript.truncated
        ? h('p', { className: 'vf-auto-value' }, t('transcript.truncated', { shown: transcript.entries.length, total: transcript.total }))
        : null;

      const checklistBlock = checklist.length > 0
        ? h('section', { className: 'vf-panel-section' },
            h('h3', { className: 'vf-section-title' }, t('checklist.title'),
              h('span', { className: 'vf-section-count' }, t('checklist.summary', { done: todoDone, total: checklist.length }))),
            h('ul', { className: 'vf-checklist' }, checklist.map((item, index) => {
              const status = item.status === 'completed' ? 'done' : item.status === 'in_progress' ? 'doing' : 'todo';
              return h('li', { key: `${index}:${item.content}`, className: `vf-check-${status}` },
                h('span', { className: `vf-check${status === 'done' ? ' vf-check-done' : status === 'doing' ? ' vf-check-doing' : ''}`, 'aria-hidden': true },
                  status === 'done' ? h(IconCheck, { size: 11 }) : null),
                h('span', { className: 'vf-checklist-text' },
                  h('span', { className: 'vf-sr' }, t(`checklist.status.${status}`)),
                  item.content,
                ),
              );
            })),
          )
        : null;

      let transcriptBlock;
      if (node.external) {
        transcriptBlock = h('p', { className: 'vf-notice' }, t('empty.transcript.external'));
      } else if (transcriptError) {
        transcriptBlock = h('div', { className: 'vf-notice', role: 'alert' },
          h('p', { style: { margin: '0 0 8px' } }, `${t('error.transcript')}：${transcriptError}`),
          h('button', {
            type: 'button', className: 'vf-btn vf-btn-small',
            onClick: () => { setTranscriptError(null); setTranscriptReload(value => value + 1); },
          }, t('action.retry')),
        );
      } else if (transcriptLoading && !transcript) {
        transcriptBlock = h('div', { className: 'vf-msgs', 'aria-busy': 'true' },
          [0, 1, 2].map(index => h('div', { key: index, style: { display: 'flex', flexDirection: 'column', gap: '6px' } },
            h('div', { className: 'vf-skel-line', style: { width: index === 1 ? '72%' : '52%' } }),
            h('div', { className: 'vf-skel-line', style: { width: '94%' } }),
          )),
          h('span', { className: 'vf-hint-inline' }, t('loading.transcript')),
        );
      } else if (transcript && transcript.external) {
        transcriptBlock = h('p', { className: 'vf-notice' }, t('empty.transcript.external'));
      } else if (transcript && transcript.entries.length === 0) {
        transcriptBlock = h('p', { className: 'vf-notice' }, t('empty.transcript'));
      } else if (transcript) {
        transcriptBlock = h('div', { className: 'vf-msgs' }, transcript.entries.map(entry => h(MessageItem, {
          key: entry.id || `${entry.kind}:${entry.time}:${entry.text?.slice(0, 16)}`,
          entry, t, lang,
        })));
      } else {
        transcriptBlock = h('p', { className: 'vf-notice' }, t('empty.transcript'));
      }

      const progressPanel = h(React.Fragment, null,
        h(UsagePanel, { node, graph, t, lang }),
        checklistBlock,
        truncated,
        h('section', { className: 'vf-panel-section' }, transcriptBlock),
      );

      // Both panels stay mounted so drafts survive tab switches. Only the
      // active panel is exposed to assistive technology.
      const syncNotice = syncState
        ? h('div', {
            className: `vf-sync-notice vf-sync-${syncState.status}`,
            role: syncState.status === 'error' ? 'alert' : 'status', 'aria-live': 'polite',
          },
          h('span', null,
            syncState.status === 'queued'
              ? t('settings.syncQueued')
              : syncState.status === 'done'
                ? t('settings.syncDone')
                : t('settings.syncFailed', { message: syncState.message || '' })),
          syncState.status === 'error'
            ? h('button', { type: 'button', className: 'vf-btn vf-btn-small', onClick: queueInstructionUpdate }, t('settings.syncRetry'))
            : null,
        )
        : null;
      const structuredItemCount = ['goals', 'requirements', 'boundaries']
        .reduce((count, key) => count + (Array.isArray(node[key]) ? node[key].length : 0), 0);
      const settingsPanel = h('div', { className: 'vf-settings' },
        h(TaskEditor, {
          node, graph, t, active: tab === 'settings', onMutated, onInstructionQueued: queueInstructionUpdate,
          onDirtyChange: value => markDirty('task', value),
        }),
        h('details', { className: 'vf-structured-items' },
          h('summary', null, t('settings.items.groupTitle', { count: structuredItemCount })),
          h('p', { className: 'vf-section-hint' }, t('settings.items.groupHint')),
          h(ItemsEditor, { kind: 'goal', node, graph, t, onMutated, onInstructionQueued: queueInstructionUpdate, onDirtyChange: value => markDirty('items-goal', value) }),
          h(ItemsEditor, { kind: 'requirement', node, graph, t, onMutated, onInstructionQueued: queueInstructionUpdate, onDirtyChange: value => markDirty('items-requirement', value) }),
          h(ItemsEditor, { kind: 'boundary', node, graph, t, onMutated, onInstructionQueued: queueInstructionUpdate, onDirtyChange: value => markDirty('items-boundary', value) }),
        ),
        h(ProgressEditor, { node, graph, t, onMutated, onDirtyChange: value => markDirty('progress', value) }),
        h(ModelEditor, { node, graph, t, onMutated, onDirtyChange: value => markDirty('model', value) }),
        !node.external ? h(ChildCountEditor, { node, graph, t, onMutated, onRequestCreate, onDirtyChange: value => markDirty('childLimit', value) }) : null,
        h(ConnectionsEditor, { node, graph, t, onMutated, onDirtyChange: value => markDirty('connections', value) }),
        syncNotice,
        h('p', { className: 'vf-section-note' }, t('settings.note')),
      );

      const header = h('div', { className: 'vf-drawer-head' },
        h('div', { className: 'vf-drawer-ident' },
          h('div', { className: 'vf-drawer-name-row' },
            h('h2', { className: 'vf-drawer-name' }, node.name || shortId(node.id)),
            h(StatusBadge, { status: node.status, t }),
            node.external ? h('span', { className: 'vf-chip' }, t('card.external')) : null,
          ),
          h('div', { className: 'vf-drawer-sub' },
            t(`card.role.${node.role || 'subagent'}`),
            node.fullName && node.fullName !== node.name ? ` · ${node.fullName}` : '',
          ),
        ),
        h('div', { className: 'vf-drawer-head-actions' },
          node.sessionAvailable && !node.external
            ? h('button', { type: 'button', className: 'vf-btn vf-btn-small', onClick: () => onOpenSession(node.id), title: t('action.openSession') },
                h(IconOpen, { size: 14 }), h('span', { className: 'vf-btn-label' }, t('action.openSession')))
            : null,
          h('button', { type: 'button', className: 'vf-icon-btn', ref: closeRef, onClick: requestClose, title: t('drawer.close'), 'aria-label': t('drawer.close') },
            h(IconClose, { size: 16 })),
        ),
      );

      const summary = h('div', { className: 'vf-drawer-summary' },
        h('div', { className: 'vf-drawer-task' },
          h('span', { className: 'vf-kicker' }, t('card.taskLabel')),
          h('p', null, node.task || t('card.noTask')),
        ),
        h('div', { className: 'vf-drawer-metrics' },
          h('div', { className: 'vf-metric' },
            h('span', { className: 'vf-metric-label' }, t('card.progressLabel')),
            h(ProgressBar, { value: node.progress, running: node.status === 'running', t }),
          ),
          h('div', { className: 'vf-metric' },
            h('span', { className: 'vf-metric-label' }, t('drawer.summary.model')),
            h('span', { className: 'vf-metric-value', title: node.model ? `${node.model.provider}/${node.model.model}` : '' },
              node.model ? node.model.model : t('drawer.modelUnknown')),
          ),
          h('div', { className: 'vf-metric' },
            h('span', { className: 'vf-metric-label' }, t('drawer.costLabel')),
            h('span', { className: 'vf-metric-value', title: node.external ? t('usage.noData') : (node.subtreeIncomplete ? t('usage.incompleteNote') : '') },
              node.external || !(node.subtreeCost ?? node.cost) ? '—' : formatCostTextWithIncomplete(node.subtreeCost ?? node.cost, t, node.subtreeIncomplete === true)),
          ),
        ),
      );

      const confirmBanner = confirmDiscard
        ? h('div', { className: 'vf-confirm', role: 'alert' },
            h('p', { className: 'vf-confirm-title' }, t('confirm.title')),
            h('p', { className: 'vf-confirm-body' }, t('confirm.body')),
            h('div', { className: 'vf-confirm-actions' },
              h('button', { type: 'button', className: 'vf-btn vf-btn-small', ref: keepEditingRef, onClick: keepEditing }, t('confirm.keep')),
              h('button', { type: 'button', className: 'vf-btn vf-btn-small', onClick: onClose }, t('confirm.discard')),
            ),
          )
        : null;

      const tabs = h('div', { className: 'vf-tabs', role: 'tablist', 'aria-label': t('drawer.title') },
        h('button', {
          type: 'button', role: 'tab', id: tabIds.settings, 'aria-controls': tabIds.settingsPanel, 'aria-selected': tab === 'settings',
          tabIndex: tab === 'settings' ? 0 : -1, className: 'vf-tab', onClick: () => setTab('settings'),
          onKeyDown: (event) => {
            if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); setTab('progress'); }
          },
        }, t('drawer.tabs.settings')),
        h('button', {
          type: 'button', role: 'tab', id: tabIds.progress, 'aria-controls': tabIds.progressPanel, 'aria-selected': tab === 'progress',
          tabIndex: tab === 'progress' ? 0 : -1, className: 'vf-tab', onClick: () => setTab('progress'),
          onKeyDown: (event) => {
            if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); setTab('settings'); }
          },
        }, t('drawer.tabs.progress')),
      );

      return h('div', {
        className: 'vf-drawer-layer', role: 'presentation',
        onMouseDown: (event) => { if (event.target === event.currentTarget) requestClose(); },
      },
      h('aside', {
        className: 'vf-drawer', role: 'dialog', 'aria-modal': 'true', ref: drawerRef, tabIndex: -1,
        'aria-label': `${t('drawer.title')}: ${node.fullName || node.name}`,
      },
      header,
      summary,
      confirmBanner,
      tabs,
      h('div', {
        className: 'vf-drawer-body', role: 'tabpanel', id: tabIds.progressPanel, 'aria-labelledby': tabIds.progress,
        hidden: tab !== 'progress',
      }, progressPanel),
      h('div', {
        className: 'vf-drawer-body', role: 'tabpanel', id: tabIds.settingsPanel, 'aria-labelledby': tabIds.settings,
        hidden: tab !== 'settings',
      }, settingsPanel),
      ));
    }
    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, DICTS), 'viewflow: dictionaries');
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main', key: 'viewflow',
        }, (props) => h(Viewflow, { ctx, mode: 'main', slotProps: props })));
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist', id: 'viewflow', order: 35,
          label: () => tr(pickLang(ctx.locale), 'nav.title'),
        }, (props) => h(NavGlyph, { ctx, size: props.size, active: props.active })));
        ctx.slots.inject('conversation.view', () => ctx.slots.register({
          name: 'conversation.view', id: 'viewflow', order: 40,
          label: () => tr(pickLang(ctx.locale), 'nav.title'),
        }, (props) => h(Viewflow, { ctx, mode: 'conversation', sessionId: props.sessionId, slotProps: props, key: 'conversation-view' })));
      },
    };
  },
});
