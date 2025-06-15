
import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Upload, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

interface ExtractedData {
  fullName?: string;
  icNumber?: string;
  passportNumber?: string;
  dateOfBirth?: string;
  gender?: string;
  race?: string;
  religion?: string;
  maritalStatus?: string;
  address?: string;
}

interface OCRFileUploadProps {
  onDataExtracted: (data: ExtractedData) => void;
}

export const OCRFileUpload = ({ onDataExtracted }: OCRFileUploadProps) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const convertImageToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        // Remove data URL prefix to get just the base64 string
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = () => reject(new Error('Failed to convert image to base64'));
      reader.readAsDataURL(file);
    });
  };

  const extractMalaysianData = (text: string): ExtractedData => {
    const data: ExtractedData = {};
    
    // Clean up text
    const cleanText = text.replace(/\s+/g, ' ').trim();
    const lines = cleanText.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    
    console.log('Processing lines:', lines);
    
    // Extract IC number with multiple patterns
    const icPatterns = [
      /(\d{6})\s*[-]\s*(\d{2})\s*[-]\s*(\d{4})/g,
      /(\d{6})\s*(\d{2})\s*(\d{4})/g,
      /(\d{2})\s*(\d{2})\s*(\d{2})\s*(\d{2})\s*(\d{4})/g
    ];
    
    for (const pattern of icPatterns) {
      const match = pattern.exec(cleanText);
      if (match) {
        if (match.length === 4) {
          data.icNumber = `${match[1]}-${match[2]}-${match[3]}`;
          // Derive date of birth from IC
          const year = parseInt(match[1].substring(0, 2));
          const month = parseInt(match[1].substring(2, 4));
          const day = parseInt(match[1].substring(4, 6));
          const fullYear = year <= 30 ? 2000 + year : 1900 + year;
          data.dateOfBirth = `${fullYear}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
          // Derive gender from IC (last digit)
          const lastDigit = parseInt(match[3].slice(-1));
          data.gender = lastDigit % 2 === 1 ? 'male' : 'female';
        }
        break;
      }
    }
    
    // Extract name patterns specific to Malaysian IC
    const namePatterns = [
      /(?:NAMA|NAME)\s*:?\s*([A-Z][A-Za-z\s]{3,50})/i,
      /^([A-Z]{2,}\s+[A-Z]{2,}(?:\s+[A-Z]{2,})?)$/,
      /^([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,4})$/
    ];
    
    for (const line of lines) {
      if (line.length < 6 || line.length > 50) continue;
      
      // Skip common exclusions
      const exclusions = ['MALAYSIA', 'MYKAD', 'WARGANEGARA', 'IDENTITY', 'CARD'];
      if (exclusions.some(exc => line.toUpperCase().includes(exc))) continue;
      
      for (const pattern of namePatterns) {
        const match = pattern.exec(line);
        if (match) {
          const name = match[1] || match[0];
          if (isValidMalaysianName(name)) {
            data.fullName = formatName(name);
            break;
          }
        }
      }
      if (data.fullName) break;
    }
    
    return data;
  };

  const isValidMalaysianName = (name: string): boolean => {
    const words = name.trim().split(/\s+/);
    if (words.length < 2 || words.length > 5) return false;
    
    for (const word of words) {
      if (!word[0]?.match(/[A-Za-z]/) || word.length < 2) return false;
    }
    
    if (!name.match(/^[A-Za-z\s]+$/)) return false;
    
    return true;
  };

  const formatName = (name: string): string => {
    return name.split(/\s+/)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.includes('image')) {
      toast({
        title: "Invalid File Type",
        description: "Please upload an image file (JPG/PNG) for OCR processing.",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    
    try {
      console.log('Converting image to base64...');
      const base64Image = await convertImageToBase64(file);
      
      console.log('Calling Google Cloud Vision OCR...');
      const { data, error } = await supabase.functions.invoke('ocr-vision', {
        body: {
          image: base64Image,
          type: 'malaysian_ic'
        }
      });

      if (error) {
        console.error('Supabase function error:', error);
        throw new Error(error.message || 'OCR processing failed');
      }

      console.log('=== GOOGLE CLOUD VISION RESULT ===');
      console.log(data);
      console.log('==================================');

      if (!data?.text) {
        toast({
          title: "No Text Detected",
          description: "Could not extract readable text from the uploaded image. Please ensure the image is clear and contains text.",
          variant: "destructive",
        });
        return;
      }

      // Extract Malaysian IC data
      const extractedData = extractMalaysianData(data.text);
      
      console.log('=== EXTRACTED DATA ===');
      console.log(extractedData);
      console.log('======================');

      // Filter out undefined values
      const cleanedData = Object.fromEntries(
        Object.entries(extractedData).filter(([_, value]) => value !== undefined)
      );

      if (Object.keys(cleanedData).length === 0) {
        toast({
          title: "No Data Extracted",
          description: "Could not extract Malaysian IC data from the image. Please ensure the image contains a clear Malaysian IC.",
          variant: "destructive",
        });
      } else {
        onDataExtracted(extractedData);
        toast({
          title: "Data Extracted Successfully",
          description: `Extracted ${Object.keys(cleanedData).length} fields from the Malaysian IC using Google Cloud Vision.`,
        });
      }
    } catch (error) {
      console.error('OCR processing failed:', error);
      toast({
        title: "OCR Processing Failed",
        description: error instanceof Error ? error.message : "Failed to process the uploaded file with Google Cloud Vision.",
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
        accept="image/*"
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
        {isProcessing ? 'Processing with Google Vision...' : 'Upload Malaysian IC (Google OCR)'}
      </Button>
    </div>
  );
};
