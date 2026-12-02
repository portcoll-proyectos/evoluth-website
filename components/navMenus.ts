import {
  BadgeCheck,
  BarChart3,
  Clapperboard,
  HeartHandshake,
  ListChecks,
  Package,
  PlayCircle,
  ShieldCheck,
  Sprout,
  Target,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import {
  companyVideos,
  corporatePrinciples,
  corporateValues,
  products,
  services,
} from "@/lib/content";
import { serviceIcons } from "./serviceIcons";
import { slugify } from "@/lib/slugify";

export type MenuItem = {
  title: string;
  text?: string;
  href: string;
  icon: LucideIcon;
};

export type MenuConfig = {
  id: string;
  label: string;
  /* Sección del inicio a la que lleva el texto de la opción. */
  href: string;
  /* Página completa. */
  page: string;
  feature: { title: string; text: string; action: string; icons: LucideIcon[] };
  groups: { label: string; items: MenuItem[] }[];
};


const valueIcons: Record<string, LucideIcon> = {
  personas: Sprout,
  disciplina: ListChecks,
  excelencia: Target,
  respeto: UsersRound,
  cliente: HeartHandshake,
  marca: BadgeCheck,
};

const serviceIconList = services.map((service) => serviceIcons[service.icon]);

/* Opciones ocultas por ahora; quitarlas de aquí las vuelve a mostrar. */
const hiddenMenus = new Set(["conocenos", "servicios"]);

const allMenus: MenuConfig[] = [
  {
    id: "valores",
    label: "Valores",
    href: "/#valores",
    page: "/valores",
    feature: {
      title: "Valores y principios",
      text: "Los que compartimos con la Corporación Empresarial Eljuri.",
      action: "Ver valores y principios",
      icons: corporateValues.map((value) => valueIcons[value.graphic]),
    },
    groups: [
      {
        label: "Valores",
        items: corporateValues.map((value) => ({
          title: value.title,
          href: `/valores#${slugify(value.title)}`,
          icon: valueIcons[value.graphic],
        })),
      },
      {
        label: "Principios organizacionales",
        items: corporatePrinciples.map((principle) => ({
          title: principle.title,
          href: `/valores#${slugify(principle.title)}`,
          icon: valueIcons[principle.graphic],
        })),
      },
    ],
  },
  {
    id: "conocenos",
    label: "Conócenos",
    href: "/#conocenos",
    page: "/conocenos",
    feature: {
      title: "Conoce Evoluth",
      text: "Quiénes somos, cómo trabajamos y el equipo detrás de cada proyecto.",
      action: "Ir a Conócenos",
      icons: [PlayCircle, UsersRound, BarChart3],
    },
    groups: [
      {
        label: "Videos",
        items: [
          ...companyVideos.map((video) => ({
            title: video.title,
            text: video.summary,
            href: `/conocenos#video-${video.slug}`,
            icon: PlayCircle,
          })),
          {
            title: "Evoluth en datos",
            text: "Desde cuándo trabajamos juntos y cuántos proyectos llevamos.",
            href: "/conocenos#datos",
            icon: BarChart3,
          },
        ],
      },
    ],
  },
  {
    id: "transformacion",
    label: "Transformación",
    href: "/#convergencia",
    page: "/transformacion",
    feature: {
      title: "Cinco ejes, una sola transformación digital",
      text: "Cómo se conectan los ejes alrededor de tu empresa.",
      action: "Ver los cinco ejes",
      icons: serviceIconList,
    },
    groups: [
      {
        label: "Ejes",
        items: [
          ...services.map((service) => ({
            title: service.title,
            text: service.tagline,
            href: `/transformacion#servicio-${service.slug}`,
            icon: serviceIcons[service.icon],
          })),
          {
            title: "Normas y marcos",
            text: "Los estándares con los que trabajamos.",
            href: "/transformacion#normas",
            icon: ShieldCheck,
          },
        ],
      },
    ],
  },
  {
    id: "productos",
    label: "Productos",
    href: "/#productos",
    page: "/productos",
    feature: {
      title: "Nuestros productos",
      text: "Elige uno para verlo en acción.",
      action: "Ver todos los productos",
      icons: [Clapperboard, Package, PlayCircle],
    },
    groups: [
      {
        label: "Productos",
        items: products.map((product) => ({
          title: product.title,
          text: product.summary,
          href: `/productos#${product.slug}`,
          icon: Package,
        })),
      },
    ],
  },
  {
    id: "servicios",
    label: "Servicios",
    href: "/#servicios",
    page: "/servicios",
    feature: {
      title: "Transformación digital con control",
      text: "Cinco ejes que trabajan juntos. Conoce cada uno.",
      action: "Ver todos los servicios",
      icons: serviceIconList,
    },
    groups: [
      {
        label: "Servicios",
        items: services.map((service) => ({
          title: service.title,
          text: service.tagline,
          href: `/servicios#${service.slug}`,
          icon: serviceIcons[service.icon],
        })),
      },
    ],
  },
];

export const navMenus = allMenus.filter((menu) => !hiddenMenus.has(menu.id));
