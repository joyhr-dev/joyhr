
import { useState, useCallback } from 'react';
import { PayrollEntry, Employee } from '@/types/payroll';

export const usePayrollCalculationFlow = () => {
  const [currentStep, setCurrentStep] = useState<'form' | 'enhanced-epf' | 'preview'>('form');
  const [preliminaryEntries, setPreliminaryEntries] = useState<PayrollEntry[]>([]);
  const [finalEntries, setFinalEntries] = useState<PayrollEntry[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const moveToEnhancedEpf = useCallback((entries: PayrollEntry[]) => {
    console.log('📋 Moving to Enhanced EPF step with', entries.length, 'entries');
    setPreliminaryEntries(entries);
    setCurrentStep('enhanced-epf');
  }, []);

  const moveToPreview = useCallback((entries: PayrollEntry[]) => {
    console.log('📋 Moving to Preview step with', entries.length, 'entries');
    setFinalEntries(entries);
    setCurrentStep('preview');
  }, []);

  const resetFlow = useCallback(() => {
    setCurrentStep('form');
    setPreliminaryEntries([]);
    setFinalEntries([]);
    setIsProcessing(false);
  }, []);

  const goBackToForm = useCallback(() => {
    setCurrentStep('form');
    setPreliminaryEntries([]);
  }, []);

  return {
    currentStep,
    preliminaryEntries,
    finalEntries,
    isProcessing,
    setIsProcessing,
    moveToEnhancedEpf,
    moveToPreview,
    resetFlow,
    goBackToForm
  };
};
