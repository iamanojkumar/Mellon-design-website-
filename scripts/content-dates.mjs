/**
 * Keeps content/lastmod.json: for every page whose copy lives in the repo, a
 * hash of that copy and the date it last changed. app/sitemap.ts reads it for
 * <lastmod>, so a page's date moves only when its own content does.
 *
 *   node scripts/content-dates.mjs          update changed entries (runs before dev and build)
 *   node scripts/content-dates.mjs --seed   rebuild every date from git history
 *
 * An unchanged page keeps its stored date. A new or changed page gets the
 * current time: run locally that is the edit, and on a Vercel build (if the
 * updated file was not committed) it is the deploy that publishes it. Commit
 * content/lastmod.json with the content change so later deploys keep the date.
 *
 * Pages from Supabase (projects, posts, admin landing pages) are not here:
 * they carry their own updated_at.
 */
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const MANIFEST = "content/lastmod.json";
const LANDING_DIR = "app/[locale]/(landing-pages)";
const seed = process.argv.includes("--seed");

// ---------------------------------------------------------------------------
// Reading files from the working tree or from a git revision

const fsReader = {
  exists: (path) => existsSync(join(ROOT, path)),
  text: (path) => {
    const full = join(ROOT, path);
    return existsSync(full) ? readFileSync(full, "utf8") : null;
  },
};

