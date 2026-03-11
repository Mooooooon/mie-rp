"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useWorldStore } from "@/store";
import Link from "next/link";

// Components
import { WorldSettings } from "@/components/dashboard/WorldSettings";
import { CharacterManager } from "@/components/dashboard/CharacterManager";
import { SceneManager } from "@/components/dashboard/SceneManager";
import { PlayModal } from "@/components/dashboard/PlayModal";

// Styles
import "./world.css";

type TabKey = "info" | "characters" | "scenes";

export default function WorldDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  
  const world = useWorldStore((s) => s.worlds[params.id]);
  const [activeTab, setActiveTab] = useState<TabKey>("info");
  const [showPlayModal, setShowPlayModal] = useState(false);

  if (!world) {
    return (
      <div className="world-not-found">
        <p>世界不存在或已被删除。</p>
        <Link href="/" className="btn-accent">← 返回主页</Link>
      </div>
    );
  }

  return (
    <div className="world-dashboard">
      <header className="dash-header">
        <div className="dash-header__top">
          <div className="dash-header__left">
            <button className="btn-ghost" onClick={() => router.push("/")} style={{ padding: "0.4rem 0.8rem" }}>
              ←
            </button>
            <h1 className="dash-title gradient-text">{world.name}</h1>
          </div>
          <button className="btn-accent" onClick={() => setShowPlayModal(true)} style={{ padding: "0.5rem 1rem", fontSize: "0.85rem" }}>
            进入扮演 →
          </button>
        </div>

        <div className="dash-tabs">
          <button
            className={`dash-tab ${activeTab === "info" ? "active" : ""}`}
            onClick={() => setActiveTab("info")}
          >
            世界设置
          </button>
          <button
            className={`dash-tab ${activeTab === "scenes" ? "active" : ""}`}
            onClick={() => setActiveTab("scenes")}
          >
            场景管理
          </button>
          <button
            className={`dash-tab ${activeTab === "characters" ? "active" : ""}`}
            onClick={() => setActiveTab("characters")}
          >
            角色管理
          </button>
        </div>
      </header>

      <main className="dash-main">
        {activeTab === "info" && <WorldSettings worldId={world.id} />}
        {activeTab === "scenes" && <SceneManager worldId={world.id} />}
        {activeTab === "characters" && <CharacterManager worldId={world.id} />}
      </main>

      {showPlayModal && <PlayModal worldId={world.id} onClose={() => setShowPlayModal(false)} />}
    </div>
  );
}
