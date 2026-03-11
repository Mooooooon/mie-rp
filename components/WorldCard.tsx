"use client";

import Link from "next/link";
import type { World } from "@/types";
import { useWorldStore } from "@/store";

// ---- Helpers ----
function worldInitials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

// Deterministic gradient per world id
const GRADIENTS = [
  "linear-gradient(135deg,#a855f7,#6366f1)",
  "linear-gradient(135deg,#ec4899,#a855f7)",
  "linear-gradient(135deg,#06b6d4,#6366f1)",
  "linear-gradient(135deg,#f59e0b,#ec4899)",
  "linear-gradient(135deg,#10b981,#06b6d4)",
  "linear-gradient(135deg,#f97316,#ef4444)",
];
function pickGradient(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = id.charCodeAt(i) + ((hash << 5) - hash);
  return GRADIENTS[Math.abs(hash) % GRADIENTS.length];
}

// ---- Component ----
interface WorldCardProps {
  world: World;
  animDelay?: number;
}

export function WorldCard({ world, animDelay = 0 }: WorldCardProps) {
  const deleteWorld = useWorldStore((s) => s.deleteWorld);

  const gradient = pickGradient(world.id);
  const initials = worldInitials(world.name);

  function handleDelete(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (confirm(`确定要删除世界「${world.name}」吗？\n此操作不可撤销。`)) {
      deleteWorld(world.id);
    }
  }

  return (
    <Link
      href={`/worlds/${world.id}`}
      id={`world-card-${world.id}`}
      className="world-card anim-fade-up"
      style={{ animationDelay: `${animDelay}ms` }}
    >
      {/* Cover / gradient banner */}
      <div className="world-card__banner" style={{ background: gradient }}>
        {world.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={world.coverImage}
            alt={world.name}
            className="world-card__cover-img"
          />
        ) : (
          <span className="world-card__initials">{initials}</span>
        )}

        {/* Delete button */}
        <button
          id={`delete-world-${world.id}`}
          onClick={handleDelete}
          className="world-card__delete"
          title="删除世界"
          aria-label="删除世界"
        >
          <TrashIcon />
        </button>
      </div>

      {/* Info */}
      <div className="world-card__body">
        <h3 className="world-card__name">{world.name}</h3>
        <p className="world-card__desc">
          {world.description || "暂无简介"}
        </p>

        <div className="world-card__meta">
          <span className="world-card__badge">
            {new Date(world.updatedAt).toLocaleDateString("zh-CN", {
              month: "short",
              day: "numeric",
            })}
          </span>
          <span className="world-card__enter">进入世界 →</span>
        </div>
      </div>

      {/* Hover glow overlay */}
      <div className="world-card__glow" style={{ background: gradient }} />
    </Link>
  );
}

// ---- Trash Icon ----
function TrashIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4h6v2" />
    </svg>
  );
}
