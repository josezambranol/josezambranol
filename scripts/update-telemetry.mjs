import fs from 'node:fs';
import path from 'node:path';
import { generateTelemetryHud } from './build-hud.mjs';

const USERNAME = process.env.GITHUB_USERNAME || 'josezambranol';
const TOKEN = process.env.GITHUB_TOKEN;
const OUT_FILE = path.resolve(process.cwd(), 'assets', 'hud', 'stark-telemetry.svg');

const LANG_COLORS = {
  Java: '#00F0FF',
  TypeScript: '#38BDF8',
  JavaScript: '#FACC15',
  Python: '#818CF8',
  HTML: '#F472B6',
  CSS: '#60A5FA',
  Shell: '#34D399',
  Dockerfile: '#22D3EE',
  SQL: '#34D399'
};

const QUERY = `
query($login: String!) {
  user(login: $login) {
    repositories(ownerAffiliations: OWNER, isFork: false, first: 100) {
      totalCount
      nodes {
        stargazerCount
        languages(first: 6, orderBy: { field: SIZE, direction: DESC }) {
          edges {
            size
            node { name }
          }
        }
      }
    }
    pullRequests(first: 1) {
      totalCount
    }
    contributionsCollection {
      totalCommitContributions
      restrictedContributionsCount
      contributionCalendar {
        weeks {
          contributionDays {
            contributionCount
            date
          }
        }
      }
    }
  }
}
`;

function computeStreaks(weeks) {
  const days = weeks.flatMap((w) => w.contributionDays);
  let current = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    const count = days[i].contributionCount;
    if (count > 0) {
      current++;
    } else if (i === days.length - 1) {
      continue;
    } else {
      break;
    }
  }
  let best = 0;
  let run = 0;
  for (const d of days) {
    if (d.contributionCount > 0) {
      run++;
      if (run > best) best = run;
    } else {
      run = 0;
    }
  }
  return { streakDays: current, bestStreak: best };
}

async function main() {
  if (!TOKEN) {
    throw new Error('Missing GITHUB_TOKEN environment variable.');
  }

  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      'Content-Type': 'application/json',
      'User-Agent': 'stark-telemetry-hud'
    },
    body: JSON.stringify({ query: QUERY, variables: { login: USERNAME } })
  });

  if (!res.ok) {
    throw new Error(`GitHub GraphQL HTTP ${res.status}`);
  }

  const payload = await res.json();
  if (Array.isArray(payload.errors) && payload.errors.length > 0) {
    throw new Error(`GitHub GraphQL errors: ${payload.errors.map((e) => e.message).join('; ')}`);
  }

  const user = payload?.data?.user;
  if (!user) {
    throw new Error(`GitHub user '${USERNAME}' not found.`);
  }

  const repos = user.repositories.nodes || [];
  const totalRepos = user.repositories.totalCount || 0;
  const totalStars = repos.reduce((acc, r) => acc + (r.stargazerCount || 0), 0);
  const totalPRs = user.pullRequests?.totalCount || 0;

  const contrib = user.contributionsCollection;
  const totalCommits =
    (contrib.totalCommitContributions || 0) + (contrib.restrictedContributionsCount || 0);

  const weeks = contrib.contributionCalendar?.weeks || [];
  const last16Weeks = weeks.slice(-16).map((w) =>
    w.contributionDays.reduce((sum, d) => sum + d.contributionCount, 0)
  );
  const { streakDays, bestStreak } = computeStreaks(weeks);

  // Aggregate language sizes
  const langMap = new Map();
  for (const repo of repos) {
    for (const edge of repo.languages?.edges || []) {
      const name = edge.node?.name;
      if (!name) continue;
      langMap.set(name, (langMap.get(name) || 0) + edge.size);
    }
  }

  const sortedLangs = [...langMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
  const totalBytes = sortedLangs.reduce((sum, [, size]) => sum + size, 0) || 1;
  const languages = sortedLangs.map(([name, size]) => ({
    name,
    pct: Math.max(1, Math.round((size / totalBytes) * 100)),
    color: LANG_COLORS[name] || '#38BDF8'
  }));

  const now = new Date();
  const stamp = now.toISOString().slice(0, 16).replace('T', ' ') + ' UTC';

  const svg = generateTelemetryHud({
    username: USERNAME,
    totalCommits,
    totalRepos,
    totalStars,
    totalPRs,
    streakDays,
    bestStreak,
    weeklyActivity: last16Weeks.length === 16 ? last16Weeks : undefined,
    languages: languages.length > 0 ? languages : undefined,
    updatedAt: `SYNCED // ${stamp}`
  });

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, svg, 'utf8');
  console.log(`Updated ${OUT_FILE} for @${USERNAME} (${totalCommits} commits, ${streakDays}d streak)`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
