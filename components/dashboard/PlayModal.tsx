"use client";

import { useMessageStore, useMemoryStore, useMomentStore, usePersonaStore } from "@/store";
import type { WorldId } from "@/types";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface PlayModalProps {
  worldId: WorldId;
  onClose: () => void;
}

export function PlayModal({ worldId, onClose }: PlayModalProps) {
  const router = useRouter();

  // Check if there's any existing progress in this world
  const hasMessages = useMessageStore((s) => Object.values(s.messages).some(m => m.worldId === worldId));
  const hasFragments = useMemoryStore((s) => Object.values(s.fragments).some(f => f.worldId === worldId));
  const hasMoments = useMomentStore((s) => Object.values(s.moments).some(m => m.worldId === worldId));
  
  const hasSave = hasMessages || hasFragments || hasMoments;

  const clearMessages = useMessageStore((s) => s.clearMessagesByWorld);
  const clearFragments = useMemoryStore((s) => s.clearFragmentsByWorld);
  const clearMoments = useMomentStore((s) => s.clearMomentsByWorld);

  // Persona management
  const personasMap = usePersonaStore((s) => s.personas);
  const personas = Object.values(personasMap);
  const [selectedPersonaId, setSelectedPersonaId] = useState<string>("");

  const [isClient, setIsClient] = useState(false);
  useEffect(() => {
    setIsClient(true);
    if (personas.length > 0) {
      setSelectedPersonaId(personas[0].id);
    }
  }, [personas.length]);

  if (!isClient) return null;

  function handleContinue() {
    if (!selectedPersonaId && personas.length > 0) return;
    router.push(`/worlds/${worldId}/play?personaId=${selectedPersonaId}`);
  }

  function handleNewGame() {
    if (!selectedPersonaId && personas.length > 0) return;
    
    if (hasSave) {
      if (!confirm("新建存档将清除本世界所有的聊天记录、记忆碎片和朋友圈动态，确定继续吗？（此操作不可逆）")) {
        return;
      }
      clearMessages(worldId);
      clearFragments(worldId);
      clearMoments(worldId);
    }
    router.push(`/worlds/${worldId}/play?personaId=${selectedPersonaId}`);
  }

  return (
    <div className="modal-overlay anim-fade-in" onClick={onClose} style={{ zIndex: 1000 }}>
      <div className="modal-panel anim-fade-up" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "400px" }}>
        
        <div className="modal-header">
          <div className="modal-header__icon" style={{ background: "linear-gradient(135deg, #10b981, #059669)", boxShadow: "0 0 20px rgba(16, 185, 129, 0.4)" }}>
            ▶
          </div>
          <div>
            <h2 className="modal-header__title">进入世界</h2>
            <p className="modal-header__sub">准备好开启在异世界的旅程</p>
          </div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body" style={{ padding: "1.5rem", gap: "1.25rem", display: "flex", flexDirection: "column" }}>
          
          {personas.length === 0 ? (
            <div style={{ background: "rgba(239, 68, 68, 0.1)", border: "1px solid rgba(239, 68, 68, 0.3)", padding: "1rem", borderRadius: "0.5rem", color: "#ef4444", fontSize: "0.9rem" }}>
              ⚠️ 请先在"系统设置"中创建至少一个身份 (Persona)。
            </div>
          ) : (
            <div className="field-group">
              <label className="field-label" style={{ marginBottom: "0.5rem", display: "block" }}>选择出场身份：</label>
              <select 
                className="field" 
                value={selectedPersonaId} 
                onChange={(e) => setSelectedPersonaId(e.target.value)}
                style={{ width: "100%", paddingRight: "2rem" }}
              >
                {personas.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "0.5rem" }}>
            <button 
              className="btn-accent" 
              onClick={handleContinue}
              disabled={!hasSave || personas.length === 0}
              style={{ padding: "1rem", fontSize: "1rem", opacity: (!hasSave || personas.length === 0) ? 0.5 : 1, width: "100%" }}
            >
              继续存档
              <div style={{ fontSize: "0.75rem", fontWeight: "normal", opacity: 0.8, marginTop: "0.2rem" }}>
                {hasSave ? "从上次的历史记录继续您的旅程" : "未检测到该世界的存档"}
              </div>
            </button>

            <button 
              className="btn-ghost" 
              onClick={handleNewGame}
              disabled={personas.length === 0}
              style={{ padding: "1rem", fontSize: "1rem", width: "100%", flexDirection: "column", alignItems: "center", opacity: personas.length === 0 ? 0.5 : 1 }}
            >
              新建存档
              <div style={{ fontSize: "0.75rem", fontWeight: "normal", opacity: 0.6, marginTop: "0.2rem" }}>
                {hasSave ? "⚠️ 将清空旧的故事并重新开始" : "开始一段全新的旅程"}
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
