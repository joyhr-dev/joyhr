
import { Button } from "@/components/ui/button";
import { Send, UserPlus } from "lucide-react";

interface OnboardingModeToggleProps {
  mode: 'form' | 'direct';
  onModeChange: (mode: 'form' | 'direct') => void;
}

export const OnboardingModeToggle = ({ mode, onModeChange }: OnboardingModeToggleProps) => (
  <div className="flex gap-2">
    <Button
      variant={mode === 'direct' ? 'default' : 'outline'}
      onClick={() => onModeChange('direct')}
      className="flex items-center gap-2"
    >
      <Send className="w-4 h-4" />
      Direct Invitation
    </Button>
    <Button
      variant={mode === 'form' ? 'default' : 'outline'}
      onClick={() => onModeChange('form')}
      className="flex items-center gap-2"
    >
      <UserPlus className="w-4 h-4" />
      Full Onboarding Form
    </Button>
  </div>
);
