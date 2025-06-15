
import { User, Briefcase, Phone, Shield, CreditCard, FileText, CheckSquare } from "lucide-react";

export const steps = [
  { id: 1, title: "Personal Information", description: "Basic personal details", icon: User },
  { id: 2, title: "Employment Details", description: "Job and work information", icon: Briefcase },
  { id: 3, title: "Contact & Emergency", description: "Contact and emergency details", icon: Phone },
  { id: 4, title: "Statutory Requirements", description: "EPF, SOCSO, and tax information", icon: Shield },
  { id: 5, title: "Banking & Salary", description: "Salary and banking details", icon: CreditCard },
  { id: 6, title: "Documents", description: "Upload required documents", icon: FileText },
  { id: 7, title: "Review & Submit", description: "Review and submit application", icon: CheckSquare }
];
