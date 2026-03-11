import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { nanoid } from "nanoid";
import type { UserPersona, PersonaId } from "@/types";
import { now } from "./utils";

interface PersonaState {
  personas: Record<PersonaId, UserPersona>;

  createPersona: (data: Omit<UserPersona, "id" | "createdAt" | "updatedAt">) => UserPersona;
  updatePersona: (id: PersonaId, data: Partial<UserPersona>) => void;
  deletePersona: (id: PersonaId) => void;
}

export const usePersonaStore = create<PersonaState>()(
  persist(
    (set) => ({
      personas: {},

      createPersona: (data) => {
        const persona: UserPersona = { 
          ...data, 
          id: nanoid(),
          createdAt: now(),
          updatedAt: now()
        };
        set((s) => ({ personas: { ...s.personas, [persona.id]: persona } }));
        return persona;
      },

      updatePersona: (id, data) =>
        set((s) => ({
          personas: { ...s.personas, [id]: { ...s.personas[id], ...data, updatedAt: now() } },
        })),

      deletePersona: (id) =>
        set((s) => {
          const next = { ...s.personas };
          delete next[id];
          return { personas: next };
        }),
    }),
    { name: "airp-personas", storage: createJSONStorage(() => localStorage) }
  )
);
