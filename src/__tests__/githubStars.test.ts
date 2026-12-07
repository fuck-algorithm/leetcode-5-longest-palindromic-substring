import { describe, expect, it, vi } from 'vitest';
import { getGitHubStars } from '../utils/githubStars';

function memoryStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value); },
  };
}

describe('GitHub star cache', () => {
  it('fetches and caches star count for one hour', async () => {
    const storage = memoryStorage();
    const fetcher = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ stargazers_count: 42 }) });
    const stars = await getGitHubStars({ storage, fetcher, now: () => 1000 });
    expect(stars).toBe(42);
    expect(fetcher).toHaveBeenCalledOnce();
    expect(await getGitHubStars({ storage, fetcher, now: () => 1001 })).toBe(42);
    expect(fetcher).toHaveBeenCalledOnce();
  });

  it('returns stale cached count when the API fails', async () => {
    const storage = memoryStorage();
    const fetcher = vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ stargazers_count: 17 }) })
      .mockRejectedValueOnce(new Error('offline'));
    await getGitHubStars({ storage, fetcher, now: () => 0 });
    expect(await getGitHubStars({ storage, fetcher, now: () => 3_600_001 })).toBe(17);
  });

  it('falls back to zero when the API and cache are unavailable', async () => {
    const storage = memoryStorage();
    await expect(getGitHubStars({ storage, fetcher: vi.fn().mockRejectedValue(new Error('offline')), now: () => 0 })).resolves.toBe(0);
  });
});
