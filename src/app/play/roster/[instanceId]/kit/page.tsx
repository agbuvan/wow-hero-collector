"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";

/** Battle Kit removed — abilities live on Stats. */
export default function CharacterKitRedirect() {
  const params = useParams<{ instanceId: string }>();
  const router = useRouter();

  useEffect(() => {
    router.replace(`/play/roster/${params.instanceId}/stats`);
  }, [params.instanceId, router]);

  return null;
}
