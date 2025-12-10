import fs from 'fs';
import path from 'path';
import os from 'os';
import { BaseMessage, mapChatMessagesToStoredMessages, mapStoredMessagesToChatMessages } from "@langchain/core/messages";

const SESSION_DIR = path.join(os.homedir(), '.debug_agent', 'sessions');

if (!fs.existsSync(SESSION_DIR)) {
  fs.mkdirSync(SESSION_DIR, { recursive: true });
}

export const saveSession = (sessionId: string, messages: BaseMessage[]) => {
  const filePath = path.join(SESSION_DIR, `${sessionId}.json`);
  const serializedMessages = mapChatMessagesToStoredMessages(messages);
  const data = JSON.stringify({
    id: sessionId,
    updatedAt: new Date().toISOString(),
    messages: serializedMessages,
  }, null, 2);
  fs.writeFileSync(filePath, data);
};

export const loadSession = (sessionId: string): BaseMessage[] => {
  const filePath = path.join(SESSION_DIR, `${sessionId}.json`);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Session ${sessionId} not found`);
  }
  const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  return mapStoredMessagesToChatMessages(data.messages);
};

export const listSessions = () => {
  if (!fs.existsSync(SESSION_DIR)) return [];
  return fs.readdirSync(SESSION_DIR)
    .filter(file => file.endsWith('.json'))
    .map(file => {
      const filePath = path.join(SESSION_DIR, file);
      try {
        const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
        return {
          id: data.id,
          updatedAt: data.updatedAt,
          preview: data.messages.length > 0 ? data.messages[0].data.content.substring(0, 50) + '...' : 'Empty'
        };
      } catch (e) {
        return null;
      }
    })
    .filter(session => session !== null)
    .sort((a, b) => new Date(b!.updatedAt).getTime() - new Date(a!.updatedAt).getTime());
};
