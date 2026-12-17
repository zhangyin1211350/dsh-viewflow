/**
 * Viewflow — Host half.
 *
 * Derives an Agent workflow graph from the existing Session logs (subagent
 * catalogs, workflow records, model selections and todo lists), keeps the
 * human/agent annotations in a small plugin-owned JSON store, serves the
 * browser half over a connection.fetch route, and registers the `viewflow`
 * Agent tool.
 */
import { randomUUID } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { mkdir, readFile, rename, stat, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, isAbsolute, join, resolve as resolvePath } from 'node:path';

export const name = 'dsh-viewflow';
export const inject = ['sessionQuery', 'agents', 'tools', 'llm'];

const CARD_WIDTH = 320;
const CARD_HEIGHT = 220;
const H_GAP = 88;
const V_GAP = 28;
const PAD = 28;
const MAX_CHILDREN = 50;
const MAX_MANUAL_EDGES = 200;
const MAX_CREATE_BATCH = 10;
const MAX_TASK = 4000;
const MAX_AGENT_TASK = 16000;
const MAX_ITEM = 1000;
const MAX_ITEMS_PER_KIND = 50;
const ITEM_KINDS = { goal: 'goals', requirement: 'requirements', boundary: 'boundaries' };
const VIEWFLOW_CHAT_PREFIX = '【Viewflow】';
const PRICE_SOURCE_URL = 'https://models.dev/api.json';
const FX_SOURCE_URL = 'https://api.frankfurter.app/latest?from=USD&to=CNY';
const FALLBACK_USD_CNY = 7.2;
const PRICE_TTL_MS = 6 * 60 * 60 * 1000;
const PRICE_FAILURE_RETRY_MS = 5 * 60 * 1000;
const PRICE_CACHE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const PRICE_FETCH_TIMEOUT_MS = 9000;

// Offline fallback snapshot (USD per 1M tokens, source: models.dev, December 2026).
// A successful models.dev fetch replaces this with the live catalog.
const BUNDLED_PRICING_PROVIDERS = {
  deepseek: {
    name: 'DeepSeek',
    models: {
      'deepseek-flash': { input: 0.15, output: 0.6, cacheRead: 0.003, cacheWrite: 0.15 },
      'deepseek-v4-flash': { input: 0.15, output: 0.6, cacheRead: 0.003, cacheWrite: 0.15 },
      'deepseek-v4-pro': { input: 0.66, output: 1.98, cacheRead: 0.022, cacheWrite: 0.66 },
    },
  },
};

const BUILTIN_TEMPLATES = [
  {
    id: 'builtin-single',
    name: '单 Agent 执行',
    nameEn: 'Single Agent execution',
    description: '派发一个真实子 Agent 专注完成目标并自检；适合单一、边界清晰的任务。',
    descriptionEn: 'Dispatch one real subagent to complete and self-check a focused goal.',
    goalHint: '清楚描述这次要交付的结果',
    goalHintEn: 'Describe the deliverable for this run',
    root: {
      task: '统筹并验收本次目标：{goal}',
      requirements: ['检查子 Agent 的结果，确认满足目标后再汇报'],
    },
    agents: [
      {
        key: 'worker', name: 'worker',
        task: '完成目标：{goal}\n先检查项目现状和项目约定，再完成所需的修改或调研；验证结果并汇报改动、命令与剩余风险。',
        requirements: ['不要扩展到目标之外的工作'],
      },
    ],
    edges: [],
  },
  {
    id: 'builtin-review',
    name: '并行代码审查',
    nameEn: 'Parallel code review',
    description: '正确性、安全、测试三个只读审查者并行检查，主 Agent 汇总形成修复建议。',
    descriptionEn: 'Correctness, security and test reviewers inspect in parallel; the lead consolidates a fix plan.',
    goalHint: '说明审查范围、目标改动或风险关注点',
    goalHintEn: 'Describe the review scope or change to inspect',
    root: {
      task: '汇总并行审查结论并形成修复计划：{goal}',
      requirements: ['保留各审查者的关键证据与严重程度', '不要把未经验证的猜测当作确定缺陷'],
    },
    agents: [
      {
        key: 'correctness', name: 'correctness-reviewer',
        task: '只读审查「{goal}」。重点检查正确性、边界条件、状态一致性和潜在回归；给出按严重程度排序的证据化问题清单。不要修改文件。',
        requirements: ['只读审查，不修改文件'], boundaries: ['不执行有破坏性的命令'],
      },
      {
        key: 'security', name: 'security-reviewer',
        task: '只读安全审查「{goal}」。检查权限边界、输入验证、注入/泄露、路径与数据安全风险；列出触发条件和可行修复方向。不要修改文件。',
        requirements: ['只读审查，不修改文件'], boundaries: ['不要访问或泄露密钥'],
      },
      {
        key: 'tests', name: 'test-reviewer',
        task: '从测试角度只读审查「{goal}」。识别缺失的测试、脆弱断言、覆盖盲区和建议的验证命令；可以先运行安全、只读的现有测试。不要修改产品代码。',
        requirements: ['优先只读检查与安全命令'], boundaries: ['不修改产品代码'],
      },
    ],
    edges: [],
  },
  {
    id: 'builtin-research',
    name: '并行调研与方案',
    nameEn: 'Parallel research and options',
    description: '背景、候选方案、风险三个调研者并行工作，主 Agent 整合为有依据的建议。',
    descriptionEn: 'Context, options and risk researchers work in parallel; the lead synthesizes a grounded recommendation.',
    goalHint: '描述需要调研的问题或决策',
    goalHintEn: 'Describe the research question or decision',
    root: {
      task: '整合并行调研结果并给出建议：{goal}',
      requirements: ['区分已证实事实、推断与待验证假设', '给出来源或证据位置（适用时）'],
    },
    agents: [
      {
        key: 'context', name: 'context-researcher',
        task: '调研「{goal}」的背景与当前上下文。查看本地代码/文档并总结相关事实、已有实现与约束；只读工作，不修改文件。',
        requirements: ['引用事实来源或文件位置'], boundaries: ['只读'],
      },
      {
        key: 'options', name: 'options-researcher',
        task: '针对「{goal}」提出至少两种可行方案，比较成本、复杂度、维护性与收益；说明什么条件下应选择哪一种。只读工作。',
        requirements: ['每个方案列出优缺点'], boundaries: ['只读'],
      },
      {
        key: 'risks', name: 'risk-researcher',
        task: '针对「{goal}」调查主要风险、未知项和验证办法。优先查看本地证据，明确哪些风险需要在实施前验证。只读工作。',
        requirements: ['每个风险给出验证办法'], boundaries: ['只读'],
      },
    ],
    edges: [],
  },
];

function normalizeTextArray(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (const value of raw) {
    if (typeof value !== 'string') continue;
    const text = value.trim().slice(0, MAX_ITEM);
    if (text && !out.includes(text)) out.push(text);
    if (out.length >= MAX_ITEMS_PER_KIND) break;
  }
  return out;
}

function normalizeModelChoice(raw) {
  if (!isRecord(raw) || typeof raw.provider !== 'string' || typeof raw.model !== 'string') return null;
  if (!raw.provider.trim() || !raw.model.trim()) return null;
  return {
    provider: raw.provider.trim(), model: raw.model.trim(),
    ...(typeof raw.reasoningEffort === 'string' && raw.reasoningEffort.trim()
      ? { reasoningEffort: raw.reasoningEffort.trim().slice(0, 80) } : {}),
  };
}

function normalizeTemplateVariables(raw) {
  if (!isRecord(raw)) return {};
  const variables = {};
  let count = 0;
  for (const [name, value] of Object.entries(raw)) {
    if (count >= 20) break;
    if (!/^[a-zA-Z][a-zA-Z0-9_]{0,31}$/.test(name) || name === 'goal') continue;
    if (typeof value !== 'string') continue;
    variables[name] = value.slice(0, MAX_TASK);
    count += 1;
  }
  return variables;
}

function normalizeTemplate(raw) {
  if (!isRecord(raw) || typeof raw.name !== 'string' || !raw.name.trim()) return null;
  const agents = [];
  if (Array.isArray(raw.agents)) {
    for (let index = 0; index < raw.agents.length && agents.length < 50; index += 1) {
      const source = raw.agents[index];
      if (!isRecord(source) || typeof source.task !== 'string' || !source.task.trim()) continue;
      const agent = {
        key: typeof source.key === 'string' && source.key.trim() ? source.key.trim().slice(0, 80) : `agent-${index + 1}`,
        task: source.task.trim().slice(0, MAX_AGENT_TASK),
        goals: normalizeTextArray(source.goals),
        requirements: normalizeTextArray(source.requirements),
        boundaries: normalizeTextArray(source.boundaries),
      };
      if (typeof source.name === 'string' && /^[a-z][a-z0-9-]{0,31}$/.test(source.name) && source.name !== 'lead') agent.name = source.name;
      if (typeof source.parentKey === 'string' && source.parentKey) agent.parentKey = source.parentKey;
      else if (source.parentKey === null) agent.parentKey = null;
      const model = normalizeModelChoice(source.model);
      if (model) agent.model = model;
      if (typeof source.childLimit === 'number' && Number.isInteger(source.childLimit) && source.childLimit >= 0 && source.childLimit <= MAX_CHILDREN) agent.childLimit = source.childLimit;
      agents.push(agent);
    }
  }
  const edges = [];
  if (Array.isArray(raw.edges)) {
    for (const edge of raw.edges) {
      if (!isRecord(edge) || typeof edge.from !== 'string' || typeof edge.to !== 'string') continue;
      if (!edge.from || !edge.to || edge.from === edge.to) continue;
      if (!edges.some(existing => existing.from === edge.from && existing.to === edge.to)) edges.push({ from: edge.from, to: edge.to });
      if (edges.length >= 100) break;
    }
  }
  const rootSource = isRecord(raw.root) ? raw.root : {};
  const root = {};
  if (typeof rootSource.task === 'string' && rootSource.task.trim()) root.task = rootSource.task.trim().slice(0, MAX_AGENT_TASK);
  root.goals = normalizeTextArray(rootSource.goals);
  root.requirements = normalizeTextArray(rootSource.requirements);
  root.boundaries = normalizeTextArray(rootSource.boundaries);
  return {
    id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : `template-${randomUUID()}`,
    name: raw.name.trim().slice(0, 100),
    description: typeof raw.description === 'string' ? raw.description.trim().slice(0, 600) : '',
    goalHint: typeof raw.goalHint === 'string' ? raw.goalHint.trim().slice(0, 200) : '',
    variables: normalizeTextArray(raw.variables).filter(name => /^[a-zA-Z][a-zA-Z0-9_]{0,31}$/.test(name)).slice(0, 10),
    ...(typeof raw.budgetCny === 'number' && Number.isFinite(raw.budgetCny) && raw.budgetCny >= 0 && raw.budgetCny <= 1e9 ? { budgetCny: raw.budgetCny } : {}),
    builtin: raw.builtin === true,
    createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : Date.now(),
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : Date.now(),
    root,
    agents,
    edges,
  };
}

class ViewflowError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'ViewflowError';
    this.code = code;
  }
}

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function errorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}

