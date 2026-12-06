"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useMe } from "./api";

/** Вошедшего человека с главной сразу ведём к его группам. */
export function HomeRedirect() {
  const router = useRouter();
  const me = useMe({ allowAnonymous: true });

  useEffect(() => {
    if (me.data) router.replace("/groups");
  }, [me.data, router]);

  return null;
}
