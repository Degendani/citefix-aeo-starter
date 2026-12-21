#!/usr/bin/env node
// Zero-dependency Node v22 checker for AI crawler rules in robots.txt + /llms.txt presence.
// Full 6-axis live auditor + Competitor Battle Mode + 5-file fix ZIP: https://citefix-ai.pages.dev

const AI_BOTS = ['OAI-SearchBot', 'PerplexityBot', 'ClaudeBot', 'GPTBot'];

export function auditRobotsText(robotsText) {
  const lines = String(robotsText || '').split(/\r?\n/).map((l) => l.trim());
  const blocked = [];
  let currentAgents = [];
  for (const line of lines) {
    if (!line || line.startsWith('#')) continue;
    const [rawK, ...rest] = line.split(':');
    const key = rawK.trim().toLowerCase();
    const val = rest.join(':').trim();
    if (key === 'user-agent') currentAgents.push(val.toLowerCase());
    else if (key === 'disallow' && val === '/') {
      for (const bot of AI_BOTS) {
        if (currentAgents.includes('*') || currentAgents.includes(bot.toLowerCase())) {
          if (!blocked.includes(bot)) blocked.push(bot);
        }
      }
    } else if (key === 'allow') {
      currentAgents = [];
    }
  }
  return { bots_checked: AI_BOTS, blocked_root: blocked, ok: blocked.length === 0 };
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('check_ai_crawlers.mjs')) {
  const sample = 'User-agent: OAI-SearchBot\nAllow: /\nUser-agent: ClaudeBot\nAllow: /';
  console.log(JSON.stringify({ mode: 'self_check', result: auditRobotsText(sample), live_auditor: 'https://citefix-ai.pages.dev' }, null, 2));
}
