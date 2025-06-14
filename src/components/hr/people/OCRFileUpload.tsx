
import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Upload, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { OCRService } from "@/services/ocrService";

interface ExtractedData {
  fullName?: string;
  icNumber?: string;
  passportNumber?: string;
  dateOfBirth?: string;
  gender?: string;
  race?: string;
  religion?: string;
  maritalStatus?: string;
}

interface OCRFileUploadProps {
  onDataExtracted: (data: ExtractedData) => void;
}

export const OCRFileUpload = ({ onDataExtracted }: OCRFileUploadProps) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    
    try {
      const extractedData = await OCRService.extractDataFromPDF(file);
      
      // Filter out undefined values
      const cleanedData = Object.fromEntries(
        Object.entries(extractedData).filter(([_, value]) => value !== undefined)
      );

      if (Object.keys(cleanedData).length === 0) {
        toast({
          title: "No Data Extracted",
          description: "Could not extract readable data from the uploaded file. Please ensure the image is clear and contains text.",
          variant: "destructive",
        });
      } else {
        onDataExtracted(extractedData);
        toast({
          title: "Data Extracted Successfully",
          description: `Extracted ${Object.keys(cleanedData).length} fields from the document.`,
        });
      }
    } catch (error) {
      console.error('OCR processing failed:', error);
      toast({
        title: "OCR Processing Failed",
        description: error instanceof Error ? error.message : "Failed to process the uploaded file.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex items-center space-x-2">
      <Input
        ref={fileInputRef}
        type="file"
        accept="image/*,.pdf"
        onChange={handleFileUpload}
        className="hidden"
      />
      <Button 
        variant="outline" 
        onClick={handleButtonClick}
        disabled={isProcessing}
      >
        {isProcessing ? (
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
        ) : (
          <Upload className="w-4 h-4 mr-2" />
        )}
        {isProcessing ? 'Processing...' : 'Upload Document for OCR'}
      </Button>
    </div>
  );
};
