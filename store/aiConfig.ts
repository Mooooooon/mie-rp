import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { AiConfig } from "@/types";

interface AiConfigState {
  config: AiConfig;
  setConfig: (config: Partial<AiConfig>) => void;
}

export const useAiConfigStore = create<AiConfigState>()(
  persist(
    (set) => ({
      config: {
        provider: "openai-compatible",
        baseUrl: "https://api.openai.com/v1",
        apiKey: "",
        model: "gpt-4o",
        maxTokens: 2048,
        temperature: 0.9,
      },
      setConfig: (partial) =>
        set((state) => ({ config: { ...state.config, ...partial } })),
    }),
    { name: "airp-ai-config", storage: createJSONStorage(() => localStorage) }
  )
);
