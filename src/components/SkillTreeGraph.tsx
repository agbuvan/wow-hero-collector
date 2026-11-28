"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  canUnlockNode,
  describeNodeEffect,
  nodeKindLabel,
  nodeRank,
  treeEdges,
  treeRowCount,
} from "@/game/skillTree";
import type {
  OwnedHero,
  SkillTreeDef,
  SkillTreeNodeDef,
  SkillTreeNodeKind,
} from "@/game/types";

const COLS = 4;
const CELL_W = 118;
const CELL_H = 138;
const PAD_X = 28;
const PAD_Y = 36;
const NODE_R = 26;

function cellCenter(node: SkillTreeNodeDef) {
  return {
    cx: PAD_X + node.col * CELL_W + CELL_W / 2,
    cy: PAD_Y + node.row * CELL_H + 34,
  };
}

/** Classic talent-tree elbow connectors; clear the name label under each node. */
function edgePath(
  a: { cx: number; cy: number },
  b: { cx: number; cy: number },
): string {
  const y1 = a.cy + NODE_R + 40; // past name + rank under the parent
  const y2 = b.cy - NODE_R - 6;
  const mid = (y1 + y2) / 2;
  if (Math.abs(a.cx - b.cx) < 1) {
    return `M ${a.cx} ${y1} L ${b.cx} ${y2}`;
  }
  return `M ${a.cx} ${y1} L ${a.cx} ${mid} L ${b.cx} ${mid} L ${b.cx} ${y2}`;
}

function KindIcon({
  kind,
  size = 22,
}: {
  kind: SkillTreeNodeKind;
  size?: number;
}) {
  const s = size;
  const stroke = "currentColor";
  switch (kind) {
    case "ability":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden>
          <path
            d="M12 2 L14.5 9.5 L22 10 L16 15 L18 22 L12 18 L6 22 L8 15 L2 10 L9.5 9.5 Z"
            fill={stroke}
            stroke="none"
          />
        </svg>
      );
    case "stat":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden>
          <path
            d="M4 18 V12 H8 V18 Z M10 18 V6 H14 V18 Z M16 18 V9 H20 V18 Z"
            fill={stroke}
          />
        </svg>
      );
    case "enhance":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden>
          <path
            d="M13 2 L4 14 H11 L10 22 L20 10 H13 Z"
            fill={stroke}
          />
        </svg>
      );
    case "mutate":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden>
          <circle cx="8" cy="12" r="4.5" fill="none" stroke={stroke} strokeWidth="2.4" />
          <circle cx="16" cy="12" r="4.5" fill="none" stroke={stroke} strokeWidth="2.4" />
        </svg>
      );
  }
}

function RankPips({ rank, maxRank }: { rank: number; maxRank: number }) {
  if (maxRank <= 1) return null;
  const shown = Math.min(maxRank, 5);
  return (
    <div className="st-rank-pips" aria-label={`Rank ${rank} of ${maxRank}`}>
      {Array.from({ length: shown }, (_, i) => (
        <span
          key={i}
          className={`st-rank-pip${i < rank ? " filled" : ""}`}
        />
      ))}
    </div>
  );
}

