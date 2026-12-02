import { BrainCircuit, Cloud, Database, Handshake, Workflow } from "lucide-react";
import type { ServiceIcon } from "@/lib/content";

export const serviceIcons: Record<ServiceIcon, typeof BrainCircuit> = {
  brain: BrainCircuit,
  workflow: Workflow,
  cloud: Cloud,
  database: Database,
  handshake: Handshake,
};