function clip(value, max = 240) {
  if (typeof value !== 'string') return '';
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function extractText(content) {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';
  const parts = [];
  for (const block of content) {
    if (isRecord(block) && block.type === 'text' && typeof block.text === 'string') parts.push(block.text);
  }
  return parts.join('\n');
}

function safeParse(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function isNoiseUserMessage(data) {
  const source = isRecord(data?.source) ? data.source : {};
  if (source.form === 'snapshot') return true;
  if (source.kind === 'system-prompt' || source.kind === 'model-selection' || source.kind === 'todo-reminder') return true;
  return false;
}

function stripAgentEnvelope(text) {
  return String(text).replace(/^Agent [^\n]{1,140}? sent a message:\s*/i, '').trim();
}

function nonNegativeNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;
}

function simplifyPricingCatalog(raw) {
  if (!isRecord(raw)) return null;
  const providers = {};
  for (const [providerId, provider] of Object.entries(raw)) {
    if (!isRecord(provider) || !isRecord(provider.models)) continue;
    const models = {};
    for (const [modelId, model] of Object.entries(provider.models)) {
      if (!isRecord(model) || !isRecord(model.cost)) continue;
      const input = nonNegativeNumber(model.cost.input);
      const output = nonNegativeNumber(model.cost.output);
      if (input === null || output === null) continue;
      models[modelId] = {
        input,
        output,
        cacheRead: nonNegativeNumber(model.cost.cache_read) ?? input,
        cacheWrite: nonNegativeNumber(model.cost.cache_write) ?? input,
        ...(typeof model.name === 'string' ? { name: model.name } : {}),
        ...(typeof model.canonical_model_id === 'string' ? { canonical: model.canonical_model_id } : {}),
      };
    }
    if (Object.keys(models).length > 0) {
      providers[providerId] = { name: typeof provider.name === 'string' ? provider.name : providerId, models };
    }
  }
  return Object.keys(providers).length > 0 ? { providers } : null;
}

function pricingProviderCandidates(providerId) {
  const raw = String(providerId ?? '');
  const lower = raw.toLowerCase();
  const candidates = [raw];
  if (lower.includes('deepseek')) candidates.push('deepseek');
  if (lower.includes('anthropic') || lower.includes('claude')) candidates.push('anthropic');
  if (lower.includes('openai')) candidates.push('openai');
  if (lower.includes('google') || lower.includes('gemini')) candidates.push('google');
  const base = lower.split('-')[0];
  if (base) candidates.push(base);
  return [...new Set(candidates.filter(Boolean))];
}

function pricingModelCandidates(modelId, providerKey) {
  const raw = String(modelId ?? '');
  const candidates = [raw];
  if (providerKey === 'deepseek' && raw.startsWith('deepseek-') && !raw.startsWith('deepseek-v')) {
    candidates.push(`deepseek-v4-${raw.slice('deepseek-'.length)}`);
  }
  return [...new Set(candidates)];
}

function isLocalProviderName(value) {
  const text = String(value ?? '').toLowerCase();
  if (!text) return false;
  if (text.includes('本地') || text.includes('自部署') || text.includes('内网')) return true;
  return /(?:^|[^a-z])(?:local|localhost|localai|ollama|lmstudio|lm[ -]?studio|llama[.-]?cpp|vllm|sglang|text-generation-webui|tabbyapi|koboldcpp|jan)(?:$|[^a-z])/.test(text);
}

function isLocalEndpoint(value) {
  const raw = typeof value === 'string' ? value.trim() : '';
  if (!raw) return false;
  let url;
  try { url = new URL(raw); } catch { return false; }
  const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (host === 'localhost' || host === '::1' || host === '0.0.0.0' || host === 'host.docker.internal') return true;
  if (/^127\./.test(host) || /^10\./.test(host) || /^192\.168\./.test(host)) return true;
  const private172 = /^172\.(\d+)\./.exec(host);
  if (private172 && Number(private172[1]) >= 16 && Number(private172[1]) <= 31) return true;
  return host.endsWith('.local') || host.endsWith('.lan') || host.endsWith('.internal');
}

function findModelPrice(book, providerId, modelId) {
  if (!isRecord(book) || !isRecord(book.providers)) return null;
  for (const providerKey of pricingProviderCandidates(providerId)) {
    const provider = book.providers[providerKey];
    if (!isRecord(provider) || !isRecord(provider.models)) continue;
    for (const modelKey of pricingModelCandidates(modelId, providerKey)) {
      const entry = provider.models[modelKey];
      if (isRecord(entry) && typeof entry.input === 'number' && typeof entry.output === 'number') {
        return {
          input: entry.input,
          output: entry.output,
          cacheRead: nonNegativeNumber(entry.cacheRead) ?? entry.input,
          cacheWrite: nonNegativeNumber(entry.cacheWrite) ?? entry.input,
          currency: 'USD',
          unit: 'per_1m_tokens',
          peakRule: providerKey === 'deepseek',
          matchedProvider: providerKey,
          matchedModel: modelKey,
        };
      }
    }
    for (const [modelKey, entry] of Object.entries(provider.models)) {
      if (!isRecord(entry) || typeof entry.input !== 'number' || typeof entry.output !== 'number') continue;
      const canonical = typeof entry.canonical === 'string' ? entry.canonical : '';
      if (canonical && (canonical === `${providerKey}/${modelId}` || canonical.endsWith(`/${modelId}`))) {
        return {
          input: entry.input,
          output: entry.output,
          cacheRead: nonNegativeNumber(entry.cacheRead) ?? entry.input,
          cacheWrite: nonNegativeNumber(entry.cacheWrite) ?? entry.input,
          currency: 'USD',
          unit: 'per_1m_tokens',
          peakRule: providerKey === 'deepseek',
          matchedProvider: providerKey,
          matchedModel: modelKey,
        };
      }
    }
  }
  return null;
}

/**
 * DeepSeek's listed rates are the off-peak prices; the public catalog applies
 * 2x during weekday peak windows in China Standard Time.
 */
function isDeepSeekPeak(timeMs) {
  const shanghai = new Date((Number.isFinite(timeMs) ? timeMs : Date.now()) + 8 * 60 * 60 * 1000);
  const day = shanghai.getUTCDay();
  if (day === 0 || day === 6) return false;
  const hour = shanghai.getUTCHours();
  return (hour >= 9 && hour < 12) || (hour >= 14 && hour < 18);
}

function usageCostUsd(usage, price, timeMs) {
  if (!price) return null;
  const raw = (
    (usage.inputTokens || 0) * price.input
    + (usage.cacheReadTokens || 0) * price.cacheRead
    + (usage.cacheWriteTokens || 0) * price.cacheWrite
    + (usage.outputTokens || 0) * price.output
  ) / 1_000_000;
  return raw * (price.peakRule && isDeepSeekPeak(timeMs) ? 2 : 1);
}

function emptyUsage() {
  return { inputTokens: 0, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0, totalTokens: 0, calls: 0 };
}

function emptyCost() {
  return { usd: 0, cny: 0, pricedCalls: 0, freeCalls: 0, unpricedCalls: 0, unpricedModels: [], freeModels: [], known: true };
}

function normalizeRootEdges(raw) {
  if (!Array.isArray(raw)) return [];
  const edges = [];
  const seen = new Set();
  for (const value of raw) {
    if (!isRecord(value) || typeof value.id !== 'string' || typeof value.from !== 'string' || typeof value.to !== 'string') continue;
    if (!value.id || !value.from || !value.to || value.from === value.to || seen.has(value.id)) continue;
    seen.add(value.id);
    edges.push({
      id: value.id,
      from: value.from,
      to: value.to,
      createdAt: typeof value.createdAt === 'number' ? value.createdAt : 0,
      source: value.source === 'agent' ? 'agent' : 'user',
    });
    if (edges.length >= MAX_MANUAL_EDGES) break;
  }
  return edges;
}

function makeEmptyState() {
  return { version: 2, roots: {}, templates: [], templateHistory: [], schedules: [] };
}

function normalizeItems(raw) {
  if (!Array.isArray(raw)) return [];
  const items = [];
  for (const value of raw) {
    if (!isRecord(value)) continue;
    if (typeof value.id !== 'string' || typeof value.text !== 'string') continue;
    items.push({
      id: value.id,
      text: value.text.slice(0, MAX_ITEM),
      createdAt: typeof value.createdAt === 'number' ? value.createdAt : 0,
      source: value.source === 'user' ? 'user' : 'agent',
    });
  }
  return items;
}

function normalizeNodeMeta(raw) {
  if (!isRecord(raw)) return {};
  const node = {};
  if (typeof raw.task === 'string' && raw.task.trim() !== '') {
    node.task = raw.task.trim().slice(0, MAX_AGENT_TASK);
    node.taskAuthor = raw.taskAuthor === 'user' ? 'user' : 'agent';
    if (typeof raw.taskUpdatedAt === 'number') node.taskUpdatedAt = raw.taskUpdatedAt;
  }
  if (typeof raw.progress === 'number' && Number.isFinite(raw.progress)) {
    node.progress = clamp(Math.round(raw.progress), 0, 100);
    if (typeof raw.progressUpdatedAt === 'number') node.progressUpdatedAt = raw.progressUpdatedAt;
  }
  if (isRecord(raw.position) && Number.isFinite(raw.position.x) && Number.isFinite(raw.position.y)) {
    node.position = {
      x: clamp(Math.round(raw.position.x), -1000000, 1000000),
      y: clamp(Math.round(raw.position.y), -1000000, 1000000),
    };
  }
  for (const key of ['goals', 'requirements', 'boundaries']) {
    const items = normalizeItems(raw[key]);
    if (items.length > 0) node[key] = items.slice(0, MAX_ITEMS_PER_KIND);
  }
  if (typeof raw.childLimit === 'number' && Number.isInteger(raw.childLimit)) {
    node.childLimit = clamp(raw.childLimit, 0, MAX_CHILDREN);
  }
  if (typeof raw.budgetCny === 'number' && Number.isFinite(raw.budgetCny) && raw.budgetCny >= 0 && raw.budgetCny <= 1e9) {
    node.budgetCny = raw.budgetCny;
  }
  if (typeof raw.displayName === 'string' && raw.displayName.trim()) {
    node.displayName = raw.displayName.trim().slice(0, 80);
  }
  if (raw.hidden === true) node.hidden = true;
  if (raw.paused === true) {
    node.paused = true;
    if (typeof raw.pausedAt === 'number') node.pausedAt = raw.pausedAt;
  }
  if (typeof raw.updatedAt === 'number') node.updatedAt = raw.updatedAt;
  return node;
}

function normalizeGuardrails(raw) {
  const guardrails = {};
  if (!isRecord(raw)) return guardrails;
  if (raw.budgetCny === null) guardrails.budgetCny = null;
  else if (typeof raw.budgetCny === 'number' && Number.isFinite(raw.budgetCny) && raw.budgetCny >= 0 && raw.budgetCny <= 1e9) guardrails.budgetCny = raw.budgetCny;
  if (raw.maxAgents === null) guardrails.maxAgents = null;
  else if (typeof raw.maxAgents === 'number' && Number.isInteger(raw.maxAgents) && raw.maxAgents >= 1 && raw.maxAgents <= 500) guardrails.maxAgents = raw.maxAgents;
  if (raw.maxRunning === null) guardrails.maxRunning = null;
  else if (typeof raw.maxRunning === 'number' && Number.isInteger(raw.maxRunning) && raw.maxRunning >= 1 && raw.maxRunning <= 100) guardrails.maxRunning = raw.maxRunning;
  if (raw.maxTokensPerAgent === null) guardrails.maxTokensPerAgent = null;
  else if (typeof raw.maxTokensPerAgent === 'number' && Number.isInteger(raw.maxTokensPerAgent) && raw.maxTokensPerAgent >= 1000 && raw.maxTokensPerAgent <= 1e12) guardrails.maxTokensPerAgent = raw.maxTokensPerAgent;
  if (typeof raw.onExceed === 'string' && ['warn', 'pause', 'stop'].includes(raw.onExceed)) guardrails.onExceed = raw.onExceed;
  return guardrails;
}

function normalizeState(raw) {
  const state = makeEmptyState();
  if (!isRecord(raw) || !isRecord(raw.roots)) return state;
  for (const [rootId, rootValue] of Object.entries(raw.roots)) {
    if (!isRecord(rootValue) || !isRecord(rootValue.nodes)) continue;
    const nodes = {};
    for (const [nodeId, nodeValue] of Object.entries(rootValue.nodes)) {
      nodes[nodeId] = normalizeNodeMeta(nodeValue);
    }
    state.roots[rootId] = {
      nodes,
      edges: normalizeRootEdges(rootValue.edges),
      ...(isRecord(rootValue.guardrails) ? { guardrails: normalizeGuardrails(rootValue.guardrails) } : {}),
      ...(Array.isArray(rootValue.guardrailEvents) ? { guardrailEvents: rootValue.guardrailEvents.slice(-100) } : []),
      ...(Array.isArray(rootValue.workflowRuns) ? { workflowRuns: rootValue.workflowRuns.slice(-20) } : {}),
      ...(Array.isArray(rootValue.auditLog) ? { auditLog: rootValue.auditLog.slice(-200) } : {}),
      ...(Array.isArray(rootValue.undoStack) ? { undoStack: rootValue.undoStack.slice(-20) } : {}),
      ...(Array.isArray(rootValue.redoStack) ? { redoStack: rootValue.redoStack.slice(-20) } : {}),
      ...(typeof rootValue.updatedAt === 'number' ? { updatedAt: rootValue.updatedAt } : {}),
    };
  }
  if (Array.isArray(raw.templates)) {
    for (const rawTemplate of raw.templates) {
      const template = normalizeTemplate({ ...rawTemplate, builtin: false });
      if (template) state.templates.push(template);
    }
  }
  if (Array.isArray(raw.templateHistory)) {
    for (const rawEntry of raw.templateHistory) {
      if (!isRecord(rawEntry) || typeof rawEntry.id !== 'string' || !rawEntry.id) continue;
      if (typeof rawEntry.templateId !== 'string' || !rawEntry.templateId) continue;
      if (!state.templates.some(template => template.id === rawEntry.templateId)) continue;
      const snapshot = normalizeTemplate({ ...(isRecord(rawEntry.template) ? rawEntry.template : {}), builtin: false });
      if (!snapshot) continue;
      state.templateHistory.push({
        id: rawEntry.id,
        templateId: rawEntry.templateId,
        at: typeof rawEntry.at === 'number' ? rawEntry.at : Date.now(),
        template: snapshot,
      });
      if (state.templateHistory.length >= 500) break;
    }
  }
  if (Array.isArray(raw.schedules)) {
    for (const rawSchedule of raw.schedules) {
      if (!isRecord(rawSchedule) || typeof rawSchedule.scheduleId !== 'string' || !rawSchedule.scheduleId) continue;
      if (typeof rawSchedule.templateId !== 'string' || !rawSchedule.templateId) continue;
      state.schedules.push({
        scheduleId: rawSchedule.scheduleId,
        templateId: rawSchedule.templateId,
        goal: typeof rawSchedule.goal === 'string' ? rawSchedule.goal.slice(0, MAX_TASK) : '',
        variables: normalizeTemplateVariables(rawSchedule.variables),
        runHistory: Array.isArray(rawSchedule.runHistory) ? rawSchedule.runHistory.slice(-20) : [],
        title: typeof rawSchedule.title === 'string' ? rawSchedule.title.slice(0, 100) : '',
        createdAt: typeof rawSchedule.createdAt === 'number' ? rawSchedule.createdAt : Date.now(),
        ...(isRecord(rawSchedule.lastRun) ? {
          lastRun: {
            at: typeof rawSchedule.lastRun.at === 'number' ? rawSchedule.lastRun.at : Date.now(),
            status: ['running', 'ok', 'failed'].includes(rawSchedule.lastRun.status) ? rawSchedule.lastRun.status
              : rawSchedule.lastRun.ok === true ? 'ok' : rawSchedule.lastRun.ok === false ? 'failed' : 'unknown',
            ...(typeof rawSchedule.lastRun.error === 'string' ? { error: rawSchedule.lastRun.error.slice(0, 500) } : {}),
            ...(typeof rawSchedule.lastRun.created === 'number' ? { created: rawSchedule.lastRun.created } : {}),
            ...(Array.isArray(rawSchedule.lastRun.warnings) ? { warnings: rawSchedule.lastRun.warnings.filter(item => typeof item === 'string').slice(0, 8).map(item => item.slice(0, 500)) } : {}),
          },
        } : {}),
      });
      const normalizedSchedule = state.schedules[state.schedules.length - 1];
      if (normalizedSchedule.lastRun?.status === 'running') {
        normalizedSchedule.lastRun = {
          at: normalizedSchedule.lastRun.at, status: 'failed', created: 0,
          error: '上次模板执行在 Viewflow 重载时被中断。',
        };
      }
    }
  }
  return state;
}

function emptyAnalysis(header) {
  return {
    header,
    title: null,
    taskAuto: null,
    descriptor: null,
    catalog: [],
    model: null,
    todos: null,
    openTurn: false,
    turnCount: 0,
    lastTurnReason: null,
    ownEventCount: 0,
    lastEventAt: header?.createdAt ?? null,
    toolCalls: 0,
    assistantMessages: 0,
    userMessages: 0,
    totalTokens: 0,
    usage: emptyUsage(),
    cost: emptyCost(),
    lastUserMessageAt: 0,
    lastAssistantText: null,
    workflowByChild: new Map(),
    runs: [],
  };
}

function buildEmptyTranscript() {
  return { entries: [], total: 0, truncated: false };
}

function analyzeWorkflow(own) {
  const runs = new Map();
  const metaByName = new Map();
  // Tool calls precede the durable run start in practice; collect meta first.
  for (const event of own) {
    if (event.type !== 'tool/call') continue;
    if (event.data?.name !== 'workflow') continue;
    const args = safeParse(String(event.data.arguments ?? ''));
    if (!isRecord(args) || !isRecord(args.meta)) continue;
    const meta = args.meta;
    if (typeof meta.name === 'string') {
      metaByName.set(meta.name, {
        name: meta.name,
        description: typeof meta.description === 'string' ? meta.description : null,
        phases: Array.isArray(meta.phases) ? meta.phases.map(p => isRecord(p) ? { title: String(p.title ?? '') } : null).filter(Boolean) : [],
      });
    }
  }
  const getRun = (runId, name) => {
    let run = runs.get(String(runId));
    if (!run) {
      run = { id: String(runId), name: name ?? String(runId), stopReason: null, members: new Map() };
      runs.set(String(runId), run);
    }
    if (typeof name === 'string' && name !== '') run.name = name;
    return run;
  };
  for (const event of own) {
    const type = event.type;
    const data = isRecord(event.data) ? event.data : {};
    if (type === 'tool-workflow/run-start') {
      getRun(data.runId, data.name);
    } else if (type === 'tool-workflow/agent-start') {
      const run = getRun(data.runId);
      run.members.set(Number(data.seq), {
        seq: Number(data.seq),
        label: typeof data.label === 'string' ? data.label : `agent #${String(data.seq)}`,
        phase: typeof data.phase === 'string' ? data.phase : null,
        childId: String(data.childId),
        outcome: null,
      });
    } else if (type === 'tool-workflow/agent-end') {
      const run = getRun(data.runId);
      const member = run.members.get(Number(data.seq));
      if (member) member.outcome = typeof data.outcome === 'string' ? data.outcome : null;
    } else if (type === 'tool-workflow/run-end') {
      const run = getRun(data.runId);
      run.stopReason = typeof data.stopReason === 'string' ? data.stopReason : null;
    }
  }
  const workflowByChild = new Map();
  const normalizedRuns = [];
  for (const run of runs.values()) {
    const extra = metaByName.get(run.name) ?? null;
    const members = [...run.members.values()];
    const counts = { completed: 0, failed: 0, cancelled: 0, running: 0 };
    for (const member of members) {
      if (member.outcome === 'completed') counts.completed += 1;
      else if (member.outcome === 'failed') counts.failed += 1;
      else if (member.outcome === 'cancelled') counts.cancelled += 1;
      else counts.running += 1;
    }
    const status = run.stopReason === 'completed' ? 'completed'
      : run.stopReason === 'cancelled' ? 'cancelled'
        : run.stopReason === 'error' ? 'failed'
          : run.stopReason === 'interrupted' ? 'interrupted'
            : run.stopReason ? 'unknown' : 'running';
    const runInfo = {
      id: run.id,
      name: run.name,
      description: extra?.description ?? null,
      phases: extra?.phases ?? [],
      status,
      stopReason: run.stopReason,
      total: members.length,
      ...counts,
    };
    normalizedRuns.push(runInfo);
    for (const member of members) {
      workflowByChild.set(member.childId, {
        runId: run.id,
        runName: run.name,
        description: extra?.description ?? null,
        phase: member.phase,
        seq: member.seq,
        outcome: member.outcome,
      });
    }
  }
  return { runs: normalizedRuns, workflowByChild };
}

function analyzeTranscript(own) {
  const entries = [];
  const byCall = new Map();
  let total = 0;
  const push = (entry) => {
    entries.push(entry);
    total += 1;
  };
  let seenTaskPrompt = false;
  for (const event of own) {
    const type = event.type;
    const data = isRecord(event.data) ? event.data : {};
    if (type === 'user/message') {
      if (isNoiseUserMessage(data)) continue;
      let text = extractText(data.content).trim();
      if (!text) continue;
      let sourceKind = typeof data.source?.kind === 'string' ? data.source.kind : 'user';
      let agentMessage = /agent/i.test(sourceKind);
      if (agentMessage) text = stripAgentEnvelope(text) || text;
      if (text.startsWith(VIEWFLOW_CHAT_PREFIX)) {
        text = text.slice(VIEWFLOW_CHAT_PREFIX.length).trimStart();
        sourceKind = 'user';
        agentMessage = false;
      }
      const isTaskPrompt = !seenTaskPrompt;
      seenTaskPrompt = true;
      if (isTaskPrompt && agentMessage) {
        sourceKind = 'task';
        agentMessage = false;
      }
      push({
        id: `seq-${event.seq}`,
        kind: agentMessage ? 'agent' : 'user',
        text: clip(text, 3500),
        time: event.time ?? null,
        sourceKind,
      });
    } else if (type === 'assistant/message') {
      const text = extractText(data.message?.content).trim();
      if (!text) continue;
      push({
        id: `seq-${event.seq}`,
        kind: 'assistant',
        text: clip(text, 3500),
        time: event.time ?? null,
        model: data.message?.source?.provider && data.message?.source?.model
          ? `${data.message.source.provider}/${data.message.source.model}` : null,
      });
    } else if (type === 'tool/call') {
      let preview = String(data.arguments ?? '');
      const parsed = safeParse(preview);
      if (isRecord(parsed)) {
        if (typeof parsed.command === 'string') preview = parsed.command;
        else if (typeof parsed.file_path === 'string') preview = parsed.file_path;
        else if (typeof parsed.path === 'string') preview = parsed.path;
        else if (typeof parsed.pattern === 'string') preview = parsed.pattern;
        else if (typeof parsed.description === 'string') preview = parsed.description;
        else if (typeof parsed.prompt === 'string') preview = clip(parsed.prompt, 260);
      }
      const entry = {
        id: `seq-${event.seq}`,
        kind: 'tool',
        callId: String(data.callId ?? ''),
        toolName: typeof data.name === 'string' ? data.name : 'tool',
        text: clip(preview.replace(/\s+/g, ' ').trim(), 360),
        time: event.time ?? null,
      };
      if (entry.callId) byCall.set(entry.callId, entry);
      push(entry);
    } else if (type === 'tool/result') {
      const resultText = extractText(data.message?.content).trim();
      const callId = String(data.message?.toolCallId ?? '');
      const entry = byCall.get(callId);
      const isError = data.message?.isError === true || Boolean(data.error);
      if (entry) {
        entry.result = clip(resultText || (isError ? 'Tool failed.' : ''), 900);
        entry.isError = isError;
      } else if (resultText) {
        push({
          id: `seq-${event.seq}`,
          kind: 'tool-result',
          text: clip(resultText, 900),
          time: event.time ?? null,
          isError,
        });
      }
    }
  }
  const capped = entries.slice(-160);
  return { entries: capped, total, truncated: total > capped.length };
}

export function apply(ctx) {
  const log = ctx.logger ?? {};
  const dshHome = process.env.DSH_HOME || join(homedir(), '.dsh');
  const statePath = join(dshHome, 'viewflow', 'state.json');
  const stateDir = dirname(statePath);
  let state = makeEmptyState();
  try {
    if (existsSync(statePath)) state = normalizeState(JSON.parse(readFileSync(statePath, 'utf8')));
  } catch (error) {
    log.warn?.(`viewflow: could not read ${statePath}; starting with empty annotations (${errorMessage(error)})`);
    state = makeEmptyState();
  }
  let writeTail = Promise.resolve();
  let metaRevision = 1;
  const graphCache = new Map();
  let recordsCache = { at: 0, records: null };
  const ownedActivations = new Map();
  const pauseSettlingUntil = new Map();
  const pausedGateIds = new Set();
  const pausedHeldCounts = new Map();
  const pauseGateListeners = new Map();
  const scheduleRunsInFlight = new Set();
  const guardrailCheckInFlight = new Set();
  for (const rootMeta of Object.values(state.roots || {})) {
    for (const [nodeId, meta] of Object.entries(rootMeta?.nodes || {})) {
      if (meta?.paused === true) pausedGateIds.add(nodeId);
    }
  }
  let modelsCache = null;
  let modelsAt = 0;
  const pricingFilePath = join(stateDir, 'model-pricing.json');
  let pricingBook = { providers: BUNDLED_PRICING_PROVIDERS };
  let pricingSource = 'bundled';
  let pricingFetchedAt = 0;
  let pricingCheckedAt = 0;
  let pricingError = null;
  let pricingPromise = null;
  let usdCnyRate = FALLBACK_USD_CNY;
  let usdCnySource = 'fallback';
  let usdCnyFetchedAt = 0;
  let localProviderCache = new Map();
  let localProviderCheckedAt = 0;

  function configuredProviderBaseUrls() {
    const urls = new Map();
    try {
      const configService = typeof ctx.get === 'function' ? ctx.get('config') : null;
      const config = configService?.resolveConfigByPackage?.('@deepseek-ai/dsh-llm-pi-ai');
      if (!config) return urls;
      let providers = config.providers;
      if (providers && typeof providers.get === 'function') providers = providers.get();
      if (!isRecord(providers)) return urls;
      for (const [id, rawEntry] of Object.entries(providers)) {
        let entry = rawEntry;
        if (entry && typeof entry.get === 'function') entry = entry.get();
        if (!isRecord(entry)) continue;
        const baseURL = typeof entry.baseURL === 'string' ? entry.baseURL
          : (typeof entry.baseUrl === 'string' ? entry.baseUrl : '');
        if (baseURL) urls.set(id, baseURL);
      }
    } catch {
      // The config service is optional; provider id/name hints still work without it.
    }
    return urls;
  }

  function refreshLocalProviderCache() {
    if (Date.now() - localProviderCheckedAt < 30000) return localProviderCache;
    const next = new Map();
    try {
      const providers = typeof ctx.llm?.listProviders === 'function' ? ctx.llm.listProviders() : [];
      for (const provider of Array.isArray(providers) ? providers : []) {
        if (!isRecord(provider) || typeof provider.id !== 'string' || !provider.id) continue;
        next.set(provider.id, {
          name: typeof provider.name === 'string' ? provider.name : provider.id,
          local: isLocalProviderName(provider.id) || isLocalProviderName(provider.name),
        });
      }
    } catch {
      // A provider catalog failure should only disable hint-based detection.
    }
    for (const [id, baseURL] of configuredProviderBaseUrls()) {
      const existing = next.get(id) || { name: id, local: isLocalProviderName(id) };
      next.set(id, { ...existing, baseURL, local: existing.local || isLocalEndpoint(baseURL) });
    }
    localProviderCache = next;
    localProviderCheckedAt = Date.now();
    return next;
  }

  function isLocalModelProvider(providerId) {
    const id = String(providerId ?? '');
    if (!id) return false;
    const cached = refreshLocalProviderCache().get(id);
    if (cached?.local) return true;
    return isLocalProviderName(id);
  }

  function pricingSummary() {
    return {
      source: pricingSource,
      fetchedAt: pricingFetchedAt || null,
      currency: 'CNY',
      quoteCurrency: 'USD',
      fxUsdCny: usdCnyRate,
      fxSource: usdCnySource,
      fxFetchedAt: usdCnyFetchedAt || null,
      unit: 'per_1m_tokens',
      error: pricingError,
      peakRule: 'deepseek_peak_2x_asia_shanghai_weekdays_09_12_14_18',
    };
  }

  async function readPricingCache() {
    try {
      const raw = JSON.parse(await readFile(pricingFilePath, 'utf8'));
      if (!isRecord(raw) || !isRecord(raw.book) || !isRecord(raw.book.providers)) return null;
      if (typeof raw.fetchedAt !== 'number' || Date.now() - raw.fetchedAt > PRICE_CACHE_MAX_AGE_MS) return null;
      if (!Object.values(raw.book.providers).some(provider => isRecord(provider) && isRecord(provider.models))) return null;
      return {
        fetchedAt: raw.fetchedAt,
        source: typeof raw.source === 'string' && raw.source ? raw.source : PRICE_SOURCE_URL,
        book: raw.book,
        fx: isRecord(raw.fx) && typeof raw.fx.usdCny === 'number' && Number.isFinite(raw.fx.usdCny) && raw.fx.usdCny > 0.1 && raw.fx.usdCny < 100
          ? {
              usdCny: raw.fx.usdCny,
              source: typeof raw.fx.source === 'string' ? raw.fx.source : FX_SOURCE_URL,
              fetchedAt: typeof raw.fx.fetchedAt === 'number' ? raw.fx.fetchedAt : 0,
            }
          : null,
      };
    } catch {
      return null;
    }
  }

  async function writePricingCache() {
    try {
      await mkdir(stateDir, { recursive: true });
      const temp = `${pricingFilePath}.${process.pid}.${Date.now()}.${Math.random().toString(16).slice(2)}.tmp`;
      await writeFile(temp, JSON.stringify({
        version: 2,
        fetchedAt: pricingFetchedAt,
        source: pricingSource,
        book: pricingBook,
        fx: { usdCny: usdCnyRate, source: usdCnySource, fetchedAt: usdCnyFetchedAt },
      }), 'utf8');
      await rename(temp, pricingFilePath);
    } catch (error) {
      log.warn?.(`viewflow: could not cache the pricing catalog: ${errorMessage(error)}`);
    }
  }

  async function ensurePricing(force = false) {
    const now = Date.now();
    if (!force && pricingBook && now - pricingCheckedAt < (pricingError ? PRICE_FAILURE_RETRY_MS : PRICE_TTL_MS)) return pricingBook;
    if (pricingPromise) return pricingPromise;
    pricingPromise = (async () => {
      if (!force) {
        const cached = await readPricingCache();
        if (cached) {
          pricingBook = { providers: cached.book.providers };
          pricingSource = cached.source;
          pricingFetchedAt = cached.fetchedAt;
          pricingCheckedAt = Date.now();
          pricingError = null;
          if (cached.fx) {
            usdCnyRate = cached.fx.usdCny;
            usdCnySource = cached.fx.source;
            usdCnyFetchedAt = cached.fx.fetchedAt;
          }
          const priceFresh = Date.now() - pricingFetchedAt < PRICE_TTL_MS;
          const fxFresh = usdCnyFetchedAt > 0 && Date.now() - usdCnyFetchedAt < PRICE_TTL_MS;
          if (priceFresh && fxFresh) return pricingBook;
        }
      }
      if (process.env.VIEWFLOW_OFFLINE === '1') {
        pricingCheckedAt = Date.now();
        return pricingBook;
      }
      const failures = [];
      try {
        if (typeof globalThis.fetch !== 'function') throw new Error('fetch is unavailable');
        const response = await globalThis.fetch(PRICE_SOURCE_URL, {
          headers: { accept: 'application/json' },
          signal: AbortSignal.timeout(PRICE_FETCH_TIMEOUT_MS),
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const simplified = simplifyPricingCatalog(await response.json());
        if (!simplified) throw new Error('pricing catalog is empty');
        pricingBook = { providers: simplified.providers };
        pricingSource = PRICE_SOURCE_URL;
        pricingFetchedAt = Date.now();
        pricingCheckedAt = pricingFetchedAt;
      } catch (error) {
        if (!pricingBook) pricingBook = { providers: BUNDLED_PRICING_PROVIDERS };
        failures.push(`pricing: ${errorMessage(error)}`);
      }
      try {
        if (typeof globalThis.fetch !== 'function') throw new Error('fetch is unavailable');
        const response = await globalThis.fetch(FX_SOURCE_URL, {
          headers: { accept: 'application/json' },
          signal: AbortSignal.timeout(PRICE_FETCH_TIMEOUT_MS),
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        const rate = Number(data?.rates?.CNY);
        if (!Number.isFinite(rate) || rate <= 0.1 || rate >= 100) throw new Error('invalid USD/CNY rate');
        usdCnyRate = rate;
        usdCnySource = FX_SOURCE_URL;
        usdCnyFetchedAt = Date.now();
      } catch (error) {
        failures.push(`fx: ${errorMessage(error)}`);
      }
      pricingCheckedAt = Date.now();
      if (failures.length > 0) {
        pricingError = clip(failures.join('; '), 200);
        log.warn?.(`viewflow: pricing/fx refresh failed; keeping available cache/fallback (${pricingError})`);
      } else {
        pricingError = null;
      }
      await writePricingCache();
      return pricingBook;
    })().finally(() => { pricingPromise = null; });
    return pricingPromise;
  }

  function invalidateGraphs() {
    metaRevision += 1;
    graphCache.clear();
  }

  function saveState() {
    const snapshot = JSON.stringify(state, null, 2);
    const task = writeTail.then(async () => {
      await mkdir(stateDir, { recursive: true });
      const temp = `${statePath}.${process.pid}.${Date.now()}.${Math.random().toString(16).slice(2)}.tmp`;
      await writeFile(temp, snapshot, 'utf8');
      await rename(temp, statePath);
    });
    writeTail = task.catch(() => {});
    return task;
  }

  async function loadRecords(force = false) {
    const now = Date.now();
    if (!force && recordsCache.records && now - recordsCache.at < 1200) return recordsCache.records;
    const records = await ctx.sessionQuery.listSessions();
    recordsCache = { at: now, records };
    return records;
  }

  async function resolveRootId(sessionId) {
    let id = String(sessionId ?? '').trim();
    if (!id) throw new ViewflowError('bad_request', 'sessionId is required');
    const seen = new Set();
    for (let i = 0; i < 64; i += 1) {
      if (!id || seen.has(id)) break;
      seen.add(id);
      let header = ctx.agents.get(id)?.session?.header;
      if (!header) {
        const records = await loadRecords();
        header = records.find(record => record.header.id === id)?.header;
      }
      if (!header) return id;
      if (header.origin === 'subagent' && header.parentSession) {
        id = String(header.parentSession);
        continue;
      }
      return id;
    }
    return id;
  }

  async function observe(id) {
    if (typeof ctx.sessionQuery.observeSession !== 'function') {
      throw new ViewflowError('unavailable', 'Session query is unavailable in this DSH profile');
    }
    return ctx.sessionQuery.observeSession(id, { projectionMode: 'none' });
  }

  function disposeObservation(observation) {
    try {
      if (observation && typeof observation[Symbol.dispose] === 'function') observation[Symbol.dispose]();
      else if (observation && typeof observation.dispose === 'function') observation.dispose();
    } catch {
      // A read lease is best-effort cleanup; never mask the observed result.
    }
  }

  async function analyzeSession(sessionId, book = { providers: BUNDLED_PRICING_PROVIDERS }) {
    const observation = await observe(sessionId);
    try {
      const header = observation.header;
      const inherited = Number(observation.inheritedEventCount ?? 0);
      const events = Array.isArray(observation.events) ? observation.events : [];
      const own = events.filter(event => Number(event.seq) >= inherited);
      const result = emptyAnalysis(header);
      result.ownEventCount = own.length;
      let requestModel = null;
      let requestSeq = -1;
      let selectionModel = null;
      let selectionSeq = -1;
      let assistantModel = null;
      let assistantSeq = -1;
      for (const event of own) {
        const data = isRecord(event.data) ? event.data : {};
        const seq = Number(event.seq ?? 0);
        if (event.time > (result.lastEventAt ?? 0)) result.lastEventAt = event.time;
        switch (event.type) {
          case 'session/title':
            if (typeof data.title === 'string' && data.title.trim()) result.title = data.title.trim();
            break;
          case 'user/message':
            result.userMessages += 1;
            if (!isNoiseUserMessage(data) && typeof event.time === 'number') {
              result.lastUserMessageAt = Math.max(result.lastUserMessageAt, event.time);
            }
            if (!result.taskAuto && !isNoiseUserMessage(data)) {
              const text = extractText(data.content).trim();
              if (text) result.taskAuto = clip((typeof data.source?.kind === 'string' && /agent/i.test(data.source.kind) ? (stripAgentEnvelope(text) || text) : text), MAX_AGENT_TASK);
            }
            break;
          case 'assistant/message': {
            result.assistantMessages += 1;
            const message = isRecord(data.message) ? data.message : {};
            const text = extractText(message.content).trim();
            if (text) result.lastAssistantText = clip(text, 1000);
            if (isRecord(message.source) && typeof message.source.provider === 'string' && typeof message.source.model === 'string') {
              assistantModel = { provider: message.source.provider, model: message.source.model };
              assistantSeq = seq;
            }
            const usage = isRecord(data.usage) ? data.usage : null;
            if (usage) {
              const input = Math.max(0, Number(usage.inputTokens) || 0);
              const output = Math.max(0, Number(usage.outputTokens) || 0);
              const cacheRead = Math.max(0, Number(usage.cacheReadTokens) || 0);
              const cacheWrite = Math.max(0, Number(usage.cacheWriteTokens) || 0);
              const sum = input + output + cacheRead + cacheWrite;
              const total = typeof usage.totalTokens === 'number' && Number.isFinite(usage.totalTokens) ? Math.max(0, usage.totalTokens) : sum;
              result.usage.inputTokens += input;
              result.usage.outputTokens += output;
              result.usage.cacheReadTokens += cacheRead;
              result.usage.cacheWriteTokens += cacheWrite;
              result.usage.totalTokens += total;
              result.usage.calls += 1;
              result.totalTokens += total;
              const actualProvider = typeof message.source?.provider === 'string'
                ? message.source.provider : (requestModel?.provider ?? assistantModel?.provider ?? '');
              const actualModel = typeof message.source?.model === 'string'
                ? message.source.model : (requestModel?.model ?? assistantModel?.model ?? '');
              const key = `${actualProvider || 'unknown'}/${actualModel || 'unknown'}`;
              if (isLocalModelProvider(actualProvider)) {
                result.cost.freeCalls += 1;
                if (!result.cost.freeModels.includes(key)) result.cost.freeModels.push(key);
              } else {
                const price = findModelPrice(book, actualProvider, actualModel);
                const callCost = usageCostUsd({ inputTokens: input, outputTokens: output, cacheReadTokens: cacheRead, cacheWriteTokens: cacheWrite }, price, event.time);
                if (callCost === null) {
                  result.cost.unpricedCalls += 1;
                  if (!result.cost.unpricedModels.includes(key)) result.cost.unpricedModels.push(key);
                } else {
                  result.cost.usd += callCost;
                  result.cost.pricedCalls += 1;
                }
              }
            }
            break;
          }
          case 'request/header': {
            const config = isRecord(data.header?.config) ? data.header.config : null;
            if (config && typeof config.provider === 'string' && typeof config.model === 'string') {
              requestModel = {
                provider: config.provider,
                model: config.model,
                ...(typeof config.reasoningEffort === 'string' ? { reasoningEffort: config.reasoningEffort } : {}),
              };
              requestSeq = seq;
            }
            break;
          }
          case 'model/selection':
            if (typeof data.provider === 'string' && typeof data.model === 'string') {
              selectionModel = {
                provider: data.provider,
                model: data.model,
                ...(typeof data.reasoningEffort === 'string' ? { reasoningEffort: data.reasoningEffort } : {}),
              };
              selectionSeq = seq;
            }
            break;
          case 'todo/write':
            if (Array.isArray(data.todos)) {
              result.todos = data.todos.filter(item => isRecord(item) && typeof item.content === 'string')
                .map(item => ({ content: clip(item.content, 500), status: item.status === 'completed' ? 'completed' : item.status === 'in_progress' ? 'in_progress' : 'pending' }));
            }
            break;
          case 'turn/start':
            result.openTurn = true;
            result.turnCount += 1;
            break;
          case 'turn/end':
            result.openTurn = false;
            result.lastTurnReason = typeof data.reason?.kind === 'string' ? data.reason.kind : null;
            break;
          case 'subagent/catalog':
            if (typeof data.childId === 'string') {
              result.catalog.push({
                childId: String(data.childId),
                name: typeof data.name === 'string' ? data.name : null,
                label: typeof data.label === 'string' ? data.label : null,
                mode: typeof data.mode === 'string' ? data.mode : 'unknown',
                childCreatedAt: typeof data.childCreatedAt === 'number' ? data.childCreatedAt : null,
              });
            }
            break;
          case 'subagent/descriptor':
            result.descriptor = data;
            break;
          case 'tool/call':
            result.toolCalls += 1;
            break;
          default:
            break;
        }
      }
      // Remove duplicate catalog entries while keeping first-seen order.
      const seenChildren = new Set();
      result.catalog = result.catalog.filter(entry => {
        if (seenChildren.has(entry.childId)) return false;
        seenChildren.add(entry.childId);
        return true;
      });
      if (selectionModel && selectionSeq > requestSeq) result.model = selectionModel;
      else if (requestModel) result.model = requestModel;
      else if (selectionModel) result.model = selectionModel;
      else if (assistantModel) result.model = assistantModel;
      else if (result.descriptor && typeof result.descriptor.agentProvider === 'string' && typeof result.descriptor.agentModel === 'string') {
        result.model = { provider: result.descriptor.agentProvider, model: result.descriptor.agentModel };
      } else if (assistantSeq >= 0) result.model = assistantModel;
      const workflow = analyzeWorkflow(own);
      result.runs = workflow.runs;
      result.workflowByChild = workflow.workflowByChild;
      result.cost.known = result.cost.unpricedCalls === 0;
      return result;
    } finally {
      disposeObservation(observation);
    }
  }

  async function buildTranscript(sessionId) {
    const observation = await observe(sessionId);
    try {
      const inherited = Number(observation.inheritedEventCount ?? 0);
      const events = Array.isArray(observation.events) ? observation.events : [];
      const own = events.filter(event => Number(event.seq) >= inherited);
      return analyzeTranscript(own);
    } finally {
      disposeObservation(observation);
    }
  }

  function metaFor(rootId) {
    return state.roots[rootId] ?? null;
  }

  function nodeMeta(rootId, nodeId) {
    return metaFor(rootId)?.nodes?.[nodeId] ?? {};
  }

  function computedStatus(analysis, liveStatus, workflowOutcome, isRoot, paused = false) {
    if (liveStatus === 'running') return 'running';
    if (paused) return 'paused';
    if (workflowOutcome === 'failed') return 'error';
    if (workflowOutcome === 'cancelled') return 'cancelled';
    if (workflowOutcome === 'completed') return 'done';
    if (analysis.lastTurnReason === 'error') return 'error';
    if (analysis.lastTurnReason === 'aborted' || analysis.lastTurnReason === 'interrupted') return 'cancelled';
    if (isRoot) return liveStatus ? 'idle' : (analysis.turnCount > 0 ? 'done' : 'idle');
    return liveStatus ? 'idle' : (analysis.turnCount > 0 ? 'done' : 'waiting');
  }

  function computedProgress(manualProgress, analysis, status) {
    if (typeof manualProgress === 'number' && Number.isFinite(manualProgress)) {
      return { progress: clamp(Math.round(manualProgress), 0, 100), progressSource: 'manual' };
    }
    const todos = Array.isArray(analysis.todos) ? analysis.todos : null;
    if (todos && todos.length > 0) {
      const completed = todos.filter(todo => todo.status === 'completed').length;
      return {
        progress: Math.round((completed / todos.length) * 100),
        progressSource: 'todos',
        checklist: todos.map(todo => ({ content: todo.content, status: todo.status })),
      };
    }
    if (status === 'done') return { progress: 100, progressSource: 'status', checklist: [] };
    return { progress: null, progressSource: 'none', checklist: [] };
  }

  function makeNodeBase({ id, parent, root, sessionId, external, name, fullName, label, workflow, status, analysis, live }) {
    const meta = nodeMeta(root, id);
    const progressInfo = computedProgress(meta.progress, analysis, status);
    const itemCount = (kind) => (Array.isArray(meta[kind]) ? meta[kind].length : 0);
    const taskAuto = analysis.taskAuto || analysis.descriptor?.label || label || null;
    let task = analysis.taskAuto || analysis.descriptor?.label || label || null;
    let taskSource = task ? 'conversation' : 'none';
    let taskAuthor = null;
    if (typeof meta.task === 'string' && meta.task.trim()) {
      task = meta.task;
      taskSource = 'manual';
      taskAuthor = meta.taskAuthor === 'user' ? 'user' : 'agent';
    }
    if (!task && workflow?.runName) {
      task = `${workflow.runName}${workflow.phase ? ` · ${workflow.phase}` : ''}`;
      taskSource = 'workflow';
    }
    const model = analysis.model && typeof analysis.model.provider === 'string' && typeof analysis.model.model === 'string'
      ? { provider: analysis.model.provider, model: analysis.model.model, ...(analysis.model.reasoningEffort ? { reasoningEffort: analysis.model.reasoningEffort } : {}) }
      : null;
    return {
      id,
      sessionId: sessionId ?? id,
      name,
      fullName,
      label: label ?? null,
      title: analysis.title ?? label ?? analysis.descriptor?.label ?? null,
      parentId: parent?.id ?? null,
      isRoot: !parent,
      external: Boolean(external),
      role: !parent ? 'lead' : workflow ? 'workflow' : 'subagent',
      depth: parent ? parent.depth + 1 : 0,
      task,
      taskSource,
      ...(taskSource === 'manual' ? { taskAuthor } : {}),
      ...(typeof meta.taskUpdatedAt === 'number' ? { taskUpdatedAt: meta.taskUpdatedAt } : {}),
      taskAuto: taskAuto ?? null,
      status,
      turnCount: analysis.turnCount ?? 0,
      lastTurnReason: analysis.lastTurnReason ?? null,
      model,
      progress: progressInfo.progress,
      progressSource: progressInfo.progressSource,
      ...(typeof meta.progressUpdatedAt === 'number' ? { progressUpdatedAt: meta.progressUpdatedAt } : {}),
      checklist: progressInfo.checklist ?? (Array.isArray(analysis.todos) ? analysis.todos.map(todo => ({ content: todo.content, status: todo.status })) : []),
      goals: Array.isArray(meta.goals) ? meta.goals : [],
      requirements: Array.isArray(meta.requirements) ? meta.requirements : [],
      boundaries: Array.isArray(meta.boundaries) ? meta.boundaries : [],
      itemCounts: {
        goals: itemCount('goals'),
        requirements: itemCount('requirements'),
        boundaries: itemCount('boundaries'),
      },
      workflow: workflow ? {
        runId: workflow.runId,
        runName: workflow.runName,
        description: workflow.description ?? null,
        phase: workflow.phase ?? null,
      } : null,
      live: Boolean(live),
      paused: status === 'paused',
      childLimit: typeof meta.childLimit === 'number' ? meta.childLimit : null,
      budgetCny: typeof meta.budgetCny === 'number' ? meta.budgetCny : null,
      usage: {
        inputTokens: analysis.usage?.inputTokens ?? 0,
        outputTokens: analysis.usage?.outputTokens ?? 0,
        cacheReadTokens: analysis.usage?.cacheReadTokens ?? 0,
        cacheWriteTokens: analysis.usage?.cacheWriteTokens ?? 0,
        totalTokens: analysis.usage?.totalTokens ?? 0,
        calls: analysis.usage?.calls ?? 0,
      },
      cost: {
        usd: analysis.cost?.usd ?? 0,
        pricedCalls: analysis.cost?.pricedCalls ?? 0,
        freeCalls: analysis.cost?.freeCalls ?? 0,
        freeModels: analysis.cost?.freeModels ?? [],
        unpricedCalls: analysis.cost?.unpricedCalls ?? 0,
        unpricedModels: analysis.cost?.unpricedModels ?? [],
        known: analysis.cost?.known ?? true,
      },
      stats: {
        turns: analysis.turnCount ?? 0,
        userMessages: analysis.userMessages ?? 0,
        assistantMessages: analysis.assistantMessages ?? 0,
        toolCalls: analysis.toolCalls ?? 0,
        totalTokens: analysis.usage?.totalTokens ?? analysis.totalTokens ?? 0,
      },
      lastAssistantText: analysis.lastAssistantText ?? null,
      lastActivityAt: analysis.lastEventAt ?? null,
      metaUpdatedAt: typeof meta.updatedAt === 'number' ? meta.updatedAt : null,
      position: { x: 0, y: 0 },
      positionManual: Boolean(meta.position),
      _metaPosition: meta.position ?? null,
    };
  }

  async function buildGraph(rootId) {
    const records = await loadRecords();
    // Never block graph rendering on the pricing network request. Use the
    // current book (cache or bundled snapshot) immediately and refresh it in
    // the background; the next graph poll picks up the new rates.
    const book = pricingBook;
    const fxRate = usdCnyRate;
    if (!pricingPromise && Date.now() - pricingCheckedAt >= (pricingError ? PRICE_FAILURE_RETRY_MS : PRICE_TTL_MS)) {
      void ensurePricing().catch(() => {});
    }
    const headerById = new Map(records.map(record => [record.header.id, record.header]));
    const rootMeta = metaFor(rootId)?.nodes ?? {};
    const nodes = [];
    const edges = [];
    const runs = [];
    const warnings = [];
    const visited = new Set();
    let leafCursor = 0;

    const addRun = (ownerId, ownerName, run) => {
      runs.push({ ...run, ownerId, ownerName });
    };

    async function addSessionNode(sessionId, parent, origin = {}) {
      if (visited.has(sessionId)) return null;
      visited.add(sessionId);
      const isRoot = parent === null;
      let analysis;
      let analysisFailed = false;
      try {
        analysis = await analyzeSession(sessionId, book);
      } catch (error) {
        if (isRoot) throw new ViewflowError('root_not_found', `无法读取工作流根会话 ${sessionId}：${errorMessage(error)}`);
        warnings.push(`无法读取 ${parent ? parent.fullName + ' / ' : ''}${clip(sessionId, 18)}：${errorMessage(error)}`);
        const header = headerById.get(sessionId) ?? { id: sessionId, createdAt: 0 };
        analysis = emptyAnalysis(header);
        analysisFailed = true;
      }
      const liveAgent = ctx.agents.get(sessionId);
      const liveStatus = liveAgent?.status;
      const existingMeta = nodeMeta(rootId, sessionId);
      const pauseSettling = (pauseSettlingUntil.get(sessionId) ?? 0) > Date.now();
      const newUserActivity = typeof existingMeta.pausedAt === 'number'
        && analysis.lastUserMessageAt > existingMeta.pausedAt;
      const stalePause = existingMeta.paused === true
        && (newUserActivity || (liveStatus === 'running' && !pauseSettling));
      if (stalePause) {
        pausedGateIds.delete(sessionId);
        pausedHeldCounts.delete(sessionId);
        // New work started (for example from the DSH chat UI): the old
        // interrupted marker is no longer current, so clear it lazily.
        void mutateRootMeta(rootId, (root) => {
          const meta = root.nodes?.[sessionId];
          if (meta) {
            delete meta.paused;
            delete meta.pausedAt;
          }
        }).catch((error) => log.warn?.(`viewflow: could not clear stale paused marker for ${sessionId}: ${errorMessage(error)}`));
      }
      const effectivePaused = existingMeta.paused === true && !stalePause && liveStatus !== 'running';
      const workflowInfo = origin.workflow ?? null;
      const customName = typeof existingMeta.displayName === 'string' && existingMeta.displayName.trim() ? existingMeta.displayName.trim().slice(0, 80) : null;
      const baseName = customName || (isRoot ? 'lead' : (origin.name || (analysis.descriptor?.label ? String(analysis.descriptor.label).toLowerCase().replace(/[^a-z0-9-]+/g, '-').slice(0, 24) : '') || `agent-${sessionId.slice(-4)}`));
      const fullName = isRoot ? baseName : (parent.fullName === 'lead' || parent.isRoot ? baseName : `${parent.fullName}/${baseName}`);
      const status = computedStatus(analysis, liveStatus, workflowInfo?.outcome ?? null, isRoot, effectivePaused);
      const node = makeNodeBase({
        id: sessionId,
        parent,
        root: rootId,
        sessionId,
        external: false,
        name: baseName,
        fullName,
        label: origin.label ?? analysis.descriptor?.label ?? null,
        workflow: workflowInfo,
        status,
        analysis,
        live: liveAgent,
      });
      node.sessionAvailable = true;
      node.usageIncomplete = analysisFailed;
      node.continuable = isRoot ? true : (origin.catalogMode === 'continuable' || analysis.descriptor?.mode === 'continuable');
      nodes.push(node);
      if (parent) {
        edges.push({
          id: `${parent.id}->${sessionId}`,
          from: parent.id,
          to: sessionId,
          kind: workflowInfo ? 'workflow' : 'subagent',
          workflowRunId: workflowInfo?.runId ?? null,
          workflowName: workflowInfo?.runName ?? null,
          phase: workflowInfo?.phase ?? null,
        });
      }
      for (const run of analysis.runs) addRun(sessionId, fullName, run);
      for (const entry of analysis.catalog) {
        if (!entry.childId || entry.childId === sessionId) continue;
        if (nodeMeta(rootId, entry.childId).hidden === true) continue;
        const childWorkflow = analysis.workflowByChild.get(entry.childId) ?? null;
        if (entry.mode === 'external') {
          await addExternalNode(entry, node, childWorkflow);
        } else {
          await addSessionNode(entry.childId, node, {
            name: entry.name,
            label: entry.label,
            catalogMode: entry.mode,
            workflow: childWorkflow,
          });
        }
      }
      // Header-based fallback for local children missing from the durable catalog.
      for (const record of records) {
        const header = record.header;
        if (header.origin !== 'subagent' || header.parentSession !== sessionId) continue;
        if (visited.has(header.id)) continue;
        if (nodeMeta(rootId, header.id).hidden === true) continue;
        if (!analysis.catalog.some(entry => entry.childId === header.id)) {
          await addSessionNode(header.id, node, { workflow: analysis.workflowByChild.get(header.id) ?? null });
        }
      }
      return node;
    }

    async function addExternalNode(entry, parent, workflowInfo) {
      const id = String(entry.childId);
      if (visited.has(id)) return;
      visited.add(id);
      let status = 'waiting';
      if (workflowInfo?.outcome === 'completed') status = 'done';
      else if (workflowInfo?.outcome === 'failed') status = 'error';
      else if (workflowInfo?.outcome === 'cancelled') status = 'cancelled';
      else if (workflowInfo?.runStopReason === 'completed') status = 'done';
      else if (workflowInfo?.runStopReason === 'error') status = 'error';
      else if (workflowInfo?.runStopReason === 'cancelled') status = 'cancelled';
      const customName = typeof nodeMeta(rootId, id).displayName === 'string' && nodeMeta(rootId, id).displayName.trim() ? nodeMeta(rootId, id).displayName.trim().slice(0, 80) : null;
      const baseName = customName || entry.name || 'external';
      const fullName = parent.fullName === 'lead' || parent.isRoot ? baseName : `${parent.fullName}/${baseName}`;
      const analysis = emptyAnalysis({ id, createdAt: entry.childCreatedAt ?? 0 });
      const node = makeNodeBase({
        id,
        parent,
        root: rootId,
        sessionId: null,
        external: true,
        name: baseName,
        fullName,
        label: entry.label ?? null,
        workflow: workflowInfo,
        status,
        analysis: { ...analysis, taskAuto: entry.label || null, descriptor: null },
        live: false,
      });
      node.sessionAvailable = false;
      node.continuable = false;
      node.usageIncomplete = true;
      node.usage = null;
      node.cost = null;
      nodes.push(node);
      edges.push({
        id: `${parent.id}->${id}`,
        from: parent.id,
        to: id,
        kind: workflowInfo ? 'workflow' : 'subagent',
        workflowRunId: workflowInfo?.runId ?? null,
        workflowName: workflowInfo?.runName ?? null,
        phase: workflowInfo?.phase ?? null,
      });
    }

    let rootNode;
    try {
      const rootHeader = headerById.get(rootId) ?? ctx.agents.get(rootId)?.session?.header ?? null;
      if (!rootHeader && !ctx.agents.get(rootId)) {
        // Still allow observing a persisted root that may be missing from a short-lived cache.
        const probe = await observe(rootId);
        disposeObservation(probe);
      }
      rootNode = await addSessionNode(rootId, null);
    } catch (error) {
      if (error instanceof ViewflowError) throw error;
      throw new ViewflowError('root_not_found', `无法读取工作流根会话 ${rootId}：${errorMessage(error)}`);
    }
    if (!rootNode) throw new ViewflowError('root_not_found', `无法读取工作流根会话 ${rootId}`);

    // Manual blueprint wires are stored per root and merged after the real
    // delegation/workflow edges. They are presentation/orchestration
    // annotations and never affect layout or DSH delegation authority.
    const nodeIds = new Set(nodes.map(node => node.id));
    const autoEdgeKeys = new Set(edges.map(edge => `${edge.from}->${edge.to}`));
    const manualEdgeSeen = new Set();
    for (const manualEdge of normalizeRootEdges(metaFor(rootId)?.edges)) {
      const key = `${manualEdge.from}->${manualEdge.to}`;
      if (!nodeIds.has(manualEdge.from) || !nodeIds.has(manualEdge.to)) continue;
      if (manualEdge.from === manualEdge.to || autoEdgeKeys.has(key) || manualEdgeSeen.has(key)) continue;
      manualEdgeSeen.add(key);
      edges.push({
        id: `manual:${manualEdge.id}`,
        from: manualEdge.from,
        to: manualEdge.to,
        kind: 'manual',
        workflowRunId: null,
        workflowName: null,
        phase: null,
        createdAt: manualEdge.createdAt,
        source: manualEdge.source,
      });
    }
    const derivedChildren = new Map();
    const manualChildren = new Map();
    for (const edge of edges) {
      const bucket = edge.kind === 'manual' ? manualChildren : derivedChildren;
      if (!bucket.has(edge.from)) bucket.set(edge.from, []);
      bucket.get(edge.from).push(edge.to);
    }
    for (const node of nodes) {
      node.childCount = (derivedChildren.get(node.id) ?? []).length;
      node.manualEdgeCount = (manualChildren.get(node.id) ?? []).length;
      if (node.cost) node.cost.cny = node.cost.usd * fxRate;
    }

    // Subtree accounting: a parent's headline usage/cost includes its own calls
    // plus every descendant under the derived delegation/workflow edges.
    // Manual blueprint wires never contribute to cost aggregation.
    const byIdForAggregate = new Map(nodes.map(node => [node.id, node]));
    const aggregateCache = new Map();
    const aggregateFor = (id) => {
      if (aggregateCache.has(id)) return aggregateCache.get(id);
      const node = byIdForAggregate.get(id);
      let usage = node?.usage ? { ...node.usage } : null;
      let cost = node?.cost ? {
        usd: node.cost.usd,
        cny: node.cost.cny,
        pricedCalls: node.cost.pricedCalls,
        freeCalls: node.cost.freeCalls ?? 0,
        freeModels: [...(node.cost.freeModels ?? [])],
        unpricedCalls: node.cost.unpricedCalls,
        unpricedModels: [...(node.cost.unpricedModels ?? [])],
        known: node.cost.known,
      } : null;
      let incomplete = !node || node.usageIncomplete === true || !node.usage || !node.cost;
      for (const childId of derivedChildren.get(id) ?? []) {
        const child = aggregateFor(childId);
        incomplete = incomplete || child.incomplete;
        if (!child.usage) continue;
        if (!usage) usage = emptyUsage();
        if (!cost) cost = emptyCost();
        for (const key of Object.keys(usage)) usage[key] += child.usage[key] ?? 0;
        cost.usd += child.cost.usd;
        cost.cny += child.cost.cny;
        cost.pricedCalls += child.cost.pricedCalls;
        cost.freeCalls += child.cost.freeCalls ?? 0;
        for (const modelName of child.cost.freeModels ?? []) {
          if (!cost.freeModels.includes(modelName)) cost.freeModels.push(modelName);
        }
        cost.unpricedCalls += child.cost.unpricedCalls;
        for (const modelName of child.cost.unpricedModels) {
          if (!cost.unpricedModels.includes(modelName)) cost.unpricedModels.push(modelName);
        }
      }
      if (cost) cost.known = cost.unpricedCalls === 0;
      const result = { usage, cost, incomplete };
      aggregateCache.set(id, result);
      return result;
    };
    for (const node of nodes) {
      const aggregate = aggregateFor(node.id);
      node.subtreeUsage = aggregate.usage;
      node.subtreeCost = aggregate.cost;
      node.subtreeIncomplete = aggregate.incomplete;
    }
    const guardrails = normalizeGuardrails(state.roots[rootId]?.guardrails ?? {});
    const rootBudget = typeof guardrails.budgetCny === 'number' ? guardrails.budgetCny : null;
    for (const node of nodes) {
      const limit = node.isRoot ? (rootBudget ?? node.budgetCny) : node.budgetCny;
      const used = node.isRoot ? (node.subtreeCost?.cny ?? node.cost?.cny ?? 0) : (node.cost?.cny ?? 0);
      node.budget = typeof limit === 'number' && Number.isFinite(limit)
        ? { limitCny: limit, usedCny: used, pct: limit > 0 ? Math.round((used / limit) * 100) : 100, exceeded: used > limit, scope: node.isRoot && rootBudget !== null ? 'root' : 'node' }
        : null;
    }

    // Layout: depth columns, leaf-order vertical positions, human overrides win.
    const childrenByParent = new Map();
    for (const edge of edges) {
      if (edge.kind === 'manual') continue;
      if (!childrenByParent.has(edge.from)) childrenByParent.set(edge.from, []);
      childrenByParent.get(edge.from).push(edge.to);
    }
    const auto = new Map();
    function place(id, depth) {
      const childIds = childrenByParent.get(id) ?? [];
      let y;
      if (childIds.length === 0) {
        y = PAD + leafCursor * (CARD_HEIGHT + V_GAP);
        leafCursor += 1;
      } else {
        const childYs = childIds.map(childId => place(childId, depth + 1)).filter(value => typeof value === 'number');
        y = childYs.length ? (Math.min(...childYs) + Math.max(...childYs)) / 2 : PAD + leafCursor * (CARD_HEIGHT + V_GAP);
      }
      auto.set(id, { x: PAD + depth * (CARD_WIDTH + H_GAP), y: Math.round(y) });
      return y;
    }
    place(rootId, 0);
    for (const node of nodes) {
      const manual = node._metaPosition;
      const position = manual && Number.isFinite(manual.x) && Number.isFinite(manual.y) ? manual : auto.get(node.id) ?? { x: PAD, y: PAD };
      node.position = { x: Math.round(position.x), y: Math.round(position.y) };
      node.positionManual = Boolean(manual && Number.isFinite(manual.x) && Number.isFinite(manual.y));
      delete node._metaPosition;
    }
    let maxX = 0;
    let maxY = 0;
    for (const node of nodes) {
      maxX = Math.max(maxX, node.position.x + CARD_WIDTH);
      maxY = Math.max(maxY, node.position.y + CARD_HEIGHT);
    }
    const counts = { running: 0, idle: 0, done: 0, error: 0, cancelled: 0, waiting: 0, paused: 0 };
    let progressSum = 0;
    let progressKnown = 0;
    const rootAggregate = aggregateCache.get(rootId) ?? { usage: null, cost: null };
    const totalTokens = rootAggregate.usage?.totalTokens ?? 0;
    const totalCostUsd = rootAggregate.cost?.usd ?? 0;
    const totalCostCny = rootAggregate.cost?.cny ?? 0;
    for (const node of nodes) {
      if (typeof counts[node.status] === 'number') counts[node.status] += 1;
      if (typeof node.progress === 'number') {
        progressSum += node.progress;
        progressKnown += 1;
      }
    }
    const rootInfo = nodes.find(node => node.id === rootId) ?? rootNode;
    const title = rootInfo.title || rootInfo.task || rootId;
    return {
      rootId,
      rootTitle: clip(title, 120),
      generatedAt: Date.now(),
      metaRevision,
      layout: { cardWidth: CARD_WIDTH, cardHeight: CARD_HEIGHT, hGap: H_GAP, vGap: V_GAP, pad: PAD },
      bounds: { width: Math.max(480, Math.round(maxX + PAD)), height: Math.max(360, Math.round(maxY + PAD)) },
      nodes,
      edges,
      runTotal: runs.length,
      runs: runs.slice(-12),
      pricing: pricingSummary(),
      guardrails,
      guardrailEvents: Array.isArray(state.roots[rootId]?.guardrailEvents) ? state.roots[rootId].guardrailEvents.slice(-30) : [],
      workflowRuns: Array.isArray(state.roots[rootId]?.workflowRuns) ? state.roots[rootId].workflowRuns.slice(-20) : [],
      auditLog: Array.isArray(state.roots[rootId]?.auditLog) ? state.roots[rootId].auditLog.slice(-100) : [],
      canUndo: Array.isArray(state.roots[rootId]?.undoStack) && state.roots[rootId].undoStack.length > 0,
      canRedo: Array.isArray(state.roots[rootId]?.redoStack) && state.roots[rootId].redoStack.length > 0,
      stats: {
        agents: nodes.length,
        running: counts.running,
        idle: counts.idle,
        done: counts.done,
        error: counts.error,
        cancelled: counts.cancelled,
        waiting: counts.waiting,
        paused: counts.paused,
        totalTokens,
        totalCostUsd,
        totalCostCny,
        progressAverage: progressKnown ? Math.round(progressSum / progressKnown) : null,
      },
      warnings: warnings.slice(0, 8),
    };
  }

  function hasActiveGuardrails(rootId) {
    const guard = state.roots[rootId]?.guardrails;
    if (!isRecord(guard) || !guard.onExceed || guard.onExceed === 'warn') return false;
    return (typeof guard.budgetCny === 'number') || (typeof guard.maxTokensPerAgent === 'number');
  }

  function scheduleGuardrailCheck(rootId) {
    if (!hasActiveGuardrails(rootId) || guardrailCheckInFlight.has(rootId)) return;
    guardrailCheckInFlight.add(rootId);
    setTimeout(() => {
      void evaluateGuardrails(rootId)
        .catch((error) => log.warn?.(`viewflow: guardrail check failed for ${rootId}: ${errorMessage(error)}`))
        .finally(() => guardrailCheckInFlight.delete(rootId));
    }, 0);
  }

  async function evaluateGuardrails(rootId) {
    const graph = await getGraph({ rootId, fresh: true });
    const guard = graph.guardrails;
    if (!guard || !guard.onExceed || guard.onExceed === 'warn') return;
    const events = [];
    for (const node of graph.nodes) {
      if (node.status !== 'running') continue;
      const reasons = [];
      if (node.budget?.exceeded) reasons.push({ kind: 'budget', usedCny: node.budget.usedCny, limitCny: node.budget.limitCny });
      if (typeof guard.maxTokensPerAgent === 'number') {
        const tokens = node.subtreeUsage?.totalTokens ?? node.usage?.totalTokens ?? 0;
        if (tokens > guard.maxTokensPerAgent) reasons.push({ kind: 'tokens', tokens, limit: guard.maxTokensPerAgent });
      }
      if (reasons.length === 0) continue;
      let action = guard.onExceed === 'stop' ? 'stop' : 'pause';
      let error = null;
      try {
        if (action === 'stop') await stopAgent(rootId, node.id);
        else await pauseAgent(rootId, node.id);
      } catch (actionError) {
        action = 'failed';
        error = clip(errorMessage(actionError), 300);
      }
      events.push({
        at: Date.now(), nodeId: node.id, nodeName: node.fullName || node.name || null,
        kind: reasons[0].kind, reasons, action, ...(error ? { error } : {}),
      });
    }
    if (events.length === 0) return;
    await mutateRootMeta(rootId, (root) => {
      if (!Array.isArray(root.guardrailEvents)) root.guardrailEvents = [];
      root.guardrailEvents.push(...events);
      if (root.guardrailEvents.length > 100) root.guardrailEvents = root.guardrailEvents.slice(-100);
    });
  }

  async function getGraph({ sessionId, rootId, fresh = false } = {}) {
    const rid = rootId ? await resolveRootId(rootId) : await resolveRootId(sessionId);
    const cached = graphCache.get(rid);
    if (!fresh && cached && cached.metaRevision === metaRevision && Date.now() - cached.at < 900) return cached.graph;
    const graph = await buildGraph(rid);
    graphCache.set(rid, { at: Date.now(), metaRevision, graph });
    scheduleGuardrailCheck(rid);
    return graph;
  }

  async function listRoots(workspaceId = null) {
    const records = await loadRecords();
    const byId = new Map(records.map(record => [record.header.id, record.header]));
    const rootOf = (header) => {
      let current = header;
      const seen = new Set();
      while (current && current.origin === 'subagent' && current.parentSession && byId.has(current.parentSession) && !seen.has(current.id)) {
        seen.add(current.id);
        current = byId.get(current.parentSession);
      }
      return current;
    };
    const rootById = new Map();
    const counts = new Map();
    for (const record of records) {
      const root = rootOf(record.header) ?? record.header;
      counts.set(root.id, (counts.get(root.id) ?? 0) + 1);
      rootById.set(root.id, root);
    }
    let list = [...rootById.values()].map(header => ({
      id: header.id,
      title: null,
      nodeCount: counts.get(header.id) ?? 1,
      live: Boolean(ctx.agents.get(header.id)),
      running: ctx.agents.get(header.id)?.status === 'running',
      createdAt: header.createdAt ?? 0,
      cwd: typeof header.cwd === 'string' ? header.cwd : null,
    }));
    if (typeof workspaceId === 'string' && workspaceId) {
      const registry = ctx.get('workspaceRegistry');
      const workspace = registry?.get?.(workspaceId);
      if (workspace) {
        const ids = new Set(workspace.sessionIds);
        list = list.filter(item => ids.has(item.id));
      }
    }
    list.sort((a, b) => Number(b.live) - Number(a.live) || b.createdAt - a.createdAt);
    const top = list.slice(0, 40);
    try {
      if (typeof ctx.sessionQuery.readTitleSnapshots === 'function') {
        const titles = await ctx.sessionQuery.readTitleSnapshots(top.map(item => item.id));
        if (Array.isArray(titles)) {
          for (const result of titles) {
            if (result.status === 'fulfilled') {
              const title = result.value?.title?.title;
              const item = top.find(candidate => candidate.id === result.sessionId);
              if (item && typeof title === 'string' && title.trim()) item.title = title.trim();
            }
          }
        }
      }
    } catch {
      // Titles are optional for the root picker; ids remain selectable.
    }
    return top;
  }

  async function mutateRootMeta(rootId, mutate) {
    const before = Object.hasOwn(state.roots, rootId) ? structuredClone(state.roots[rootId]) : undefined;
    const root = state.roots[rootId] ?? (state.roots[rootId] = { nodes: {}, edges: [] });
    if (!isRecord(root.nodes)) root.nodes = {};
    if (!Array.isArray(root.edges)) root.edges = [];
    try {
      mutate(root);
      root.updatedAt = Date.now();
      await saveState();
    } catch (error) {
      if (before === undefined) delete state.roots[rootId];
      else state.roots[rootId] = before;
      if (error instanceof ViewflowError) throw error;
      throw new ViewflowError('persist_failed', `无法保存 Viewflow 数据：${errorMessage(error)}`);
    }
    invalidateGraphs();
  }

  function ensureNodeMeta(root, nodeId) {
    if (!isRecord(root.nodes[nodeId])) root.nodes[nodeId] = {};
    return root.nodes[nodeId];
  }

  async function updateNodePatch(rootId, nodeId, patch, actor) {
    if (!isRecord(patch)) throw new ViewflowError('bad_request', 'patch must be an object');
    const timestamp = Date.now();
    await mutateRootMeta(rootId, (root) => {
      const meta = ensureNodeMeta(root, nodeId);
      if (Object.hasOwn(patch, 'task')) {
        if (patch.task === null || (typeof patch.task === 'string' && patch.task.trim() === '')) {
          delete meta.task;
          delete meta.taskAuthor;
          delete meta.taskUpdatedAt;
        } else if (typeof patch.task === 'string') {
    if (patch.task.length > MAX_AGENT_TASK) throw new ViewflowError('bad_request', `task must be at most ${MAX_AGENT_TASK} characters`);
          meta.task = patch.task.trim();
          meta.taskAuthor = actor === 'agent' ? 'agent' : 'user';
          meta.taskUpdatedAt = timestamp;
        } else {
          throw new ViewflowError('bad_request', 'task must be a string or null');
        }
      }
      if (Object.hasOwn(patch, 'progress')) {
        if (patch.progress === null) {
          delete meta.progress;
          delete meta.progressUpdatedAt;
        } else if (typeof patch.progress === 'number' && Number.isFinite(patch.progress)) {
          meta.progress = clamp(Math.round(patch.progress), 0, 100);
          meta.progressUpdatedAt = timestamp;
        } else {
          throw new ViewflowError('bad_request', 'progress must be a number from 0 to 100, or null for automatic progress');
        }
      }
      if (Object.hasOwn(patch, 'budgetCny')) {
        if (patch.budgetCny === null) delete meta.budgetCny;
        else if (typeof patch.budgetCny === 'number' && Number.isFinite(patch.budgetCny) && patch.budgetCny >= 0 && patch.budgetCny <= 1e9) meta.budgetCny = patch.budgetCny;
        else throw new ViewflowError('bad_request', 'budgetCny must be a non-negative number or null');
      }
      if (Object.hasOwn(patch, 'displayName')) {
        if (patch.displayName === null) delete meta.displayName;
        else if (typeof patch.displayName === 'string') {
          const trimmed = patch.displayName.trim();
          if (trimmed) meta.displayName = trimmed.slice(0, 80);
          else delete meta.displayName;
        } else throw new ViewflowError('bad_request', 'displayName must be a string or null');
      }
      if (Object.hasOwn(patch, 'position')) {
        if (patch.position === null) {
          delete meta.position;
        } else if (isRecord(patch.position) && Number.isFinite(patch.position.x) && Number.isFinite(patch.position.y)) {
          meta.position = {
            x: clamp(Math.round(patch.position.x), -1000000, 1000000),
            y: clamp(Math.round(patch.position.y), -1000000, 1000000),
          };
        } else {
          throw new ViewflowError('bad_request', 'position must be {x, y} numbers or null');
        }
      }
      if (Object.hasOwn(patch, 'goals')) for (const item of normalizeItems(patch.goals).filter(item => !meta.goals?.some(existing => existing.id === item.id))) (meta.goals ??= []).push(item);
      if (Object.hasOwn(patch, 'requirements')) for (const item of normalizeItems(patch.requirements).filter(item => !meta.requirements?.some(existing => existing.id === item.id))) (meta.requirements ??= []).push(item);
      if (Object.hasOwn(patch, 'boundaries')) for (const item of normalizeItems(patch.boundaries).filter(item => !meta.boundaries?.some(existing => existing.id === item.id))) (meta.boundaries ??= []).push(item);
      meta.updatedAt = timestamp;
    });
  }

  async function setNodePositions(rootId, positions) {
    if (!isRecord(positions)) throw new ViewflowError('bad_request', 'positions must be an object');
    const entries = Object.entries(positions);
    if (entries.length === 0) throw new ViewflowError('bad_request', 'positions must include at least one node');
    if (entries.length > 200) throw new ViewflowError('bad_request', 'positions must include at most 200 nodes');
    const parsed = entries.map(([nodeId, position]) => {
      if (typeof nodeId !== 'string' || !nodeId) throw new ViewflowError('bad_request', 'position node id must be a string');
      if (!isRecord(position) || !Number.isFinite(position.x) || !Number.isFinite(position.y)) {
        throw new ViewflowError('bad_request', 'each position must be {x, y} numbers');
      }
      return [nodeId, {
        x: clamp(Math.round(position.x), -1000000, 1000000),
        y: clamp(Math.round(position.y), -1000000, 1000000),
      }];
    });
    const timestamp = Date.now();
    await mutateRootMeta(rootId, (root) => {
      for (const [nodeId, position] of parsed) {
        const meta = ensureNodeMeta(root, nodeId);
        meta.position = position;
        meta.updatedAt = timestamp;
      }
    });
  }

  async function addItem(rootId, nodeId, kind, text, source = 'user') {
    const key = ITEM_KINDS[kind];
    if (!key) throw new ViewflowError('bad_request', 'kind must be goal, requirement or boundary');
    if (typeof text !== 'string' || !text.trim()) throw new ViewflowError('bad_request', '条目内容不能为空');
    const value = text.trim().slice(0, MAX_ITEM);
    await mutateRootMeta(rootId, (root) => {
      const meta = ensureNodeMeta(root, nodeId);
      const items = meta[key] ?? (meta[key] = []);
      if (items.length >= MAX_ITEMS_PER_KIND) throw new ViewflowError('limit', `每个 Agent 最多保存 ${MAX_ITEMS_PER_KIND} 条同类内容`);
      items.push({ id: randomUUID(), text: value, createdAt: Date.now(), source: source === 'agent' ? 'agent' : 'user' });
      meta.updatedAt = Date.now();
    });
  }

  async function removeItem(rootId, nodeId, kind, itemId) {
    const key = ITEM_KINDS[kind];
    if (!key) throw new ViewflowError('bad_request', 'kind must be goal, requirement or boundary');
    await mutateRootMeta(rootId, (root) => {
      const meta = ensureNodeMeta(root, nodeId);
      if (Array.isArray(meta[key])) {
        const next = meta[key].filter(item => item.id !== itemId);
        if (next.length) meta[key] = next;
        else delete meta[key];
      }
      meta.updatedAt = Date.now();
    });
  }

  async function updateItem(rootId, nodeId, kind, itemId, text) {
    const key = ITEM_KINDS[kind];
    if (!key) throw new ViewflowError('bad_request', 'kind must be goal, requirement or boundary');
    if (typeof text !== 'string' || !text.trim()) throw new ViewflowError('bad_request', '条目内容不能为空');
    const value = text.trim().slice(0, MAX_ITEM);
    await mutateRootMeta(rootId, (root) => {
      const meta = ensureNodeMeta(root, nodeId);
      const items = Array.isArray(meta[key]) ? meta[key] : [];
      const item = items.find(candidate => candidate.id === itemId);
      if (!item) throw new ViewflowError('item_not_found', '该条目不存在或已被删除');
      if (item.text === value) return;
      item.text = value;
      item.source = 'user';
      item.updatedAt = Date.now();
      meta.updatedAt = Date.now();
    });
  }

  async function listModelsForUi() {
    const now = Date.now();
    if (modelsCache && now - modelsAt < 30000) return modelsCache;
    const providers = typeof ctx.llm.listProviders === 'function' ? ctx.llm.listProviders() : [];
    const result = { providers: [] };
    for (const provider of providers) {
      const entry = { id: provider.id, name: provider.name ?? provider.id, models: [], error: null };
      try {
        const list = await ctx.llm.listModels(provider.id);
        const rawModels = Array.isArray(list) ? list : [];
        const described = await Promise.all(rawModels.map(async model => {
          let reasoning = null;
          if (typeof ctx.llm.resolveModelInfo === 'function') {
            try {
              const info = await ctx.llm.resolveModelInfo(provider.id, model.id);
              const source = info?.reasoning;
              if (source && Array.isArray(source.efforts) && source.efforts.length > 0) {
                reasoning = {
                  efforts: source.efforts.map(effort => ({
                    id: effort.id,
                    name: effort.name || effort.id,
                    ...(effort.description ? { description: clip(effort.description, 160) } : {}),
                  })),
                  ...(typeof source.defaultEffort === 'string' ? { defaultEffort: source.defaultEffort } : {}),
                };
              }
            } catch {
              // Reasoning metadata is optional; keep the model selectable if its adapter cannot describe it.
            }
          }
          return { model, reasoning };
        }));
        entry.models = described.map(({ model, reasoning }) => {
          const price = findModelPrice(pricingBook, provider.id, model.id);
          return {
            id: model.id,
            name: model.name ?? model.id,
            ...(model.description ? { description: clip(model.description, 160) } : {}),
            ...(Array.isArray(model.inputModalities) ? { inputModalities: model.inputModalities } : {}),
            ...(reasoning ? { reasoning } : {}),
            ...(price ? { price: {
              input: price.input, output: price.output, cacheRead: price.cacheRead, cacheWrite: price.cacheWrite,
              ...(price.peakRule === true ? { peakRule: true } : {}),
            } } : {}),
          };
        });
      } catch (error) {
        entry.error = clip(errorMessage(error), 240);
      }
      result.providers.push(entry);
    }
    modelsCache = result;
    modelsAt = now;
    return result;
  }

  async function setAgentModel(rootId, nodeId, selection, options = {}) {
    if (!isRecord(selection) || typeof selection.provider !== 'string' || typeof selection.model !== 'string'
      || !selection.provider.trim() || !selection.model.trim()) {
      throw new ViewflowError('bad_request', 'model selection requires provider and model');
    }
    const chosen = {
      provider: selection.provider.trim(),
      model: selection.model.trim(),
      ...(typeof selection.reasoningEffort === 'string' && selection.reasoningEffort.trim() ? { reasoningEffort: selection.reasoningEffort.trim() } : {}),
    };
    try {
      await ctx.llm.resolveCallConfig(chosen, options.signal);
    } catch (error) {
      throw new ViewflowError('model_unavailable', `模型 ${chosen.provider}/${chosen.model} 当前不可用：${errorMessage(error)}`);
    }
    const authority = options.authority ?? { kind: 'user' };
    if (nodeId === rootId) {
      const allowed = authority.kind === 'user' || (authority.kind === 'ancestor' && authority.agent?.id === nodeId);
      if (!allowed) throw new ViewflowError('forbidden', '只有用户或根 Agent 本身可以切换根 Agent 的模型');
      const agent = ctx.agents.get(nodeId);
      if (!agent) throw new ViewflowError('agent_offline', '根会话当前未打开；请先打开该会话，再切换模型');
      if (typeof agent.model?.select !== 'function') throw new ViewflowError('unavailable', '当前 Agent 不支持切换模型');
      agent.model.select(chosen);
    } else {
      const subagents = ctx.get('subagents');
      if (!subagents || typeof subagents.selectModel !== 'function') {
        throw new ViewflowError('unavailable', 'Subagent 服务不可用，无法切换该子 Agent 的模型');
      }
      try {
        await subagents.selectModel(nodeId, chosen, authority, options.signal ?? new AbortController().signal);
      } catch (error) {
        throw new ViewflowError('model_change_failed', `无法切换该子 Agent 的模型：${errorMessage(error)}`);
      }
    }
    invalidateGraphs();
    return chosen;
  }

  async function setGuardrails(rootId, input) {
    if (!isRecord(input)) throw new ViewflowError('bad_request', 'guardrails must be an object');
    const guardrails = normalizeGuardrails(input);
    await mutateRootMeta(rootId, (root) => {
      root.guardrails = guardrails;
    });
    return getGraph({ rootId, fresh: true });
  }

  async function requireGraphNode(rootId, nodeId) {
    const graph = await getGraph({ rootId, fresh: false });
    const node = graph.nodes.find(candidate => candidate.id === nodeId);
    if (!node) throw new ViewflowError('agent_not_found', '该 Agent 已不在当前工作流中');
    return { graph, node };
  }

  async function requireFreshGraphNode(rootId, nodeId) {
    const graph = await getGraph({ rootId, fresh: true });
    const node = graph.nodes.find(candidate => candidate.id === nodeId);
    if (!node) throw new ViewflowError('agent_not_found', '该 Agent 已不在当前工作流中');
    return { graph, node };
  }

  async function setChildLimit(rootId, nodeId, limit) {
    if (!(limit === null || (typeof limit === 'number' && Number.isInteger(limit) && limit >= 0 && limit <= MAX_CHILDREN))) {
      throw new ViewflowError('bad_request', `childLimit must be an integer from 0 to ${MAX_CHILDREN}, or null for no limit`);
    }
    await requireGraphNode(rootId, nodeId);
    await mutateRootMeta(rootId, (root) => {
      const meta = ensureNodeMeta(root, nodeId);
      if (limit === null) delete meta.childLimit;
      else meta.childLimit = limit;
      meta.updatedAt = Date.now();
    });
    return getGraph({ rootId, fresh: true });
  }

  async function addManualEdge(rootId, from, to) {
    if (typeof from !== 'string' || typeof to !== 'string' || !from || !to) {
      throw new ViewflowError('bad_request', 'add_edge requires from and to agent ids');
    }
    if (from === to) throw new ViewflowError('bad_request', '不能把一个 Agent 的输出连接到它自己的输入');
    const { graph } = await requireGraphNode(rootId, from);
    if (!graph.nodes.some(node => node.id === to)) throw new ViewflowError('agent_not_found', '连接目标 Agent 不在当前工作流中');
    if (graph.edges.some(edge => edge.from === from && edge.to === to)) {
      throw new ViewflowError('edge_exists', '这两个 Agent 之间已经存在同方向的连接');
    }
    await mutateRootMeta(rootId, (root) => {
      if (!Array.isArray(root.edges)) root.edges = [];
      if (root.edges.length >= MAX_MANUAL_EDGES) throw new ViewflowError('limit', `每个根会话最多保存 ${MAX_MANUAL_EDGES} 条手动连接`);
      if (root.edges.some(edge => edge.from === from && edge.to === to)) throw new ViewflowError('edge_exists', '这两个 Agent 之间已经存在同方向的连接');
      root.edges.push({ id: randomUUID(), from, to, createdAt: Date.now(), source: 'user' });
    });
    return getGraph({ rootId, fresh: true });
  }

  async function removeManualEdge(rootId, edgeId) {
    if (typeof edgeId !== 'string' || !edgeId) throw new ViewflowError('bad_request', 'remove_edge requires edgeId');
    const rawId = edgeId.startsWith('manual:') ? edgeId.slice('manual:'.length) : edgeId;
    await mutateRootMeta(rootId, (root) => {
      const edges = Array.isArray(root.edges) ? root.edges : [];
      const next = edges.filter(edge => edge.id !== rawId);
      if (next.length === edges.length) throw new ViewflowError('edge_not_found', '该手动连接不存在或已被删除');
      root.edges = next;
    });
    return getGraph({ rootId, fresh: true });
  }

  function parseViewflowScheduleMessage(message) {
    if (!message || message.source?.kind !== 'schedule') return null;
    const text = extractText(message.content);
    let items = [];
    try {
      if (text.startsWith('[SCHEDULE REMINDER]')) {
        const idMatch = /^schedule_id_json:\s*(.+)$/m.exec(text);
        const promptMatch = /^reminder_prompt_json:\s*(.+)$/m.exec(text);
        if (!idMatch || !promptMatch) return null;
        items = [{ schedule_id: JSON.parse(idMatch[1]), reminder_prompt: JSON.parse(promptMatch[1]) }];
      } else if (text.startsWith('[SCHEDULE REMINDER BATCH]')) {
        const batchMatch = /^reminders_json:\s*(.+)$/m.exec(text);
        if (!batchMatch) return null;
        const parsed = JSON.parse(batchMatch[1]);
        if (!Array.isArray(parsed)) return null;
        items = parsed;
      } else {
        return null;
      }
    } catch {
      return null;
    }
    if (items.length === 0) return null;
    const ids = [];
    for (const item of items) {
      if (!isRecord(item) || typeof item.schedule_id !== 'string' || typeof item.reminder_prompt !== 'string') return null;
      if (!state.schedules.some(schedule => schedule.scheduleId === item.schedule_id)) return null;
      if (!item.reminder_prompt.includes('[Viewflow 自动化运行]')) return null;
      ids.push(item.schedule_id);
    }
    return [...new Set(ids)];
  }

  function recordScheduleRun(meta, run, trigger) {
    const entry = { ...run, trigger };
    meta.lastRun = entry;
    if (!Array.isArray(meta.runHistory)) meta.runHistory = [];
    meta.runHistory.push(entry);
    if (meta.runHistory.length > 20) meta.runHistory = meta.runHistory.slice(-20);
  }

  async function executeViewflowSchedule(agent, scheduleId, options = {}) {
    const trigger = options.trigger === 'manual' ? 'manual' : 'schedule';
    if (scheduleRunsInFlight.has(scheduleId)) {
      const entry = state.schedules.find(schedule => schedule.scheduleId === scheduleId);
      if (entry) {
        recordScheduleRun(entry, { at: Date.now(), status: 'failed', error: '上一轮模板执行尚未完成，本次触发已跳过。', created: 0 }, trigger);
        try { await saveState(); } catch (error) { log.warn?.(`viewflow: could not persist skipped schedule run: ${errorMessage(error)}`); }
      }
      return;
    }
    const meta = state.schedules.find(schedule => schedule.scheduleId === scheduleId);
    if (!meta) return;
    scheduleRunsInFlight.add(scheduleId);
    meta.lastRun = { at: Date.now(), status: 'running' };
    try { await saveState(); } catch (error) { log.warn?.(`viewflow: could not persist running schedule run: ${errorMessage(error)}`); }
    try {
      const result = await runTemplate(agent.id, meta.templateId, meta.goal, meta.variables ?? {});
      recordScheduleRun(meta, {
        at: Date.now(),
        status: 'ok',
        created: Array.isArray(result.created) ? result.created.length : 0,
        ...(Array.isArray(result.warnings) && result.warnings.length > 0 ? { warnings: result.warnings.slice(0, 8) } : {}),
      }, trigger);
    } catch (error) {
      recordScheduleRun(meta, { at: Date.now(), status: 'failed', error: clip(errorMessage(error), 500), created: 0 }, trigger);
      log.warn?.(`viewflow: scheduled template execution failed for ${scheduleId}: ${errorMessage(error)}`);
    } finally {
      scheduleRunsInFlight.delete(scheduleId);
      try { await saveState(); } catch (error) { log.warn?.(`viewflow: could not persist schedule run result: ${errorMessage(error)}`); }
    }
  }

  async function triggerScheduleDirect(rootId, scheduleId) {
    await reconcileWorkflowSchedules().catch(() => null);
    const meta = state.schedules.find(schedule => schedule.scheduleId === scheduleId);
    if (!meta) throw new ViewflowError('schedule_not_found', '该自动化任务不存在或不属于 Viewflow');
    if (scheduleRunsInFlight.has(scheduleId)) throw new ViewflowError('already_running', '该自动化任务正在直接执行中');
    const entries = await reconcileWorkflowSchedules().catch(() => null);
    const entry = Array.isArray(entries) ? entries.find(item => item.id === scheduleId) : null;
    const targetId = entry?.target?.kind === 'session' && typeof entry.target.sessionId === 'string' ? entry.target.sessionId : rootId;
    const agent = ctx.agents.get(targetId);
    if (!agent) throw new ViewflowError('agent_offline', '目标会话的根 Agent 当前离线，无法直接执行');
    const pending = executeViewflowSchedule(agent, scheduleId, { trigger: 'manual' });
    void pending.catch((error) => log.warn?.(`viewflow: manual schedule run failed unexpectedly: ${errorMessage(error)}`));
    return { accepted: true, ...(await listWorkflowSchedules()) };
  }

  function installPauseGate(agent) {
    if (!agent || !agent.id) return false;
    const existing = pauseGateListeners.get(agent.id);
    if (existing) {
      if (existing.agent === agent) return false;
      try { existing.off?.(); } catch { /* old listener disposal is best effort */ }
      pauseGateListeners.delete(agent.id);
    }
    if (!agent.ctx || typeof agent.ctx.on !== 'function') return false;
    let off;
    try {
      off = agent.ctx.on('agent/pre-step', async (payload, next) => {
        const id = payload?.agent?.id || agent.id;
        const messages = Array.isArray(payload?.messages) ? payload.messages : [];
        if (pausedGateIds.has(id)) {
          for (const message of [...messages].reverse()) {
            try {
              agent.inbox.prepend('next-turn', message);
            } catch (error) {
              log.warn?.(`viewflow: paused gate could not park message for ${id}: ${errorMessage(error)}`);
            }
          }
          if (messages.length > 0) pausedHeldCounts.set(id, (pausedHeldCounts.get(id) ?? 0) + messages.length);
          return { kind: 'reject' };
        }
        const directIds = new Set();
        const directMessageIds = new Set();
        const rest = [];
        for (const message of messages) {
          const ids = parseViewflowScheduleMessage(message);
          if (ids && ids.length > 0) {
            directMessageIds.add(message.id);
            for (const id of ids) directIds.add(id);
          } else {
            rest.push(message);
          }
        }
        if (directIds.size === 0) return next();
        const waitForIdle = rest.length === 0;
        for (const scheduleId of directIds) {
          setTimeout(() => {
            void (async () => {
              if (waitForIdle) {
                try { await agent.whenIdle?.(); } catch { /* best effort */ }
              }
              await executeViewflowSchedule(agent, scheduleId);
            })().catch((error) => log.warn?.(`viewflow: unhandled scheduled execution error: ${errorMessage(error)}`));
          }, 0);
        }
        if (rest.length === 0) return { kind: 'reject' };
        // Mixed batches must not strand the user's other messages: let the
        // normal model path run without our schedule-only reminder messages.
        const decision = await next();
        if (decision?.kind === 'reject') return decision;
        return {
          ...decision,
          messages: (decision?.messages ?? []).filter(message => !directMessageIds.has(message.id)),
        };
      });
    } catch (error) {
      log.warn?.(`viewflow: could not install pause gate for ${agent.id}: ${errorMessage(error)}`);
      return false;
    }
    pauseGateListeners.set(agent.id, { agent, off: typeof off === 'function' ? off : null });
    return true;
  }

  function sweepPauseGates() {
    let agents = [];
    try {
      agents = typeof ctx.agents.list === 'function' ? ctx.agents.list() : [];
    } catch {
      agents = [];
    }
    for (const agent of agents) installPauseGate(agent);
    for (const [id, entry] of [...pauseGateListeners]) {
      if (ctx.agents.get(id) !== entry.agent) {
        try { entry.off?.(); } catch { /* disposal is best effort */ }
        pauseGateListeners.delete(id);
      }
    }
  }

  async function waitForLiveState(nodeId, wantRunning, timeoutMs = 2500) {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      const status = ctx.agents.get(nodeId)?.status;
      if (wantRunning ? status === 'running' : status !== 'running') return;
      await new Promise(resolve => setTimeout(resolve, 50));
    }
  }

  async function pauseAgent(rootId, nodeId) {
    const { node } = await requireFreshGraphNode(rootId, nodeId);
    if (node.external) throw new ViewflowError('bad_request', '外部 Agent 没有本地执行会话，无法暂停');
    if (node.id !== rootId && node.continuable === false) throw new ViewflowError('not_continuable', '该子 Agent 不是可继续模式，无法暂停后再继续');
    if (node.status !== 'running') throw new ViewflowError('not_running', 'Agent 当前不在执行中；只有运行中的 Agent 可以暂停');
    installPauseGate(ctx.agents.get(nodeId));
    pausedGateIds.add(nodeId);
    pausedHeldCounts.delete(nodeId);
    try {
      if (node.id === rootId) {
        const rootAgent = ctx.agents.get(rootId);
        if (!rootAgent || typeof rootAgent.cancel !== 'function') throw new ViewflowError('agent_offline', '根 Agent 当前不在线，无法暂停');
        try {
          rootAgent.cancel({ kind: 'user' }, { keepInbox: true });
        } catch (error) {
          throw new ViewflowError('pause_failed', `暂停根 Agent 失败：${errorMessage(error)}`);
        }
      } else {
        const subagents = ctx.get('subagents');
        if (!subagents || typeof subagents.interrupt !== 'function') throw new ViewflowError('unavailable', 'Subagent 服务不可用，无法暂停该 Agent');
        try {
          subagents.interrupt(nodeId, { kind: 'user' });
        } catch (error) {
          throw new ViewflowError('pause_failed', `暂停子 Agent 失败：${errorMessage(error)}`);
        }
      }
      await mutateRootMeta(rootId, (root) => {
        const meta = ensureNodeMeta(root, nodeId);
        meta.paused = true;
        meta.pausedAt = Date.now();
        meta.updatedAt = Date.now();
      });
      try {
        const liveAgent = ctx.agents.get(nodeId);
        if (liveAgent?.session && typeof liveAgent.session.append === 'function') {
          liveAgent.session.append('user/message', {
            id: randomUUID(),
            role: 'user',
            content: [{
              type: 'text',
              text: `${VIEWFLOW_CHAT_PREFIX} （Viewflow 暂停）用户已点击“暂停”。请暂停当前任务并保留已完成进度，等待继续指令。`,
            }],
            source: { kind: 'user' },
          }, { surfaceOp: 'append' });
        }
      } catch (error) {
        log.warn?.(`viewflow: could not append pause command for ${nodeId}: ${errorMessage(error)}`);
      }
    } catch (error) {
      pausedGateIds.delete(nodeId);
      throw error;
    }
    pauseSettlingUntil.set(nodeId, Date.now() + 20000);
    await waitForLiveState(nodeId, false);
    return getGraph({ rootId, fresh: true });
  }

  async function resumeAgent(rootId, nodeId, signal) {
    const { node } = await requireFreshGraphNode(rootId, nodeId);
    if (node.external) throw new ViewflowError('bad_request', '外部 Agent 没有本地执行会话，无法继续');
    if (node.id !== rootId && node.continuable === false) throw new ViewflowError('not_continuable', '该子 Agent 不是可继续模式，无法继续执行');
    if (node.status !== 'paused') throw new ViewflowError('not_paused', '该 Agent 当前没有处于暂停状态');
    const rootAgent = await ensureRootAgent(rootId);
    const subagents = node.id === rootId ? null : ctx.get('subagents');
    if (node.id !== rootId && (!subagents || typeof subagents.sendMessage !== 'function')) {
      throw new ViewflowError('unavailable', 'Subagent 服务不可用，无法继续该 Agent');
    }
    const wasGated = pausedGateIds.has(nodeId);
    pausedGateIds.delete(nodeId);
    pausedHeldCounts.delete(nodeId);
    const continuation = `${VIEWFLOW_CHAT_PREFIX} （Viewflow 继续执行）用户已点击“继续执行”。请从上次暂停的位置接着完成当前任务，不要重复已经完成的工作；先检查现有进度，再继续。`;
    if (node.id === rootId) {
      const message = {
        id: randomUUID(),
        role: 'user',
        content: [{ type: 'text', text: continuation }],
        source: { kind: 'user' },
      };
      try {
        rootAgent.followup(message);
      } catch (error) {
        if (wasGated) pausedGateIds.add(nodeId);
        throw new ViewflowError('resume_failed', `继续根 Agent 失败：${errorMessage(error)}`);
      }
    } else {
      try {
        await subagents.sendMessage(rootAgent, nodeId, [{ type: 'text', text: continuation }], { signal: signal ?? new AbortController().signal });
      } catch (error) {
        if (wasGated) pausedGateIds.add(nodeId);
        throw new ViewflowError('resume_failed', `继续子 Agent 失败：${errorMessage(error)}`);
      }
    }
    await mutateRootMeta(rootId, (root) => {
      const meta = ensureNodeMeta(root, nodeId);
      delete meta.paused;
      delete meta.pausedAt;
      meta.updatedAt = Date.now();
    });
    pauseSettlingUntil.delete(nodeId);
    await waitForLiveState(nodeId, true, 1500);
    return getGraph({ rootId, fresh: true });
  }

  async function restartAgent(rootId, nodeId, options = {}) {
    const { node } = await requireFreshGraphNode(rootId, nodeId);
    if (node.external) throw new ViewflowError('bad_request', '外部 Agent 没有本地执行会话，无法重新开始');
    if (node.id !== rootId && node.continuable === false) throw new ViewflowError('not_continuable', '该子 Agent 不是可继续模式，无法重新开始');
    if (node.status === 'running') throw new ViewflowError('already_running', 'Agent 当前正在运行中；可先暂停再继续。');
    const rootAgent = await ensureRootAgent(rootId);
    const subagents = node.id === rootId ? null : ctx.get('subagents');
    if (node.id !== rootId && (!subagents || typeof subagents.sendMessage !== 'function')) {
      throw new ViewflowError('unavailable', 'Subagent 服务不可用，无法重新开始该 Agent');
    }
    const priorMeta = Object.hasOwn(state.roots[rootId]?.nodes ?? {}, nodeId)
      ? structuredClone(state.roots[rootId].nodes[nodeId])
      : null;
    const previousModel = node.model ? { ...node.model } : null;
    let modelChanged = false;
    let metaChanged = false;
    let gateRemoved = false;
    let gateHeldBefore;
    try {
      if (options.resetModel === true) {
        const defaults = ctx.get('agentDefaultModel');
        const selection = defaults && typeof defaults.currentSelection === 'function' ? defaults.currentSelection() : null;
        if (!selection) throw new ViewflowError('no_default_model', '无法读取 DSH 默认模型，未重新开始。');
        await setAgentModel(rootId, nodeId, selection, { authority: { kind: 'user' }, signal: new AbortController().signal });
        modelChanged = true;
      }
      await mutateRootMeta(rootId, (root) => {
        const meta = ensureNodeMeta(root, nodeId);
        if (options.resetProgress === true) {
          meta.progress = 0;
          meta.progressUpdatedAt = Date.now();
        }
        if (options.resetTask === true) {
          delete meta.task;
          delete meta.taskAuthor;
          delete meta.taskUpdatedAt;
        }
        delete meta.paused;
        delete meta.pausedAt;
        meta.updatedAt = Date.now();
      });
      metaChanged = true;
      gateRemoved = pausedGateIds.has(nodeId);
      gateHeldBefore = pausedHeldCounts.get(nodeId);
      pausedGateIds.delete(nodeId);
      pausedHeldCounts.delete(nodeId);
      const continuation = `${VIEWFLOW_CHAT_PREFIX} （Viewflow 重新开始执行）用户已点击“重新开始执行”。请先检查现有进度和已完成内容，避免重复已经完成的工作；从当前状态继续完成任务，如有必要先修复未完成的部分。`;
      if (node.id === rootId) {
        const message = {
          id: randomUUID(),
          role: 'user',
          content: [{ type: 'text', text: continuation }],
          source: { kind: 'user' },
        };
        try {
          rootAgent.followup(message);
        } catch (error) {
          throw new ViewflowError('restart_failed', `重新开始根 Agent 失败：${errorMessage(error)}`);
        }
      } else {
        try {
          await subagents.sendMessage(rootAgent, nodeId, [{ type: 'text', text: continuation }], { signal: new AbortController().signal });
        } catch (error) {
          throw new ViewflowError('restart_failed', `重新开始子 Agent 失败：${errorMessage(error)}`);
        }
      }
    } catch (error) {
      if (gateRemoved) {
        pausedGateIds.add(nodeId);
        if (gateHeldBefore !== undefined) pausedHeldCounts.set(nodeId, gateHeldBefore);
      }
      if (modelChanged && previousModel) {
        try {
          await setAgentModel(rootId, nodeId, previousModel, { authority: { kind: 'user' }, signal: new AbortController().signal });
        } catch (restoreError) {
          log.warn?.(`viewflow: failed to restore previous model for ${nodeId} after restart failure: ${errorMessage(restoreError)}`);
        }
      }
      if (metaChanged) {
        try {
          await mutateRootMeta(rootId, (root) => {
            if (priorMeta === null) delete root.nodes[nodeId];
            else root.nodes[nodeId] = structuredClone(priorMeta);
          });
        } catch (restoreError) {
          log.warn?.(`viewflow: failed to restore node metadata for ${nodeId} after restart failure: ${errorMessage(restoreError)}`);
        }
      }
      if (error instanceof ViewflowError) throw error;
      throw new ViewflowError('restart_failed', `重新开始 Agent 失败：${errorMessage(error)}`);
    }
    pauseSettlingUntil.delete(nodeId);
    await waitForLiveState(nodeId, true, 1500);
    return getGraph({ rootId, fresh: true });
  }

  async function stopAgent(rootId, nodeId) {
    const { node } = await requireFreshGraphNode(rootId, nodeId);
    if (node.external) throw new ViewflowError('bad_request', '外部 Agent 没有本地执行会话，无法停止');
    const agent = ctx.agents.get(nodeId);
    const wasGated = pausedGateIds.has(nodeId);
    const priorHeld = pausedHeldCounts.get(nodeId);
    const priorSettling = pauseSettlingUntil.get(nodeId);
    const restoreGateOnFailure = () => {
      if (wasGated) pausedGateIds.add(nodeId);
      if (priorHeld !== undefined) pausedHeldCounts.set(nodeId, priorHeld);
      if (priorSettling !== undefined) pauseSettlingUntil.set(nodeId, priorSettling);
    };
    pausedGateIds.delete(nodeId);
    pausedHeldCounts.delete(nodeId);
    pauseSettlingUntil.delete(nodeId);
    let cleared = 0;
    if (agent?.inbox) {
      try {
        cleared = (Array.isArray(agent.inbox.nextTurn) ? agent.inbox.nextTurn.length : 0)
          + (Array.isArray(agent.inbox.nextStep) ? agent.inbox.nextStep.length : 0);
        if (typeof agent.inbox.clear === 'function') agent.inbox.clear();
      } catch (error) {
        restoreGateOnFailure();
        throw new ViewflowError('stop_failed', `无法清空该 Agent 的待处理输入：${errorMessage(error)}`);
      }
    }
    try {
      if (agent) {
        if (node.id === rootId) {
          if (typeof agent.cancel !== 'function') throw new Error('Agent does not expose cancel');
          agent.cancel({ kind: 'user' }, { keepInbox: false });
        } else {
          const subagents = ctx.get('subagents');
          if (subagents && typeof subagents.interrupt === 'function') {
            subagents.interrupt(nodeId, { kind: 'user' });
          } else if (typeof agent.cancel === 'function') {
            agent.cancel({ kind: 'user' }, { keepInbox: false });
          }
        }
      }
      await mutateRootMeta(rootId, (root) => {
        const meta = ensureNodeMeta(root, nodeId);
        delete meta.paused;
        delete meta.pausedAt;
        meta.stoppedAt = Date.now();
        meta.updatedAt = Date.now();
      });
    } catch (error) {
      restoreGateOnFailure();
      if (error instanceof ViewflowError) throw error;
      throw new ViewflowError('stop_failed', `停止 Agent 失败：${errorMessage(error)}`);
    }
    await waitForLiveState(nodeId, false, 1500);
    return { graph: await getGraph({ rootId, fresh: true }), cleared };
  }

  async function workflowControl(rootId, action, scope = 'all') {
    const graph = await getGraph({ rootId, fresh: true });
    let targets;
    if (action === 'pause') {
      targets = graph.nodes.filter(node => node.status === 'running' && !node.external && (node.isRoot || node.continuable !== false))
        .sort((a, b) => b.depth - a.depth);
    } else if (action === 'stop') {
      targets = graph.nodes.filter(node => (node.status === 'running' || node.status === 'paused') && !node.external)
        .sort((a, b) => b.depth - a.depth);
    } else {
      targets = graph.nodes.filter(node => node.status === 'paused' && !node.external && (node.isRoot || node.continuable !== false)
        && (scope !== 'root' || node.isRoot)).sort((a, b) => a.depth - b.depth);
    }
    const affected = [];
    const failed = [];
    for (const node of targets) {
      try {
        if (action === 'pause') await pauseAgent(rootId, node.id);
        else if (action === 'resume') await resumeAgent(rootId, node.id);
        else await stopAgent(rootId, node.id);
        affected.push(node.id);
      } catch (error) {
        failed.push({ nodeId: node.id, name: node.name || node.id, error: errorMessage(error) });
      }
    }
    return { graph: await getGraph({ rootId, fresh: true }), affected, failed };
  }

  function descendantNodes(graph, nodeId) {
    const byId = new Map(graph.nodes.map(node => [node.id, node]));
    const children = new Map();
    for (const node of graph.nodes) {
      if (!node.parentId || node.parentId === node.id) continue;
      const list = children.get(node.parentId) || [];
      list.push(node.id);
      children.set(node.parentId, list);
    }
    const found = [];
    const seen = new Set([nodeId]);
    const queue = [nodeId];
    while (queue.length) {
      const id = queue.shift();
      for (const childId of children.get(id) || []) {
        if (seen.has(childId)) continue;
        seen.add(childId);
        const child = byId.get(childId);
        if (child) found.push(child);
        queue.push(childId);
      }
    }
    return found;
  }

  async function controlAgentCascade(rootId, nodeId, action, options = {}) {
    const initial = await getGraph({ rootId, fresh: true });
    if (!initial.nodes.some(node => node.id === nodeId)) throw new ViewflowError('agent_not_found', '该 Agent 已不在当前工作流中');
    const cascade = options.cascade !== false;
    const descendants = cascade ? descendantNodes(initial, nodeId) : [];
    const affected = [];
    const failed = [];
    const eligible = (node) => !node.external && (node.isRoot || node.continuable !== false);
    const captureFailure = (node, error) => {
      failed.push({ nodeId: node.id, name: node.name || node.id, error: errorMessage(error) });
    };
    if (action === 'pause') {
      await pauseAgent(rootId, nodeId);
      affected.push(nodeId);
      for (const node of [...descendants].sort((a, b) => b.depth - a.depth)) {
        if (node.status !== 'running' || !eligible(node)) continue;
        try {
          await pauseAgent(rootId, node.id);
          affected.push(node.id);
        } catch (error) {
          if (error?.code === 'not_running') continue;
          captureFailure(node, error);
        }
      }
    } else if (action === 'resume') {
      await resumeAgent(rootId, nodeId);
      affected.push(nodeId);
      for (const node of [...descendants].sort((a, b) => a.depth - b.depth)) {
        if (node.status !== 'paused' || !eligible(node)) continue;
        try {
          await resumeAgent(rootId, node.id);
          affected.push(node.id);
        } catch (error) {
          if (error?.code === 'not_paused') continue;
          captureFailure(node, error);
        }
      }
    } else {
      await restartAgent(rootId, nodeId, options);
      affected.push(nodeId);
      for (const node of [...descendants].sort((a, b) => a.depth - b.depth)) {
        if (node.external) continue;
        try {
          if (node.continuable === false) throw new ViewflowError('not_continuable', '该子 Agent 不是可继续模式，无法重新开始');
          try {
            await restartAgent(rootId, node.id, {});
          } catch (error) {
            if (error?.code !== 'already_running') throw error;
            await stopAgent(rootId, node.id);
            await restartAgent(rootId, node.id, {});
          }
          affected.push(node.id);
        } catch (error) {
          captureFailure(node, error);
        }
      }
    }
    return {
      graph: await getGraph({ rootId, fresh: true }),
      affected, failed,
    };
  }

  async function arrangeWorkflow(rootId, direction, subtreeRootId = null) {
    const vertical = direction === 'vertical';
    const graph = await getGraph({ rootId, fresh: true });
    const nodes = Array.isArray(graph.nodes) ? graph.nodes : [];
    const byId = new Map(nodes.map(node => [node.id, node]));
    const children = new Map();
    const roots = [];
    for (const node of nodes) {
      if (node.parentId && node.parentId !== node.id && byId.has(node.parentId)) {
        if (!children.has(node.parentId)) children.set(node.parentId, []);
        children.get(node.parentId).push(node);
      } else {
        roots.push(node);
      }
    }
    if (subtreeRootId) {
      const anchorNode = byId.get(subtreeRootId);
      if (!anchorNode) throw new ViewflowError('agent_not_found', '找不到要整理的子树根 Agent');
      const allowed = new Set();
      const collect = (node) => {
        if (allowed.has(node.id)) return;
        allowed.add(node.id);
        for (const child of children.get(node.id) || []) collect(child);
      };
      collect(anchorNode);
      for (const [parentId, list] of [...children]) {
        children.set(parentId, list.filter(child => allowed.has(child.id)));
      }
      roots.length = 0;
      roots.push(anchorNode);
    }
    const compare = (a, b) => {
      const pa = a.position || {};
      const pb = b.position || {};
      const primary = vertical ? (pa.x ?? 0) - (pb.x ?? 0) : (pa.y ?? 0) - (pb.y ?? 0);
      const secondary = vertical ? (pa.y ?? 0) - (pb.y ?? 0) : (pa.x ?? 0) - (pb.x ?? 0);
      return primary || secondary || String(a.name || a.id).localeCompare(String(b.name || b.id));
    };
    for (const list of children.values()) list.sort(compare);
    const CARD_W = 320;
    const CARD_H = 220;
    const GAP_MAIN = 140;
    const GAP_CROSS = 56;
    const sizes = new Map();
    const measuring = new Set();
    const measure = (node) => {
      if (sizes.has(node.id)) return sizes.get(node.id);
      if (measuring.has(node.id)) return { w: CARD_W, h: CARD_H };
      measuring.add(node.id);
      const kids = children.get(node.id) || [];
      let w = CARD_W;
      let h = CARD_H;
      if (vertical) {
        let total = 0;
        for (const kid of kids) total += measure(kid).w;
        total += GAP_CROSS * Math.max(0, kids.length - 1);
        w = Math.max(CARD_W, total);
      } else {
        let total = 0;
        for (const kid of kids) total += measure(kid).h;
        total += GAP_CROSS * Math.max(0, kids.length - 1);
        h = Math.max(CARD_H, total);
      }
      measuring.delete(node.id);
      const size = { w, h };
      sizes.set(node.id, size);
      return size;
    };
    for (const rootNode of roots) measure(rootNode);
    const positions = new Map();
    const placed = new Set();
    const place = (node, left, top) => {
      if (placed.has(node.id)) return;
      placed.add(node.id);
      const size = sizes.get(node.id) || { w: CARD_W, h: CARD_H };
      const kids = children.get(node.id) || [];
      if (vertical) {
        positions.set(node.id, { x: Math.round(left + (size.w - CARD_W) / 2), y: Math.round(top) });
        let x = left;
        for (const kid of kids) {
          const kidSize = sizes.get(kid.id) || { w: CARD_W, h: CARD_H };
          place(kid, x, top + CARD_H + GAP_MAIN);
          x += kidSize.w + GAP_CROSS;
        }
      } else {
        positions.set(node.id, { x: Math.round(left), y: Math.round(top + (size.h - CARD_H) / 2) });
        let y = top;
        for (const kid of kids) {
          const kidSize = sizes.get(kid.id) || { w: CARD_W, h: CARD_H };
          place(kid, left + CARD_W + GAP_MAIN, y);
          y += kidSize.h + GAP_CROSS;
        }
      }
    };
    let cursor = 0;
    for (const rootNode of roots) {
      const size = sizes.get(rootNode.id) || { w: CARD_W, h: CARD_H };
      if (vertical) {
        place(rootNode, cursor, 0);
        cursor += size.w + GAP_CROSS;
      } else {
        place(rootNode, 0, cursor);
        cursor += size.h + GAP_CROSS;
      }
    }
    const subtreeOrigin = subtreeRootId
      ? (byId.get(subtreeRootId)?.position || { x: 0, y: 0 })
      : { x: 0, y: 0 };
    await mutateRootMeta(rootId, (root) => {
      for (const [id, position] of positions) {
        const meta = ensureNodeMeta(root, id);
        meta.position = { x: Math.round(position.x + subtreeOrigin.x), y: Math.round(position.y + subtreeOrigin.y) };
        meta.updatedAt = Date.now();
      }
    });
    return getGraph({ rootId, fresh: true });
  }

  async function sendAgentChat(rootId, nodeId, text) {
    const messageText = typeof text === 'string' ? text.trim() : '';
    if (!messageText) throw new ViewflowError('bad_request', '对话消息不能为空');
    if (messageText.length > 16000) throw new ViewflowError('bad_request', '对话消息不能超过 16000 个字符');
    const { node } = await requireFreshGraphNode(rootId, nodeId);
    if (node.external) throw new ViewflowError('bad_request', '外部 Agent 没有本地对话会话，无法发送消息');
    if (node.id !== rootId && node.continuable === false) throw new ViewflowError('not_continuable', '该子 Agent 不是可继续模式，无法发送消息');
    const rootAgent = await ensureRootAgent(rootId);
    if (node.id === rootId) {
      const message = {
        id: randomUUID(), role: 'user', content: [{ type: 'text', text: messageText }], source: { kind: 'user' },
      };
      try { rootAgent.followup(message); }
      catch (error) { throw new ViewflowError('send_failed', `发送消息给根 Agent 失败：${errorMessage(error)}`); }
    } else {
      const subagents = ctx.get('subagents');
      if (!subagents || typeof subagents.sendMessage !== 'function') throw new ViewflowError('unavailable', 'Subagent 服务不可用，无法发送消息');
      const deliveredText = messageText.startsWith(VIEWFLOW_CHAT_PREFIX)
        ? messageText
        : `${VIEWFLOW_CHAT_PREFIX}\n${messageText}`;
      try {
        await subagents.sendMessage(rootAgent, nodeId, [{ type: 'text', text: deliveredText }], { signal: new AbortController().signal });
      } catch (error) {
        throw new ViewflowError('send_failed', `发送消息给子 Agent 失败：${errorMessage(error)}`);
      }
    }
    return getGraph({ rootId, fresh: true });
  }

  function instructionSnapshot(node) {
    const items = (value) => (Array.isArray(value) ? value : [])
      .map(item => typeof item === 'string' ? item : (isRecord(item) && typeof item.text === 'string' ? item.text : ''))
      .filter(Boolean);
    return {
      task: typeof node?.task === 'string' ? node.task.trim() : '',
      goals: items(node?.goals),
      requirements: items(node?.requirements),
      boundaries: items(node?.boundaries),
    };
  }

  function changedInstructionFields(beforeNode, afterNode) {
    const before = instructionSnapshot(beforeNode);
    const after = instructionSnapshot(afterNode);
    return ['task', 'goals', 'requirements', 'boundaries'].filter(key =>
      JSON.stringify(before[key]) !== JSON.stringify(after[key]));
  }

  function buildInstructionSyncText(node) {
    const snapshot = instructionSnapshot(node);
    const section = (items) => items.length
      ? items.map(item => `- ${clip(item, 1000)}`).join('\n')
      : '（未设置）';
    const lines = [
      `${VIEWFLOW_CHAT_PREFIX} 指令更新`,
      'Viewflow 检测到你的任务设置已变更。以下是最新设置，请以它为准，替换之前关于任务、目标、要求和边界的指令。',
      '',
      `Agent：${node.fullName || node.name || node.id}`,
      '负责的任务：',
      snapshot.task ? clip(snapshot.task, 6000) : '（未设置）',
      '',
      '目标：',
      section(snapshot.goals),
      '',
      '要求：',
      section(snapshot.requirements),
      '',
      '边界：',
      section(snapshot.boundaries),
      '',
      '请确认已收到以上最新设置，并据此继续工作。',
    ];
    const text = lines.join('\n');
    return text.length <= 15900 ? text : `${text.slice(0, 15840)}\n…（内容过长，已截断；请以 Viewflow 卡片中的完整设置为准）`;
  }

  async function syncInstructionToConversation(rootId, nodeId, graph, changedFields) {
    const node = graph.nodes.find(candidate => candidate.id === nodeId);
    if (!node) return { ok: false, fields: changedFields, nodeId, error: '找不到该 Agent' };
    try {
      const nextGraph = await sendAgentChat(rootId, nodeId, buildInstructionSyncText(node));
      return {
        ok: true, fields: changedFields, nodeId,
        nodeName: node.fullName || node.name || node.id, graph: nextGraph,
      };
    } catch (error) {
      return {
        ok: false, fields: changedFields, nodeId,
        nodeName: node.fullName || node.name || node.id, error: errorMessage(error),
      };
    }
  }

  async function withInstructionSync(rootId, nodeId, graph, changedFields, enabled) {
    if (!enabled || changedFields.length === 0) return { graph };
    const result = await syncInstructionToConversation(rootId, nodeId, graph, changedFields);
    const { graph: syncedGraph, ...status } = result;
    return {
      graph: { ...(syncedGraph || graph), instructionSync: status },
      instructionSync: status,
    };
  }

  async function createSubagents(rootId, parentId, input, options = {}) {
    const { graph, node: parentNode } = await requireGraphNode(rootId, parentId);
    if (parentNode.external) throw new ViewflowError('bad_request', '外部 Agent 没有本地会话，不能作为父 Agent 创建子 Agent');
    const parentAgent = ctx.agents.get(parentId);
    if (!parentAgent) throw new ViewflowError('agent_offline', '父 Agent 当前不在线；请先打开父 Agent 所在会话，再创建子 Agent');
    const rawCount = input.count ?? 1;
    if (typeof rawCount !== 'number' || !Number.isInteger(rawCount) || rawCount < 1 || rawCount > MAX_CREATE_BATCH) {
      throw new ViewflowError('bad_request', `count must be an integer from 1 to ${MAX_CREATE_BATCH}`);
    }
    const count = rawCount;
    if (typeof input.task !== 'string' || !input.task.trim()) throw new ViewflowError('bad_request', '创建子 Agent 需要填写任务描述');
    if (input.task.length > 16000) throw new ViewflowError('bad_request', '任务描述不能超过 16000 个字符');
    const taskTemplate = input.task.trim();
    const childLimit = nodeMeta(rootId, parentId).childLimit;
    const currentChildren = graph.edges.filter(edge => edge.from === parentId && edge.kind !== 'manual').length;
    if (typeof childLimit === 'number' && currentChildren + count > childLimit) {
      throw new ViewflowError('child_limit_reached', `子 Agent 数量超过配额：当前 ${currentChildren} 个，配额 ${childLimit} 个，本次尝试创建 ${count} 个`);
    }
    const guard = state.roots[rootId]?.guardrails;
    if (isRecord(guard)) {
      if (typeof guard.maxAgents === 'number' && graph.nodes.length + count > guard.maxAgents) {
        throw new ViewflowError('guardrail_limit', `超过整个工作流的 Agent 上限：当前 ${graph.nodes.length} 个，上限 ${guard.maxAgents} 个，本次尝试创建 ${count} 个`);
      }
      if (typeof guard.maxRunning === 'number') {
        const runningCount = graph.nodes.filter(node => node.status === 'running').length;
        if (runningCount + count > guard.maxRunning) {
          throw new ViewflowError('guardrail_limit', `超过并发上限：当前运行中 ${runningCount} 个，上限 ${guard.maxRunning} 个，本次尝试创建 ${count} 个`);
        }
      }
    }
    const subagents = ctx.get('subagents');
    if (!subagents || typeof subagents.startActivation !== 'function') {
      throw new ViewflowError('unavailable', 'Subagent 服务不可用，无法创建子 Agent');
    }
    const requestedProvider = typeof input.provider === 'string' && input.provider.trim() ? input.provider.trim() : 'spawn';
    let provider = typeof subagents.getProvider === 'function' ? subagents.getProvider(requestedProvider) : undefined;
    if (!provider && !input.provider && typeof subagents.getProvider === 'function') provider = subagents.getProvider('fork');
    if (!provider) throw new ViewflowError('unavailable', `Subagent provider "${requestedProvider}" 不可用，无法创建子 Agent`);
    let childModel = null;
    if (input.model !== undefined && input.model !== null) {
      if (!isRecord(input.model) || typeof input.model.provider !== 'string' || typeof input.model.model !== 'string'
        || !input.model.provider.trim() || !input.model.model.trim()) {
        throw new ViewflowError('bad_request', 'model must contain provider and model');
      }
      childModel = {
        provider: input.model.provider.trim(),
        model: input.model.model.trim(),
        ...(typeof input.model.reasoningEffort === 'string' && input.model.reasoningEffort.trim() ? { reasoningEffort: input.model.reasoningEffort.trim() } : {}),
      };
      if (provider.capabilities && provider.capabilities.agentOptions === false) {
        throw new ViewflowError('unavailable', `Subagent provider "${provider.name}" 不支持创建时指定模型`);
      }
      try {
        await ctx.llm.resolveCallConfig(childModel, options.signal);
      } catch (error) {
        throw new ViewflowError('model_unavailable', `子 Agent 模型 ${childModel.provider}/${childModel.model} 当前不可用：${errorMessage(error)}`);
      }
    }
    let requestedName;
    if (input.name !== undefined && input.name !== '') {
      if (count !== 1) throw new ViewflowError('bad_request', '批量创建时名称由运行库自动分配，不能单独指定 name');
      if (typeof input.name !== 'string' || !/^[a-z][a-z0-9-]{0,31}$/.test(input.name) || input.name === 'lead') {
        throw new ViewflowError('bad_request', 'name 必须是以小写字母开头的 1–32 位小写字母、数字或连字符，且不能为 lead');
      }
      requestedName = input.name;
    }
    const maxDepth = typeof subagents.resolveMaxDepth === 'function' ? subagents.resolveMaxDepth(undefined) : undefined;
    const created = [];
    let failure = null;
    for (let i = 0; i < count; i += 1) {
      const promptText = count > 1 ? taskTemplate.split('{n}').join(String(i + 1)) : taskTemplate;
      const label = clip(promptText.replace(/\s+/g, ' ').trim(), 64) || `Agent ${i + 1}`;
      const spec = {
        provider: provider.name,
        label,
        prompt: [{ type: 'text', text: promptText }],
        parent: parentAgent,
        signal: new AbortController().signal,
        delivery: 'caller',
        ...(requestedName !== undefined ? { name: requestedName } : {}),
        ...(childModel !== null ? { agentOptions: childModel } : {}),
        ...(maxDepth !== undefined ? { maxDepth } : {}),
      };
      try {
        const activation = await subagents.startActivation(spec);
        ownedActivations.set(activation.childId, activation);
        if (activation.result && typeof activation.result.catch === 'function') activation.result.catch(() => {});
        created.push({ id: activation.childId, name: activation.name });
      } catch (error) {
        failure = { index: i + 1, message: errorMessage(error) };
        break;
      }
    }
    invalidateGraphs();
    const fresh = await getGraph({ rootId, fresh: true });
    if (failure && created.length === 0) {
      throw new ViewflowError('create_failed', `创建第 ${failure.index}/${count} 个子 Agent 失败：${failure.message}`);
    }
    return { graph: fresh, created, expected: count, ...(failure ? { failed: failure } : {}) };
  }

  async function deleteAgent(rootId, nodeId) {
    const { graph, node } = await requireGraphNode(rootId, nodeId);
    if (node.isRoot) throw new ViewflowError('bad_request', '根 Agent 不能删除');
    // Stop the whole visible subtree, deepest first: removing a parent must
    // not leave its hidden descendants running and consuming tokens.
    const derivedChildren = new Map();
    for (const edge of graph.edges) {
      if (edge.kind === 'manual') continue;
      if (!derivedChildren.has(edge.from)) derivedChildren.set(edge.from, []);
      derivedChildren.get(edge.from).push(edge.to);
    }
    const stopOrder = [];
    const collect = (id, seen = new Set()) => {
      if (seen.has(id)) return;
      seen.add(id);
      for (const childId of derivedChildren.get(id) ?? []) collect(childId, seen);
      stopOrder.push(id);
    };
    collect(nodeId);
    const nodeById = new Map(graph.nodes.map(candidate => [candidate.id, candidate]));
    const subagents = ctx.get('subagents');
    const stopFailures = [];
    for (const id of stopOrder) {
      const target = nodeById.get(id);
      if (!target || target.external) continue;
      const activation = ownedActivations.get(id);
      if (activation && typeof activation.dispose === 'function') {
        ownedActivations.delete(id);
        try {
          await activation.dispose();
        } catch (error) {
          log.warn?.(`viewflow: disposing ${id} failed; hiding the card anyway (${errorMessage(error)})`);
          stopFailures.push(`${target.fullName || target.name || id}: ${errorMessage(error)}`);
        }
      } else if (subagents && typeof subagents.interrupt === 'function') {
        try {
          subagents.interrupt(id, { kind: 'user' });
        } catch (error) {
          log.warn?.(`viewflow: interrupting ${id} before hiding failed (${errorMessage(error)})`);
          stopFailures.push(`${target.fullName || target.name || id}: ${errorMessage(error)}`);
        }
      }
    }
    const hiddenIds = new Set(stopOrder);
    await mutateRootMeta(rootId, (root) => {
      for (const id of stopOrder) {
        pauseSettlingUntil.delete(id);
        pausedGateIds.delete(id);
        pausedHeldCounts.delete(id);
        const meta = ensureNodeMeta(root, id);
        meta.hidden = true;
        delete meta.paused;
        delete meta.pausedAt;
        delete meta.childLimit;
        meta.updatedAt = Date.now();
      }
      if (Array.isArray(root.edges)) {
        root.edges = root.edges.filter(edge => !hiddenIds.has(edge.from) && !hiddenIds.has(edge.to));
      }
    });
    const fresh = await getGraph({ rootId, fresh: true });
    return { graph: fresh, ...(stopFailures.length ? { stopFailures } : {}) };
  }

  function publicWorkspace(workspace) {
    return {
      id: workspace.id,
      title: workspace.title,
      path: workspace.path,
      createdAt: workspace.createdAt,
      updatedAt: workspace.updatedAt,
      sessionIds: [...workspace.sessionIds],
    };
  }

  function listWorkspaces() {
    const registry = ctx.get('workspaceRegistry');
    if (!registry || typeof registry.list !== 'function') return { available: false, workspaces: [] };
    return { available: true, workspaces: registry.list().map(publicWorkspace) };
  }

  async function createWorkspace(body) {
    const registry = ctx.get('workspaceRegistry');
    if (!registry || typeof registry.create !== 'function') throw new ViewflowError('unavailable', '工作区服务不可用');
    if (typeof body.path !== 'string' || !body.path.trim()) throw new ViewflowError('bad_request', '需要填写工作区目录');
    const expanded = body.path.trim().replace(/^~(?=$|[\\/])/, homedir());
    if (!isAbsolute(expanded)) throw new ViewflowError('bad_request', '工作区目录必须是绝对路径');
    const target = resolvePath(expanded);
    let info = null;
    try {
      info = await stat(target);
    } catch {
      info = null;
    }
    if (!info) {
      if (body.createDirectory !== true) {
        throw new ViewflowError('workspace_missing', '目录不存在；请勾选“不存在时新建目录”，或选择一个已有目录');
      }
      try {
        await mkdir(target, { recursive: true });
        info = await stat(target);
      } catch (error) {
        throw new ViewflowError('workspace_create_failed', `无法创建工作区目录：${errorMessage(error)}`);
      }
    }
    if (!info.isDirectory()) throw new ViewflowError('bad_request', '指定路径不是目录');
    const title = typeof body.title === 'string' && body.title.trim() ? body.title.trim().slice(0, 100) : undefined;
    try {
      const workspace = await registry.create(target, title);
      return { workspace: publicWorkspace(workspace), ...listWorkspaces() };
    } catch (error) {
      throw new ViewflowError('workspace_create_failed', `无法创建工作区：${errorMessage(error)}`);
    }
  }

  async function createSessionInWorkspace(body) {
    const controller = ctx.get('sessionController');
    if (!controller || typeof controller.create !== 'function') {
      throw new ViewflowError('unavailable', '会话创建服务不可用，无法新建对话');
    }
    const workspaceId = typeof body.workspaceId === 'string' ? body.workspaceId.trim() : '';
    if (!workspaceId) throw new ViewflowError('bad_request', '新建对话需要 workspaceId');
    const registry = ctx.get('workspaceRegistry');
    if (registry && typeof registry.get === 'function' && !registry.get(workspaceId)) {
      throw new ViewflowError('workspace_not_found', '找不到该工作区');
    }
    try {
      const created = await controller.create({ workspaceId });
      if (!created || typeof created.sessionId !== 'string' || !created.sessionId) {
        throw new Error('sessionController.create returned no sessionId');
      }
      return {
        sessionId: created.sessionId,
        workspaceId,
        ...(typeof created.agentPreset === 'string' ? { agentPreset: created.agentPreset } : {}),
      };
    } catch (error) {
      if (error instanceof ViewflowError) throw error;
      throw new ViewflowError('session_create_failed', `新建对话失败：${errorMessage(error)}`);
    }
  }

  function allTemplates() {
    return [
      ...BUILTIN_TEMPLATES.map(template => ({ ...template, builtin: true })),
      ...state.templates.map(template => ({ ...template, builtin: false })),
    ];
  }

  function findTemplate(idOrName) {
    const raw = String(idOrName ?? '').trim();
    if (!raw) return null;
    return allTemplates().find(template => template.id === raw)
      ?? allTemplates().find(template => template.name.toLowerCase() === raw.toLowerCase())
      ?? null;
  }

  function templateNeedsGoal(template) {
    return /\{goal\}/.test(JSON.stringify({ root: template.root, agents: template.agents }));
  }

  async function ensureRootAgent(rootId) {
    let agent = ctx.agents.get(rootId);
    if (agent) {
      installPauseGate(agent);
      return agent;
    }
    const controller = ctx.get('sessionController');
    if (!controller || typeof controller.resolveAgent !== 'function') {
      throw new ViewflowError('agent_offline', '根 Agent 当前不在线；请先打开根会话');
    }
    try {
      const resolved = await controller.resolveAgent(rootId);
      agent = resolved?.agent ?? ctx.agents.get(rootId);
      if (agent) {
        installPauseGate(agent);
        return agent;
      }
      const detail = resolved?.error ? errorMessage(resolved.error) : (typeof resolved?.message === 'string' ? resolved.message : '');
      throw new ViewflowError('agent_offline', `无法恢复根 Agent${detail ? `：${clip(detail, 200)}` : ''}`);
    } catch (error) {
      if (error instanceof ViewflowError) throw error;
      throw new ViewflowError('agent_offline', `无法恢复根 Agent：${errorMessage(error)}`);
    }
  }

  function addTemplateItems(meta, field, texts, now) {
    if (!Array.isArray(texts) || texts.length === 0) return;
    if (!Array.isArray(meta[field])) meta[field] = [];
    for (const raw of texts) {
      const text = typeof raw === 'string' ? raw.trim().slice(0, MAX_ITEM) : '';
      if (!text || meta[field].some(item => item.text === text)) continue;
      if (meta[field].length >= MAX_ITEMS_PER_KIND) break;
      meta[field].push({ id: randomUUID(), text, createdAt: now, source: 'user' });
    }
  }

  async function saveTemplateFromGraph(rootId, body) {
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (!name) throw new ViewflowError('bad_request', '模板名称不能为空');
    if (name.length > 100) throw new ViewflowError('bad_request', '模板名称不能超过 100 个字符');
    if (allTemplates().some(template => template.name.toLowerCase() === name.toLowerCase())) {
      throw new ViewflowError('bad_request', '已存在同名模板；请换一个名称');
    }
    const graph = await getGraph({ rootId, fresh: true });
    const byId = new Map(graph.nodes.map(node => [node.id, node]));
    const rootInfo = byId.get(rootId);
    const childrenByParent = new Map();
    for (const edge of graph.edges) {
      if (edge.kind === 'manual') continue;
      if (!childrenByParent.has(edge.from)) childrenByParent.set(edge.from, []);
      childrenByParent.get(edge.from).push(edge.to);
    }
    const ordered = [];
    const visit = (id) => {
      for (const childId of childrenByParent.get(id) ?? []) {
        const node = byId.get(childId);
        if (!node || node.external) continue;
        ordered.push(node);
        visit(childId);
      }
    };
    visit(rootId);
    const keyById = new Map([[rootId, 'root']]);
    ordered.forEach((node, index) => keyById.set(node.id, `agent-${index + 1}`));
    const agents = ordered.map((node) => {
      const agent = {
        key: keyById.get(node.id),
        task: (typeof node.task === 'string' && node.task.trim() ? node.task.trim() : '继续完成该 Agent 当前任务').slice(0, MAX_AGENT_TASK),
        goals: (node.goals ?? []).map(item => item.text),
        requirements: (node.requirements ?? []).map(item => item.text),
        boundaries: (node.boundaries ?? []).map(item => item.text),
      };
      if (node.name && /^[a-z][a-z0-9-]{0,31}$/.test(node.name) && node.name !== 'lead') agent.name = node.name;
      if (node.parentId && node.parentId !== rootId && keyById.has(node.parentId)) agent.parentKey = keyById.get(node.parentId);
      if (node.model) {
        agent.model = {
          provider: node.model.provider, model: node.model.model,
          ...(node.model.reasoningEffort ? { reasoningEffort: node.model.reasoningEffort } : {}),
        };
      }
      if (typeof node.childLimit === 'number') agent.childLimit = node.childLimit;
      return agent;
    });
    const edges = graph.edges
      .filter(edge => edge.kind === 'manual')
      .map(edge => ({ from: keyById.get(edge.from), to: keyById.get(edge.to) }))
      .filter(edge => edge.from && edge.to && edge.from !== edge.to);
    const rootTask = typeof rootInfo?.task === 'string' && rootInfo.task.trim()
      ? `${rootInfo.task.trim().slice(0, MAX_AGENT_TASK - 32)}\n本次目标：{goal}`
      : '统筹并推进本次目标：{goal}';
    const template = normalizeTemplate({
      id: `template-${randomUUID().slice(0, 8)}`,
      name,
      description: typeof body.description === 'string' ? body.description.slice(0, 600) : '',
      goalHint: typeof body.goalHint === 'string' ? body.goalHint.slice(0, 200) : '',
      root: {
        task: rootTask,
        goals: (rootInfo?.goals ?? []).map(item => item.text),
        requirements: (rootInfo?.requirements ?? []).map(item => item.text),
        boundaries: (rootInfo?.boundaries ?? []).map(item => item.text),
      },
      agents,
      edges,
      builtin: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
    if (!template) throw new ViewflowError('bad_request', '无法从当前蓝图创建模板');
    state.templates.push(template);
    try {
      await saveState();
    } catch (error) {
      const index = state.templates.indexOf(template);
      if (index >= 0) state.templates.splice(index, 1);
      throw new ViewflowError('persist_failed', `无法保存模板：${errorMessage(error)}`);
    }
    return { templates: allTemplates(), template };
  }

  async function deleteTemplate(templateId) {
    const raw = String(templateId ?? '');
    if (BUILTIN_TEMPLATES.some(template => template.id === raw)) throw new ViewflowError('bad_request', '内置模板不能删除');
    const index = state.templates.findIndex(template => template.id === raw);
    if (index < 0) throw new ViewflowError('template_not_found', '找不到该模板');
    await reconcileWorkflowSchedules().catch(() => null);
    if (state.schedules.some(schedule => schedule.templateId === raw)) {
      throw new ViewflowError('bad_request', '该模板仍被自动化任务引用；请先删除相关自动化任务');
    }
    const [removed] = state.templates.splice(index, 1);
    try {
      await saveState();
    } catch (error) {
      state.templates.splice(index, 0, removed);
      throw new ViewflowError('persist_failed', `无法删除模板：${errorMessage(error)}`);
    }
    return { templates: allTemplates() };
  }

  function uniqueTemplateName(base, excludeId = null) {
    const original = (base || '未命名模板').trim().slice(0, 100) || '未命名模板';
    const taken = new Set(allTemplates().filter(template => template.id !== excludeId).map(template => template.name.toLowerCase()));
    if (!taken.has(original.toLowerCase())) return original;
    for (let index = 2; index < 1000; index += 1) {
      const suffix = ` (${index})`;
      const name = `${original.slice(0, 100 - suffix.length)}${suffix}`;
      if (!taken.has(name.toLowerCase())) return name;
    }
    return `${original.slice(0, 88)} (${Date.now()})`;
  }

  async function cloneTemplate(templateId) {
    const source = findTemplate(templateId);
    if (!source) throw new ViewflowError('template_not_found', '找不到该工作流蓝图模板');
    const clone = normalizeTemplate({
      ...structuredClone(source),
      id: `template-${randomUUID().slice(0, 8)}`,
      name: uniqueTemplateName(`${source.name} 副本`),
      builtin: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
    if (!clone) throw new ViewflowError('bad_request', '无法复制该模板');
    state.templates.push(clone);
    try { await saveState(); } catch (error) {
      state.templates.pop();
      throw new ViewflowError('persist_failed', `无法保存模板副本：${errorMessage(error)}`);
    }
    return { templates: allTemplates(), template: clone };
  }

  function rememberTemplateRevision(template) {
    if (!Array.isArray(state.templateHistory)) state.templateHistory = [];
    const revision = {
      id: `revision-${randomUUID().slice(0, 8)}`,
      templateId: template.id,
      at: Date.now(),
      template: structuredClone(template),
    };
    state.templateHistory.push(revision);
    const sameTemplate = state.templateHistory.filter(entry => entry.templateId === template.id);
    if (sameTemplate.length > 20) {
      const removeIds = new Set(sameTemplate.slice(0, sameTemplate.length - 20).map(entry => entry.id));
      state.templateHistory = state.templateHistory.filter(entry => !removeIds.has(entry.id));
    }
    if (state.templateHistory.length > 500) state.templateHistory = state.templateHistory.slice(-500);
    return revision;
  }

  function templateHistoryFor(templateId) {
    if (!Array.isArray(state.templateHistory)) return [];
    return state.templateHistory
      .filter(entry => entry.templateId === templateId)
      .slice()
      .sort((a, b) => b.at - a.at)
      .map(entry => ({
        id: entry.id, templateId: entry.templateId, at: entry.at,
        template: structuredClone(entry.template),
      }));
  }

  async function restoreTemplate(body) {
    const templateId = typeof body.templateId === 'string' ? body.templateId : '';
    const historyId = typeof body.historyId === 'string' ? body.historyId : '';
    if (!templateId || !historyId) throw new ViewflowError('bad_request', 'restore_template requires templateId and historyId');
    const index = state.templates.findIndex(template => template.id === templateId);
    if (index < 0) throw new ViewflowError('template_not_found', '找不到该模板');
    const revision = (state.templateHistory || []).find(entry => entry.id === historyId && entry.templateId === templateId);
    if (!revision) throw new ViewflowError('template_not_found', '找不到该模板版本');
    const snapshot = structuredClone(revision.template);
    const restored = normalizeTemplate({
      ...snapshot, id: templateId,
      name: uniqueTemplateName(snapshot.name, templateId),
      builtin: false,
      createdAt: state.templates[index].createdAt,
      updatedAt: Date.now(),
    });
    if (!restored) throw new ViewflowError('bad_request', '该模板版本内容无效');
    const before = state.templates[index];
    const historyBefore = structuredClone(state.templateHistory);
    state.templates[index] = restored;
    rememberTemplateRevision(before);
    try {
      await saveState();
    } catch (error) {
      state.templates[index] = before;
      state.templateHistory = historyBefore;
      throw new ViewflowError('persist_failed', `无法恢复模板版本：${errorMessage(error)}`);
    }
    return { templates: allTemplates(), template: restored };
  }

  async function updateTemplate(body) {
    const raw = isRecord(body.template) ? body.template : null;
    if (!raw) throw new ViewflowError('bad_request', '缺少模板内容');
    const id = typeof body.templateId === 'string' && body.templateId ? body.templateId : raw.id;
    if (!id) throw new ViewflowError('bad_request', '缺少模板 id');
    if (BUILTIN_TEMPLATES.some(template => template.id === id)) {
      throw new ViewflowError('bad_request', '内置模板不能直接编辑；请先复制为自己的模板');
    }
    const index = state.templates.findIndex(template => template.id === id);
    if (index < 0) throw new ViewflowError('template_not_found', '找不到该模板');
    const name = typeof raw.name === 'string' ? raw.name.trim() : '';
    if (!name) throw new ViewflowError('bad_request', '模板名称不能为空');
    if (allTemplates().some(template => template.id !== id && template.name.toLowerCase() === name.toLowerCase())) {
      throw new ViewflowError('bad_request', '已存在同名模板；请换一个名称');
    }
    const template = normalizeTemplate({
      ...raw, id, name, builtin: false,
      createdAt: state.templates[index].createdAt,
      updatedAt: Date.now(),
    });
    if (!template) throw new ViewflowError('bad_request', '模板内容无效');
    const before = state.templates[index];
    const historyBefore = structuredClone(state.templateHistory);
    rememberTemplateRevision(before);
    state.templates[index] = template;
    try {
      await saveState();
    } catch (error) {
      state.templates[index] = before;
      state.templateHistory = historyBefore;
      throw new ViewflowError('persist_failed', `无法保存模板：${errorMessage(error)}`);
    }
    return { templates: allTemplates(), template };
  }

  async function importTemplates(body) {
    const list = Array.isArray(body.templates) ? body.templates : (isRecord(body.template) ? [body.template] : null);
    if (!list) throw new ViewflowError('bad_request', '请提供要导入的模板 JSON');
    const imported = [];
    const errors = [];
    for (const raw of list.slice(0, 50)) {
      if (!isRecord(raw)) continue;
      const baseName = typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : '导入模板';
      const template = normalizeTemplate({
        ...raw,
        id: `template-${randomUUID().slice(0, 8)}`,
        name: uniqueTemplateName(baseName),
        builtin: false,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
      if (!template) {
        errors.push(`${baseName}：模板内容无效`);
        continue;
      }
      state.templates.push(template);
      imported.push(template);
    }
    if (imported.length === 0) throw new ViewflowError('bad_request', errors[0] || '没有可导入的有效模板');
    try {
      await saveState();
    } catch (error) {
      for (const template of imported) {
        const index = state.templates.indexOf(template);
        if (index >= 0) state.templates.splice(index, 1);
      }
      throw new ViewflowError('persist_failed', `无法保存导入的模板：${errorMessage(error)}`);
    }
    return { templates: allTemplates(), imported, errors, ...(errors.length > 0 ? { warnings: errors } : {}) };
  }

  async function applyTemplateBudget(rootId, template) {
    if (typeof template.budgetCny !== 'number') return;
    await mutateRootMeta(rootId, (root) => {
      const guard = isRecord(root.guardrails) ? { ...root.guardrails } : {};
      guard.budgetCny = typeof guard.budgetCny === 'number' ? Math.min(guard.budgetCny, template.budgetCny) : template.budgetCny;
      if (!guard.onExceed || guard.onExceed === 'warn') guard.onExceed = 'pause';
      root.guardrails = normalizeGuardrails(guard);
    });
  }

  async function runTemplate(rootId, templateIdOrName, goalRaw, variableInput = {}, options = {}) {
    const template = findTemplate(templateIdOrName);
    if (!template) throw new ViewflowError('template_not_found', '找不到该工作流蓝图模板');
    const goal = typeof goalRaw === 'string' ? goalRaw.trim() : '';
    if (goal.length > MAX_TASK) throw new ViewflowError('bad_request', '本次目标过长');
    const needsGoal = templateNeedsGoal(template);
    if (needsGoal && !goal) throw new ViewflowError('bad_request', '该模板需要填写“本次目标”，用于替换任务中的 {goal}');
    const variables = { ...normalizeTemplateVariables(variableInput), goal };
    for (const name of template.variables ?? []) {
      if (typeof variables[name] !== 'string' || !variables[name].trim()) throw new ViewflowError('bad_request', `该模板需要填写变量 {${name}}`);
    }
    const replace = (value) => typeof value === 'string'
      ? value.replace(/\{([a-zA-Z][a-zA-Z0-9_]*)\}/g, (match, name) => Object.hasOwn(variables, name) ? String(variables[name]) : match)
      : value;
    await applyTemplateBudget(rootId, template);
    if (options.mode === 'dag') {
      return runTemplateDag(rootId, template, goal, variables, replace, options);
    }
    await ensureRootAgent(rootId);
    const now = Date.now();
    await mutateRootMeta(rootId, (root) => {
      const meta = ensureNodeMeta(root, rootId);
      if (template.root && typeof template.root.task === 'string' && template.root.task.trim()) {
      meta.task = replace(template.root.task).slice(0, MAX_AGENT_TASK);
        meta.taskAuthor = 'user';
        meta.taskUpdatedAt = now;
      }
      for (const field of ['goals', 'requirements', 'boundaries']) {
        addTemplateItems(meta, field, (template.root?.[field] ?? []).map(replace), now);
      }
      meta.updatedAt = now;
    });
    let graph = await getGraph({ rootId, fresh: true });
    const created = [];
    const warnings = [];
    const idByKey = new Map();
    const nameTaken = (parentId, name) => graph.nodes.some(node => node.parentId === parentId && node.name === name);
    const uniqueName = (parentId, name) => {
      if (!name) return undefined;
      if (!nameTaken(parentId, name)) return name;
      for (let index = 2; index < 100; index += 1) {
        const suffix = `-${index}`;
        const candidate = `${name.slice(0, Math.max(1, 32 - suffix.length))}${suffix}`;
        if (/^[a-z][a-z0-9-]{0,31}$/.test(candidate) && !nameTaken(parentId, candidate)) return candidate;
      }
      return undefined;
    };
    for (const agent of template.agents ?? []) {
      const parentId = agent.parentKey && agent.parentKey !== 'root' ? idByKey.get(agent.parentKey) : rootId;
      if (!parentId || !ctx.agents.get(parentId)) {
        warnings.push(`跳过模板 Agent ${agent.key}：其父 Agent 未创建或不在线`);
        continue;
      }
      const task = replace(agent.task);
      const chosenName = uniqueName(parentId, agent.name);
      try {
        const value = await createSubagents(rootId, parentId, {
          parentId, count: 1, task,
          ...(chosenName ? { name: chosenName } : {}),
          ...(agent.model ? { model: agent.model } : {}),
        }, {});
        const made = value.created?.[0];
        if (!made) {
          warnings.push(`模板 Agent ${agent.name || agent.key} 没有创建：${value.failed?.message ?? '未知原因'}`);
          continue;
        }
        idByKey.set(agent.key, made.id);
        created.push({ key: agent.key, id: made.id, name: made.name });
        await mutateRootMeta(rootId, (root) => {
          const meta = ensureNodeMeta(root, made.id);
      meta.task = task.slice(0, MAX_AGENT_TASK);
          meta.taskAuthor = 'user';
          meta.taskUpdatedAt = now;
          meta.updatedAt = now;
          for (const field of ['goals', 'requirements', 'boundaries']) {
            addTemplateItems(meta, field, (agent[field] ?? []).map(replace), now);
          }
          if (typeof agent.childLimit === 'number') meta.childLimit = clamp(agent.childLimit, 0, MAX_CHILDREN);
        });
        graph = await getGraph({ rootId, fresh: true });
      } catch (error) {
        warnings.push(`创建模板 Agent ${agent.name || agent.key} 失败：${errorMessage(error)}`);
      }
    }
    for (const edge of template.edges ?? []) {
      const fromId = edge.from === 'root' ? rootId : idByKey.get(edge.from);
      const toId = edge.to === 'root' ? rootId : idByKey.get(edge.to);
      if (!fromId || !toId || fromId === toId) continue;
      try {
        await addManualEdge(rootId, fromId, toId);
      } catch (error) {
        warnings.push(`手动连线未创建：${errorMessage(error)}`);
      }
    }
    const fresh = await getGraph({ rootId, fresh: true });
    return { graph: fresh, created, warnings, template: { id: template.id, name: template.name } };
  }

  async function runTemplateDag(rootId, template, goal, variables, replace, options = {}) {
    const agents = Array.isArray(template.agents) ? template.agents : [];
    const keys = new Set();
    for (const agent of agents) {
      if (!agent.key || keys.has(agent.key)) throw new ViewflowError('bad_request', '模板 Agent key 必须唯一且非空，无法按 DAG 运行');
      keys.add(agent.key);
    }
    const dependencies = {};
    for (const agent of agents) dependencies[agent.key] = new Set();
    for (const agent of agents) {
      if (agent.parentKey && agent.parentKey !== 'root') {
        if (!keys.has(agent.parentKey)) throw new ViewflowError('bad_request', `模板 Agent ${agent.key} 的父节点 ${agent.parentKey} 不存在`);
        dependencies[agent.key].add(agent.parentKey);
      }
    }
    for (const edge of template.edges ?? []) {
      if (edge.to === 'root' || !keys.has(edge.to)) continue;
      if (edge.from === 'root') continue;
      if (keys.has(edge.from)) dependencies[edge.to].add(edge.from);
    }
    const remaining = new Map(agents.map(agent => [agent.key, new Set(dependencies[agent.key])]));
    const indegree = new Map(agents.map(agent => [agent.key, remaining.get(agent.key).size]));
    const queue = agents.filter(agent => indegree.get(agent.key) === 0).map(agent => agent.key);
    const topological = [];
    while (queue.length > 0) {
      const key = queue.shift();
      topological.push(key);
      for (const agent of agents) {
        if (!remaining.get(agent.key).has(key)) continue;
        remaining.get(agent.key).delete(key);
        indegree.set(agent.key, indegree.get(agent.key) - 1);
        if (indegree.get(agent.key) === 0) queue.push(agent.key);
      }
    }
    if (topological.length !== agents.length) throw new ViewflowError('bad_request', '模板的 DAG 依赖存在循环，无法按顺序执行');
    const dependencyMap = {};
    for (const agent of agents) dependencyMap[agent.key] = [...dependencies[agent.key]];
    await ensureRootAgent(rootId);
    const now = Date.now();
    await mutateRootMeta(rootId, (root) => {
      const meta = ensureNodeMeta(root, rootId);
      if (template.root && typeof template.root.task === 'string' && template.root.task.trim()) {
      meta.task = replace(template.root.task).slice(0, MAX_AGENT_TASK);
        meta.taskAuthor = 'user';
        meta.taskUpdatedAt = now;
      }
      for (const field of ['goals', 'requirements', 'boundaries']) {
        addTemplateItems(meta, field, (template.root?.[field] ?? []).map(replace), now);
      }
      meta.updatedAt = now;
    });
    const requireApproval = options.approval === true;
    const retries = Number.isInteger(options.retries) ? clamp(options.retries, 0, 3) : 0;
    const timeoutSec = Number.isInteger(options.timeoutSec) && options.timeoutSec >= 1 ? clamp(options.timeoutSec, 1, 86400) : 0;
    const id = `run-${randomUUID()}`;
    const run = {
      id, templateId: template.id, templateName: template.name, goal, variables, mode: 'dag',
      status: 'running', startedAt: now, finishedAt: null, retries, timeoutSec, requireApproval,
      dependencies: dependencyMap, warnings: [],
      steps: agents.map(agent => ({
        key: agent.key, label: agent.name || agent.key, status: 'pending', nodeId: null, nodeName: null,
        attempts: 0, approved: !requireApproval, error: null, startedAt: null, finishedAt: null, sawRunning: false,
      })),
    };
    await mutateRootMeta(rootId, (root) => {
      if (!Array.isArray(root.workflowRuns)) root.workflowRuns = [];
      root.workflowRuns.push(run);
      if (root.workflowRuns.length > 20) root.workflowRuns = root.workflowRuns.slice(-20);
    });
    setTimeout(() => {
      void executeDagRun(rootId, id).catch((error) => log.warn?.(`viewflow: DAG run ${id} failed unexpectedly: ${errorMessage(error)}`));
    }, 0);
    const graph = await getGraph({ rootId, fresh: true });
    return { graph, created: [], warnings: [], run, template: { id: template.id, name: template.name } };
  }

  async function executeDagRun(rootId, runId) {
    let guard = 0;
    while (guard < 200000) {
      guard += 1;
      const root = state.roots[rootId];
      const run = root?.workflowRuns?.find(item => item.id === runId);
      if (!run || run.status !== 'running') return;
      const template = findTemplate(run.templateId);
      if (!template) {
        run.status = 'failed';
        run.error = '模板已不存在';
        run.finishedAt = Date.now();
        await saveState();
        return;
      }
      const replace = (value) => typeof value === 'string'
        ? value.replace(/\{([a-zA-Z][a-zA-Z0-9_]*)\}/g, (match, name) => run.variables && Object.hasOwn(run.variables, name) ? String(run.variables[name]) : match)
        : value;
      const snapshot = await getGraph({ rootId, fresh: true });
      const nameNodes = [...snapshot.nodes];
      let changed = false;
      const byKey = new Map(run.steps.map(step => [step.key, step]));
      for (const step of run.steps) {
        if (step.status !== 'running') continue;
        const node = snapshot.nodes.find(candidate => candidate.id === step.nodeId);
        const elapsed = Date.now() - (step.startedAt ?? Date.now());
        if (!node) {
          step.status = 'failed'; step.error = 'Agent 节点不存在'; step.finishedAt = Date.now(); changed = true; continue;
        }
        if (node.status === 'running') step.sawRunning = true;
        if (node.status === 'done' || (node.status === 'idle' && (step.sawRunning || (node.turnCount ?? 0) > 0))) {
          step.status = 'succeeded'; step.finishedAt = Date.now(); step.error = null; changed = true;
          try {
            const transcript = await buildTranscript(step.nodeId);
            const entries = Array.isArray(transcript?.messages) ? transcript.messages
              : Array.isArray(transcript?.entries) ? transcript.entries : [];
            const last = [...entries].reverse().find(entry => entry.kind === 'assistant' && typeof entry.text === 'string' && entry.text.trim());
            step.outputText = last ? last.text.slice(0, 4000) : '';
            delete step.outputError;
          } catch (outputError) {
            step.outputText = '';
            step.outputError = clip(errorMessage(outputError), 200);
          }
        } else if (['error', 'cancelled', 'stopped'].includes(node.status)) {
          step.status = 'failed'; step.error = `Agent 结束状态：${node.status}`; step.finishedAt = Date.now(); changed = true;
        } else if (run.timeoutSec > 0 && elapsed > run.timeoutSec * 1000) {
          try { await stopAgent(rootId, step.nodeId); } catch { /* timeout still fails this step */ }
          step.status = 'failed'; step.error = `执行超过 ${run.timeoutSec} 秒`; step.finishedAt = Date.now(); changed = true;
        }
      }
      for (const step of run.steps) {
        if (step.status === 'failed' && (step.attempts ?? 0) > 0 && step.attempts <= (run.retries ?? 0)) {
          step.status = 'pending'; step.startedAt = null; step.finishedAt = null;
          step.nodeId = null; step.nodeName = null; step.sawRunning = false;
          changed = true;
        }
      }
      for (const step of run.steps) {
        if (step.status !== 'pending') continue;
        const deps = run.dependencies?.[step.key] ?? [];
        if (deps.some(dep => !['succeeded', 'skipped'].includes(byKey.get(dep)?.status))) continue;
        if (run.requireApproval && !step.approved) { step.status = 'waiting_approval'; changed = true; continue; }
        step.attempts = (step.attempts ?? 0) + 1;
        step.startedAt = Date.now(); step.error = null; step.sawRunning = false;
        step.nodeId = null; step.nodeName = null; step.finishedAt = null;
        const definition = (template.agents ?? []).find(agent => agent.key === step.key);
        if (!definition) { step.status = 'failed'; step.error = '模板中找不到该 Agent'; step.finishedAt = Date.now(); changed = true; continue; }
        const parentId = definition.parentKey && definition.parentKey !== 'root' ? byKey.get(definition.parentKey)?.nodeId : rootId;
        if (!parentId || !ctx.agents.get(parentId)) {
          step.status = 'failed'; step.error = '父 Agent 未创建或不在线'; step.finishedAt = Date.now(); changed = true; continue;
        }
        try {
          const priorOutputs = deps.map(dep => {
            const prior = byKey.get(dep);
            const text = prior?.status === 'skipped' ? '（该步骤已跳过）' : (prior?.outputText || '（无文本输出）');
            return `### ${prior?.label || dep}\n${text}`;
          }).join('\n\n').slice(0, 12000);
          let task = replace(definition.task);
          if (task.includes('{input}')) task = task.split('{input}').join(priorOutputs);
          else if (priorOutputs) task += `\n\n--- 前序步骤输出 ---\n${priorOutputs}`;
          task = task.slice(0, 16000);
          const nameTaken = (name) => nameNodes.some(node => node.parentId === parentId && node.name === name);
          let chosenName = definition.name || undefined;
          if (chosenName && nameTaken(chosenName)) {
            chosenName = undefined;
            for (let index = 2; index < 100; index += 1) {
              const suffix = `-${index}`;
              const candidate = `${definition.name.slice(0, Math.max(1, 32 - suffix.length))}${suffix}`;
              if (/^[a-z][a-z0-9-]{0,31}$/.test(candidate) && !nameTaken(candidate)) { chosenName = candidate; break; }
            }
          }
          const value = await createSubagents(rootId, parentId, {
            parentId, count: 1, task,
            ...(chosenName ? { name: chosenName } : {}),
            ...(definition.model ? { model: definition.model } : {}),
          }, {});
          const made = value.created?.[0];
          if (!made) {
            step.status = 'failed'; step.error = value.failed?.message ?? '创建失败'; step.finishedAt = Date.now(); changed = true; continue;
          }
          step.nodeId = made.id; step.nodeName = made.name; step.status = 'running'; changed = true;
          nameNodes.push({ id: made.id, parentId, name: made.name });
          await mutateRootMeta(rootId, (rootState) => {
            const meta = ensureNodeMeta(rootState, made.id);
      meta.task = task.slice(0, MAX_AGENT_TASK);
            meta.taskAuthor = 'user';
            meta.taskUpdatedAt = Date.now();
            meta.updatedAt = Date.now();
            for (const field of ['goals', 'requirements', 'boundaries']) {
              addTemplateItems(meta, field, (definition[field] ?? []).map(replace), Date.now());
            }
            if (typeof definition.childLimit === 'number') meta.childLimit = clamp(definition.childLimit, 0, MAX_CHILDREN);
          });
        } catch (error) {
          step.status = 'failed'; step.error = errorMessage(error); step.finishedAt = Date.now(); changed = true;
        }
      }
      for (const step of run.steps) {
        if (step.status === 'failed' && (step.attempts ?? 0) > 0 && step.attempts <= (run.retries ?? 0)) {
          step.status = 'pending'; step.startedAt = null; step.finishedAt = null;
          step.nodeId = null; step.nodeName = null; step.sawRunning = false;
          changed = true;
        }
      }
      let afterGraph = await getGraph({ rootId, fresh: true });
      for (const edge of template.edges ?? []) {
        const from = edge.from === 'root' ? rootId : byKey.get(edge.from)?.nodeId;
        const to = edge.to === 'root' ? rootId : byKey.get(edge.to)?.nodeId;
        if (!from || !to || from === to) continue;
        if (afterGraph.edges?.some(item => item.from === from && item.to === to)) continue;
        try {
          await addManualEdge(rootId, from, to);
          afterGraph = await getGraph({ rootId, fresh: true });
        } catch (error) {
          const message = `手动连线未添加：${errorMessage(error)}`;
          if (!Array.isArray(run.warnings)) run.warnings = [];
          if (!run.warnings.includes(message)) run.warnings.push(message);
          changed = true;
        }
      }
      const allDone = run.steps.every(step => ['succeeded', 'skipped'].includes(step.status));
      const anyRunning = run.steps.some(step => step.status === 'running');
      const anyWaiting = run.steps.some(step => step.status === 'waiting_approval');
      const anyReadyPending = run.steps.some(step => step.status === 'pending'
        && (run.dependencies?.[step.key] ?? []).every(dep => ['succeeded', 'skipped'].includes(byKey.get(dep)?.status)));
      if (allDone) {
        run.status = 'succeeded'; run.finishedAt = Date.now(); run.error = null; changed = true;
        await saveState(); return;
      }
      if (!anyRunning && !anyWaiting && !anyReadyPending) {
        const failed = run.steps.filter(step => step.status === 'failed');
        run.status = 'failed'; run.finishedAt = Date.now();
        run.error = failed.length > 0
          ? `执行失败：${failed.map(step => `${step.label || step.key}${step.error ? ` (${step.error})` : ''}`).join('；')}`
          : '没有可执行的步骤（可能被失败依赖阻塞）';
        changed = true;
        await saveState(); return;
      }
      if (changed) await saveState();
      await new Promise(resolve => setTimeout(resolve, anyRunning ? 200 : 500));
    }
    const root = state.roots[rootId];
    const run = root?.workflowRuns?.find(item => item.id === runId);
    if (run && run.status === 'running') {
      run.status = 'failed'; run.error = 'DAG 运行超过步数保护上限'; run.finishedAt = Date.now();
      await saveState();
    }
  }

  async function approveWorkflow(rootId, runId, stepKey) {
    let approved = 0;
    await mutateRootMeta(rootId, (root) => {
      const run = Array.isArray(root.workflowRuns) ? root.workflowRuns.find(item => item.id === runId) : null;
      if (!run) throw new ViewflowError('not_found', '找不到该工作流运行记录');
      if (run.status !== 'running') throw new ViewflowError('bad_request', '该工作流运行已经结束');
      for (const step of run.steps ?? []) {
        if (step.status === 'waiting_approval' && (!stepKey || step.key === stepKey)) {
          step.approved = true; step.status = 'pending'; approved += 1;
        }
      }
      if (approved === 0) throw new ViewflowError('bad_request', stepKey ? '该步骤不在等待人工确认' : '当前没有等待人工确认的步骤');
    });
    const graph = await getGraph({ rootId, fresh: true });
    return { run: graph.workflowRuns?.find(item => item.id === runId) ?? null, graph };
  }

  async function skipWorkflowStep(rootId, runId, stepKey) {
    let restart = false;
    await mutateRootMeta(rootId, (root) => {
      const run = Array.isArray(root.workflowRuns) ? root.workflowRuns.find(item => item.id === runId) : null;
      if (!run) throw new ViewflowError('not_found', '找不到该工作流运行记录');
      if (run.status !== 'running' && run.status !== 'failed') throw new ViewflowError('bad_request', '该工作流运行已经结束，不能跳过步骤');
      const step = (run.steps ?? []).find(item => item.key === stepKey);
      if (!step) throw new ViewflowError('not_found', '找不到该 DAG 步骤');
      if (!['failed', 'waiting_approval', 'pending'].includes(step.status)) {
        throw new ViewflowError('bad_request', '只有失败、等待人工确认或等待中的步骤可以跳过');
      }
      step.status = 'skipped';
      step.approved = true;
      step.finishedAt = Date.now();
      step.skippedAt = Date.now();
      step.error = null;
      if (run.status === 'failed') {
        run.status = 'running'; run.finishedAt = null; run.error = null; restart = true;
      }
    });
    if (restart) {
      setTimeout(() => {
        void executeDagRun(rootId, runId).catch((error) => log.warn?.(`viewflow: DAG run ${runId} resume after skip failed: ${errorMessage(error)}`));
      }, 0);
    }
    const graph = await getGraph({ rootId, fresh: true });
    return { graph, run: graph.workflowRuns?.find(item => item.id === runId) ?? null };
  }

  function scheduleService() {
    const service = ctx.get('schedule');
    if (!service || typeof service.create !== 'function' || typeof service.catalog !== 'function' || typeof service.edit !== 'function') {
      throw new ViewflowError('unavailable', 'DSH 自动化调度服务不可用');
    }
    return service;
  }

  function schedulePrompt(template, goal, variables = {}) {
    const extraVariables = normalizeTemplateVariables(variables);
    return [
      '【Viewflow 自动化运行】请立即执行以下工作流蓝图模板。',
      `模板：${template.name}（${template.id}）`,
      '请调用 viewflow 工具：',
      'action: run_template',
      `template: ${JSON.stringify(template.id)}`,
      'goal: 使用下面“本次目标”一节的完整文本作为 goal 参数，不要遗漏或改写。',
      ...(Object.keys(extraVariables).length > 0 ? [`variables_json: ${JSON.stringify(extraVariables)}`, '请把 variables_json 解析为对象并作为 viewflow run_template 的 variables 参数。'] : []),
      '先调用该工具并等待返回；它会按模板创建真实子 Agent 并返回卡片。不要重复创建已经成功的 Agent。',
      '--- 本次目标 ---',
      goal || '（模板默认任务）',
      '--- 模板说明 ---',
      template.description || '无',
    ].join('\n').slice(0, 20000);
  }

  function publicScheduleEntry(entry, meta) {
    return {
      id: entry.id,
      title: meta.title || entry.title,
      kind: entry.kind,
      status: entry.status,
      scheduledAt: entry.scheduledAt,
      afterSeconds: entry.afterSeconds,
      everySeconds: entry.everySeconds,
      time: entry.time,
      timeZone: entry.timeZone,
      weekdays: entry.weekdays,
      cron: entry.cron,
      expression: entry.expression,
      rrule: entry.rrule,
      updatedAt: entry.updatedAt,
      createdAt: entry.createdAt,
      lastDelivery: entry.lastDelivery,
      executionActive: entry.executionActive,
      target: entry.target,
      templateId: meta.templateId,
      goal: meta.goal,
      variables: meta.variables ?? {},
      lastRun: meta.lastRun ?? null,
      runHistory: Array.isArray(meta.runHistory) ? meta.runHistory.slice(-20) : [],
    };
  }

  async function listWorkflowSchedules() {
    const entries = await reconcileWorkflowSchedules();
    if (!entries) return { available: false, schedules: [] };
    const byId = new Map(state.schedules.map(schedule => [schedule.scheduleId, schedule]));
    return {
      available: true,
      schedules: entries.filter(entry => byId.has(entry.id)).map(entry => publicScheduleEntry(entry, byId.get(entry.id))),
    };
  }

  async function reconcileWorkflowSchedules() {
    const service = ctx.get('schedule');
    if (!service || typeof service.catalog !== 'function') return null;
    const entries = await service.catalog();
    const liveIds = new Set(entries.map(entry => entry.id));
    const before = state.schedules.length;
    state.schedules = state.schedules.filter(schedule => liveIds.has(schedule.scheduleId));
    if (state.schedules.length !== before) {
      try {
        await saveState();
      } catch (error) {
        log.warn?.(`viewflow: could not persist pruned schedule links: ${errorMessage(error)}`);
      }
    }
    return entries;
  }

  function normalizeScheduleTarget(targetRaw, rootId) {
    let target;
    if (targetRaw.kind === 'session') {
      const sessionId = typeof targetRaw.sessionId === 'string' ? targetRaw.sessionId : '';
      if (!sessionId || sessionId !== rootId) throw new ViewflowError('bad_request', '当前仅支持把自动化任务绑定到正在查看的根会话');
      target = { kind: 'session', sessionId };
    } else if (targetRaw.kind === 'new' || targetRaw.kind === 'new_once') {
      const create = isRecord(targetRaw.create) ? targetRaw.create : {};
      target = { kind: targetRaw.kind, create: { ...(typeof create.cwd === 'string' && create.cwd.trim() ? { cwd: create.cwd.trim() } : {}) } };
    } else {
      throw new ViewflowError('bad_request', '不支持的自动化目标类型');
    }
    return target;
  }

  async function createWorkflowSchedule(body) {
    const service = scheduleService();
    const template = findTemplate(body.templateId);
    if (!template) throw new ViewflowError('template_not_found', '找不到该工作流蓝图模板');
    const goal = typeof body.goal === 'string' ? body.goal.trim() : '';
    if (goal.length > MAX_TASK) throw new ViewflowError('bad_request', '本次目标过长');
    if (templateNeedsGoal(template) && !goal) throw new ViewflowError('bad_request', '该模板需要填写“本次目标”，用于替换任务中的 {goal}');
    const variables = normalizeTemplateVariables(body.variables);
    for (const name of template.variables ?? []) {
      if (typeof variables[name] !== 'string' || !variables[name].trim()) throw new ViewflowError('bad_request', `该模板需要填写变量 {${name}}`);
    }
    if (!isRecord(body.timing)) throw new ViewflowError('bad_request', '缺少自动化执行时间');
    const target = normalizeScheduleTarget(
      isRecord(body.target) ? body.target : { kind: 'session', sessionId: body.rootId },
      body.rootId,
    );
    const rawTitle = typeof body.title === 'string' && body.title.trim() ? body.title.trim() : template.name;
    const title = rawTitle.slice(0, 105);
    let entry;
    try {
      entry = await service.create({
        title: `[Viewflow] ${title}`.slice(0, 120),
        prompt: schedulePrompt(template, goal, variables),
        timing: body.timing,
        target,
      });
    } catch (error) {
      throw new ViewflowError('schedule_failed', `创建自动化任务失败：${errorMessage(error)}`);
    }
    const meta = {
      scheduleId: entry.id,
      templateId: template.id,
      goal,
      variables,
      title: rawTitle.slice(0, 100),
      createdAt: Date.now(),
    };
    state.schedules.push(meta);
    try {
      await saveState();
    } catch (error) {
      state.schedules.pop();
      try { await service.edit({ id: entry.id, action: 'delete' }); } catch {}
      throw new ViewflowError('persist_failed', `自动化任务已创建但无法保存 Viewflow 关联：${errorMessage(error)}`);
    }
    return { schedule: publicScheduleEntry(entry, meta), ...(await listWorkflowSchedules()) };
  }

  async function editWorkflowSchedule(body) {
    const service = scheduleService();
    const id = typeof body.id === 'string' ? body.id : '';
    if (!id) throw new ViewflowError('bad_request', '缺少自动化任务 id');
    await reconcileWorkflowSchedules().catch(() => null);
    if (!state.schedules.some(schedule => schedule.scheduleId === id)) {
      throw new ViewflowError('schedule_not_found', '该自动化任务不存在或不属于 Viewflow');
    }
    const action = String(body.operation ?? '');
    const expectedUpdatedAt = typeof body.expectedUpdatedAt === 'string' ? body.expectedUpdatedAt : undefined;
    let result;
    try {
      if (action === 'delete') {
        result = await service.edit({ id, action: 'delete', ...(expectedUpdatedAt ? { expectedUpdatedAt } : {}) });
      } else if (action === 'pause' || action === 'resume') {
        result = await service.edit({
          id, action: 'update', patch: { active: action === 'resume' },
          ...(expectedUpdatedAt ? { expectedUpdatedAt } : {}),
        });
      } else {
        throw new ViewflowError('bad_request', '不支持的自动化任务操作');
      }
    } catch (error) {
      if (error instanceof ViewflowError) throw error;
      throw new ViewflowError('schedule_failed', `更新自动化任务失败：${errorMessage(error)}`);
    }
    if (result?.code === 'schedule_conflict') throw new ViewflowError('schedule_conflict', '自动化任务已在别处被修改，请刷新后重试');
    if (action === 'delete') {
      state.schedules = state.schedules.filter(schedule => schedule.scheduleId !== id);
      try { await saveState(); } catch (error) { throw new ViewflowError('persist_failed', `自动化任务已删除，但 Viewflow 关联未能保存：${errorMessage(error)}`); }
      return { deleted: true, ...(await listWorkflowSchedules()) };
    }
    if (result?.code === 'schedule_not_found') throw new ViewflowError('schedule_not_found', '自动化任务不存在或已被删除');
    return { schedule: result, ...(await listWorkflowSchedules()) };
  }

  async function updateWorkflowSchedule(body) {
    const service = scheduleService();
    const id = typeof body.id === 'string' ? body.id : '';
    if (!id) throw new ViewflowError('bad_request', '缺少自动化任务 id');
    await reconcileWorkflowSchedules().catch(() => null);
    const meta = state.schedules.find(schedule => schedule.scheduleId === id);
    if (!meta) throw new ViewflowError('schedule_not_found', '该自动化任务不存在或不属于 Viewflow');
    const template = findTemplate(body.templateId ?? meta.templateId);
    if (!template) throw new ViewflowError('template_not_found', '找不到该工作流蓝图模板');
    const goal = typeof body.goal === 'string' ? body.goal.trim() : meta.goal;
    if (goal.length > MAX_TASK) throw new ViewflowError('bad_request', '本次目标过长');
    if (templateNeedsGoal(template) && !goal) throw new ViewflowError('bad_request', '该模板需要填写“本次目标”，用于替换任务中的 {goal}');
    const variables = body.variables === undefined ? normalizeTemplateVariables(meta.variables) : normalizeTemplateVariables(body.variables);
    for (const name of template.variables ?? []) {
      if (typeof variables[name] !== 'string' || !variables[name].trim()) throw new ViewflowError('bad_request', `该模板需要填写变量 {${name}}`);
    }
    const title = (typeof body.title === 'string' && body.title.trim() ? body.title.trim() : template.name).slice(0, 105);
    const patch = {
      title: `[Viewflow] ${title}`.slice(0, 120),
      prompt: schedulePrompt(template, goal, variables),
    };
    if (isRecord(body.timing)) patch.timing = body.timing;
    if (body.target !== undefined) {
      if (!isRecord(body.target)) throw new ViewflowError('bad_request', '自动化目标格式无效');
      patch.target = normalizeScheduleTarget(body.target, body.rootId);
    }
    if (body.reactivate === true) patch.active = true;
    const expectedUpdatedAt = typeof body.expectedUpdatedAt === 'string' ? body.expectedUpdatedAt : undefined;
    let result;
    try {
      result = await service.edit({ id, action: 'update', patch, ...(expectedUpdatedAt ? { expectedUpdatedAt } : {}) });
    } catch (error) {
      throw new ViewflowError('schedule_failed', `更新自动化任务失败：${errorMessage(error)}`);
    }
    if (result?.code === 'schedule_conflict') throw new ViewflowError('schedule_conflict', '自动化任务已在别处被修改，请刷新后重试');
    if (result?.code === 'schedule_not_found') throw new ViewflowError('schedule_not_found', '自动化任务不存在或已被删除');
    meta.templateId = template.id;
    meta.goal = goal;
    meta.variables = variables;
    meta.title = title.slice(0, 100);
    try {
      await saveState();
    } catch (error) {
      throw new ViewflowError('persist_failed', `自动化任务已更新，但 Viewflow 关联未能保存：${errorMessage(error)}`);
    }
    return { schedule: publicScheduleEntry(result, meta), ...(await listWorkflowSchedules()) };
  }

  async function runWorkflowSchedule(body) {
    const service = scheduleService();
    if (typeof service.run !== 'function') throw new ViewflowError('unavailable', 'DSH 调度服务不支持立即执行');
    const id = typeof body.id === 'string' ? body.id : '';
    if (!id) throw new ViewflowError('bad_request', '缺少自动化任务 id');
    await reconcileWorkflowSchedules().catch(() => null);
    if (!state.schedules.some(schedule => schedule.scheduleId === id)) {
      throw new ViewflowError('schedule_not_found', '该自动化任务不存在或不属于 Viewflow');
    }
    let result;
    try {
      result = await service.run({ id });
    } catch (error) {
      throw new ViewflowError('schedule_failed', `立即执行自动化任务失败：${errorMessage(error)}`);
    }
    if (result?.code === 'schedule_not_found') throw new ViewflowError('schedule_not_found', '自动化任务不存在或已被删除');
    if (result?.code === 'schedule_execution_pending') throw new ViewflowError('schedule_pending', '该自动化任务已有一次执行正在进行，请稍后再试');
    return { schedule: result, ...(await listWorkflowSchedules()) };
  }

  function compactNode(node) {
    return {
      id: node.id,
      name: node.name,
      fullName: node.fullName,
      status: node.status,
      progress: node.progress,
      progressSource: node.progressSource,
      model: node.model,
      task: typeof node.task === 'string' ? clip(node.task, 160) : null,
      parentId: node.parentId,
      role: node.role,
      itemCounts: node.itemCounts,
      workflow: node.workflow,
      paused: Boolean(node.paused),
      childCount: node.childCount ?? 0,
      childLimit: node.childLimit ?? null,
      usage: node.usage,
      cost: node.cost,
      subtreeUsage: node.subtreeUsage,
      subtreeCost: node.subtreeCost,
      usageIncomplete: node.usageIncomplete === true,
      subtreeIncomplete: node.subtreeIncomplete === true,
    };
  }

  function summaryText(graph, nodes = graph.nodes) {
    const lines = [
      `Root: ${graph.rootTitle} (${graph.rootId}) · ${graph.stats.agents} agents · ${graph.stats.running} running · ${graph.stats.done} done`,
    ];
    for (const node of nodes.slice(0, 30)) {
      const pct = node.progress === null ? 'auto' : `${node.progress}%`;
      const model = node.model ? `${node.model.provider}/${node.model.model}` : 'default';
      const shownUsage = node.subtreeUsage ?? node.usage;
      const shownCost = node.subtreeCost ?? node.cost;
      const tokens = shownUsage ? `${shownUsage.totalTokens} tok` : 'no local log';
      let cost = !shownCost ? 'n/a'
        : ((shownCost.freeCalls ?? 0) > 0 && (shownCost.pricedCalls ?? 0) === 0 && (shownCost.unpricedCalls ?? 0) === 0) ? 'free'
        : (shownCost.pricedCalls === 0 && shownCost.unpricedCalls > 0) ? 'cost unknown'
          : `${shownCost.known ? '' : '~'}¥${Number(shownCost.cny ?? 0).toFixed(6)}`;
      if (node.subtreeIncomplete) cost += ' (incomplete)';
      lines.push(`- ${node.fullName} [${node.status}] ${pct} · ${model} · ${tokens} · ${cost} · ${clip(node.task ?? '(no task)', 110)}`);
    }
    if (nodes.length > 30) lines.push(`… ${nodes.length - 30} more agents omitted; use Viewflow in the browser or target agents individually.`);
    return clip(lines.join('\n'), 7000);
  }

  function resolveTargetNode(graph, target) {
    const raw = typeof target === 'string' ? target.trim() : '';
    if (!raw) throw new ViewflowError('bad_request', 'target is required (lead, an agent name path, or a session id)');
    const lower = raw.toLowerCase();
    const strip = value => value.toLowerCase().replace(/^lead\//, '');
    const exact = graph.nodes.find(node => node.id === raw)
      ?? graph.nodes.find(node => node.name?.toLowerCase() === lower)
      ?? graph.nodes.find(node => node.fullName?.toLowerCase() === lower || strip(node.fullName ?? '') === strip(raw))
      ?? graph.nodes.find(node => typeof node.label === 'string' && node.label.toLowerCase() === lower);
    if (!exact) {
      throw new ViewflowError('agent_not_found', `没有 Agent 匹配 "${raw}"。可用目标：${graph.nodes.map(node => node.fullName).join(', ')}`);
    }
    return exact;
  }

  async function runTool(args, exec) {
    const input = isRecord(args) ? args : {};
    const action = String(input.action ?? '');
    const caller = exec?.agent;
    if (!caller) throw new ViewflowError('unavailable', 'viewflow requires a calling Agent session');
    const callerRootId = await resolveRootId(caller.id);
    const allowedRoot = async (requested) => {
      if (typeof requested !== 'string' || !requested.trim()) return callerRootId;
      const resolved = await resolveRootId(requested);
      if (resolved !== callerRootId) {
        throw new ViewflowError('forbidden', 'viewflow 工具只能读取或修改调用者所在的 Agent 树');
      }
      return callerRootId;
    };
    if (action === 'templates') {
      const templates = allTemplates().map(template => ({
        id: template.id, name: template.name, description: template.description,
        builtin: template.builtin === true, goalHint: template.goalHint ?? '',
      }));
      return {
        ok: true, action,
        summary: `可用工作流蓝图模板（${templates.length}）：\n${templates.map(template => `- ${template.name} (${template.id})${template.builtin ? ' · 内置' : ''}`).join('\n')}`,
        templates,
      };
    }
    if (action === 'run_template') {
      if (caller.id !== callerRootId) throw new ViewflowError('forbidden', '只有根 Agent 可以运行工作流蓝图模板');
      if (typeof input.template !== 'string' || !input.template.trim()) throw new ViewflowError('bad_request', 'run_template requires template (id or name) and goal');
      const value = await runTemplate(callerRootId, input.template, typeof input.goal === 'string' ? input.goal : '', input.variables, {
        mode: input.mode === 'dag' ? 'dag' : 'parallel',
        retries: input.retries, timeoutSec: input.timeoutSec, approval: input.approval === true,
      });
      const lines = value.run
        ? [`已启动 DAG 模板「${value.template.name}」：${value.run.steps.length} 个步骤，运行 id ${value.run.id}。`,
            ...value.run.steps.map(step => `- ${step.label || step.key} (${step.status})`)]
        : [
            `已运行模板「${value.template.name}」：创建 ${value.created.length} 个子 Agent。`,
            ...value.created.map(item => `- ${item.name} (${item.id})`),
          ];
      if (value.warnings?.length) lines.push(`警告：${value.warnings.join('；')}`);
      return {
        ok: true, action, rootId: callerRootId, summary: clip(lines.join('\n'), 7000),
        template: value.template, created: value.created, warnings: value.warnings,
      };
    }
    if (action === 'list') {
      const ownRoot = (await listRoots()).find(root => root.id === callerRootId);
      const roots = ownRoot ? [ownRoot] : [];
      const summary = ownRoot
        ? `当前工作流根会话：\n- ${ownRoot.title || '(untitled)'} (${ownRoot.id}) · ${ownRoot.nodeCount} agents${ownRoot.live ? ' · live' : ''}`
        : '未找到当前调用者可访问的工作流根会话。';
      return { ok: true, action, summary, roots: roots.map(root => ({ id: root.id, title: root.title, nodeCount: root.nodeCount, live: root.live })) };
    }
    if (action === 'inspect') {
      const rootId = await allowedRoot(input.rootId);
      const graph = await getGraph({ rootId, fresh: true });
      const nodes = graph.nodes.slice(0, 60).map(compactNode);
      const diagnostics = {
        workspaceRegistry: Boolean(ctx.get('workspaceRegistry')?.list),
        scheduleService: Boolean(ctx.get('schedule')?.create),
        sessionController: Boolean(ctx.get('sessionController')?.resolveAgent),
        pricingSource: graph.pricing.source,
        fxUsdCny: graph.pricing.fxUsdCny,
        fxSource: graph.pricing.fxSource,
        pauseGates: pauseGateListeners.size,
        stateVersion: state.version,
        workflowRuns: Array.isArray(state.roots[graph.rootId]?.workflowRuns) ? state.roots[graph.rootId].workflowRuns.length : 0,
      };
      const runtimeLine = `Runtime: workspaces=${diagnostics.workspaceRegistry ? 'yes' : 'no'} · schedule=${diagnostics.scheduleService ? 'yes' : 'no'} · sessionResume=${diagnostics.sessionController ? 'yes' : 'no'} · pauseGates=${diagnostics.pauseGates} · state=v${diagnostics.stateVersion} · runs=${diagnostics.workflowRuns} · pricing=${diagnostics.pricingSource} · USD/CNY=${diagnostics.fxUsdCny} (${diagnostics.fxSource})`;
      return { ok: true, action, summary: `${summaryText(graph, graph.nodes)}\n${runtimeLine}`, rootId: graph.rootId, nodes, diagnostics };
    }
    if (action === 'set_model') {
      if (!input.target || !isRecord(input.model)) throw new ViewflowError('bad_request', 'set_model requires target and model {provider, model}');
      const rootId = await allowedRoot(input.rootId);
      const graph = await getGraph({ rootId, fresh: true });
      const node = resolveTargetNode(graph, input.target);
      if (node.external) throw new ViewflowError('bad_request', '外部 Agent 没有本地会话，不能切换模型');
      const chosen = await setAgentModel(rootId, node.id, input.model, {
        authority: { kind: 'ancestor', agent: caller },
        signal: exec.signal,
      });
      return { ok: true, action, summary: `已为 ${node.fullName} 选择模型 ${chosen.provider}/${chosen.model}，将从下一步开始生效。`, rootId, nodes: [compactNode({ ...node, model: chosen })] };
    }
    if (action === 'plan') {
      const rootId = await allowedRoot(input.rootId);
      if (!Array.isArray(input.nodes) || input.nodes.length === 0) throw new ViewflowError('bad_request', 'plan requires a non-empty nodes array');
      const graph = await getGraph({ rootId, fresh: true });
      const beforeById = new Map(graph.nodes.map(node => [node.id, node]));
      const resolved = input.nodes.map((item, index) => {
        if (!isRecord(item)) throw new ViewflowError('bad_request', `nodes[${index}] must be an object`);
        const node = resolveTargetNode(graph, item.target);
        return { item, node, index };
      });
      const modelResults = [];
      const touched = new Set();
      for (const { item, node, index } of resolved) {
        const patch = {};
        if (Object.hasOwn(item, 'task')) {
          if (typeof item.task !== 'string') throw new ViewflowError('bad_request', `nodes[${index}].task must be a string`);
          patch.task = item.task;
        }
        if (Object.hasOwn(item, 'progress')) {
          if (!(item.progress === null || (typeof item.progress === 'number' && Number.isFinite(item.progress)))) {
            throw new ViewflowError('bad_request', 'progress must be a number from 0 to 100 or null (automatic)');
          }
          patch.progress = item.progress;
        }
        for (const [field, key] of [['goals', 'goals'], ['requirements', 'requirements'], ['boundaries', 'boundaries']]) {
          if (!Object.hasOwn(item, field)) continue;
          if (!Array.isArray(item[field]) || item[field].some(text => typeof text !== 'string' || !text.trim())) {
            throw new ViewflowError('bad_request', `${field} must be an array of non-empty strings`);
          }
          const existing = Array.isArray(nodeMeta(rootId, node.id)[key]) ? nodeMeta(rootId, node.id)[key] : [];
          const room = Math.max(0, MAX_ITEMS_PER_KIND - existing.length);
          if (item[field].length > room) throw new ViewflowError('limit', `${node.fullName} 的 ${field} 最多保存 ${MAX_ITEMS_PER_KIND} 条`);
          patch[key] = item[field].map(text => ({
            id: randomUUID(),
            text: text.trim().slice(0, MAX_ITEM),
            createdAt: Date.now(),
            source: 'agent',
          }));
        }
        if (Object.keys(patch).length > 0) {
          await updateNodePatch(rootId, node.id, patch, 'agent');
          touched.add(node.id);
        }
        if (Object.hasOwn(item, 'model')) {
          if (item.model !== null) {
            try {
              const chosen = await setAgentModel(rootId, node.id, item.model, {
                authority: { kind: 'ancestor', agent: caller },
                signal: exec.signal,
              });
              modelResults.push({ target: node.fullName, id: node.id, ok: true, model: chosen });
              touched.add(node.id);
            } catch (error) {
              modelResults.push({ target: node.fullName, id: node.id, ok: false, error: errorMessage(error) });
            }
          }
        }
      }
      const freshGraph = await getGraph({ rootId, fresh: true });
      const instructionSyncs = [];
      for (const node of freshGraph.nodes) {
        if (!touched.has(node.id)) continue;
        if (node.external || (!node.isRoot && node.continuable === false)) continue;
        const changedFields = changedInstructionFields(beforeById.get(node.id), node);
        if (changedFields.length === 0) continue;
        const sync = await syncInstructionToConversation(rootId, node.id, freshGraph, changedFields);
        const { graph: syncedGraph, ...status } = sync;
        instructionSyncs.push(status);
      }
      const updated = freshGraph.nodes.filter(node => touched.has(node.id));
      const failures = modelResults.filter(result => !result.ok);
      const modelText = modelResults.length
        ? ` Model changes: ${modelResults.length - failures.length} applied${failures.length ? `, ${failures.length} failed (${failures.map(failure => `${failure.target}: ${failure.error}`).join('; ')})` : ''}.` : '';
      const syncFailures = instructionSyncs.filter(sync => !sync.ok);
      const syncText = instructionSyncs.length
        ? ` 已经将最新任务/条目设置同步到 ${instructionSyncs.length - syncFailures.length} 个 Agent 的对话${syncFailures.length ? `；${syncFailures.length} 个同步失败（${syncFailures.map(sync => `${sync.nodeName || sync.nodeId}: ${sync.error}`).join('; ')}）` : ''}。`
        : '';
      return {
        ok: failures.length === 0,
        action,
        summary: `Viewflow 已更新 ${resolved.length} 个 Agent 卡片。${modelText}${syncText}\n${summaryText(freshGraph, updated)}`,
        rootId,
        nodes: updated.map(compactNode),
        ...(modelResults.length ? { models: modelResults } : {}),
        ...(instructionSyncs.length ? { instructionSyncs } : {}),
      };
    }
    throw new ViewflowError('bad_request', `未知的 viewflow action "${action}"；可用：list, inspect, plan, set_model`);
  }

  const viewflowTool = {
    name: 'viewflow',
    host: 'independent',
    description: '可视化工作流规划工具。使用 action="inspect" 查看当前 Agent 树的卡片；使用 action="plan" 为主 Agent 或子 Agent 分配任务（task）、设置完成度（progress，0–100 或 null 恢复自动），并追加目标（goals）、要求（requirements）或边界约束（boundaries）；plan 修改任务或条目后会把最新设置同步到目标 Agent 的对话，便于子 Agent 收到最新指令；使用 action="set_model" 切换某个 Agent 的模型；使用 action="templates" 查看内置和已保存的工作流蓝图模板；使用 action="run_template" 按模板创建真实子 Agent 并更新蓝图（template 传模板 id 或名称，goal 传本次目标）；使用 action="list" 列出当前调用者所在的根会话。target 可以是 "lead"（根 Agent）、agent 名称路径（如 "reviewer" 或 "reviewer/checker"）或会话 id。只能访问调用者所在的 Agent 树。分派任务后、每次阶段进展时调用 plan，让卡片保持真实、最新；不要编造进度。',
    parameters: {
      type: 'object',
      additionalProperties: false,
      properties: {
        action: { type: 'string', enum: ['list', 'inspect', 'plan', 'set_model', 'templates', 'run_template'], description: '要执行的操作。' },
        rootId: { type: 'string', description: '可选的工作流根会话 id；省略时使用调用者所在 Agent 树的根。' },
        target: { type: 'string', description: 'set_model 的目标：lead、agent 名称路径或会话 id。' },
        model: {
          type: 'object',
          additionalProperties: false,
          description: 'set_model 的目标模型。',
          properties: {
            provider: { type: 'string', description: '已注册的模型提供方 id。' },
            model: { type: 'string', description: '提供方列出的模型 id。' },
            reasoningEffort: { type: 'string', description: '可选的推理强度 id；省略时跟随该模型默认值。' },
          },
          required: ['provider', 'model'],
        },
        nodes: {
          type: 'array',
          description: 'plan 要更新的卡片列表。',
          items: {
            type: 'object',
            additionalProperties: false,
            properties: {
              target: { type: 'string', description: '目标 Agent：lead、名称路径或会话 id。' },
              task: { type: 'string', description: '该 Agent 负责的任务；传空字符串可恢复为对话自动提取。' },
              progress: { oneOf: [{ type: 'number' }, { type: 'null' }], description: '完成度 0–100；null 表示恢复自动计算。' },
              goals: { type: 'array', items: { type: 'string' }, description: '要追加的目标。' },
              requirements: { type: 'array', items: { type: 'string' }, description: '要追加的要求。' },
              boundaries: { type: 'array', items: { type: 'string' }, description: '要追加的边界约束。' },
              model: {
                type: 'object',
                additionalProperties: false,
                properties: {
                  provider: { type: 'string' },
                  model: { type: 'string' },
                  reasoningEffort: { type: 'string' },
                },
                required: ['provider', 'model'],
              },
            },
            required: ['target'],
          },
        },
        template: { type: 'string', description: 'run_template 要使用的模板 id 或名称。' },
        goal: { type: 'string', description: 'run_template 的本次目标，用于替换模板任务中的 {goal} 占位符。' },
        variables: { type: 'object', additionalProperties: { type: 'string' }, description: 'run_template 的额外模板变量（由模板 variables 声明，例如 repo、branch）。' },
        mode: { type: 'string', enum: ['parallel', 'dag'], description: 'run_template 执行模式；dag 会按手动连线/父子关系拓扑顺序创建 Agent，前序完成后再启动后继。' },
        retries: { type: 'integer', minimum: 0, maximum: 3, description: 'DAG 执行时每个失败步骤的重试次数（0-3）。' },
        timeoutSec: { type: 'integer', minimum: 5, maximum: 86400, description: 'DAG 步骤超时秒数；省略或 0 表示不超时。' },
        approval: { type: 'boolean', description: 'DAG 执行时为 true 则每个步骤就绪后先等待用户人工确认，再由界面批准。' },
      },
      required: ['action'],
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: true,
        properties: {
          ok: { type: 'boolean' },
          action: { type: 'string' },
          summary: { type: 'string' },
          rootId: { type: 'string' },
          nodes: { type: 'array', items: { type: 'object', additionalProperties: true } },
          roots: { type: 'array', items: { type: 'object', additionalProperties: true } },
        },
        required: ['ok', 'action', 'summary'],
      },
      render: (_args, value) => [{ type: 'text', text: value.summary }],
    },
    async execute(args, exec) {
      return runTool(args, exec);
    },
  };

  ctx.tools.register(viewflowTool);

  async function dispatchRpcCore(body) {
    if (!isRecord(body)) throw new ViewflowError('bad_request', 'request body must be a JSON object');
    const action = String(body.action ?? '');
    if (action === 'roots') {
      return { roots: await listRoots(typeof body.workspaceId === 'string' ? body.workspaceId : null) };
    }
    if (action === 'graph') {
      if (typeof body.rootId !== 'string' && typeof body.sessionId !== 'string') {
        throw new ViewflowError('bad_request', 'graph requires rootId or sessionId');
      }
      const graph = await getGraph({
        ...(typeof body.rootId === 'string' ? { rootId: body.rootId } : { sessionId: body.sessionId }),
        fresh: body.fresh === true,
      });
      return graph;
    }
    const rootId = typeof body.rootId === 'string' && body.rootId.trim() ? await resolveRootId(body.rootId) : null;
    if (action === 'undo' || action === 'redo') {
      if (!rootId) throw new ViewflowError('bad_request', `${action} requires rootId`);
      return action === 'undo' ? undoRootAction(rootId) : redoRootAction(rootId);
    }
    if (action === 'transcript') {
      if (!rootId || typeof body.nodeId !== 'string' || !body.nodeId) throw new ViewflowError('bad_request', 'transcript requires rootId and nodeId');
      const graph = await getGraph({ rootId, fresh: false });
      const node = graph.nodes.find(candidate => candidate.id === body.nodeId);
      if (!node) throw new ViewflowError('agent_not_found', '该 Agent 已不在当前工作流中');
      if (node.external) return { sessionId: null, external: true, ...buildEmptyTranscript() };
      const transcript = await buildTranscript(node.id);
      return { sessionId: node.id, external: false, ...transcript };
    }
    if (action === 'models') {
      return listModelsForUi();
    }
    if (action === 'workspaces') {
      return listWorkspaces();
    }
    if (action === 'create_workspace') {
      return createWorkspace(body);
    }
    if (action === 'create_session') {
      return createSessionInWorkspace(body);
    }
    if (action === 'templates') {
      return { templates: allTemplates() };
    }
    if (action === 'template_history') {
      return { history: templateHistoryFor(typeof body.templateId === 'string' ? body.templateId : '') };
    }
    if (action === 'restore_template') {
      return restoreTemplate(body);
    }
    if (action === 'clone_template') {
      return cloneTemplate(body.templateId);
    }
    if (action === 'update_template') {
      return updateTemplate(body);
    }
    if (action === 'import_templates') {
      return importTemplates(body);
    }
    if (action === 'delete_template') {
      return deleteTemplate(body.templateId);
    }
    if (action === 'schedules') {
      return listWorkflowSchedules();
    }
    if (action === 'edit_schedule') {
      return editWorkflowSchedule(body);
    }
    if (action === 'update_schedule') {
      return updateWorkflowSchedule({ ...body, rootId });
    }
    if (action === 'run_schedule') {
      return runWorkflowSchedule(body);
    }
    if (action === 'run_schedule_direct') {
      if (!rootId || typeof body.id !== 'string' || !body.id) throw new ViewflowError('bad_request', 'run_schedule_direct requires rootId and id');
      return triggerScheduleDirect(rootId, body.id);
    }
    if (action === 'update_node') {
      if (!rootId || typeof body.nodeId !== 'string' || !isRecord(body.patch)) throw new ViewflowError('bad_request', 'update_node requires rootId, nodeId and patch');
      const before = await getGraph({ rootId, fresh: false });
      const beforeNode = before.nodes.find(node => node.id === body.nodeId);
      if (!beforeNode) throw new ViewflowError('agent_not_found', '该 Agent 已不在当前工作流中');
      if (typeof body.expectedUpdatedAt === 'number') {
        const expectedTarget = Object.hasOwn(body.patch, 'task')
          ? beforeNode.taskUpdatedAt
          : Object.hasOwn(body.patch, 'progress') ? beforeNode.progressUpdatedAt : beforeNode.metaUpdatedAt;
        if (expectedTarget !== body.expectedUpdatedAt) {
          throw new ViewflowError('meta_conflict', '该 Agent 的任务设置刚刚被更新；请先查看最新内容，再决定保留你的草稿还是载入最新版本。');
        }
      }
      await updateNodePatch(rootId, body.nodeId, body.patch, 'user');
      const nextGraph = await getGraph({ rootId, fresh: true });
      const afterNode = nextGraph.nodes.find(node => node.id === body.nodeId);
      return withInstructionSync(
        rootId, body.nodeId, nextGraph,
        changedInstructionFields(beforeNode, afterNode), body.syncInstruction === true,
      );
    }
    if (action === 'sync_instruction') {
      if (!rootId || typeof body.nodeId !== 'string' || !body.nodeId) throw new ViewflowError('bad_request', 'sync_instruction requires rootId and nodeId');
      const { graph } = await requireGraphNode(rootId, body.nodeId);
      const synced = await syncInstructionToConversation(
        rootId, body.nodeId, graph, ['task', 'goals', 'requirements', 'boundaries'],
      );
      if (!synced.ok) throw new ViewflowError('sync_failed', synced.error || '任务设置同步失败');
      const { graph: nextGraph, ...status } = synced;
      return { graph: nextGraph || graph, instructionSync: status };
    }
    if (action === 'set_node_positions') {
      if (!rootId || !isRecord(body.positions)) throw new ViewflowError('bad_request', 'set_node_positions requires rootId and positions');
      const before = await getGraph({ rootId, fresh: false });
      const ids = Object.keys(body.positions);
      if (!ids.length) throw new ViewflowError('bad_request', 'set_node_positions requires at least one position');
      const missing = ids.find(id => !before.nodes.some(node => node.id === id));
      if (missing) throw new ViewflowError('agent_not_found', `该 Agent 已不在当前工作流中：${missing}`);
      await setNodePositions(rootId, body.positions);
      return { graph: await getGraph({ rootId, fresh: true }), updated: ids };
    }
    if (action === 'add_item') {
      if (!rootId || typeof body.nodeId !== 'string' || typeof body.kind !== 'string' || typeof body.text !== 'string') {
        throw new ViewflowError('bad_request', 'add_item requires rootId, nodeId, kind and text');
      }
      const before = await getGraph({ rootId, fresh: false });
      const beforeNode = before.nodes.find(node => node.id === body.nodeId);
      if (!beforeNode) throw new ViewflowError('agent_not_found', '该 Agent 已不在当前工作流中');
      await addItem(rootId, body.nodeId, body.kind, body.text, 'user');
      const nextGraph = await getGraph({ rootId, fresh: true });
      const afterNode = nextGraph.nodes.find(node => node.id === body.nodeId);
      return withInstructionSync(
        rootId, body.nodeId, nextGraph,
        changedInstructionFields(beforeNode, afterNode), body.syncInstruction === true,
      );
    }
    if (action === 'update_item') {
      if (!rootId || typeof body.nodeId !== 'string' || typeof body.kind !== 'string' || typeof body.id !== 'string' || typeof body.text !== 'string') {
        throw new ViewflowError('bad_request', 'update_item requires rootId, nodeId, kind, id and text');
      }
      const before = await getGraph({ rootId, fresh: false });
      const beforeNode = before.nodes.find(node => node.id === body.nodeId);
      if (!beforeNode) throw new ViewflowError('agent_not_found', '该 Agent 已不在当前工作流中');
      await updateItem(rootId, body.nodeId, body.kind, body.id, body.text);
      const nextGraph = await getGraph({ rootId, fresh: true });
      const afterNode = nextGraph.nodes.find(node => node.id === body.nodeId);
      return withInstructionSync(
        rootId, body.nodeId, nextGraph,
        changedInstructionFields(beforeNode, afterNode), body.syncInstruction === true,
      );
    }
    if (action === 'remove_item') {
      if (!rootId || typeof body.nodeId !== 'string' || typeof body.kind !== 'string' || typeof body.id !== 'string') {
        throw new ViewflowError('bad_request', 'remove_item requires rootId, nodeId, kind and id');
      }
      const before = await getGraph({ rootId, fresh: false });
      const beforeNode = before.nodes.find(node => node.id === body.nodeId);
      await removeItem(rootId, body.nodeId, body.kind, body.id);
      const nextGraph = await getGraph({ rootId, fresh: true });
      const afterNode = nextGraph.nodes.find(node => node.id === body.nodeId);
      return withInstructionSync(
        rootId, body.nodeId, nextGraph,
        changedInstructionFields(beforeNode, afterNode), body.syncInstruction === true,
      );
    }
    if (action === 'set_model') {
      if (!rootId || typeof body.nodeId !== 'string' || !isRecord(body.selection)) throw new ViewflowError('bad_request', 'set_model requires rootId, nodeId and selection');
      const before = await getGraph({ rootId, fresh: false });
      const node = before.nodes.find(candidate => candidate.id === body.nodeId);
      if (!node) throw new ViewflowError('agent_not_found', '该 Agent 已不在当前工作流中');
      if (node.external) throw new ViewflowError('bad_request', '外部 Agent 没有本地会话，不能切换模型');
      const selected = await setAgentModel(rootId, body.nodeId, body.selection, { authority: { kind: 'user' }, signal: body.signal });
      return { selected, graph: await getGraph({ rootId, fresh: true }) };
    }
    if (action === 'set_child_limit') {
      if (!rootId || typeof body.nodeId !== 'string') throw new ViewflowError('bad_request', 'set_child_limit requires rootId, nodeId and limit');
      return { graph: await setChildLimit(rootId, body.nodeId, body.limit ?? null) };
    }
    if (action === 'set_guardrails') {
      if (!rootId) throw new ViewflowError('bad_request', 'set_guardrails requires rootId and guardrails');
      return { graph: await setGuardrails(rootId, body.guardrails) };
    }
    if (action === 'add_edge') {
      if (!rootId || typeof body.from !== 'string' || typeof body.to !== 'string') throw new ViewflowError('bad_request', 'add_edge requires rootId, from and to');
      return { graph: await addManualEdge(rootId, body.from, body.to) };
    }
    if (action === 'remove_edge') {
      if (!rootId || typeof body.edgeId !== 'string') throw new ViewflowError('bad_request', 'remove_edge requires rootId and edgeId');
      return { graph: await removeManualEdge(rootId, body.edgeId) };
    }
    if (action === 'pause_agent') {
      if (!rootId || typeof body.nodeId !== 'string') throw new ViewflowError('bad_request', 'pause_agent requires rootId and nodeId');
      return controlAgentCascade(rootId, body.nodeId, 'pause', { cascade: body.cascade !== false });
    }
    if (action === 'resume_agent') {
      if (!rootId || typeof body.nodeId !== 'string') throw new ViewflowError('bad_request', 'resume_agent requires rootId and nodeId');
      return controlAgentCascade(rootId, body.nodeId, 'resume', { cascade: body.cascade !== false });
    }
    if (action === 'restart_agent') {
      if (!rootId || typeof body.nodeId !== 'string') throw new ViewflowError('bad_request', 'restart_agent requires rootId and nodeId');
      return controlAgentCascade(rootId, body.nodeId, 'restart', {
        cascade: body.cascade !== false,
        resetProgress: body.resetProgress === true,
        resetTask: body.resetTask === true,
        resetModel: body.resetModel === true,
      });
    }
    if (action === 'stop_agent') {
      if (!rootId || typeof body.nodeId !== 'string') throw new ViewflowError('bad_request', 'stop_agent requires rootId and nodeId');
      return stopAgent(rootId, body.nodeId);
    }
    if (action === 'pause_workflow' || action === 'resume_workflow' || action === 'stop_workflow') {
      if (!rootId) throw new ViewflowError('bad_request', `${action} requires rootId`);
      return workflowControl(rootId, action === 'pause_workflow' ? 'pause' : action === 'resume_workflow' ? 'resume' : 'stop',
        body.scope === 'root' ? 'root' : 'all');
    }
    if (action === 'arrange_workflow') {
      if (!rootId) throw new ViewflowError('bad_request', 'arrange_workflow requires rootId');
      return { graph: await arrangeWorkflow(rootId, body.direction === 'vertical' ? 'vertical' : 'horizontal') };
    }
    if (action === 'arrange_subtree') {
      if (!rootId || typeof body.nodeId !== 'string' || !body.nodeId) {
        throw new ViewflowError('bad_request', 'arrange_subtree requires rootId and nodeId');
      }
      return { graph: await arrangeWorkflow(rootId, body.direction === 'vertical' ? 'vertical' : 'horizontal', body.nodeId) };
    }
    if (action === 'send_chat') {
      if (!rootId || typeof body.nodeId !== 'string' || typeof body.text !== 'string') {
        throw new ViewflowError('bad_request', 'send_chat requires rootId, nodeId and text');
      }
      return { graph: await sendAgentChat(rootId, body.nodeId, body.text) };
    }
    if (action === 'create_agent') {
      if (!rootId || typeof body.parentId !== 'string' || !isRecord(body)) throw new ViewflowError('bad_request', 'create_agent requires rootId, parentId and task');
      return createSubagents(rootId, body.parentId, body, {});
    }
    if (action === 'delete_agent') {
      if (!rootId || typeof body.nodeId !== 'string') throw new ViewflowError('bad_request', 'delete_agent requires rootId and nodeId');
      return deleteAgent(rootId, body.nodeId);
    }
    if (action === 'save_template') {
      if (!rootId) throw new ViewflowError('bad_request', 'save_template requires rootId');
      return saveTemplateFromGraph(rootId, body);
    }
    if (action === 'run_template') {
      if (!rootId) throw new ViewflowError('bad_request', 'run_template requires rootId and templateId');
      if (typeof body.templateId !== 'string' && typeof body.template !== 'string') throw new ViewflowError('bad_request', 'run_template requires templateId');
      return runTemplate(rootId, body.templateId ?? body.template, body.goal, body.variables, {
        mode: body.mode === 'dag' ? 'dag' : 'parallel',
        retries: body.retries, timeoutSec: body.timeoutSec, approval: body.approval === true,
      });
    }
    if (action === 'approve_workflow') {
      if (!rootId || typeof body.runId !== 'string') throw new ViewflowError('bad_request', 'approve_workflow requires rootId and runId');
      return approveWorkflow(rootId, body.runId, typeof body.stepKey === 'string' ? body.stepKey : undefined);
    }
    if (action === 'skip_workflow_step') {
      if (!rootId || typeof body.runId !== 'string' || typeof body.stepKey !== 'string' || !body.stepKey) {
        throw new ViewflowError('bad_request', 'skip_workflow_step requires rootId, runId and stepKey');
      }
      return skipWorkflowStep(rootId, body.runId, body.stepKey);
    }
    if (action === 'create_schedule') {
      if (!rootId) throw new ViewflowError('bad_request', 'create_schedule requires rootId, templateId, timing and target');
      return createWorkflowSchedule({ ...body, rootId });
    }
    throw new ViewflowError('bad_request', `未知的 Viewflow 操作 "${action}"`);
  }

  function jsonResponse(payload, status = 200) {
    return new Response(JSON.stringify(payload), {
      status,
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
    });
  }

  const AUDITED_RPC_ACTIONS = new Set([
    'update_node', 'set_node_positions', 'add_item', 'remove_item', 'add_edge', 'remove_edge', 'set_child_limit', 'set_guardrails',
    'set_model', 'pause_agent', 'resume_agent', 'restart_agent', 'stop_agent', 'pause_workflow', 'resume_workflow', 'stop_workflow',
    'arrange_workflow', 'arrange_subtree', 'send_chat', 'create_agent', 'delete_agent',
    'run_template', 'approve_workflow', 'skip_workflow_step', 'run_schedule_direct', 'create_schedule', 'update_schedule',
    'edit_schedule', 'run_schedule', 'save_template', 'delete_template', 'clone_template', 'update_template', 'restore_template', 'import_templates',
    'undo', 'redo',
  ]);
  const UNDOABLE_RPC_ACTIONS = new Set([
    'update_node', 'set_node_positions', 'add_item', 'remove_item', 'add_edge', 'remove_edge', 'set_child_limit', 'set_guardrails', 'arrange_workflow', 'arrange_subtree',
  ]);

  const RUNTIME_NODE_KEYS = ['paused', 'pausedAt', 'hidden', 'stoppedAt'];

  function metadataSnapshot(nodes) {
    const result = {};
    for (const [id, meta] of Object.entries(isRecord(nodes) ? nodes : {})) {
      const clone = structuredClone(meta);
      for (const key of RUNTIME_NODE_KEYS) delete clone[key];
      result[id] = clone;
    }
    return result;
  }

  function captureUndoSnapshot(rootId) {
    const root = state.roots[rootId];
    if (!root) return null;
    return {
      nodes: metadataSnapshot(root.nodes ?? {}),
      edges: structuredClone(root.edges ?? []),
      guardrails: root.guardrails === undefined ? null : structuredClone(root.guardrails),
    };
  }

  function applyRootMetadataSnapshot(root, snapshot) {
    const current = isRecord(root.nodes) ? root.nodes : {};
    const next = structuredClone(current);
    const snapNodes = isRecord(snapshot.nodes) ? snapshot.nodes : {};
    for (const [id, rawMeta] of Object.entries(snapNodes)) {
      if (!Object.hasOwn(current, id)) continue;
      const meta = structuredClone(rawMeta);
      for (const key of RUNTIME_NODE_KEYS) delete meta[key];
      for (const key of RUNTIME_NODE_KEYS) {
        if (Object.hasOwn(current[id], key)) meta[key] = structuredClone(current[id][key]);
      }
      next[id] = meta;
    }
    root.nodes = next;
    root.edges = structuredClone(snapshot.edges ?? []);
    if (snapshot.guardrails === null) delete root.guardrails;
    else if (snapshot.guardrails !== undefined) root.guardrails = structuredClone(snapshot.guardrails);
  }

  async function recordAudit(rootId, entry) {
    await mutateRootMeta(rootId, (root) => {
      if (!Array.isArray(root.auditLog)) root.auditLog = [];
      root.auditLog.push({ id: randomUUID(), at: Date.now(), actor: 'user', ...entry });
      if (root.auditLog.length > 200) root.auditLog = root.auditLog.slice(-200);
    });
  }

  async function pushUndoSnapshot(rootId, action, snapshot, nodeId = null) {
    await mutateRootMeta(rootId, (root) => {
      if (!Array.isArray(root.undoStack)) root.undoStack = [];
      root.undoStack.push({ id: randomUUID(), at: Date.now(), action, nodeId, snapshot });
      if (root.undoStack.length > 20) root.undoStack = root.undoStack.slice(-20);
      root.redoStack = [];
    });
  }

  async function undoRootAction(rootId) {
    let undone = null;
    await mutateRootMeta(rootId, (root) => {
      if (!Array.isArray(root.undoStack) || root.undoStack.length === 0) {
        throw new ViewflowError('bad_request', '没有可撤销的元数据修改');
      }
      const entry = root.undoStack.pop();
      const current = {
        nodes: metadataSnapshot(root.nodes ?? {}),
        edges: structuredClone(root.edges ?? []),
        guardrails: root.guardrails === undefined ? null : structuredClone(root.guardrails),
      };
      applyRootMetadataSnapshot(root, entry.snapshot);
      if (!Array.isArray(root.redoStack)) root.redoStack = [];
      root.redoStack.push({ ...entry, at: Date.now(), snapshot: current });
      if (root.redoStack.length > 20) root.redoStack = root.redoStack.slice(-20);
      undone = entry;
    });
    const graph = await getGraph({ rootId, fresh: true });
    return { graph, undone: { action: undone.action, at: undone.at } };
  }

  async function redoRootAction(rootId) {
    let redone = null;
    await mutateRootMeta(rootId, (root) => {
      if (!Array.isArray(root.redoStack) || root.redoStack.length === 0) {
        throw new ViewflowError('bad_request', '没有可重做的元数据修改');
      }
      const entry = root.redoStack.pop();
      const current = {
        nodes: metadataSnapshot(root.nodes ?? {}),
        edges: structuredClone(root.edges ?? []),
        guardrails: root.guardrails === undefined ? null : structuredClone(root.guardrails),
      };
      applyRootMetadataSnapshot(root, entry.snapshot);
      if (!Array.isArray(root.undoStack)) root.undoStack = [];
      root.undoStack.push({ ...entry, at: Date.now(), snapshot: current });
      if (root.undoStack.length > 20) root.undoStack = root.undoStack.slice(-20);
      redone = entry;
    });
    const graph = await getGraph({ rootId, fresh: true });
    return { graph, redone: { action: redone.action, at: redone.at } };
  }

  async function dispatchRpc(body) {
    if (!isRecord(body)) return dispatchRpcCore(body);
    const action = String(body.action ?? '');
    const shouldAudit = AUDITED_RPC_ACTIONS.has(action);
    const shouldUndo = UNDOABLE_RPC_ACTIONS.has(action);
    if (!shouldAudit && !shouldUndo) return dispatchRpcCore(body);
    let rootId = null;
    try {
      if (typeof body.rootId === 'string' && body.rootId.trim()) rootId = await resolveRootId(body.rootId);
    } catch { /* the core dispatch reports the original error */ }
    const before = rootId && shouldUndo ? captureUndoSnapshot(rootId) : null;
    try {
      const result = await dispatchRpcCore(body);
      if (rootId) {
        try {
          await recordAudit(rootId, {
            action, ok: true,
            ...(typeof body.nodeId === 'string' ? { nodeId: body.nodeId } : {}),
            ...(typeof body.id === 'string' ? { targetId: body.id } : {}),
          });
          if (before) await pushUndoSnapshot(rootId, action, before, typeof body.nodeId === 'string' ? body.nodeId : null);
        } catch (auditError) {
          log.warn?.(`viewflow: could not persist audit/undo for ${action}: ${errorMessage(auditError)}`);
        }
      }
      return result;
    } catch (error) {
      if (rootId) {
        try { await recordAudit(rootId, { action, ok: false, error: clip(errorMessage(error), 300) }); } catch { /* best effort */ }
      }
      throw error;
    }
  }

  async function handleRpc(request) {
    let body;
    try {
      body = await request.json();
    } catch {
      return jsonResponse({ ok: false, error: { code: 'bad_request', message: '请求体不是有效 JSON' } }, 400);
    }
    try {
      const value = await dispatchRpc(body);
      return jsonResponse({ ok: true, value });
    } catch (error) {
      const code = error instanceof ViewflowError ? error.code : (typeof error?.code === 'string' ? error.code : 'internal');
      if (code === 'internal') log.warn?.(`viewflow: RPC failed: ${errorMessage(error)}`);
      return jsonResponse({ ok: false, error: { code, message: errorMessage(error) } }, 200);
    }
  }

  ctx.inject(['connection'], (injected) => {
    const connection = injected.get('connection');
    if (!connection?.fetch?.register) return;
    injected.effect(() => connection.fetch.register({
        path: '/api/viewflow/rpc',
        methods: ['POST'],
        requestBody: 'buffered',
        fetch: handleRpc,
      }), 'viewflow: rpc route');
  });

  // Warm the pricing book without blocking activation; failed fetches keep
  // the bundled/cached book and are retried after PRICE_FAILURE_RETRY_MS.
  void ensurePricing().catch(() => {});

  // Keep the paused-agent gate attached to both already-live agents and agents
  // resumed later. The listener parks step input back into the inbox and rejects
  // the step while paused, so new messages cannot restart a paused Agent.
  if (typeof ctx.effect === 'function') {
    ctx.effect(() => {
      sweepPauseGates();
      const timer = setInterval(sweepPauseGates, 1000);
      timer.unref?.();
      return () => {
        clearInterval(timer);
        for (const entry of pauseGateListeners.values()) {
          try { entry.off?.(); } catch { /* disposal is best effort */ }
        }
        pauseGateListeners.clear();
      };
    }, 'viewflow: pause gate');
  } else {
    sweepPauseGates();
  }
  if (typeof ctx.on === 'function') {
    try {
      ctx.on('agent/created', (payload) => { installPauseGate(payload?.agent ?? payload); });
    } catch (error) {
      log.warn?.(`viewflow: could not subscribe to agent/created for pause/schedule hooks: ${errorMessage(error)}`);
    }
  }
}
