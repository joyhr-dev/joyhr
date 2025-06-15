
import { useToast } from "@/hooks/use-toast";

const toastSingleton = useToast();

export function showApproveToast(name: string) {
  toastSingleton.toast({
    title: "Application Approved",
    description: `${name} has been approved and added as an employee. An invitation email has been sent.`,
  });
}

export function showRejectToast(name: string) {
  toastSingleton.toast({
    title: "Application Rejected",
    description: `Registration application for ${name} has been rejected.`,
  });
}

export function showErrorToast(message: string) {
  toastSingleton.toast({
    title: "Error",
    description: message,
    variant: "destructive",
  });
}
