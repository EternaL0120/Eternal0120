/**
 * fetch-data.mjs
 * Zero-dependency GitHub data fetcher for EternaL0120 Profile Alive.
 *
 * Uses:
 *   1. Native fetch() with GITHUB_TOKEN (for GitHub Actions or env var)
 *   2. Local `gh api` CLI (when running locally without GITHUB_TOKEN)
 *   3. Falls back to cached data/github-data.json when `--offline` is passed
 */

import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const PROFILE_PATH = resolve(ROOT, 'profile.json');
const DATA_PATH = resolve(ROOT, 'data', 'github-data.json');

const GRAPHQL_QUERY = `
query($login: String!) {
  user(login: $login) {
    login
    name
    bio
    url
    avatarUrl
    followers { totalCount }
    following { totalCount }
    createdAt
    contributionsCollection {
      totalCommitContributions
      totalIssueContributions
      totalPullRequestContributions
      totalPullRequestReviewContributions
      restrictedContributionsCount
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
            color
          }
        }
      }
    }
    repositories(first: 100, ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC) {
      totalCount
      nodes {
        name
        description
        url
        homepageUrl
        isEmpty
        isArchived
        stargazerCount
        forkCount
        updatedAt
        defaultBranchRef { name }
        primaryLanguage { name color }
        languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
          edges {
            size
            node { name color }
          }
        }
      }
    }
    repositoriesContributedTo(first: 20, contributionTypes: [COMMIT, PULL_REQUEST]) {
      totalCount
    }
  }
}
`.trim();

async function queryViaFetch(login, token) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'eternal-profile-alive/1.0',
    },
    body: JSON.stringify({ query: GRAPHQL_QUERY, variables: { login } }),
  });
  if (!res.ok) {
    throw new Error(`GitHub GraphQL HTTP ${res.status}: ${await res.text()}`);
  }
  const json = await res.json();
  if (json.errors?.length) {
    throw new Error(`GitHub GraphQL errors: ${JSON.stringify(json.errors)}`);
  }
  return json.data.user;
}

function queryViaGhCli(login) {
  const raw = execFileSync(
    'gh',
    ['api', 'graphql', '-F', `login=${login}`, '-f', `query=${GRAPHQL_QUERY}`],
    { encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 }
  );
  const json = JSON.parse(raw);
  if (json.errors?.length) {
    throw new Error(`gh graphql errors: ${JSON.stringify(json.errors)}`);
  }
  return json.data.user;
}

function computeStats(user) {
  const cc = user.contributionsCollection;
  const weeks = cc.contributionCalendar.weeks || [];
  const allDays = weeks.flatMap((w) => w.contributionDays || []);

  let activeDays = 0;
  let emptyDays = 0;
  let maxDay = { date: null, contributionCount: 0 };
  let currentStreak = 0;
  let bestStreak = 0;
  let running = 0;

  for (const day of allDays) {
    const count = day.contributionCount || 0;
    if (count > 0) {
      activeDays += 1;
      running += 1;
      if (running > bestStreak) bestStreak = running;
      if (count > maxDay.contributionCount) {
        maxDay = { date: day.date, contributionCount: count };
      }
    } else {
      emptyDays += 1;
      running = 0;
    }
  }

  // Compute current streak ending at today (or yesterday if today is 0)
  for (let i = allDays.length - 1; i >= 0; i--) {
    const c = allDays[i].contributionCount || 0;
    if (c > 0) {
      currentStreak += 1;
    } else if (i === allDays.length - 1) {
      continue;
    } else {
      break;
    }
  }

  const repos = user.repositories.nodes || [];
  let totalStars = 0;
  let totalForks = 0;
  const langMap = new Map();

  for (const repo of repos) {
    totalStars += repo.stargazerCount || 0;
    totalForks += repo.forkCount || 0;
    const edges = repo.languages?.edges || [];
    for (const edge of edges) {
      const name = edge.node?.name;
      if (!name) continue;
      const prev = langMap.get(name) || { name, size: 0, color: edge.node.color || '#64748b' };
      prev.size += edge.size || 0;
      langMap.set(name, prev);
    }
  }

  const totalLangBytes = [...langMap.values()].reduce((acc, l) => acc + l.size, 0);
  const topLanguages = [...langMap.values()]
    .sort((a, b) => b.size - a.size)
    .map((l) => ({
      ...l,
      percent: totalLangBytes > 0 ? Number(((l.size / totalLangBytes) * 100).toFixed(1)) : 0,
    }));

  const calendarTotal = cc.contributionCalendar.totalContributions || 0;

  return {
    totalContributions: calendarTotal,
    commits: cc.totalCommitContributions || 0,
    pullRequests: cc.totalPullRequestContributions || 0,
    issues: cc.totalIssueContributions || 0,
    pullRequestReviews: cc.totalPullRequestReviewContributions || 0,
    restrictedContributions: cc.restrictedContributionsCount || 0,
    stars: totalStars,
    forks: totalForks,
    publicRepos: user.repositories.totalCount || repos.length,
    followers: user.followers?.totalCount || 0,
    following: user.following?.totalCount || 0,
    activeDays,
    emptyDays,
    totalDays: allDays.length,
    bestStreak,
    currentStreak,
    bestDay: maxDay.contributionCount > 0 ? maxDay : null,
    languageCount: topLanguages.length,
    totalLangBytes,
    topLanguages,
  };
}

