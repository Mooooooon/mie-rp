"use client";

import { useState } from "react";
import { usePersonaStore } from "@/store";
import type { UserPersona } from "@/types";

const INITIAL_PERSONA = {
  name: "",
  description: "",
  avatarImage: "",
};

export function PersonaManager() {
  const personasMap = usePersonaStore((s) => s.personas);
  const personas = Object.values(personasMap).sort((a, b) => 
    new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );

  const createPersona = usePersonaStore((s) => s.createPersona);
  const updatePersona = usePersonaStore((s) => s.updatePersona);
  const deletePersona = usePersonaStore((s) => s.deletePersona);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(INITIAL_PERSONA);

  function startCreate() {
    setEditingId("new");
    setForm(INITIAL_PERSONA);
  }

  function startEdit(p: UserPersona) {
    setEditingId(p.id);
    setForm({
      name: p.name,
      description: p.description,
      avatarImage: p.avatarImage || "",
    });
  }

  function handleSave() {
    if (!form.name.trim()) return;

    if (editingId === "new") {
      createPersona({
        name: form.name.trim(),
        description: form.description.trim(),
        avatarImage: form.avatarImage.trim(),
      });
    } else if (editingId) {
      updatePersona(editingId, {
        name: form.name.trim(),
        description: form.description.trim(),
        avatarImage: form.avatarImage.trim(),
      });
    }
    setEditingId(null);
  }

  function handleDelete(id: string) {
    if (confirm("确定删除该主角身份吗？对应的存档数据可能受到影响，此操作不可逆。")) {
      deletePersona(id);
      if (editingId === id) setEditingId(null);
    }
  }

  function patch(k: keyof typeof form, v: string) {
    setForm((prev) => ({ ...prev, [k]: v }));
  }

  if (editingId) {
    return (
      <div className="glass anim-fade-up" style={{ padding: "1.5rem", borderRadius: "1rem" }}>
        <h2 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: "1.25rem" }}>
          {editingId === "new" ? "新增身份" : "编辑身份"}
        </h2>

        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          <div className="field-group">
            <label className="field-label">身份代号/名称 <span className="required">*</span></label>
            <input className="field" value={form.name} onChange={(e) => patch("name", e.target.value)} maxLength={50} placeholder="例如：调查员、领主大卫..." />
          </div>

          <div className="field-group">
            <label className="field-label">头像图片链接</label>
            <div style={{ display: "flex", gap: "1rem", alignItems: "flex-start" }}>
              {form.avatarImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={form.avatarImage} alt="Avatar" style={{ width: 44, height: 44, borderRadius: "50%", objectFit: "cover" }} />
              ) : (
                <div style={{ width: 44, height: 44, borderRadius: "50%", background: "rgba(255,255,255, 0.05)", display: "flex", alignItems: "center", justifyContent: "center", border: "1px dashed var(--border-subtle)", flexShrink: 0 }}>
                  ?
                </div>
              )}
              <input className="field" placeholder="https://..." value={form.avatarImage} onChange={(e) => patch("avatarImage", e.target.value)} />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label">身份描述 (Description)</label>
            <textarea className="field" value={form.description} rows={3} onChange={(e) => patch("description", e.target.value)} placeholder="你是一名来自边地小镇的流浪剑客..." />
          </div>
        </div>

        <div style={{ display: "flex", gap: "1rem", marginTop: "2rem" }}>
          {editingId !== "new" && (
            <button className="btn-ghost" style={{ color: "#ef4444", borderColor: "rgba(239, 68, 68, 0.3)", padding: "0.5rem 1rem", fontSize: "0.85rem" }} onClick={() => handleDelete(editingId)}>删除配置</button>
          )}
          <div style={{ flex: 1 }} />
          <button className="btn-ghost" onClick={() => setEditingId(null)} style={{ padding: "0.5rem 1rem", fontSize: "0.85rem" }}>取消</button>
          <button className="btn-accent" onClick={handleSave} disabled={!form.name.trim()} style={{ padding: "0.5rem 1rem", fontSize: "0.85rem" }}>保存身份</button>
        </div>
      </div>
    );
  }

  return (
    <div className="glass anim-fade-up" style={{ padding: "1.5rem", borderRadius: "1rem", marginTop: "2rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
        <h2 style={{ fontSize: "1.2rem", fontWeight: 700, margin: 0 }}>我的身份(Persona)</h2>
        <button className="btn-accent" onClick={startCreate} style={{ padding: "0.4rem 0.8rem", fontSize: "0.8rem" }}>
          + 添加身份
        </button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        {personas.length === 0 ? (
          <div style={{ textAlign: "center", padding: "2rem", color: "var(--text-muted)", fontSize: "0.9rem", border: "1px dashed var(--border-subtle)", borderRadius: "0.75rem" }}>
            还没有创建任何身份，快去创建一个吧。
          </div>
        ) : (
          personas.map((p) => (
            <div 
              key={p.id} 
              onClick={() => startEdit(p)}
              style={{ padding: "1rem", borderRadius: "0.75rem", border: "1px solid var(--border-subtle)", background: "rgba(255,255,255,0.02)", display: "flex", alignItems: "center", gap: "1rem", cursor: "pointer", transition: "all 0.2s ease" }}
              className="persona-card"
            >
              {p.avatarImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.avatarImage} alt={p.name} style={{ width: 44, height: 44, borderRadius: "50%", objectFit: "cover" }} />
              ) : (
                <div style={{ width: 44, height: 44, borderRadius: "50%", background: "rgba(255,255,255, 0.05)", display: "flex", alignItems: "center", justifyContent: "center", border: "1px dashed var(--border-subtle)", fontSize: "1.2rem", fontWeight: "bold" }}>
                  {p.name[0]}
                </div>
              )}
              <div style={{ flex: 1, minWidth: 0 }}>
                <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--text-primary)", margin: "0 0 0.2rem" }}>{p.name}</h3>
                <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {p.description || "暂无描述"}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      <style jsx>{`
        .persona-card:hover {
          background: rgba(255,255,255,0.05) !important;
          border-color: var(--border-accent) !important;
        }
        [data-theme="light"] .persona-card {
          background: rgba(0,0,0,0.02) !important;
        }
        [data-theme="light"] .persona-card:hover {
          background: rgba(0,0,0,0.05) !important;
        }
      `}</style>
    </div>
  );
}
