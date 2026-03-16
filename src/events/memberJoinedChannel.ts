import { isBotUser, postMessage } from "../slack/client";

interface JoinEvent {
  type: string;
  user?: string;
  channel?: string;
}

interface JoinHandlerContext {
  botToken: string;
  ownerUserId: string;
  messageTemplate: string;
}

function renderTemplate(template: string, userId: string, channelId: string, ownerUserId: string): string {
  const userMention = `<@${userId}>`;
  const channelReference = `<#${channelId}>`;

  return template
    .replaceAll("{user}", userMention)
    .replaceAll("{channel}", channelReference)
    .trim()
    .concat(` <@${ownerUserId}>`);
}

export async function handleMemberJoinedChannel(
  event: JoinEvent,
  context: JoinHandlerContext,
): Promise<void> {
  if (event.type !== "member_joined_channel") {
    return;
  }

  if (!event.user || !event.channel) {
    return;
  }

  if (event.user === context.ownerUserId) {
    return;
  }

  const joinedUserIsBot = await isBotUser(context.botToken, event.user);
  if (joinedUserIsBot) {
    return;
  }

  const text = renderTemplate(
    context.messageTemplate,
    event.user,
    event.channel,
    context.ownerUserId,
  );

  await postMessage(context.botToken, event.channel, text);
}
