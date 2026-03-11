"use client";

import Link from "next/link";
import { useThemeStore } from "@/store";
import { PersonaManager } from "@/components/settings/PersonaManager";

export default function SettingsPage() {
  const { theme, setTheme } = useThemeStore();

  return (
    <div className="settings-page" style={{ minHeight: "100dvh", padding: "2rem 1.5rem" }}>
      <header style={{ marginBottom: "2rem" }}>
        <Link href="/" className="btn-ghost" style={{ display: "inline-block", marginBottom: "1.5rem" }}>
          ← 返回系统
        </Link>
        <h1 className="gradient-text" style={{ fontSize: "2rem", fontWeight: 800 }}>系统设置</h1>
      </header>

      <main style={{ maxWidth: "600px" }}>
        <section className="glass" style={{ padding: "1.5rem", borderRadius: "1rem" }}>
          <h2 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: "1.25rem" }}>主题外观</h2>
          
          <div style={{ display: "flex", gap: "1rem" }}>
            <button
              onClick={() => setTheme("dark")}
              className={`theme-option ${theme === "dark" ? "active" : ""}`}
            >
              <div className="theme-preview dark-preview">
                <div className="preview-nav" />
                <div className="preview-body" />
              </div>
              <span>深色模式</span>
            </button>

            <button
              onClick={() => setTheme("light")}
              className={`theme-option ${theme === "light" ? "active" : ""}`}
            >
              <div className="theme-preview light-preview">
                <div className="preview-nav" />
                <div className="preview-body" />
              </div>
              <span>浅色模式</span>
            </button>
          </div>
        </section>

        <PersonaManager />
      </main>

      <style jsx>{`
        .theme-option {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.75rem;
          padding: 1rem;
          background: transparent;
          border: 2px solid var(--border-subtle);
          border-radius: 0.75rem;
          color: var(--text-secondary);
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .theme-option:hover {
          border-color: var(--border-accent);
          color: var(--text-primary);
        }
        .theme-option.active {
          border-color: var(--accent-1);
          color: var(--accent-1);
          background: rgba(168, 85, 247, 0.05);
        }

        .theme-preview {
          width: 100%;
          height: 80px;
          border-radius: 6px;
          border: 1px solid rgba(0,0,0,0.1);
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }
        .preview-nav { height: 20px; border-bottom: 1px solid rgba(0,0,0,0.1); }
        .preview-body { flex: 1; padding: 10px; }

        .dark-preview { background: #0d0d14; border-color: rgba(255,255,255,0.1); }
        .dark-preview .preview-nav { background: #1a1a2e; border-color: rgba(255,255,255,0.1); }
        
        .light-preview { background: #f9fafb; }
        .light-preview .preview-nav { background: #ffffff; }

        .theme-option span { font-size: 0.9rem; font-weight: 500; }
      `}</style>
    </div>
  );
}
