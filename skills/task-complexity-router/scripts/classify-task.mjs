#!/usr/bin/env node

const args = parseArgs(process.argv.slice(2));

if (args.help || (!args.text && !args.stdin)) {
  printHelp();
  process.exit(args.help ? 0 : 1);
}

const inputText = args.stdin ? await readStdin() : String(args.text || "");
const text = inputText.toLowerCase();
const files = toNumber(args.files, 0);
const reasons = [];

let score = 0;

const simpleKeywords = [
  "typo", "label", "copy", "small", "tiny", "few lines", "one line",
  "小bug", "小 bug", "几行", "简单", "文案", "错别字"
];

const containedKeywords = [
  "add validation", "validate", "implement", "feature", "behavior",
  "新增", "实现", "校验", "验证", "功能", "行为"
];

const riskyKeywords = [
  "auth", "authorization", "authentication", "permission", "security",
  "privacy", "payment", "billing", "migration", "database", "schema",
  "concurrency", "race", "cache", "performance", "public api", "breaking",
  "flaky", "timeout", "cross-module", "refactor", "deploy", "build tool",
  "权限", "安全", "隐私", "支付", "迁移", "数据库", "并发", "缓存",
  "性能", "跨模块", "重构", "部署", "构建", "不稳定", "超时"
];

const productKeywords = [
  "architecture", "design doc", "prd", "requirements", "roadmap",
  "new dashboard", "new app", "platform", "multi-phase", "plan",
  "架构", "设计文档", "需求", "方案", "规划", "新系统", "平台", "多阶段"
];

if (matchesAny(text, simpleKeywords)) {
  score -= 1;
  reasons.push("request uses small-change wording");
}

if (matchesAny(text, containedKeywords)) {
  score += 1;
  reasons.push("request changes behavior or adds functionality");
}

if (matchesAny(text, riskyKeywords)) {
  score += 3;
  reasons.push("request contains high-risk or investigation keywords");
}

if (matchesAny(text, productKeywords)) {
  score += 5;
  reasons.push("request needs product, architecture, or planning work");
}

if (files > 0 && files <= 2) {
  reasons.push(`file count hint is small (${files})`);
} else if (files >= 3 && files <= 5) {
  score += 1;
  reasons.push(`file count suggests contained work (${files})`);
} else if (files > 5) {
  score += 3;
  reasons.push(`file count suggests broad work (${files})`);
}

for (const flag of [
  ["unknownRootCause", "unknown root cause"],
  ["repeatedFailure", "repeated failures"],
  ["crossModule", "cross-module behavior"],
  ["security", "security/privacy/auth risk"],
  ["data", "data persistence or migration risk"],
  ["publicApi", "public API contract risk"],
  ["flaky", "flaky or timing-dependent behavior"],
  ["buildDeploy", "build/deploy/tooling risk"]
]) {
  if (args[flag[0]]) {
    score += 3;
    reasons.push(flag[1]);
  }
}

let level;
let route;
let next;

if (score >= 5) {
  level = "S4";
  route = "product-or-architecture workflow";
  next = "Use brainstorming, shape, writing-plans, or equivalent full workflow.";
} else if (score >= 3) {
  level = "S3";
  route = "risky investigation";
  next = "Use systematic debugging, focused TDD, planning, or subagents as appropriate.";
} else if (score >= 1) {
  level = "S2";
  route = "contained implementation";
  next = "Use a short checklist and focused tests; invoke heavier skills only when they add value.";
} else if (looksAnswerOnly(text)) {
  level = "S0";
  route = "answer-only";
  next = "Answer directly without process skills.";
} else {
  level = "S1";
  route = "lightweight fix";
  next = "Inspect narrowly, patch minimally, and run the smallest useful verification.";
}

const result = {
  level,
  route,
  next,
  reasons: reasons.length ? reasons : ["no risk indicators found"],
  escalationTriggers: [
    "auth/security/data/public API/build/deploy impact",
    "unknown root cause after cheap inspection",
    "change spreads beyond 2 files",
    "verification fails twice",
    "flaky or timing-dependent behavior",
    "ambiguous product/design requirements"
  ]
};

console.log(JSON.stringify(result, null, 2));

function parseArgs(argv) {
  const parsed = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (!arg.startsWith("--")) continue;
    const key = toCamel(arg.slice(2));
    const next = argv[i + 1];
    if (!next || next.startsWith("--")) {
      parsed[key] = true;
    } else {
      parsed[key] = next;
      i += 1;
    }
  }
  return parsed;
}

function toCamel(value) {
  return value.replace(/-([a-z])/g, (_, char) => char.toUpperCase());
}

function toNumber(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function matchesAny(value, keywords) {
  return keywords.some((keyword) => value.includes(keyword));
}

function looksAnswerOnly(value) {
  return /^(explain|what|why|how|show|list|translate|rewrite)\b/.test(value)
    || /^(解释|说明|为什么|怎么|列出|翻译|改写)/.test(value);
}

function readStdin() {
  return new Promise((resolve, reject) => {
    let data = "";
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (chunk) => {
      data += chunk;
    });
    process.stdin.on("end", () => resolve(data));
    process.stdin.on("error", reject);
  });
}

function printHelp() {
  console.log(`Usage:
  node scripts/classify-task.mjs --text "fix small bug" --files 1

Options:
  --text <text>              Task request text.
  --stdin                    Read task text from stdin.
  --files <n>                Expected or observed touched file count.
  --unknown-root-cause       Escalate for unclear cause.
  --repeated-failure         Escalate for repeated failed attempts.
  --cross-module             Escalate for cross-module behavior.
  --security                 Escalate for auth/security/privacy risk.
  --data                     Escalate for persistence or migration risk.
  --public-api               Escalate for public API contract risk.
  --flaky                    Escalate for flaky/timing behavior.
  --build-deploy             Escalate for build/deploy/tooling risk.
`);
}
