import { ContactRound, Code2, FileText, Workflow, Settings, UserRound } from "lucide-react";
import type { ServiceIcon as Kind } from "@/lib/services";

const MAP = { contact: ContactRound, code: Code2, file: FileText, workflow: Workflow, settings: Settings, user: UserRound };

export function ServiceIcon({ kind, className = "size-6" }: { kind: Kind; className?: string }) {
  const Icon = MAP[kind];
  return <Icon className={className} aria-hidden />;
}
