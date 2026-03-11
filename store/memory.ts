import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { nanoid } from "nanoid";
import type { MemoryFragment, WorldId } from "@/types";
import { now } from "./utils";

interface MemoryState {
  fragments: Record<string, MemoryFragment>;

  addFragment: (data: Omit<MemoryFragment, "id" | "createdAt">) => MemoryFragment;
  deleteFragment: (id: string) => void;
  getFragmentsByWorld: (worldId: WorldId) => MemoryFragment[];
  clearFragmentsByWorld: (worldId: WorldId) => void;
}

export const useMemoryStore = create<MemoryState>()(
  persist(
    (set, get) => ({
      fragments: {},

      addFragment: (data) => {
        const fragment: MemoryFragment = {
          ...data,
          id: nanoid(),
          createdAt: now(),
        };
        set((s) => ({
          fragments: { ...s.fragments, [fragment.id]: fragment },
        }));
        return fragment;
      },

      deleteFragment: (id) =>
        set((s) => {
          const next = { ...s.fragments };
          delete next[id];
          return { fragments: next };
        }),

      getFragmentsByWorld: (worldId) =>
        Object.values(get().fragments)
          .filter((f) => f.worldId === worldId)
          .sort((a, b) => b.importance - a.importance),

      clearFragmentsByWorld: (worldId) =>
        set((s) => {
          const next = { ...s.fragments };
          Object.values(next).forEach((f) => {
            if (f.worldId === worldId) delete next[f.id];
          });
          return { fragments: next };
        }),
    }),
    { name: "airp-memory", storage: createJSONStorage(() => localStorage) }
  )
);
