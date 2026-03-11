import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { nanoid } from "nanoid";
import type { Scene, SceneId, WorldId } from "@/types";
import { now } from "./utils";

interface SceneState {
  scenes: Record<SceneId, Scene>;
  activeSceneId: SceneId | null;

  createScene: (data: Omit<Scene, "id" | "createdAt" | "updatedAt">) => Scene;
  updateScene: (id: SceneId, data: Partial<Scene>) => void;
  deleteScene: (id: SceneId) => void;
  setActiveScene: (id: SceneId | null) => void;
  getScenesByWorld: (worldId: WorldId) => Scene[];
  getScene: (id: SceneId) => Scene | undefined;
}

export const useSceneStore = create<SceneState>()(
  persist(
    (set, get) => ({
      scenes: {},
      activeSceneId: null,

      createScene: (data) => {
        const scene: Scene = {
          ...data,
          id: nanoid(),
          createdAt: now(),
          updatedAt: now(),
        };
        set((s) => ({ scenes: { ...s.scenes, [scene.id]: scene } }));
        return scene;
      },

      updateScene: (id, data) =>
        set((s) => ({
          scenes: {
            ...s.scenes,
            [id]: { ...s.scenes[id], ...data, updatedAt: now() },
          },
        })),

      deleteScene: (id) =>
        set((s) => {
          const next = { ...s.scenes };
          delete next[id];
          return {
            scenes: next,
            activeSceneId: s.activeSceneId === id ? null : s.activeSceneId,
          };
        }),

      setActiveScene: (id) => set({ activeSceneId: id }),

      getScenesByWorld: (worldId) =>
        Object.values(get().scenes).filter((s) => s.worldId === worldId),

      getScene: (id) => get().scenes[id],
    }),
    { name: "airp-scenes", storage: createJSONStorage(() => localStorage) }
  )
);