function git(args) {
  return execFileSync("git", args, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
}

const showCache = new Map();
function gitReader(rev) {
  const text = (path) => {
    const id = `${rev}:${path}`;
    if (!showCache.has(id)) {
      let value = null;
      try {
        value = execFileSync("git", ["show", id], {
          cwd: ROOT,
          encoding: "utf8",
          stdio: ["ignore", "pipe", "ignore"],
          maxBuffer: 64 * 1024 * 1024,
        });
      } catch {
        value = null;
      }
      showCache.set(id, value);
    }
    return showCache.get(id);
  };
  return { exists: (path) => text(path) !== null, text };
}

const json = (reader, path) => {
  const text = reader.text(path);
  return text === null ? null : JSON.parse(text);
};

// ---------------------------------------------------------------------------
// Which pages exist, and what content each one is made of

/** Same rule as getLocaleChain in lib/content.ts. */
function localeChain(locales, defaultLocale, code) {
  const byCode = new Map(locales.map((l) => [l.code, l]));
  const chain = [];
  let current = code;
  while (current && !chain.includes(current)) {
    chain.push(current);
    current = byCode.get(current)?.fallback;
  }
  if (!chain.includes(defaultLocale)) chain.push(defaultLocale);
  return chain;
}

/**
 * Every tracked entry, as key -> { files, value(reader) }. `files` lists every
 * file the value can come from (for the git walk); `value` resolves it the way
 * lib/content.ts does (a locale's own file, else the first one in its chain).
 */
function defineEntries() {
  const { defaultLocale, locales } = JSON.parse(fsReader.text("content/locales.json"));
  const enabled = locales.filter((l) => l.enabled).map((l) => l.code);
  const entries = new Map();

  const pageKeys = new Set();
  for (const dir of readdirSync(join(ROOT, "content"), { withFileTypes: true })) {
    const pagesDir = join(ROOT, "content", dir.name, "pages");
    if (!dir.isDirectory() || !existsSync(pagesDir)) continue;
    for (const file of readdirSync(pagesDir)) {
      if (file.endsWith(".json")) pageKeys.add(file.slice(0, -5));
    }
  }

  for (const code of enabled) {
    const chain = localeChain(locales, defaultLocale, code);
    const candidates = (rel) => chain.map((c) => `content/${c}/${rel}`);
    const first = (reader, rel) => {
      for (const path of candidates(rel)) {
        const value = json(reader, path);
        if (value !== null) return value;
      }
      return null;
    };

    for (const key of pageKeys) {
      const rel = `pages/${key}.json`;
      if (key === "services" || key === "industries") {
        // The index pages also render the whole list.
        entries.set(`index:${code}:${key}`, {
          files: [...candidates(rel), ...candidates(`${key}.json`)],
          value: (r) => [first(r, rel), first(r, `${key}.json`)],
        });
      } else {
        entries.set(`page:${code}:${key}`, { files: candidates(rel), value: (r) => first(r, rel) });
      }
    }

    for (const [kind, list] of [["service", "services.json"], ["industry", "industries.json"]]) {
      for (const item of first(fsReader, list) ?? []) {
        entries.set(`${kind}:${code}:${item.slug}`, {
          files: candidates(list),
          value: (r) => (first(r, list) ?? []).find((i) => i.slug === item.slug) ?? null,
        });
      }
    }
  }

  // Code-defined landing pages: one copy.ts holds every locale's copy.
  for (const dir of readdirSync(join(ROOT, LANDING_DIR), { withFileTypes: true })) {
    const path = `${LANDING_DIR}/${dir.name}/copy.ts`;
    if (!dir.isDirectory() || dir.name.startsWith("_") || dir.name.startsWith("[")) continue;
    if (!fsReader.exists(path)) continue;
    entries.set(`landing:${dir.name}`, {
      files: [path],
      value: (r) => r.text(path)?.replace(/\r\n/g, "\n") ?? null,
    });
  }

  // Apps: the hub lists every app, so it hashes the whole file.
  const apps = "content/apps.json";
  entries.set("apps", { files: [apps], value: (r) => json(r, apps) });
  for (const app of json(fsReader, apps)?.apps ?? []) {
    entries.set(`app:${app.slug}`, {
      files: [apps],
      value: (r) => (json(r, apps)?.apps ?? []).find((a) => a.slug === app.slug) ?? null,
    });
  }

  return entries;
}

const hashOf = (value) =>
  value === null ? null : createHash("sha256").update(JSON.stringify(value)).digest("hex").slice(0, 16);

// ---------------------------------------------------------------------------
// --seed: when did each entry last change, according to git?

function gitDate(entry, currentHash) {
  const head = hashOf(entry.value(gitReader("HEAD")));
  if (head !== currentHash) return null; // uncommitted change: it changes now
  const log = git(["log", "--format=%H %cI", "--", ...entry.files]).trim();
  if (!log) return null;
  let date = null;
  for (const line of log.split("\n")) {
    const [sha, iso] = line.split(" ");
    if (hashOf(entry.value(gitReader(sha))) !== currentHash) break;
    date = iso; // still the same content: it was last changed at this commit or earlier
  }
  return date ? new Date(date).toISOString() : null;
}

// ---------------------------------------------------------------------------

const now = new Date().toISOString();
const previous = fsReader.exists(MANIFEST) ? JSON.parse(fsReader.text(MANIFEST)) : {};
const next = {};
const changed = [];

if (seed && git(["rev-parse", "--is-shallow-repository"]).trim() === "true") {
  console.error("[content-dates] --seed needs full git history (this clone is shallow).");
  process.exit(1);
}

for (const [key, entry] of [...defineEntries()].sort(([a], [b]) => a.localeCompare(b))) {
  const hash = hashOf(entry.value(fsReader));
  if (hash === null) continue;
  const kept = previous[key];
  if (!seed && kept?.hash === hash) {
    next[key] = kept;
    continue;
  }
  const modified = (seed && gitDate(entry, hash)) || now;
  next[key] = { hash, modified };
  if (kept?.hash !== hash) changed.push(key);
}

const output = `${JSON.stringify(next, null, 2)}\n`;
if (output !== fsReader.text(MANIFEST)?.replace(/\r\n/g, "\n")) {
  writeFileSync(join(ROOT, MANIFEST), output);
}

const removed = Object.keys(previous).filter((key) => !(key in next));
if (changed.length || removed.length) {
  console.log(
    `[content-dates] ${changed.length} new or changed, ${removed.length} removed` +
      (changed.length ? `: ${changed.slice(0, 8).join(", ")}${changed.length > 8 ? ", …" : ""}` : ""),
  );
  if (process.env.VERCEL && changed.length) {
    console.warn(
      "[content-dates] content/lastmod.json was not committed with these changes; " +
        "they are dated to this deploy. Run `npm run content-dates` locally and commit it.",
    );
  }
}
