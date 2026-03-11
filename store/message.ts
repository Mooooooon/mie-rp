import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { nanoid } from "nanoid";
import type { Message, MessageId, WorldId, CharacterId } from "@/types";
import { now } from "./utils";

interface MessageState {
  messages: Record<MessageId, Message>;

  addMessage: (data: Omit<Message, "id" | "createdAt">) => Message;
  updateMessage: (id: MessageId, data: Partial<Message>) => void;
  deleteMessage: (id: MessageId) => void;
  getMessagesByCharacter: (worldId: WorldId, characterId: CharacterId) => Message[];
  clearMessages: (worldId: WorldId, characterId: CharacterId) => void;
  clearMessagesByWorld: (worldId: WorldId) => void;
}

export const useMessageStore = create<MessageState>()(
  persist(
    (set, get) => ({
      messages: {},

      addMessage: (data) => {
        const message: Message = {
          ...data,
          id: nanoid(),
          createdAt: now(),
        };
        set((s) => ({ messages: { ...s.messages, [message.id]: message } }));
        return message;
      },

      updateMessage: (id, data) =>
        set((s) => ({
          messages: { ...s.messages, [id]: { ...s.messages[id], ...data } },
        })),

      deleteMessage: (id) =>
        set((s) => {
          const next = { ...s.messages };
          delete next[id];
          return { messages: next };
        }),

      getMessagesByCharacter: (worldId, characterId) =>
        Object.values(get().messages)
          .filter((m) => m.worldId === worldId && m.characterId === characterId)
          .sort(
            (a, b) =>
              new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          ),

      clearMessages: (worldId, characterId) =>
        set((s) => {
          const next = { ...s.messages };
          Object.values(next).forEach((m) => {
            if (m.worldId === worldId && m.characterId === characterId) {
              delete next[m.id];
            }
          });
          return { messages: next };
        }),

      clearMessagesByWorld: (worldId) =>
        set((s) => {
          const next = { ...s.messages };
          Object.values(next).forEach((m) => {
            if (m.worldId === worldId) delete next[m.id];
          });
          return { messages: next };
        }),
    }),
    { name: "airp-messages", storage: createJSONStorage(() => localStorage) }
  )
);
