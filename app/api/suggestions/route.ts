const DISCORD_WEBHOOK_USERNAME = "Leafyrino Suggestions";
const DISCORD_EMBED_COLOR = 0x34d399; // green
const DISCORD_EMBED_FOOTER_TEXT = "leafyrino.leafyzito.com";
const DEFAULT_EMBED_TITLE = "New suggestion";

const MAX_TITLE_LENGTH = 256;
const MAX_BODY_LENGTH = 4000;

type SuggestionPayload = {
  title?: string;
  body?: string;
};

export async function POST(request: Request) {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
  if (!webhookUrl) {
    return Response.json(
      { error: "Suggestions are not configured." },
      { status: 500 }
    );
  }

  try {
    const payload = (await request.json()) as SuggestionPayload;
    const title = typeof payload.title === "string" ? payload.title.trim() : "";
    const body = typeof payload.body === "string" ? payload.body.trim() : "";

    if (!body || body.length > MAX_BODY_LENGTH) {
      return Response.json(
        { error: "Message is required and must be 4000 characters or fewer." },
        { status: 400 }
      );
    }

    if (title.length > MAX_TITLE_LENGTH) {
      return Response.json(
        { error: "Title must be 256 characters or fewer." },
        { status: 400 }
      );
    }

    const discordResponse = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username: DISCORD_WEBHOOK_USERNAME,
        embeds: [
          {
            title: title || DEFAULT_EMBED_TITLE,
            description: body,
            color: DISCORD_EMBED_COLOR,
            timestamp: new Date().toISOString(),
          },
        ],
      }),
    });

    if (!discordResponse.ok) {
      return Response.json(
        { error: "Failed to deliver suggestion." },
        { status: 502 }
      );
    }

    return Response.json({ ok: true });
  } catch (error) {
    return Response.json(
      {
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
