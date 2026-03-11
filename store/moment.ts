import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { nanoid } from "nanoid";
import type { Moment, WorldId } from "@/types";
import { now } from "./utils";

interface MomentState {
  moments: Record<string, Moment>;

  addMoment: (data: Omit<Moment, "id" | "createdAt">) => Moment;
  updateMoment: (id: string, data: Partial<Moment>) => void;
  deleteMoment: (id: string) => void;
  getMomentsByWorld: (worldId: WorldId) => Moment[];
  clearMomentsByWorld: (worldId: WorldId) => void;
}

export const useMomentStore = create<MomentState>()(
  persist(
    (set, get) => ({
      moments: {},

      addMoment: (data) => {
        const moment: Moment = { ...data, id: nanoid(), createdAt: now() };
        set((s) => ({ moments: { ...s.moments, [moment.id]: moment } }));
        return moment;
      },

      updateMoment: (id, data) =>
        set((s) => ({
          moments: { ...s.moments, [id]: { ...s.moments[id], ...data } },
        })),

      deleteMoment: (id) =>
        set((s) => {
          const next = { ...s.moments };
          delete next[id];
          return { moments: next };
        }),

      getMomentsByWorld: (worldId) =>
        Object.values(get().moments)
          .filter((m) => m.worldId === worldId)
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          ),

      clearMomentsByWorld: (worldId) =>
        set((s) => {
          const next = { ...s.moments };
          Object.values(next).forEach((m) => {
            if (m.worldId === worldId) delete next[m.id];
          });
          return { moments: next };
        }),
    }),
    { name: "airp-moments", storage: createJSONStorage(() => localStorage) }
  )
);
