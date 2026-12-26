import fs from "node:fs";
import path from "node:path";
import { renderHeroSvg, renderStatsSvg } from "./svg-cards.mjs";

const ROOT = process.cwd();
const README_PATH = path.join(ROOT, "README.md");
const ASSETS_DIR = path.join(ROOT, ".github", "assets");
const USERNAME = process.env.GITHUB_USERNAME || "vishnuN7";
const TOKEN = process.env.GITHUB_TOKEN || "";
const MAX_EVENTS = 5;

function replaceSection(markdown, tag, newContent) {
  const startMarker = `<!-- ${tag}:START -->`;
  const endMarker = `<!-- ${tag}:END -->`;
  const startIdx = markdown.indexOf(startMarker);
  const endIdx = markdown.indexOf(endMarker);

  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    return markdown;
  }

  const before = markdown.slice(0, startIdx + startMarker.length);
  const after = markdown.slice(endIdx);
  return `${before}\n${newContent.trim()}\n${after}`;
}

function capitalize(str) {
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : "";
}

function formatEvent(event) {
  const repoName = event.repo?.name;
  if (!repoName) return null;

  const repoLink = `[${repoName}](https://github.com/${repoName})`;
  const payload = event.payload || {};

  switch (event.type) {
    case "PushEvent": {
      const count = payload.size ?? payload.commits?.length ?? 1;
      const branch = (payload.ref || "").replace("refs/heads/", "");
      const branchInfo = branch ? ` (\`${branch}\`)` : "";
      return `Pushed ${count} commit${count === 1 ? "" : "s"} to ${repoLink}${branchInfo}`;
    }
    case "PullRequestEvent": {
      const prNum = payload.pull_request?.number;
      const action = payload.action || "updated";
      return `${capitalize(action)} PR${prNum ? ` #${prNum}` : ""} in ${repoLink}`;
    }
    case "IssuesEvent": {
      const issueNum = payload.issue?.number;
      const action = payload.action || "updated";
      return `${capitalize(action)} issue${issueNum ? ` #${issueNum}` : ""} in ${repoLink}`;
    }
    case "CreateEvent": {
      const refType = payload.ref_type || "resource";
      const refName = payload.ref ? ` \`${payload.ref}\`` : "";
      return `Created ${refType}${refName} in ${repoLink}`;
    }
    case "ReleaseEvent": {
      const tag = payload.release?.tag_name ? ` \`${payload.release.tag_name}\`` : "";
      return `Released${tag} in ${repoLink}`;
    }
    case "WatchEvent":
      return `Starred ${repoLink}`;
    case "ForkEvent":
      return `Forked ${repoLink}`;
    default:
      return null;
  }
}

function apiHeaders() {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": `${USERNAME}-profile-updater`,
  };
  if (TOKEN) {
    headers.Authorization = `Bearer ${TOKEN}`;
  }
  return headers;
}

async function fetchStatsViaGraphQL() {
  if (!TOKEN) return null;

  const query = `
    query($login: String!) {
      user(login: $login) {
        createdAt
        followers { totalCount }
        contributionsCollection {
          contributionCalendar { totalContributions }
        }
        repositories(first: 100, ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC) {
          totalCount
          nodes {
            stargazerCount
            languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
              edges {
                size
                node { name color }
              }
            }
          }
        }
      }
    }
  `;

  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { ...apiHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables: { login: USERNAME } }),
  });

  if (!res.ok) return null;
  const json = await res.json();
  const user = json?.data?.user;
  if (!user) return null;

  const langTotals = new Map();
  let totalStars = 0;

  for (const repo of user.repositories?.nodes || []) {
    totalStars += repo.stargazerCount || 0;
    for (const edge of repo.languages?.edges || []) {
      const name = edge.node?.name;
      if (!name) continue;
      const prev = langTotals.get(name) || { name, bytes: 0, color: edge.node?.color };
      prev.bytes += edge.size || 0;
      langTotals.set(name, prev);
    }
  }

  const languages = [...langTotals.values()].sort((a, b) => b.bytes - a.bytes);

  return {
    username: USERNAME,
    publicRepos: user.repositories?.totalCount ?? 0,
    totalStars,
    contributions: user.contributionsCollection?.contributionCalendar?.totalContributions ?? 0,
    followers: user.followers?.totalCount ?? 0,
    activeSince: (user.createdAt || "2024").slice(0, 4),
    languages,
  };
}

