"use client";

import { useState, useEffect } from "react";
import { useWorldStore } from "@/store";
import type { WorldId } from "@/types";

export function WorldSettings({ worldId }: { worldId: WorldId }) {
  const world = useWorldStore((s) => s.worlds[worldId]);
  const updateWorld = useWorldStore((s) => s.updateWorld);

  const [form, setForm] = useState({
    name: "",
    description: "",
    lore: "",
    systemInstruction: "",
    coverImage: "",
  });

  const [isSaved, setIsSaved] = useState(false);

  // Sync state when world changes or loads
  useEffect(() => {
    if (world) {
      setForm({
        name: world.name || "",
        description: world.description || "",
        lore: world.lore || "",
        systemInstruction: world.systemInstruction || "",
        coverImage: world.coverImage || "",
      });
    }
  }, [world]);

  if (!world) return null;

  function handleSave() {
    updateWorld(worldId, form);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  }

  function patch(k: keyof typeof form, v: string) {
    setForm((prev) => ({ ...prev, [k]: v }));
    setIsSaved(false);
  }

  return (
    <div className="dashboard-panel anim-fade-up">
      <div className="panel-header">
        <h2 className="panel-title">世界基础设定</h2>
        <p className="panel-desc">修改该世界的全局背景与系统偏好。</p>
      </div>

      <div className="panel-body">
        <div className="field-group">
          <label className="field-label">世界名称 <span className="required">*</span></label>
          <input
            className="field"
            value={form.name}
            onChange={(e) => patch("name", e.target.value)}
            maxLength={60}
          />
        </div>

        <div className="field-group">
          <label className="field-label">封面图片链接</label>
          <div style={{ display: "flex", gap: "1rem", alignItems: "flex-start" }}>
            {form.coverImage && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={form.coverImage} alt="Cover Preview" className="img-preview" />
            )}
            <input
              className="field"
              placeholder="https://example.com/image.png"
              value={form.coverImage}
              onChange={(e) => patch("coverImage", e.target.value)}
            />
          </div>
        </div>

        <div className="field-group">
          <label className="field-label">世界简介</label>
          <input
            className="field"
            value={form.description}
            onChange={(e) => patch("description", e.target.value)}
            maxLength={200}
          />
        </div>

        <div className="field-group">
          <label className="field-label">世界背景 (Lore)</label>
          <p className="field-hint">每次对话都会作为前置提供给 AI，描述时代背景或独特规则。</p>
          <textarea
            className="field"
            value={form.lore}
            rows={4}
            onChange={(e) => patch("lore", e.target.value)}
          />
        </div>

        <div className="field-group">
          <label className="field-label">全局系统指令</label>
          <p className="field-hint">适用于该世界所有角色的行为约束指令。</p>
          <textarea
            className="field"
            value={form.systemInstruction}
            rows={3}
            onChange={(e) => patch("systemInstruction", e.target.value)}
          />
        </div>
      </div>

      <div className="panel-footer">
        <button
          className={isSaved ? "btn-ghost" : "btn-accent"}
          onClick={handleSave}
          disabled={!form.name.trim() || isSaved}
        >
          {isSaved ? "✓ 已保存" : "保存修改"}
        </button>
      </div>
    </div>
  );
}
