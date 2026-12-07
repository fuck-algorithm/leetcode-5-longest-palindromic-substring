export interface StarStorage {
  getItem(key: string): string | null | Promise<string | null>;
  setItem(key: string, value: string): void | Promise<void>;
}

interface StarOptions {
  storage: StarStorage;
  fetcher?: typeof fetch;
  now?: () => number;
}

const CACHE_KEY = 'leetcode-5-stars';
const TTL = 60 * 60 * 1000;

export async function getGitHubStars({ storage, fetcher = fetch, now = Date.now }: StarOptions): Promise<number> {
  let cached: { count: number; savedAt: number } | null = null;
  try {
    const value = await storage.getItem(CACHE_KEY);
    if (value) {
      const parsed = JSON.parse(value) as { count: number; savedAt: number };
      if (Number.isFinite(parsed.count) && Number.isFinite(parsed.savedAt)) cached = parsed;
      if (cached && now() - cached.savedAt < TTL) return cached.count;
    }
  } catch {
    cached = null;
  }

  try {
    const response = await fetcher('https://api.github.com/repos/fuck-algorithm/leetcode-5-longest-palindromic-substring');
    if (!response.ok) throw new Error(`GitHub API status ${response.status}`);
    const data = await response.json() as { stargazers_count?: number };
    const count = Number(data.stargazers_count);
    if (!Number.isFinite(count) || count < 0) throw new Error('Invalid GitHub star count');
    try { await storage.setItem(CACHE_KEY, JSON.stringify({ count, savedAt: now() })); } catch { /* cache is optional */ }
    return count;
  } catch {
    return cached?.count ?? 0;
  }
}
