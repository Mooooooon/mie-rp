import type {
  AiConfig,
  AiChatRequest,
  Message,
  World,
  Character,
  Scene,
  UserPersona,
  MemoryFragment,
  ChatMode,
} from "@/types";

// ============================================================
// Prompt Builder
// ============================================================

/**
 * Assembles the System Prompt from world, scene, character, persona, and memory.
 * Keeps token usage predictable by using concise injections.
 */
export function buildSystemPrompt({
  world,
  character,
  scene,
  persona,
  memoryFragments = [],
  mode,
}: {
  world: World;
  character: Character;
  scene?: Scene;
  persona?: UserPersona;
  memoryFragments?: MemoryFragment[];
  mode: ChatMode;
}): string {
  const parts: string[] = [];

  // --- World-level instructions ---
  if (world.systemInstruction) {
    parts.push(`[GLOBAL RULES]\n${world.systemInstruction}`);
  }

  // --- World lore ---
  if (world.lore) {
    parts.push(`[WORLD BACKGROUND]\n${world.lore}`);
  }

  // --- Scene context (immersive mode only) ---
  if (mode === "immersive" && scene) {
    parts.push(
      `[CURRENT SCENE: ${scene.name}]\n${scene.description}`
    );
  }

  // --- Character definition ---
  parts.push(
    `[CHARACTER]\nYou are ${character.name}.\nPersonality: ${character.personality}\nBackstory: ${character.backstory}\nMotivation: ${character.motivation}`
  );

  // --- User persona ---
  if (persona) {
    parts.push(
      `[USER PERSONA]\nThe user is playing as ${persona.name}.\n${persona.description}`
    );
  }

  // --- Memory fragments (top 5 by importance) ---
  const topMemories = memoryFragments.slice(0, 5);
  if (topMemories.length > 0) {
    const memText = topMemories
      .map((f, i) => `${i + 1}. ${f.content}`)
      .join("\n");
    parts.push(`[KEY MEMORIES]\n${memText}`);
  }

  // --- Style constraint ---
  if (mode === "social") {
    parts.push(
      `[STYLE CONSTRAINT]\nYou are texting the user casually via a chat app. Keep your replies SHORT (1-3 sentences), informal, and WITHOUT any action descriptions or scene narration. Use natural, conversational language.`
    );
  } else {
    parts.push(
      `[STYLE CONSTRAINT]\nYou are roleplaying in an immersive narrative. Wrap physical actions in *asterisks* and spoken dialogue in "double quotes". Use vivid, atmospheric prose.`
    );
  }

  return parts.join("\n\n");
}

// ============================================================
// OpenAI-Compatible Streaming Client
// ============================================================

/**
 * Sends a chat completion request and returns an async generator
 * that yields text deltas as they stream in.
 *
 * Compatible with any OpenAI-format API (OpenAI, Together AI, Ollama, etc.)
 */
export async function* streamChatCompletion(
  config: AiConfig,
  messages: Pick<Message, "role" | "content">[],
  systemPrompt: string
): AsyncGenerator<string, void, unknown> {
  const url = `${config.baseUrl.replace(/\/$/, "")}/chat/completions`;

  const body = JSON.stringify({
    model: config.model,
    stream: true,
    max_tokens: config.maxTokens ?? 2048,
    temperature: config.temperature ?? 0.9,
    messages: [
      { role: "system", content: systemPrompt },
      ...messages.map((m) => ({ role: m.role, content: m.content })),
    ],
  });

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`,
    },
    body,
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(
      `AI API error ${response.status}: ${errText}`
    );
  }

  if (!response.body) {
    throw new Error("AI API returned an empty response body.");
  }

  // --- Parse SSE (Server-Sent Events) stream ---
  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      // SSE lines are separated by "\n\n"
      const lines = buffer.split("\n");
      // Keep the last incomplete line in the buffer
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data:")) continue;

        const data = trimmed.slice(5).trim();
        if (data === "[DONE]") return;

        try {
          const parsed = JSON.parse(data);
          const delta: string =
            parsed?.choices?.[0]?.delta?.content ?? "";
          if (delta) {
            yield delta;
          }
        } catch {
          // Ignore malformed chunks
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

// ============================================================
// Convenience Wrapper
// ============================================================

/**
 * High-level helper: builds the system prompt and streams the AI response.
 * Calls `onDelta` for each text chunk and `onDone` when streaming is complete.
 */
export async function sendAiMessage({
  config,
  request,
  context,
  onDelta,
  onDone,
  onError,
}: {
  config: AiConfig;
  request: AiChatRequest;
  context: {
    world: World;
    character: Character;
    scene?: Scene;
    persona?: UserPersona;
    memoryFragments?: MemoryFragment[];
  };
  onDelta: (delta: string) => void;
  onDone: (fullText: string) => void;
  onError: (error: Error) => void;
}): Promise<void> {
  const systemPrompt = buildSystemPrompt({
    world: context.world,
    character: context.character,
    scene: context.scene,
    persona: context.persona,
    memoryFragments: context.memoryFragments,
    mode: request.mode,
  });

  let fullText = "";

  try {
    for await (const delta of streamChatCompletion(
      config,
      request.messages,
      systemPrompt
    )) {
      fullText += delta;
      onDelta(delta);
    }
    onDone(fullText);
  } catch (err) {
    onError(err instanceof Error ? err : new Error(String(err)));
  }
}
