"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/*
 * Pausa las animaciones CSS de las secciones que no están en pantalla
 * (atributo data-offscreen; la regla está en globals.css). Las animaciones
 * que se repiten sin fin siguen costando aunque nadie las vea; al volver la
 * sección a la vista continúan donde quedaron.
 */
export default function OffscreenPause() {
  const pathname = usePathname();

  useEffect(() => {
    const targets = Array.from(
      document.querySelectorAll<HTMLElement>("main section, footer")
    );
    if (!targets.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const element = entry.target as HTMLElement;
          if (entry.isIntersecting) element.removeAttribute("data-offscreen");
          else element.setAttribute("data-offscreen", "");
        }
      },
      /* Margen para que arranquen un poco antes de entrar. */
      { rootMargin: "200px 0px" }
    );
    targets.forEach((element) => observer.observe(element));

    return () => {
      observer.disconnect();
      targets.forEach((element) => element.removeAttribute("data-offscreen"));
    };
  }, [pathname]);

  return null;
}
