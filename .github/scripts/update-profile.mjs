import fs from "node:fs";
import path from "node:path";

const README_PATH = path.resolve(process.cwd(), "README.md");
const USERNAME = process.env.GITHUB_USERNAME || "vishnuN7";
const TOKEN = process.env.GITHUB_TOKEN || "";
const MAX_EVENTS = 6;

const QUOTES = [
  "Make it work, make it right, make it fast — and audit it before attackers do.",
  "Simple, normalized schemas age gracefully; clever hacks become tomorrow's outages.",
  "Sub-millisecond locks in Redis beat apologetic emails to users after double-bookings.",
  "Zero-downtime migrations are a habit, not an accident.",
  "Good UX is engineering: shaving friction can cut drop-off by 40%.",
  "Every public endpoint is an invitation; authenticate, validate, and rate-limit by default.",
  "Automate the boring checks in CI so your brain stays free for architecture."
];

/**
 * Replace content between `<!-- TAG:START -->` and `<!-- TAG:END -->` markers.
 */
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

/**
 * Format a GitHub public event into a concise Markdown bullet.
 */
function formatEvent(event) {
  const repoName = event.repo?.name;
  if (!repoName) return null;

  const repoLink = `[${repoName}](https://github.com/${repoName})`;
  const payload = event.payload || {};

  switch (event.type) {
    case "PushEvent": {
      const count = payload.size ?? payload.commits?.length ?? 1;
      const branch = (payload.ref || "").replace("refs/heads/", "");
      const branchInfo = branch ? ` on \`${branch}\`` : "";
      return `🔨 Pushed ${count} commit${count === 1 ? "" : "s"} to ${repoLink}${branchInfo}`;
    }
    case "PullRequestEvent": {
      const prNum = payload.pull_request?.number;
      const action = payload.action || "updated";
      const prRef = prNum ? ` (#${prNum})` : "";
      return `🔀 ${capitalize(action)} pull request${prRef} in ${repoLink}`;
    }
    case "IssuesEvent": {
      const issueNum = payload.issue?.number;
      const action = payload.action || "updated";
      const issueRef = issueNum ? ` (#${issueNum})` : "";
      return `🐛 ${capitalize(action)} issue${issueRef} in ${repoLink}`;
    }
    case "CreateEvent": {
      const refType = payload.ref_type || "resource";
      const refName = payload.ref ? ` \`${payload.ref}\`` : "";
      return `🌱 Created ${refType}${refName} in ${repoLink}`;
    }
    case "ReleaseEvent": {
      const tag = payload.release?.tag_name ? ` \`${payload.release.tag_name}\`` : "";
      return `🚀 Published release${tag} in ${repoLink}`;
    }
    case "WatchEvent":
      return `⭐ Starred ${repoLink}`;
    case "ForkEvent":
      return `🍴 Forked ${repoLink}`;
    default:
      return null;
  }
}

function capitalize(str) {
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : "";
}

/**
 * Fetch recent public GitHub events for the user.
 */
async function fetchRecentActivity(username) {
  const headers = {
    "Accept": "application/vnd.github+json",
    "User-Agent": `${username}-profile-updater`
  };
  if (TOKEN) {
    headers["Authorization"] = `Bearer ${TOKEN}`;
  }

  const url = `https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=30`;
  const response = await fetch(url, { headers });

  if (!response.ok) {
    throw new Error(`GitHub API responded with ${response.status} ${response.statusText}`);
  }

  const events = await response.json();
  const lines = [];
  const seen = new Set();

  for (const event of events) {
    const formatted = formatEvent(event);
    if (!formatted || seen.has(formatted)) continue;
    seen.add(formatted);
    lines.push(`- ${formatted}`);
    if (lines.length >= MAX_EVENTS) break;
  }

  return lines.length > 0
    ? lines.join("\n")
    : "- 🚀 Ready for the next build — check back soon for recent commits and releases!";
}

function getDailyQuote() {
  const now = new Date();
  const startOfYear = new Date(Date.UTC(now.getUTCFullYear(), 0, 0));
  const dayOfYear = Math.floor((now - startOfYear) / 86_400_000);
  const quote = QUOTES[dayOfYear % QUOTES.length];
  return `> *"${quote}"*`;
}

async function main() {
  let readme = fs.readFileSync(README_PATH, "utf8");

  try {
    const activityMarkdown = await fetchRecentActivity(USERNAME);
    readme = replaceSection(readme, "ACTIVITY", activityMarkdown);
  } catch (err) {
    console.warn(`Skipping activity update: ${err.message}`);
  }

  readme = replaceSection(readme, "QUOTE", getDailyQuote());

  const dateStamp = new Date().toISOString().slice(0, 10);
  readme = replaceSection(
    readme,
    "UPDATED",
    `<sub>Last synced automatically on ${dateStamp} via GitHub Actions</sub>`
  );

  fs.writeFileSync(README_PATH, readme, "utf8");
  console.log("README.md updated successfully.");
}

main();
