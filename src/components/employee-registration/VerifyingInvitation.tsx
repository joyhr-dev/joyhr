
import { Loader2 } from "lucide-react";

export const VerifyingInvitation = () => (
  <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col items-center justify-center p-4 text-center">
    <Loader2 className="w-12 h-12 animate-spin text-blue-600 mb-4" />
    <h2 className="text-xl font-semibold text-gray-700">Verifying your invitation...</h2>
    <p className="text-gray-500">Please wait a moment.</p>
  </div>
);
