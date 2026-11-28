"use client";

import { use } from "react";
import { BattleView } from "@/components/BattleView";

export default function BattlePage({
  params,
}: {
  params: Promise<{ stageId: string }>;
}) {
  const { stageId } = use(params);
  return <BattleView stageId={stageId} />;
}
