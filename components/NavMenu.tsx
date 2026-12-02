"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import type { MenuConfig } from "./navMenus";
import { scrollToElement } from "@/lib/scroll-to";

/*
 * Opción del header con submenú. El texto lleva a la sección del inicio;
 * la flecha (o pasar el ratón) abre el panel con la página y sus partes.
 */
export default function NavMenu({ menu }: { menu: MenuConfig }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | null>(null);
  const finePointer = useRef(false);
  const hoverOpenedAt = useRef(0);
  const panelId = `menu-${menu.id}`;

  useEffect(() => {
    finePointer.current = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    return () => {
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const cancelClose = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };

  const onEnter = () => {
    if (!finePointer.current) return;
    cancelClose();
    if (!open) hoverOpenedAt.current = performance.now();
    setOpen(true);
  };

  const onLeave = () => {
    if (!finePointer.current) return;
    cancelClose();
    closeTimer.current = window.setTimeout(() => setOpen(false), 160);
  };

  const close = () => setOpen(false);

  return (
    <div
      className={`svc-menu${open ? " is-open" : ""}`}
      ref={rootRef}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      onBlur={(event) => {
        if (!rootRef.current?.contains(event.relatedTarget as Node)) close();
      }}
    >
      <Link
        href={menu.href}
        className={`header-nav-link svc-menu-link${
          pathname === menu.page ? " is-current" : ""
        }`}
        onClick={close}
      >
        {menu.label}
      </Link>
      <button
        ref={buttonRef}
        type="button"
        className="svc-menu-trigger"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`Ver opciones de ${menu.label}`}
        onClick={() => {
          /* Si el menú acaba de abrirse al pasar el ratón, el clic no lo cierra. */
          if (performance.now() - hoverOpenedAt.current < 600) return;
          setOpen((value) => !value);
        }}
      >
        <ChevronDown size={14} strokeWidth={2} aria-hidden="true" />
      </button>

      <div className="svc-menu-panel" id={panelId} inert={!open}>
        <Link href={menu.page} className="svc-menu-feature" onClick={close}>
          <span className="svc-menu-feature-art" aria-hidden="true">
            {menu.feature.icons.map((Icon, index) => (
              <span key={index} style={{ "--i": index } as CSSProperties}>
                <Icon size={16} strokeWidth={1.8} />
              </span>
            ))}
          </span>
          <span className="svc-menu-feature-title">{menu.feature.title}</span>
          {menu.feature.text ? (
            <span className="svc-menu-feature-text">{menu.feature.text}</span>
          ) : null}
          <span className="svc-menu-feature-link">
            {menu.feature.action}
            <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
          </span>
        </Link>

        <div className="svc-menu-list">
          {menu.groups.map((group) => (
            <div key={group.label} className="svc-menu-group">
              <p className="svc-menu-label">{group.label}</p>
              <ul>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="svc-menu-item"
                        onClick={(event) => {
                          close();
                          if (!item.href.startsWith(`${pathname}#`)) return;
                          /* En la misma página: cambiamos el hash nosotros y
                             avisamos para que se abra o se muestre el destino. */
                          event.preventDefault();
                          const hash = item.href.slice(pathname.length);
                          window.history.pushState(null, "", hash);
                          window.dispatchEvent(new HashChangeEvent("hashchange"));
                          const target = document.getElementById(hash.slice(1));
                          if (target) scrollToElement(target);
                        }}
                      >
                        <span className="svc-menu-icon" aria-hidden="true">
                          <Icon size={18} strokeWidth={1.8} />
                        </span>
                        <span>
                          <span className="svc-menu-item-title">
                            {item.title}
                          </span>
                          {item.text ? (
                            <span className="svc-menu-item-text">
                              {item.text}
                            </span>
                          ) : null}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
