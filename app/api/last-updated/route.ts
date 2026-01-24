export async function GET() {
  try {
    // First, try to get the latest release
    const releaseResponse = await fetch('https://api.github.com/repos/leafyzito/leafyrino/releases/latest', {
      headers: {
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'leafyrino-site'
      }
    });

    if (releaseResponse.ok) {
      const releaseData = await releaseResponse.json();
      return Response.json({ 
        date: releaseData.published_at,
        source: 'release'
      });
    }

    // If no releases, fall back to latest commit
    const commitResponse = await fetch('https://api.github.com/repos/leafyzito/leafyrino/commits?per_page=1', {
      headers: {
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'leafyrino-site'
      }
    });

    if (commitResponse.ok) {
      const commitData = await commitResponse.json();
      if (commitData.length > 0) {
        return Response.json({ 
          date: commitData[0].commit.committer.date,
          source: 'commit'
        });
      }
    }

    // If both fail, return error
    return Response.json({ error: 'Unable to fetch date' }, { status: 500 });

  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 });
  }
}