export function SkillTreeGraph({
  tree,
  hero,
  onUnlock,
}: {
  tree: SkillTreeDef;
  hero: OwnedHero;
  onUnlock: (nodeId: string) => void;
}) {
  const uid = useId().replace(/:/g, "");
  const rows = treeRowCount(tree);
  const W = PAD_X * 2 + COLS * CELL_W;
  const H = PAD_Y * 2 + rows * CELL_H;
  const edges = treeEdges(tree);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [burstId, setBurstId] = useState<string | null>(null);
  const [sheetMode, setSheetMode] = useState(false);
  const [mounted, setMounted] = useState(false);
  const detailsRef = useRef<HTMLElement | null>(null);
  const ignoreScrollClose = useRef(false);

  // Details open only after an explicit node select — no default preview.
  const focusNode = selectedId
    ? (tree.nodes.find((n) => n.id === selectedId) ?? null)
    : null;

  useEffect(() => {
    setMounted(true);
    const mq = window.matchMedia("(max-width: 860px)");
    const sync = () => setSheetMode(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (selectedId && !tree.nodes.some((n) => n.id === selectedId)) {
      setSelectedId(null);
    }
  }, [tree.nodes, selectedId]);

  function selectNode(nodeId: string) {
    setSelectedId(nodeId);
    if (!sheetMode) {
      ignoreScrollClose.current = true;
      window.requestAnimationFrame(() => {
        detailsRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        });
        window.setTimeout(() => {
          ignoreScrollClose.current = false;
        }, 450);
      });
    }
  }

  function closeDetails() {
    setSelectedId(null);
  }

  function onTreeScroll() {
    if (ignoreScrollClose.current) return;
    if (selectedId) closeDetails();
  }

  function learnNode(nodeId: string) {
    selectNode(nodeId);
    setBurstId(nodeId);
    onUnlock(nodeId);
    window.setTimeout(() => {
      setBurstId((id) => (id === nodeId ? null : id));
    }, 520);
  }

  return (
    <div
      className={`st-layout${selectedId ? " has-selection" : ""}`}
    >
      <div className="skill-graph-wrap forever">
        <div className="skill-graph-columns" aria-hidden>
          {tree.columns.map((c) => (
            <span key={c}>{c}</span>
          ))}
        </div>
        <div className="skill-graph-scroll" onScroll={onTreeScroll}>
          <svg
            className="skill-graph classic"
            viewBox={`0 0 ${W} ${H}`}
            width={W}
            height={H}
            role="img"
            aria-label={`${tree.title} forever talent tree`}
          >
            <defs>
              <linearGradient id={`${uid}-edge-lit`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(212,168,75,0.95)" />
                <stop offset="100%" stopColor="rgba(122,212,198,0.75)" />
              </linearGradient>
              <filter id={`${uid}-glow`} x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="1.6" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {edges.map(({ from, to }) => {
              const a = cellCenter(from);
              const b = cellCenter(to);
              const lit =
                nodeRank(hero, from.id) > 0 && nodeRank(hero, to.id) > 0;
              const partial =
                nodeRank(hero, from.id) > 0 && nodeRank(hero, to.id) === 0;
              return (
                <path
                  key={`${from.id}-${to.id}`}
                  d={edgePath(a, b)}
                  fill="none"
                  stroke={
                    lit
                      ? `url(#${uid}-edge-lit)`
                      : partial
                        ? "rgba(212,168,75,0.65)"
                        : "rgba(244,239,230,0.22)"
                  }
                  strokeWidth={lit ? 3 : partial ? 2.25 : 2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              );
            })}

            {tree.nodes.map((node) => {
              const { cx, cy } = cellCenter(node);
              const rank = nodeRank(hero, node.id);
              const unlocked = rank > 0;
              const check = canUnlockNode(hero, node.id);
              const selected = selectedId === node.id;
              const label =
                node.name.length > 16
                  ? `${node.name.slice(0, 15)}…`
                  : node.name;

              return (
                <g
                  key={node.id}
                  className={[
                    "st-node",
                    `kind-${node.kind}`,
                    unlocked ? "unlocked" : "",
                    check.ok ? "available" : "",
                    selected ? "selected" : "",
                    burstId === node.id ? "burst" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  transform={`translate(${cx}, ${cy})`}
                  onClick={() => selectNode(node.id)}
                  style={{ cursor: "pointer" }}
                >
                  {burstId === node.id && (
                    <circle
                      r={NODE_R}
                      className="st-node-burst-ring"
                      fill="none"
                    />
                  )}
                  {/* Rank ring track */}
                  <circle
                    r={NODE_R + 4}
                    className="st-node-ring-track"
                    fill="none"
                  />
                  {node.maxRank > 1 && (
                    <circle
                      r={NODE_R + 4}
                      className="st-node-ring-fill"
                      fill="none"
                      strokeDasharray={`${
                        (Math.min(rank, node.maxRank) / node.maxRank) *
                        2 *
                        Math.PI *
                        (NODE_R + 4)
                      } ${2 * Math.PI * (NODE_R + 4)}`}
                      transform="rotate(-90)"
                      style={{
                        transition: "stroke-dasharray 0.35s ease",
                      }}
                    />
                  )}
                  <circle
                    r={NODE_R}
                    className="st-node-disc"
                    filter={
                      check.ok || unlocked
                        ? `url(#${uid}-glow)`
                        : undefined
                    }
                  />
                  <foreignObject
                    x={-14}
                    y={-14}
                    width={28}
                    height={28}
                    className="st-node-icon-fo"
                  >
                    <div className="st-node-icon">
                      <KindIcon kind={node.kind} />
                    </div>
                  </foreignObject>
                  {check.ok && rank < node.maxRank && (
                    <circle
                      cx={NODE_R - 4}
                      cy={-NODE_R + 6}
                      r={9}
                      className="st-cost-badge"
                    />
                  )}
                  {check.ok && rank < node.maxRank && (
                    <text
                      x={NODE_R - 4}
                      y={-NODE_R + 10}
                      textAnchor="middle"
                      className="st-cost-text"
                    >
                      {node.cost}
                    </text>
                  )}
                  <foreignObject
                    x={-52}
                    y={NODE_R + 8}
                    width={104}
                    height={40}
                  >
                    <div className="st-node-label">
                      <span className="st-node-name">{label}</span>
                      {node.maxRank > 1 && (
                        <span className="st-node-rank">
                          {rank}/{node.maxRank}
                        </span>
                      )}
                    </div>
                  </foreignObject>
                  <title>
                    {node.name} — {nodeKindLabel(node.kind)}
                  </title>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {focusNode &&
        (() => {
          const rank = nodeRank(hero, focusNode.id);
          const check = canUnlockNode(hero, focusNode.id);
          const details = (
            <aside
              ref={detailsRef}
              className={[
                "st-details",
                "is-selected",
                sheetMode ? "st-details-sheet" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              aria-live="polite"
            >
              {sheetMode && (
                <button
                  type="button"
                  className="st-details-close"
                  aria-label="Close details"
                  onClick={closeDetails}
                >
                  Close
                </button>
              )}
              <div key={selectedId} className="st-details-swap">
                <div className="st-details-head">
                  <div className={`st-details-icon kind-${focusNode.kind}`}>
                    <KindIcon kind={focusNode.kind} size={28} />
                  </div>
                  <div className="st-details-titles">
                    <p className="eyebrow">{nodeKindLabel(focusNode.kind)}</p>
                    <h3>{focusNode.name}</h3>
                    <RankPips
                      rank={rank}
                      maxRank={focusNode.maxRank}
                    />
                  </div>
                </div>

                <div className="st-details-block">
                  <p className="st-details-label">Effect</p>
                  <p className="st-details-tech">
                    {describeNodeEffect(
                      focusNode,
                      Math.max(1, rank || 1),
                    )}
                  </p>
                </div>

                <div className="st-details-meta">
                  <span>
                    Cost <strong>{focusNode.cost}</strong>
                  </span>
                  <span>
                    Rank{" "}
                    <strong>
                      {rank}/{focusNode.maxRank}
                    </strong>
                  </span>
                  {(focusNode.pointsRequired ?? 0) > 0 && (
                    <span>
                      Requires <strong>{focusNode.pointsRequired}</strong> spent
                    </span>
                  )}
                </div>
              </div>

              {rank >= focusNode.maxRank ? (
                <p className="st-details-status">Max rank learned</p>
              ) : (
                <button
                  type="button"
                  className="lof-btn st-details-learn"
                  disabled={!check.ok}
                  title={check.ok ? undefined : check.reason}
                  onClick={() => learnNode(focusNode.id)}
                >
                  {check.ok
                    ? rank > 0
                      ? `Rank up · ${focusNode.cost} pt`
                      : `Learn · ${focusNode.cost} pt`
                    : check.reason ?? "Locked"}
                </button>
              )}
            </aside>
          );

          if (sheetMode && mounted) {
            return createPortal(details, document.body);
          }
          return details;
        })()}
    </div>
  );
}
