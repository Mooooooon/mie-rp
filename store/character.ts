import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { nanoid } from "nanoid";
import type { Character, CharacterId, WorldId } from "@/types";
import { now } from "./utils";

interface CharacterState {
  characters: Record<CharacterId, Character>;

  createCharacter: (
    data: Omit<Character, "id" | "createdAt" | "updatedAt">
  ) => Character;
  updateCharacter: (id: CharacterId, data: Partial<Character>) => void;
  deleteCharacter: (id: CharacterId) => void;
  getCharactersByWorld: (worldId: WorldId) => Character[];
  getCharacter: (id: CharacterId) => Character | undefined;
}

export const useCharacterStore = create<CharacterState>()(
  persist(
    (set, get) => ({
      characters: {},

      createCharacter: (data) => {
        const character: Character = {
          ...data,
          id: nanoid(),
          createdAt: now(),
          updatedAt: now(),
        };
        set((s) => ({
          characters: { ...s.characters, [character.id]: character },
        }));
        return character;
      },

      updateCharacter: (id, data) =>
        set((s) => ({
          characters: {
            ...s.characters,
            [id]: { ...s.characters[id], ...data, updatedAt: now() },
          },
        })),

      deleteCharacter: (id) =>
        set((s) => {
          const next = { ...s.characters };
          delete next[id];
          return { characters: next };
        }),

      getCharactersByWorld: (worldId) =>
        Object.values(get().characters).filter((c) => c.worldId === worldId),

      getCharacter: (id) => get().characters[id],
    }),
    { name: "airp-characters", storage: createJSONStorage(() => localStorage) }
  )
);
