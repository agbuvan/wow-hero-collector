"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { useCharacter } from "@/components/character/useCharacter";
import { SkillTreeGraph } from "@/components/SkillTreeGraph";

export default function CharacterTreePage() {
  const params = useParams<{ instanceId: string }>();
  const {
    hero,
    tree,
    unlockNode,
    pointsLeft,
    pointsSpent,
    pointsTotal,
  } = useCharacter(params.instanceId);
  const [msg, setMsg] = useState<string | null>(null);

  if (!hero) return null;

  if (!tree) {
    return (
      <section className="char-page panel">
        <p className="eyebrow">Progression</p>
        <h2 className="page-title">Skill tree</h2>
        <p className="muted">No forever tree is defined for this champion.</p>
      </section>
    );
  }

  function flash(text: string) {
    setMsg(text);
    window.setTimeout(() => setMsg(null), 2400);
  }

  return (
    <section className="char-page char-tree-page">
      <div className="char-tree-page-head">
        <div>
          <p className="eyebrow">Forever talent tree</p>
          <h2 className="page-title">{tree.title}</h2>
          <p className="page-lead">
            Classic icon nodes — select one to see its effect. ~80 points by
            L80. One deep tree unique to this champion.
          </p>
        </div>
        <div className="skill-points-pill">
          <span className="eyebrow">Points</span>
          <strong>{pointsLeft} free</strong>
          <span className="muted">
            {pointsSpent} spent · {pointsTotal} total
          </span>
        </div>
      </div>

      <div className="char-tree-page-graph">
        <SkillTreeGraph
          tree={tree}
          hero={hero}
          onUnlock={(nodeId) => {
            const res = unlockNode(hero.instanceId, nodeId);
            if (res.error) flash(res.error);
            else {
              const node = tree.nodes.find((n) => n.id === nodeId);
              flash(`Unlocked ${node?.name ?? "node"}`);
            }
          }}
        />
      </div>

      {msg && <p className="idle-toast">{msg}</p>}
    </section>
  );
}
