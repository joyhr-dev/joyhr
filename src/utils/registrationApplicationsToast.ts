
import { toast } from "@/hooks/use-toast";

export function showApproveToast(name: string) {
  toast({
    title: "Application Approved",
    description: `${name} has been approved and added as an employee. An invitation email has been sent.`,
  });
}

export function showRejectToast(name: string) {
  toast({
    title: "Application Rejected",
    description: `Registration application for ${name} has been rejected.`,
  });
}

export function showErrorToast(message: string) {
  toast({
    title: "Error",
    description: message,
    variant: "destructive",
  });
}
