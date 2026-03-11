import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { nanoid } from "nanoid";
import type { World, WorldId } from "@/types";
import { now } from "./utils";

interface WorldState {
  worlds: Record<WorldId, World>;
  activeWorldId: WorldId | null;

  createWorld: (data: Omit<World, "id" | "createdAt" | "updatedAt">) => World;
  updateWorld: (id: WorldId, data: Partial<World>) => void;
  deleteWorld: (id: WorldId) => void;
  setActiveWorld: (id: WorldId | null) => void;
  getWorld: (id: WorldId) => World | undefined;
}

export const useWorldStore = create<WorldState>()(
  persist(
    (set, get) => ({
      worlds: {},
      activeWorldId: null,

      createWorld: (data) => {
        const world: World = {
          ...data,
          id: nanoid(),
          createdAt: now(),
          updatedAt: now(),
        };
        set((s) => ({ worlds: { ...s.worlds, [world.id]: world } }));
        return world;
      },

      updateWorld: (id, data) =>
        set((s) => ({
          worlds: {
            ...s.worlds,
            [id]: { ...s.worlds[id], ...data, updatedAt: now() },
          },
        })),

      deleteWorld: (id) =>
        set((s) => {
          const next = { ...s.worlds };
          delete next[id];
          return {
            worlds: next,
            activeWorldId: s.activeWorldId === id ? null : s.activeWorldId,
          };
        }),

      setActiveWorld: (id) => set({ activeWorldId: id }),

      getWorld: (id) => get().worlds[id],
    }),
    { name: "airp-worlds", storage: createJSONStorage(() => localStorage) }
  )
);
