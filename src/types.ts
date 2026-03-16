export interface Env {
  SLACK_BOT_TOKEN: string;
  SLACK_SIGNING_SECRET: string;
  OWNER_USER_ID: string;
  MESSAGE_TEMPLATE?: string;
}

export interface SlackEventEnvelope {
  type: string;
  challenge?: string;
  event?: {
    type: string;
    user?: string;
    channel?: string;
    inviter?: string;
    team?: string;
  };
}

export interface SlackApiResponse {
  ok: boolean;
  error?: string;
  [key: string]: unknown;
}
