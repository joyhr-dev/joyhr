
import { useToast } from '@/hooks/use-toast';

export const useBiometricAuth = (biometricEnabled?: boolean) => {
    const { toast } = useToast();

    const handleBiometricAuth = async () => {
        if (!biometricEnabled) {
            return true;
        }
        toast({ title: "Authenticating", description: "Please provide biometric authentication..." });
        // This is a mock of the WebAuthn API
        return new Promise<boolean>((resolve) => {
          setTimeout(() => {
            const success = Math.random() > 0.1; // 90% success rate
            if (!success) {
                toast({ title: "Authentication Failed", description: "Biometric authentication failed. Please try again.", variant: "destructive"});
            }
            resolve(success);
          }, 1500);
        });
    };

    return { handleBiometricAuth };
};