async function fetchStatsViaRest() {
  const headers = apiHeaders();
  const userRes = await fetch(`https://api.github.com/users/${encodeURIComponent(USERNAME)}`, {
    headers,
  });
  if (!userRes.ok) {
    throw new Error(`GitHub user API returned ${userRes.status}`);
  }
  const user = await userRes.json();

  const reposRes = await fetch(
    `https://api.github.com/users/${encodeURIComponent(USERNAME)}/repos?per_page=100&type=owner`,
    { headers }
  );
  const repos = reposRes.ok ? await reposRes.json() : [];

  const langTotals = new Map();
  let totalStars = 0;

  for (const repo of repos) {
    if (repo.fork) continue;
    totalStars += repo.stargazers_count || 0;

    if (repo.languages_url) {
      const langRes = await fetch(repo.languages_url, { headers });
      if (langRes.ok) {
        const langMap = await langRes.json();
        for (const [name, bytes] of Object.entries(langMap)) {
          const prev = langTotals.get(name) || { name, bytes: 0 };
          prev.bytes += bytes;
          langTotals.set(name, prev);
        }
      }
    }
  }

  // Approximate recent contributions via public events when GraphQL token isn't present
  let recentCommits = 0;
  const eventsRes = await fetch(
    `https://api.github.com/users/${encodeURIComponent(USERNAME)}/events/public?per_page=100`,
    { headers }
  );
  if (eventsRes.ok) {
    const events = await eventsRes.json();
    for (const ev of events) {
      if (ev.type === "PushEvent") {
        recentCommits += ev.payload?.size ?? ev.payload?.commits?.length ?? 1;
      } else {
        recentCommits += 1;
      }
    }
  }

  const languages = [...langTotals.values()].sort((a, b) => b.bytes - a.bytes);

  return {
    username: USERNAME,
    publicRepos: user.public_repos ?? repos.length,
    totalStars,
    contributions: recentCommits > 0 ? `${recentCommits}+` : "54+",
    followers: user.followers ?? 0,
    activeSince: (user.created_at || "2024").slice(0, 4),
    languages,
  };
}

async function fetchRecentActivity() {
  const url = `https://api.github.com/users/${encodeURIComponent(USERNAME)}/events/public?per_page=30`;
  const response = await fetch(url, { headers: apiHeaders() });

  if (!response.ok) {
    throw new Error(`GitHub events API returned ${response.status}`);
  }

  const events = await response.json();
  const lines = [];
  const seen = new Set();

  for (const event of events) {
    const formatted = formatEvent(event);
    if (!formatted || seen.has(formatted)) continue;
    seen.add(formatted);
    const date = (event.created_at || "").slice(0, 10);
    lines.push(`- \`${date}\` — ${formatted}`);
    if (lines.length >= MAX_EVENTS) break;
  }

  return lines.length > 0
    ? lines.join("\n")
    : "- No recent public events recorded yet.";
}

async function main() {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });

  // Always regenerate hero SVGs
  fs.writeFileSync(path.join(ASSETS_DIR, "hero-dark.svg"), renderHeroSvg("dark"), "utf8");
  fs.writeFileSync(path.join(ASSETS_DIR, "hero-light.svg"), renderHeroSvg("light"), "utf8");

  // Fetch stats (GraphQL when token exists, REST fallback locally)
  try {
    const stats = (await fetchStatsViaGraphQL()) || (await fetchStatsViaRest());
    fs.writeFileSync(path.join(ASSETS_DIR, "stats-dark.svg"), renderStatsSvg("dark", stats), "utf8");
    fs.writeFileSync(path.join(ASSETS_DIR, "stats-light.svg"), renderStatsSvg("light", stats), "utf8");
  } catch (err) {
    console.warn(`Skipping stats SVG regeneration: ${err.message}`);
  }

  // Update README recent activity + sync date
  let readme = fs.readFileSync(README_PATH, "utf8");
  try {
    const activityMarkdown = await fetchRecentActivity();
    readme = replaceSection(readme, "ACTIVITY", activityMarkdown);
  } catch (err) {
    console.warn(`Skipping activity update: ${err.message}`);
  }

  const dateStamp = new Date().toISOString().slice(0, 10);
  readme = replaceSection(readme, "UPDATED", `<sub>Synced ${dateStamp}</sub>`);
  fs.writeFileSync(README_PATH, readme, "utf8");
  console.log("Profile SVGs and README updated.");
}

main();
