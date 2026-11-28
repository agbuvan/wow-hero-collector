"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";

/** Character root → Stats page. */
export default function CharacterIndexPage() {
  const params = useParams<{ instanceId: string }>();
  const router = useRouter();

  useEffect(() => {
    router.replace(`/play/roster/${params.instanceId}/stats`);
  }, [params.instanceId, router]);

  return (
    <p className="muted" style={{ margin: "1rem 0" }}>
      Opening character…
    </p>
  );
}
