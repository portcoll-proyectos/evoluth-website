"use client";

import { useEffect } from "react";

/*
 * Llama a `onMatch` con el resto del hash cuando la URL termina en
 * #<prefijo><valor>, al cargar la página y cada vez que el hash cambia.
 */
export function useHashTarget(prefix: string, onMatch: (value: string) => void) {
  useEffect(() => {
    const check = () => {
      const hash = decodeURIComponent(window.location.hash.slice(1));
      if (hash.startsWith(prefix)) onMatch(hash.slice(prefix.length));
    };
    check();
    window.addEventListener("hashchange", check);
    return () => window.removeEventListener("hashchange", check);
  }, [prefix, onMatch]);
}
