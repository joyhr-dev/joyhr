import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Building2, ArrowRight } from "lucide-react";

const Index = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
      <div className="text-center space-y-6">
        <Building2 className="w-16 h-16 text-blue-600 mx-auto" />
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white">HR Portal</h1>
        <p className="text-xl text-gray-600 dark:text-gray-300">Welcome to your HR management system</p>
        <Link to="/auth">
          <Button size="lg" className="text-lg px-8">
            Sign In
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default Index;