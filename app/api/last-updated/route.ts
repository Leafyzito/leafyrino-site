const GITHUB_HEADERS = {
  Accept: "application/vnd.github.v3+json",
  "User-Agent": "leafyrino-site",
};

// Cache GitHub responses at the Cloudflare edge so we don't hit the
// unauthenticated rate limit (60 req/hour) on every page view
const CACHE_SECONDS = 60 * 30;

function githubFetch(url: string) {
  return fetch(url, {
    headers: GITHUB_HEADERS,
    cf: { cacheTtl: CACHE_SECONDS, cacheEverything: true },
  } as RequestInit);
}

function cachedJson(body: unknown) {
  return Response.json(body, {
    headers: {
      "Cache-Control": `public, max-age=${CACHE_SECONDS}, stale-while-revalidate=86400`,
    },
  });
}

export async function GET() {
  try {
    // First, try to get the latest release
    const releaseResponse = await githubFetch(
      "https://api.github.com/repos/leafyzito/leafyrino/releases/latest"
    );

    if (releaseResponse.ok) {
      const releaseData = await releaseResponse.json();
      return cachedJson({
        date: releaseData.published_at,
        source: "release",
      });
    }

    // If no releases, fall back to latest commit
    const commitResponse = await githubFetch(
      "https://api.github.com/repos/leafyzito/leafyrino/commits?per_page=1"
    );

    if (commitResponse.ok) {
      const commitData = await commitResponse.json();
      if (commitData.length > 0) {
        return cachedJson({
          date: commitData[0].commit.committer.date,
          source: "commit",
        });
      }
    }

    // If both fail, return error
    return Response.json({ error: "Unable to fetch date" }, { status: 500 });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
