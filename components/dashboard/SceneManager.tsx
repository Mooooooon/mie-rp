"use client";

import { useState } from "react";
import { useSceneStore } from "@/store";
import type { Scene, WorldId } from "@/types";

const INITIAL_SCENE = {
  name: "",
  description: "",
  backgroundImage: "",
};

export function SceneManager({ worldId }: { worldId: WorldId }) {
  const scenesMap = useSceneStore((s) => s.scenes);
  const scenes = Object.values(scenesMap).filter((sc) => sc.worldId === worldId);

  const createScene = useSceneStore((s) => s.createScene);
  const updateScene = useSceneStore((s) => s.updateScene);
  const deleteScene = useSceneStore((s) => s.deleteScene);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(INITIAL_SCENE);

  function startCreate() {
    setEditingId("new");
    setForm(INITIAL_SCENE);
  }

  function startEdit(sc: Scene) {
    setEditingId(sc.id);
    setForm({
      name: sc.name,
      description: sc.description || "",
      backgroundImage: sc.backgroundImage || "",
    });
  }

  function handleSave() {
    if (!form.name.trim()) return;

    if (editingId === "new") {
      createScene({
        worldId,
        name: form.name.trim(),
        description: form.description.trim(),
        backgroundImage: form.backgroundImage.trim(),
      });
    } else if (editingId) {
      updateScene(editingId, {
        name: form.name.trim(),
        description: form.description.trim(),
        backgroundImage: form.backgroundImage.trim(),
      });
    }
    setEditingId(null);
  }

  function handleDelete(id: string) {
    if (confirm("确定删除该场景吗？此操作不可逆。")) {
      deleteScene(id);
      if (editingId === id) setEditingId(null);
    }
  }

  function patch(k: keyof typeof form, v: string) {
    setForm((prev) => ({ ...prev, [k]: v }));
  }

  if (editingId) {
    return (
      <div className="dashboard-panel anim-fade-up">
        <div className="panel-header">
          <h2 className="panel-title">{editingId === "new" ? "新增场景" : "编辑场景"}</h2>
          <button className="btn-ghost panel-header-back" onClick={() => setEditingId(null)}>← 返回列表</button>
        </div>

        <div className="panel-body">
          <div className="field-group">
            <label className="field-label">场景名称 <span className="required">*</span></label>
            <input className="field" value={form.name} onChange={(e) => patch("name", e.target.value)} maxLength={60} />
          </div>

          <div className="field-group">
            <label className="field-label">背景图片链接</label>
            <div style={{ display: "flex", gap: "1rem", alignItems: "flex-start" }}>
              {form.backgroundImage && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={form.backgroundImage} alt="Scene Preiew" className="img-preview" />
              )}
              <input className="field" placeholder="https://..." value={form.backgroundImage} onChange={(e) => patch("backgroundImage", e.target.value)} />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label">环境描写 (Description)</label>
            <p className="field-hint">当前场景处于激活状态时，AI 会根据这段描写调整角色的话术和环境互动。</p>
            <textarea className="field" value={form.description} rows={5} onChange={(e) => patch("description", e.target.value)} placeholder="微风拂过的林间空地..." />
          </div>
        </div>

        <div className="panel-footer" style={{ gap: "1rem" }}>
          {editingId !== "new" && (
            <button className="btn-ghost" style={{ color: "#ef4444", borderColor: "rgba(239, 68, 68, 0.3)" }} onClick={() => handleDelete(editingId)}>删除场景</button>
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
          <h2 className="panel-title">场景管理</h2>
          <p className="panel-desc">共 {scenes.length} 个场景。玩家可以在不同场景间即时移动。</p>
        </div>
        <button className="btn-accent" onClick={startCreate}>+ 增加场景</button>
      </div>

      <div className="panel-body">
        {scenes.length === 0 ? (
          <div className="empty-content">还没有任何场景，赶紧创建一个吧。</div>
        ) : (
          <div className="list-grid scene-grid">
            {scenes.map((sc) => (
              <div key={sc.id} className="list-card glass scene-card" onClick={() => startEdit(sc)}>
                {sc.backgroundImage && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={sc.backgroundImage} alt={sc.name} className="scene-bg" />
                )}
                <div className="scene-card__overlay">
                  <h3 className="list-card__title">{sc.name}</h3>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
