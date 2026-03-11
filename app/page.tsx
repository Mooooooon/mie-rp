"use client";

import { useState } from "react";
import Link from "next/link";
import "./home.css";
import { useWorldStore } from "@/store";
import { WorldCard } from "@/components/WorldCard";
import { CreateWorldModal } from "@/components/CreateWorldModal";

export default function HomePage() {
  // ⚠️ Select the stable Record reference; derive outside the selector to
  // avoid returning a new array on every render (causes infinite loop).
  const worldsMap = useWorldStore((s) => s.worlds);
  const [modalOpen, setModalOpen] = useState(false);

  const sorted = Object.values(worldsMap).sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  return (
    <div className="home-root">
      {/* ── Ambient Background ── */}
      <div className="home-bg">
        <div className="home-bg__orb home-bg__orb--1" />
        <div className="home-bg__orb home-bg__orb--2" />
        <div className="home-bg__orb home-bg__orb--3" />
      </div>

      {/* ── Header ── */}
      <header className="home-header anim-fade-in">
        <div className="home-header__logo">
          <span className="home-header__logo-icon anim-float">✦</span>
          <span className="home-header__logo-text">World-Verse</span>
        </div>
        <nav className="home-header__nav">
          <Link href="/settings" id="settings-btn" className="btn-ghost" style={{ fontSize: "0.85rem", padding: "0.4rem 1rem" }}>
            ⚙ 设置
          </Link>
        </nav>
      </header>

      {/* ── Hero ── */}
      <section className="home-hero">
        <h1 className="home-hero__title anim-fade-up">
          选择你的<br />
          <span className="gradient-text">平行世界</span>
        </h1>
        <p className="home-hero__sub anim-fade-up delay-1">
          每一个世界都有独立的角色、场景与故事。<br />
          沉浸其中，与 AI 共同书写专属于你的传奇。
        </p>

        <button
          id="create-world-btn"
          onClick={() => setModalOpen(true)}
          className="btn-accent home-hero__cta anim-fade-up delay-2"
        >
          <span style={{ fontSize: "1.1em" }}>✦</span>
          创建新世界
        </button>
      </section>

      {/* ── World Grid ── */}
      <main className="home-main">
        {sorted.length === 0 ? (
          <EmptyState onCreateClick={() => setModalOpen(true)} />
        ) : (
          <>
            <div className="home-section-header anim-fade-up delay-2">
              <h2 className="home-section-title">我的世界</h2>
              <span className="home-section-count">{sorted.length} 个世界</span>
            </div>
            <div className="world-grid">
              {sorted.map((world, i) => (
                <WorldCard key={world.id} world={world} animDelay={i * 60} />
              ))}
              {/* Add World card */}
              <button
                id="add-world-card-btn"
                onClick={() => setModalOpen(true)}
                className="world-add-card anim-fade-up"
                style={{ animationDelay: `${sorted.length * 60}ms` }}
              >
                <span className="world-add-card__icon">+</span>
                <span className="world-add-card__label">创建新世界</span>
              </button>
            </div>
          </>
        )}
      </main>

      {/* ── Modal ── */}
      <CreateWorldModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}

// ---- Empty State ----
function EmptyState({ onCreateClick }: { onCreateClick: () => void }) {
  return (
    <div className="empty-state anim-fade-up delay-2">
      <div className="empty-state__orb anim-pulse-glow">✦</div>
      <h2 className="empty-state__title">还没有任何世界</h2>
      <p className="empty-state__desc">
        从零开始构建你的第一个世界吧。<br />
        设定背景、创造角色、开启冒险。
      </p>
      <button
        id="empty-create-btn"
        onClick={onCreateClick}
        className="btn-accent"
        style={{ fontSize: "1rem", padding: "0.75rem 2rem" }}
      >
        ✦ 创建我的第一个世界
      </button>
    </div>
  );
}
