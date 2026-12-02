import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import {
  ArrowUpRight,
  Building2,
  Check,
  CreditCard,
  Database,
  FileCheck2,
  Landmark,
  Server,
  ShieldCheck,
  Truck,
  UserRoundCheck,
  Cloud,
  Zap,
} from "lucide-react";
import { services } from "@/lib/content";

/* Mini interfaces ilustrativas para cada servicio (no muestran datos reales). */
const illustrations: Record<string, ReactNode> = {
  madurez: (
    <div className="hs-ill hs-ill-maturity">
      <div className="hs-panel">
        <p className="hs-panel-title">Diagnóstico de madurez</p>
        {[
          ["Estrategia", 0.62],
          ["Liderazgo", 0.48],
          ["Habilidades", 0.36],
          ["Gobierno", 0.55],
        ].map(([label, value], index) => (
          <div className="hs-meter" key={label as string}>
            <span>{label}</span>
            <span className="hs-meter-track">
              <span
                style={{ "--v": value, "--i": index } as CSSProperties}
              />
            </span>
          </div>
        ))}
      </div>
      <span className="hs-chip hs-chip-float">
        <Check size={14} strokeWidth={2.4} aria-hidden="true" />
        Hoja de ruta lista
      </span>
    </div>
  ),
  procesos: (
    <div className="hs-ill hs-ill-flow">
      <div className="hs-node">
        <FileCheck2 size={16} strokeWidth={1.8} aria-hidden="true" />
        Solicitud
      </div>
      <span className="hs-link" aria-hidden="true" />
      <div className="hs-node">
        <UserRoundCheck size={16} strokeWidth={1.8} aria-hidden="true" />
        Aprobación
      </div>
      <span className="hs-link" aria-hidden="true" />
      <div className="hs-node hs-node-strong">
        <Zap size={16} strokeWidth={1.8} aria-hidden="true" />
        Automático
        <span className="hs-chip hs-chip-small">
          <Check size={12} strokeWidth={2.6} aria-hidden="true" />
          Sin correos
        </span>
      </div>
    </div>
  ),
  tecnologia: (
    <div className="hs-ill hs-ill-stack">
      <div className="hs-stack-row">
        <span className="hs-node">
          <Server size={15} strokeWidth={1.8} aria-hidden="true" />
          ERP
        </span>
        <span className="hs-node">
          <Building2 size={15} strokeWidth={1.8} aria-hidden="true" />
          CRM
        </span>
        <span className="hs-node">
          <Cloud size={15} strokeWidth={1.8} aria-hidden="true" />
          Nube
        </span>
      </div>
      <span className="hs-stack-bus" aria-hidden="true" />
      <span className="hs-chip">
        <ShieldCheck size={14} strokeWidth={2} aria-hidden="true" />
        Ciberseguridad evaluada
      </span>
    </div>
  ),
  datos: (
    <div className="hs-ill hs-ill-chart">
      <div className="hs-panel">
        <p className="hs-panel-title">
          <Database size={14} strokeWidth={1.8} aria-hidden="true" />
          Tablero de gestión
        </p>
        <div className="hs-bars" aria-hidden="true">
          {[0.45, 0.62, 0.5, 0.78, 0.66, 0.9].map((value, index) => (
            <span
              key={index}
              style={{ "--v": value, "--i": index } as CSSProperties}
            />
          ))}
        </div>
      </div>
    </div>
  ),
  industrial: (
    <div className="hs-ill hs-ill-hub">
      <span className="hs-node">
        <Landmark size={15} strokeWidth={1.8} aria-hidden="true" />
        Banca abierta
      </span>
      <span className="hs-node">
        <CreditCard size={15} strokeWidth={1.8} aria-hidden="true" />
        Pagos
      </span>
      <span className="hs-node">
        <Truck size={15} strokeWidth={1.8} aria-hidden="true" />
        Proveedores
      </span>
    </div>
  ),
};

/* Título de cada tarjeta: la parte en negrita nombra el eje. */
const headlines: Record<string, [string, string, string]> = {
  madurez: ["Mide tu ", "madurez digital", " y arma la hoja de ruta"],
  procesos: ["", "Procesos", " sin pasos de más y con lo repetitivo automatizado"],
  tecnologia: ["", "Tecnología", " integrada, segura y en la nube"],
  datos: ["", "Datos", " confiables para decidir"],
  industrial: ["", "Alianzas digitales", " con socios y medios de pago"],
};

export default function HomeServices() {
  return (
    <section
      className="home-services"
      id="servicios"
      aria-labelledby="servicios-title"
    >
      <div className="container">
        <div className="hs-head">
          <h2 id="servicios-title" data-reveal>
            Servicios para cada eje de tu transformación digital
          </h2>
          <div className="hs-actions" data-reveal>
            <Link href="/servicios" className="btn btn-secondary">
              Ver todos los servicios
            </Link>
            <Link href="#contacto" className="btn btn-primary">
              Agenda un diagnóstico
              <ArrowUpRight size={16} strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <ul className="hs-grid" data-reveal-group>
          {services.map((service) => {
            const [before, strong, after] = headlines[service.slug];
            return (
              <li
                key={service.slug}
                className={`hs-card hs-card-${service.slug}`}
                data-reveal-item
              >
                <Link
                  href={`/servicios#${service.slug}`}
                  className="hs-card-link"
                >
                  <span className="hs-card-title">
                    {before}
                    <strong>{strong}</strong>
                    {after}
                  </span>
                  <span className="hs-card-expand" aria-hidden="true">
                    <ArrowUpRight size={18} strokeWidth={1.8} />
                  </span>
                  <span className="sr-only">: ver {service.title}</span>
                </Link>
                <div className="hs-card-art" aria-hidden="true">
                  {illustrations[service.slug]}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
