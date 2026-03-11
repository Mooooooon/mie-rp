// ============================================================
// World-Verse AIRP — Core Type Definitions
// ============================================================

// --------------- Primitive IDs ---------------

export type WorldId = string;
export type CharacterId = string;
export type SceneId = string;
export type MessageId = string;
export type PersonaId = string;

// --------------- AI Provider Config ---------------

export type AiProvider = "openai" | "openai-compatible" | "gemini";

export interface AiConfig {
  provider: AiProvider;
  /** API base URL, e.g. https://api.openai.com/v1 */
  baseUrl: string;
  apiKey: string;
  /** Model identifier, e.g. gpt-4o */
  model: string;
  /** Max tokens for a single completion */
  maxTokens?: number;
  temperature?: number;
}

// --------------- World ---------------

export interface World {
  id: WorldId;
  name: string;
  description: string;
  /** Short lore/background fed into every System Prompt */
  lore: string;
  /** Global System Instruction prepended to all prompts in this world */
  systemInstruction: string;
  coverImage?: string;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

// --------------- Scene ---------------

export interface Scene {
  id: SceneId;
  worldId: WorldId;
  name: string;
  /** Describes environment; injected into the prompt when scene is active */
  description: string;
  backgroundImage?: string;
  createdAt: string;
  updatedAt: string;
}

// --------------- Character ---------------

export type CharacterRelationship = {
  characterId: CharacterId;
  /** e.g. "rivals", "lovers", "strangers" */
  type: string;
  description?: string;
};

export interface Character {
  id: CharacterId;
  worldId: WorldId;
  name: string;
  /** Short personality summary injected into System Prompt */
  personality: string;
  /** Backstory; may be summarised for long prompts */
  backstory: string;
  /** Character's goals and motivations */
  motivation: string;
  /** Initial disposition toward the player (0-100) */
  initialAffection: number;
  relationships: CharacterRelationship[];
  avatarImage?: string;
  initialSceneId?: SceneId;
  createdAt: string;
  updatedAt: string;
}

// --------------- User Persona ---------------

export interface UserPersona {
  id: PersonaId;
  /** Player's global persona name */
  name: string;
  /** Player's global identity/personality description */
  description: string;
  avatarImage?: string;
  createdAt: string;
  updatedAt: string;
}

// --------------- Memory Fragment ---------------

/** A distilled memory fragment used to preserve key story beats within token limits */
export interface MemoryFragment {
  id: string;
  worldId: WorldId;
  characterId?: CharacterId;
  sceneId?: SceneId;
  content: string;
  importance: 1 | 2 | 3; // 1=low, 3=critical
  createdAt: string;
}

// --------------- Chat / Messaging ---------------

export type MessageRole = "user" | "assistant" | "system";

/** Chat mode affects System Prompt style injection */
export type ChatMode = "immersive" | "social";

export interface Message {
  id: MessageId;
  worldId: WorldId;
  characterId: CharacterId;
  sceneId?: SceneId; // only for immersive mode
  role: MessageRole;
  content: string;
  mode: ChatMode;
  /** Whether this message is still being streamed */
  isStreaming?: boolean;
  createdAt: string;
}

// --------------- Social / Moments ---------------

export interface Moment {
  id: string;
  worldId: WorldId;
  characterId: CharacterId;
  content: string;
  images?: string[];
  likes: number;
  comments: MomentComment[];
  /** Trigger: how many dialogue turns elapsed before posting */
  triggerTurn: number;
  createdAt: string;
}

export interface MomentComment {
  id: string;
  /** "character" or "user" */
  authorType: "character" | "user";
  authorId: CharacterId | PersonaId;
  content: string;
  createdAt: string;
}

// --------------- AI Streaming ---------------

/** Payload sent to the AI Route Handler */
export interface AiChatRequest {
  worldId: WorldId;
  characterId: CharacterId;
  sceneId?: SceneId;
  personaId?: PersonaId;
  messages: Pick<Message, "role" | "content">[];
  mode: ChatMode;
  memoryFragments?: MemoryFragment[];
}

/** A single chunk received during SSE streaming */
export interface AiStreamChunk {
  delta: string;
  done: boolean;
}
