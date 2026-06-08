import { Badge } from "@/components/ui/badge";
import { TaskPriority, TaskStatus } from "@workspace/api-client-react";

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  const map: Record<TaskStatus, { label: string; className: string }> = {
    pending: { label: "Pending", className: "bg-[hsl(40,60%,50%)]/10 text-[hsl(40,60%,40%)] hover:bg-[hsl(40,60%,50%)]/20 border-transparent" },
    in_progress: { label: "In Progress", className: "bg-[hsl(280,40%,40%)]/10 text-[hsl(280,40%,40%)] hover:bg-[hsl(280,40%,40%)]/20 border-transparent" },
    completed: { label: "Completed", className: "bg-[hsl(150,50%,40%)]/10 text-[hsl(150,50%,40%)] hover:bg-[hsl(150,50%,40%)]/20 border-transparent" },
    cancelled: { label: "Cancelled", className: "bg-[hsl(0,60%,50%)]/10 text-[hsl(0,60%,50%)] hover:bg-[hsl(0,60%,50%)]/20 border-transparent" },
  };

  const { label, className } = map[status];
  return <Badge variant="outline" className={className}>{label}</Badge>;
}

export function TaskPriorityBadge({ priority }: { priority: TaskPriority }) {
  const map: Record<TaskPriority, { label: string; className: string }> = {
    low: { label: "Low", className: "bg-[hsl(200,20%,94%)] text-[hsl(200,40%,40%)] hover:bg-[hsl(200,20%,90%)] border-transparent" },
    medium: { label: "Medium", className: "bg-[hsl(40,60%,50%)]/10 text-[hsl(40,60%,40%)] hover:bg-[hsl(40,60%,50%)]/20 border-transparent" },
    high: { label: "High", className: "bg-[hsl(0,70%,50%)]/10 text-[hsl(0,70%,50%)] hover:bg-[hsl(0,70%,50%)]/20 border-transparent" },
  };

  const { label, className } = map[priority];
  return <Badge variant="outline" className={className}>{label}</Badge>;
}
