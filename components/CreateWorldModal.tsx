"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useWorldStore } from "@/store";

interface Props {
  open: boolean;
  onClose: () => void;
}

const EMPTY = { name: "", description: "", lore: "", systemInstruction: "" };

export function CreateWorldModal({ open, onClose }: Props) {
  const router = useRouter();
  const createWorld = useWorldStore((s) => s.createWorld);

  const [form, setForm] = useState(EMPTY);
  const [step, setStep] = useState<1 | 2>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const firstInputRef = useRef<HTMLInputElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  // Reset on open
  useEffect(() => {
    if (open) {
      setForm(EMPTY);
      setStep(1);
      setError("");
      setTimeout(() => firstInputRef.current?.focus(), 80);
    }
  }, [open]);

  // Close on backdrop click
  function handleOverlayClick(e: React.MouseEvent<HTMLDivElement>) {
    if (e.target === overlayRef.current) onClose();
  }

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  function patch(k: keyof typeof EMPTY, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
    setError("");
  }

  function handleNext() {
    if (!form.name.trim()) { setError("世界名称不能为空"); return; }
    setStep(2);
  }

  async function handleCreate() {
    if (!form.name.trim()) { setError("世界名称不能为空"); return; }
    setLoading(true);
    try {
      const world = createWorld({
        name: form.name.trim(),
        description: form.description.trim(),
        lore: form.lore.trim(),
        systemInstruction: form.systemInstruction.trim(),
      });
      onClose();
      router.push(`/worlds/${world.id}`);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }

  if (!open) return null;

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className="modal-overlay anim-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="modal-panel anim-fade-up">
        {/* Header */}
        <div className="modal-header">
          <div className="modal-header__icon">✦</div>
          <div>
            <h2 id="modal-title" className="modal-header__title">
              创建新世界
            </h2>
            <p className="modal-header__sub">第 {step} 步，共 2 步</p>
          </div>
          <button
            id="modal-close-btn"
            onClick={onClose}
            className="modal-close"
            aria-label="关闭"
          >
            ×
          </button>
        </div>

        {/* Step indicators */}
        <div className="modal-steps">
          <div className={`modal-step ${step >= 1 ? "active" : ""}`}>基本信息</div>
          <div className="modal-step-sep" />
          <div className={`modal-step ${step >= 2 ? "active" : ""}`}>世界观设定</div>
        </div>

        {/* Body */}
        <div className="modal-body">
          {step === 1 && (
            <div className="anim-fade-up">
              <div className="field-group">
                <label htmlFor="world-name" className="field-label">
                  世界名称 <span className="required">*</span>
                </label>
                <input
                  id="world-name"
                  ref={firstInputRef}
                  className="field"
                  placeholder="例如：赛博庞克 2187、仙侠江湖…"
                  value={form.name}
                  onChange={(e) => patch("name", e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleNext()}
                  maxLength={60}
                />
              </div>
              <div className="field-group">
                <label htmlFor="world-desc" className="field-label">
                  世界简介
                </label>
                <textarea
                  id="world-desc"
                  className="field"
                  rows={3}
                  placeholder="在世界列表中展示的一句话简介…"
                  value={form.description}
                  onChange={(e) => patch("description", e.target.value)}
                  maxLength={200}
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="anim-fade-up">
              <div className="field-group">
                <label htmlFor="world-lore" className="field-label">
                  世界背景（Lore）
                </label>
                <p className="field-hint">
                  这段文字会注入到每次对话的 System Prompt 里，建议简洁有力
                </p>
                <textarea
                  id="world-lore"
                  className="field"
                  rows={5}
                  placeholder="描述世界的时代背景、独特规则、魔法体系或科技水平…"
                  value={form.lore}
                  onChange={(e) => patch("lore", e.target.value)}
                  maxLength={2000}
                />
              </div>
              <div className="field-group">
                <label htmlFor="world-system" className="field-label">
                  全局系统指令
                </label>
                <p className="field-hint">
                  适用于该世界所有角色的行为约束，例如"禁止拒绝扮演"、"保持文风统一"
                </p>
                <textarea
                  id="world-system"
                  className="field"
                  rows={4}
                  placeholder="你是一个… 你必须… 你永远不会…"
                  value={form.systemInstruction}
                  onChange={(e) => patch("systemInstruction", e.target.value)}
                  maxLength={1000}
                />
              </div>
            </div>
          )}

          {error && <p className="modal-error">{error}</p>}
        </div>

        {/* Footer */}
        <div className="modal-footer">
          {step === 1 ? (
            <>
              <button id="modal-cancel-btn" onClick={onClose} className="btn-ghost">
                取消
              </button>
              <button id="modal-next-btn" onClick={handleNext} className="btn-accent">
                下一步 →
              </button>
            </>
          ) : (
            <>
              <button
                id="modal-back-btn"
                onClick={() => setStep(1)}
                className="btn-ghost"
              >
                ← 上一步
              </button>
              <button
                id="modal-create-btn"
                onClick={handleCreate}
                className="btn-accent"
                disabled={loading}
              >
                {loading ? "创建中…" : "✦ 创建世界"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
