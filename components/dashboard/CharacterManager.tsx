"use client";

import { useState } from "react";
import { useCharacterStore, useSceneStore } from "@/store";
import type { Character, WorldId } from "@/types";

const INITIAL_CHAR = {
  name: "",
  personality: "",
  backstory: "",
  motivation: "",
  initialAffection: 50,
  avatarImage: "",
  initialSceneId: "",
};

export function CharacterManager({ worldId }: { worldId: WorldId }) {
  const charactersMap = useCharacterStore((s) => s.characters);
  const characters = Object.values(charactersMap).filter((c) => c.worldId === worldId);

  const createChar = useCharacterStore((s) => s.createCharacter);
  const updateChar = useCharacterStore((s) => s.updateCharacter);
  const deleteChar = useCharacterStore((s) => s.deleteCharacter);

  const scenesMap = useSceneStore((s) => s.scenes);
  const scenes = Object.values(scenesMap).filter((sc) => sc.worldId === worldId);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(INITIAL_CHAR);

  function startCreate() {
    setEditingId("new");
    setForm(INITIAL_CHAR);
  }

  function startEdit(c: Character) {
    setEditingId(c.id);
    setForm({
      name: c.name,
      personality: c.personality,
      backstory: c.backstory,
      motivation: c.motivation,
      initialAffection: c.initialAffection,
      avatarImage: c.avatarImage || "",
      initialSceneId: c.initialSceneId || "",
    });
  }

  function handleSave() {
    if (!form.name.trim()) return;

    if (editingId === "new") {
      createChar({
        worldId,
        name: form.name.trim(),
        personality: form.personality.trim(),
        backstory: form.backstory.trim(),
        motivation: form.motivation.trim(),
        initialAffection: form.initialAffection,
        relationships: [],
        avatarImage: form.avatarImage.trim(),
        initialSceneId: form.initialSceneId || undefined,
      });
    } else if (editingId) {
      updateChar(editingId, {
        name: form.name.trim(),
        personality: form.personality.trim(),
        backstory: form.backstory.trim(),
        motivation: form.motivation.trim(),
        initialAffection: form.initialAffection,
        avatarImage: form.avatarImage.trim(),
        initialSceneId: form.initialSceneId || undefined,
      });
    }
    setEditingId(null);
  }

  function handleDelete(id: string) {
    if (confirm("确定删除该角色吗？此操作不可逆。")) {
      deleteChar(id);
      if (editingId === id) setEditingId(null);
    }
  }

  function patch(k: keyof typeof form, v: any) {
    setForm((prev) => ({ ...prev, [k]: v }));
  }

  if (editingId) {
    return (
      <div className="dashboard-panel anim-fade-up">
        <div className="panel-header">
          <h2 className="panel-title">{editingId === "new" ? "新增角色" : "编辑角色"}</h2>
          <button className="btn-ghost panel-header-back" onClick={() => setEditingId(null)}>← 返回列表</button>
        </div>

        <div className="panel-body">
          <div className="field-group">
            <label className="field-label">名称 <span className="required">*</span></label>
            <input className="field" value={form.name} onChange={(e) => patch("name", e.target.value)} maxLength={50} />
          </div>

          <div className="field-group">
            <label className="field-label">头像图片链接</label>
            <div style={{ display: "flex", gap: "1rem", alignItems: "flex-start" }}>
              {form.avatarImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={form.avatarImage} alt="Avatar Preview" className="img-preview avatar-preview" />
              ) : (
                 <div className="avatar-placeholder">{form.name[0] || "?"}</div>
              )}
              <input className="field" placeholder="https://..." value={form.avatarImage} onChange={(e) => patch("avatarImage", e.target.value)} />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label">性格设定 (Personality)</label>
            <textarea className="field" value={form.personality} rows={3} onChange={(e) => patch("personality", e.target.value)} placeholder="傲娇、冷静、腹黑..." />
          </div>

          <div className="field-group">
            <label className="field-label">背景故事 (Backstory)</label>
            <textarea className="field" value={form.backstory} rows={4} onChange={(e) => patch("backstory", e.target.value)} />
          </div>

          <div className="field-group">
            <label className="field-label">动机与目标 (Motivation)</label>
            <input className="field" value={form.motivation} onChange={(e) => patch("motivation", e.target.value)} />
          </div>

          <div className="field-group" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div>
              <label className="field-label" style={{ display: "block", marginBottom: "0.4rem" }}>初始好感度 (0-100)</label>
              <input type="number" className="field" min={0} max={100} value={form.initialAffection} onChange={(e) => patch("initialAffection", parseInt(e.target.value) || 0)} />
            </div>
            
            <div>
              <label className="field-label" style={{ display: "block", marginBottom: "0.4rem" }}>初始所在场景</label>
              <select className="field" value={form.initialSceneId} onChange={(e) => patch("initialSceneId", e.target.value)}>
                <option value="">(无绑定场景)</option>
                {scenes.map((sc) => (
                  <option key={sc.id} value={sc.id}>{sc.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="panel-footer" style={{ gap: "1rem" }}>
          {editingId !== "new" && (
            <button className="btn-ghost" style={{ color: "#ef4444", borderColor: "rgba(239, 68, 68, 0.3)" }} onClick={() => handleDelete(editingId)}>删除角色</button>
          )}
          <div style={{ flex: 1 }} />
          <button className="btn-ghost" onClick={() => setEditingId(null)}>取消</button>
          <button className="btn-accent" onClick={handleSave} disabled={!form.name.trim()}>保存</button>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-panel anim-fade-up">
      <div className="panel-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h2 className="panel-title">角色管理</h2>
          <p className="panel-desc">共 {characters.length} 名角色，你可以创建更多 NPC。</p>
        </div>
        <button className="btn-accent" onClick={startCreate}>+ 添加角色</button>
      </div>

      <div className="panel-body">
        {characters.length === 0 ? (
          <div className="empty-content">还没有任何角色，赶紧创建一个吧。</div>
        ) : (
          <div className="list-grid">
            {characters.map((c) => (
              <div key={c.id} className="list-card glass" onClick={() => startEdit(c)}>
                <div className="list-card__avatar">
                  {c.avatarImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.avatarImage} alt={c.name} />
                  ) : (
                    <span>{c.name[0]}</span>
                  )}
                </div>
                <div className="list-card__body">
                  <h3 className="list-card__title">{c.name}</h3>
                  <p className="list-card__desc">{c.personality || "暂无性格描述"}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
