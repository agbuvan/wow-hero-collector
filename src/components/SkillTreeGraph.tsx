"use client";

import {
  canUnlockNode,
  describeNodeEffect,
  nodeKindLabel,
  nodeRank,
  treeEdges,
  treeRowCount,
} from "@/game/skillTree";
import type { OwnedHero, SkillTreeDef, SkillTreeNodeDef } from "@/game/types";

const COLS = 4;
const CELL_W = 200;
const CELL_H = 110;
const PAD_X = 24;
const PAD_Y = 48;

function cellCenter(node: SkillTreeNodeDef) {
  return {
    cx: PAD_X + node.col * CELL_W + CELL_W / 2,
    cy: PAD_Y + node.row * CELL_H + CELL_H / 2,
  };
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
  const rows = treeRowCount(tree);
  const W = PAD_X * 2 + COLS * CELL_W;
  const H = PAD_Y * 2 + rows * CELL_H;
  const edges = treeEdges(tree);

  return (
    <div className="skill-graph-wrap forever">
      <div className="skill-graph-columns" aria-hidden>
        {tree.columns.map((c) => (
          <span key={c}>{c}</span>
        ))}
      </div>
      <div className="skill-graph-scroll">
        <svg
          className="skill-graph"
          viewBox={`0 0 ${W} ${H}`}
          width={W}
          height={H}
          role="img"
          aria-label={`${tree.title} forever talent tree`}
        >
          <defs>
            <linearGradient id="edge-lit" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(212,168,75,0.8)" />
              <stop offset="100%" stopColor="rgba(122,212,198,0.55)" />
            </linearGradient>
          </defs>

          {edges.map(({ from, to }) => {
            const a = cellCenter(from);
            const b = cellCenter(to);
            const lit =
              nodeRank(hero, from.id) > 0 && nodeRank(hero, to.id) > 0;
            const partial =
              nodeRank(hero, from.id) > 0 && nodeRank(hero, to.id) === 0;
            const midY = (a.cy + b.cy) / 2;
            return (
              <path
                key={`${from.id}-${to.id}`}
                d={`M ${a.cx} ${a.cy + 36} C ${a.cx} ${midY}, ${b.cx} ${midY}, ${b.cx} ${b.cy - 36}`}
                fill="none"
                stroke={
                  lit
                    ? "url(#edge-lit)"
                    : partial
                      ? "rgba(212,168,75,0.5)"
                      : "rgba(244,239,230,0.16)"
                }
                strokeWidth={lit ? 3 : 2}
                strokeDasharray={lit || partial ? undefined : "5 5"}
              />
            );
          })}

          {tree.nodes.map((node) => {
            const { cx, cy } = cellCenter(node);
            const rank = nodeRank(hero, node.id);
            const unlocked = rank > 0;
            const check = canUnlockNode(hero, node.id);
            const x = cx - 84;
            const y = cy - 42;
            return (
              <g
                key={node.id}
                className={[
                  "skill-graph-node",
                  `kind-${node.kind}`,
                  unlocked ? "unlocked" : "",
                  check.ok ? "available" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                transform={`translate(${x}, ${y})`}
              >
                <rect
                  width={168}
                  height={84}
                  rx={3}
                  className="skill-graph-node-bg"
                />
                <text x={8} y={14} className="skill-graph-kind">
                  {nodeKindLabel(node.kind)}
                  {node.maxRank > 1
                    ? ` · ${rank}/${node.maxRank}`
                    : unlocked
                      ? " · On"
                      : ""}
                </text>
                <text x={8} y={32} className="skill-graph-name">
                  {node.name.length > 18
                    ? `${node.name.slice(0, 17)}…`
                    : node.name}
                </text>
                <foreignObject x={6} y={36} width={156} height={24}>
                  <div className="skill-graph-blurb">{node.blurb}</div>
                </foreignObject>
                {rank < node.maxRank ? (
                  <foreignObject x={6} y={58} width={156} height={22}>
                    <button
                      type="button"
                      className="skill-graph-btn"
                      disabled={!check.ok}
                      title={
                        check.ok
                          ? describeNodeEffect(node, rank + 1)
                          : check.reason
                      }
                      onClick={() => onUnlock(node.id)}
                    >
                      {check.ok
                        ? rank > 0
                          ? `Rank up (${rank + 1}/${node.maxRank})`
                          : `Learn · ${node.cost}pt`
                        : check.reason}
                    </button>
                  </foreignObject>
                ) : (
                  <text x={8} y={74} className="skill-graph-unlocked">
                    Max rank
                  </text>
                )}
                <title>{describeNodeEffect(node, Math.max(1, rank))}</title>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
