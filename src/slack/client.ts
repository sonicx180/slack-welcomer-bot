import type { SlackApiResponse } from "../types";

const SLACK_API_BASE = "https://slack.com/api";

interface SlackApiOptions {
  method?: "GET" | "POST";
  body?: Record<string, unknown>;
}

async function slackApiCall<T extends SlackApiResponse>(
  token: string,
  endpoint: string,
  options: SlackApiOptions = {},
): Promise<T> {
  const method = options.method ?? "POST";
  const response = await fetch(`${SLACK_API_BASE}/${endpoint}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json; charset=utf-8",
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (!response.ok) {
    throw new Error(`Slack API HTTP ${response.status} on ${endpoint}`);
  }

  return (await response.json()) as T;
}

export async function postMessage(token: string, channel: string, text: string): Promise<void> {
  const response = await slackApiCall<SlackApiResponse>(token, "chat.postMessage", {
    body: {
      channel,
      text,
      mrkdwn: true,
      link_names: true,
    },
  });

  if (!response.ok) {
    throw new Error(`chat.postMessage failed: ${response.error ?? "unknown_error"}`);
  }
}

interface UserInfoResponse extends SlackApiResponse {
  user?: {
    is_bot?: boolean;
  };
}

export async function isBotUser(token: string, userId: string): Promise<boolean> {
  const response = await slackApiCall<UserInfoResponse>(token, "users.info", {
    body: { user: userId },
  });

  if (!response.ok) {
    return false;
  }

  return Boolean(response.user?.is_bot);
}
