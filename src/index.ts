import { handleMemberJoinedChannel } from "./events/memberJoinedChannel";
import { verifySlackRequest } from "./slack/signature";
import type { Env, SlackEventEnvelope } from "./types";

const DEFAULT_TEMPLATE = "Hey there {user} ! Welcome to {channel} which is my channel!";

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
    },
  });
}

function validateEnv(env: Env): string | null {
  if (!env.SLACK_BOT_TOKEN) {
    return "Missing SLACK_BOT_TOKEN";
  }

  if (!env.SLACK_SIGNING_SECRET) {
    return "Missing SLACK_SIGNING_SECRET";
  }

  if (!env.OWNER_USER_ID) {
    return "Missing OWNER_USER_ID";
  }

  return null;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method !== "POST") {
      return new Response("Only POST allowed", { status: 405 });
    }

    const envError = validateEnv(env);
    if (envError) {
      console.error(envError);
      return new Response("Server misconfigured", { status: 500 });
    }

    const rawBody = await request.text();
    const isValid = await verifySlackRequest(request, rawBody, env.SLACK_SIGNING_SECRET);
    if (!isValid) {
      return new Response("Invalid Slack signature", { status: 401 });
    }

    let envelope: SlackEventEnvelope;
    try {
      envelope = JSON.parse(rawBody) as SlackEventEnvelope;
    } catch {
      return new Response("Bad JSON payload", { status: 400 });
    }

    if (envelope.type === "url_verification" && envelope.challenge) {
      return jsonResponse({ challenge: envelope.challenge });
    }

    if (envelope.type === "event_callback" && envelope.event) {
      try {
        await handleMemberJoinedChannel(envelope.event, {
          botToken: env.SLACK_BOT_TOKEN,
          ownerUserId: env.OWNER_USER_ID,
          messageTemplate: env.MESSAGE_TEMPLATE ?? DEFAULT_TEMPLATE,
        });
      } catch (error) {
        console.error("Failed to process event", error);
      }
    }

    return new Response("ok", { status: 200 });
  },
};