function normalize(user) {
  const stats = computeStats(user);
  const weeks = (user.contributionsCollection.contributionCalendar.weeks || []).map((w) =>
    (w.contributionDays || []).map((d) => ({
      date: d.date,
      count: d.contributionCount || 0,
    }))
  );

  const repos = (user.repositories.nodes || []).map((r) => ({
    name: r.name,
    description: r.description || '',
    url: r.url,
    homepageUrl: r.homepageUrl || '',
    isEmpty: Boolean(r.isEmpty),
    isArchived: Boolean(r.isArchived),
    stars: r.stargazerCount || 0,
    forks: r.forkCount || 0,
    updatedAt: r.updatedAt,
    defaultBranch: r.defaultBranchRef?.name || '',
    primaryLanguage: r.primaryLanguage
      ? { name: r.primaryLanguage.name, color: r.primaryLanguage.color || '#22d3ee' }
      : null,
  }));

  return {
    fetchedAt: new Date().toISOString(),
    user: {
      login: user.login,
      name: user.name || user.login,
      bio: user.bio || '',
      url: user.url,
      avatarUrl: user.avatarUrl || '',
      createdAt: user.createdAt,
    },
    stats,
    weeks,
    repos,
  };
}

async function main() {
  const offline = process.argv.includes('--offline');
  if (offline && existsSync(DATA_PATH)) {
    console.log(`[fetch-data] --offline mode: using cached ${DATA_PATH}`);
    return;
  }

  const profile = JSON.parse(readFileSync(PROFILE_PATH, 'utf8'));
  const login = process.env.GITHUB_USERNAME || profile.username;
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;

  let user;
  if (token) {
    console.log(`[fetch-data] Fetching GraphQL data for ${login} via GitHub API token...`);
    user = await queryViaFetch(login, token);
  } else {
    console.log(`[fetch-data] Fetching GraphQL data for ${login} via local gh CLI...`);
    user = queryViaGhCli(login);
  }

  const payload = normalize(user);
  mkdirSync(dirname(DATA_PATH), { recursive: true });
  writeFileSync(DATA_PATH, JSON.stringify(payload, null, 2) + '\n', 'utf8');

  console.log(
    `[fetch-data] Saved ${DATA_PATH} — ` +
      `${payload.stats.totalContributions} contributions, ` +
      `${payload.stats.activeDays} active days, ` +
      `${payload.stats.publicRepos} public repos, ` +
      `${payload.stats.languageCount} languages.`
  );
}

main().catch((err) => {
  console.error('[fetch-data] ERROR:', err.message);
  process.exit(1);
});
