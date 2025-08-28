
import { User, Briefcase, Users, Shield, CreditCard, MapPin, Phone, CheckSquare } from "lucide-react";

export const steps = [
  { id: 1, title: "Basic Information", description: "Personal details and identity", icon: User },
  { id: 2, title: "Employment Details", description: "Job title and department", icon: Briefcase },
  { id: 3, title: "Personal Status & MTD", description: "Marital status, children, and disability", icon: Users },
  { id: 4, title: "Statutory Information", description: "EPF, SOCSO, Income Tax, and Zakat", icon: Shield },
  { id: 5, title: "Banking Information", description: "Bank details and account number", icon: CreditCard },
  { id: 6, title: "Address Information", description: "Residential address details", icon: MapPin },
  { id: 7, title: "Emergency Contact", description: "Emergency contact information", icon: Phone },
  { id: 8, title: "Review & Submit", description: "Review and submit application", icon: CheckSquare }
];
