"use client";

import {
  canUnlockNode,
  describeNodeEffect,
  isNodeUnlocked,
  nodeKindLabel,
  treeEdges,
} from "@/game/skillTree";
import type { OwnedHero, SkillTreeDef, SkillTreeNodeDef } from "@/game/types";

const W = 1000;
const H = 720;
const NODE_W = 168;
const NODE_H = 92;

function nodeCenter(node: SkillTreeNodeDef) {
  return {
    cx: (node.x / 100) * W,
    cy: (node.y / 100) * H,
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
  const edges = treeEdges(tree);

  return (
    <div className="skill-graph-wrap">
      <div className="skill-graph-branches" aria-hidden>
        <span>{tree.branches.left}</span>
        <span>{tree.branches.right}</span>
      </div>
      <svg
        className="skill-graph"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`${tree.title} skill tree`}
      >
        <defs>
          <linearGradient id="edge-lit" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(212,168,75,0.75)" />
            <stop offset="100%" stopColor="rgba(122,212,198,0.55)" />
          </linearGradient>
        </defs>

        {edges.map(({ from, to }) => {
          const a = nodeCenter(from);
          const b = nodeCenter(to);
          const lit =
            isNodeUnlocked(hero, from.id) && isNodeUnlocked(hero, to.id);
          const partial =
            isNodeUnlocked(hero, from.id) && !isNodeUnlocked(hero, to.id);
          const midY = (a.cy + b.cy) / 2;
          return (
            <path
              key={`${from.id}-${to.id}`}
              d={`M ${a.cx} ${a.cy + NODE_H / 2} C ${a.cx} ${midY}, ${b.cx} ${midY}, ${b.cx} ${b.cy - NODE_H / 2}`}
              fill="none"
              stroke={
                lit
                  ? "url(#edge-lit)"
                  : partial
                    ? "rgba(212,168,75,0.45)"
                    : "rgba(244,239,230,0.14)"
              }
              strokeWidth={lit ? 3.5 : 2}
              strokeDasharray={lit || partial ? undefined : "6 6"}
            />
          );
        })}

        {tree.nodes.map((node) => {
          const { cx, cy } = nodeCenter(node);
          const unlocked = isNodeUnlocked(hero, node.id);
          const check = canUnlockNode(hero, node.id);
          const x = cx - NODE_W / 2;
          const y = cy - NODE_H / 2;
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
                width={NODE_W}
                height={NODE_H}
                rx={4}
                className="skill-graph-node-bg"
              />
              <text x={10} y={18} className="skill-graph-kind">
                {nodeKindLabel(node.kind)} · {node.cost}pt
              </text>
              <text x={10} y={38} className="skill-graph-name">
                {node.name.length > 18
                  ? `${node.name.slice(0, 17)}…`
                  : node.name}
              </text>
              <foreignObject x={8} y={44} width={NODE_W - 16} height={40}>
                <div className="skill-graph-blurb">{node.blurb}</div>
              </foreignObject>
              {!unlocked && (
                <foreignObject
                  x={8}
                  y={NODE_H - 28}
                  width={NODE_W - 16}
                  height={24}
                >
                  <button
                    type="button"
                    className="skill-graph-btn"
                    disabled={!check.ok}
                    title={
                      check.ok
                        ? describeNodeEffect(node)
                        : "reason" in check
                          ? check.reason
                          : ""
                    }
                    onClick={() => onUnlock(node.id)}
                  >
                    {check.ok ? "Unlock" : check.reason}
                  </button>
                </foreignObject>
              )}
              {unlocked && (
                <text x={10} y={NODE_H - 10} className="skill-graph-unlocked">
                  Unlocked
                </text>
              )}
              <title>{describeNodeEffect(node)}</title>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
