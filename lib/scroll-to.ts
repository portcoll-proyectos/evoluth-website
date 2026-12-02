import { getLenis } from "./lenis";

/* Desplaza hasta un elemento dejando libre el espacio del header fijo. */
export function scrollToElement(element: Element, offset = -96) {
  const lenis = getLenis();
  if (lenis) {
    lenis.scrollTo(element as HTMLElement, { offset, duration: 1.1 });
    return;
  }
  const top = element.getBoundingClientRect().top + window.scrollY + offset;
  window.scrollTo({ top, behavior: "smooth" });
}
