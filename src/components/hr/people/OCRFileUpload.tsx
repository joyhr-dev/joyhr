
import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Upload, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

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
    
    // Clean up text and split into lines
    const cleanText = text.replace(/\s+/g, ' ').trim();
    const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    
    console.log('=== ALL TEXT LINES ===');
    lines.forEach((line, index) => {
      console.log(`Line ${index}: "${line}"`);
    });
    console.log('======================');
    
    // Extract IC number with multiple patterns
    const icPatterns = [
      /(\d{6})\s*[-–—]\s*(\d{2})\s*[-–—]\s*(\d{4})/g,
      /(\d{6})\s*(\d{2})\s*(\d{4})/g,
      /(\d{2})\s*(\d{2})\s*(\d{2})\s*[-–—]\s*(\d{2})\s*[-–—]\s*(\d{4})/g
    ];
    
    for (const pattern of icPatterns) {
      pattern.lastIndex = 0; // Reset regex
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
        console.log('Found IC Number:', data.icNumber);
        break;
      }
    }
    
    // Enhanced name extraction
    extractName(lines, data);
    
    // Enhanced address extraction
    extractAddress(lines, data);
    
    return data;
  };

  const extractName = (lines: string[], data: ExtractedData): void => {
    // Method 1: Look for explicit name labels
    const nameLabels = ['NAMA', 'NAME'];
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].toUpperCase();
      for (const label of nameLabels) {
        if (line.includes(label)) {
          // Check same line after the label
          const colonIndex = lines[i].indexOf(':');
          if (colonIndex > -1 && colonIndex < lines[i].length - 1) {
            const nameCandidate = lines[i].substring(colonIndex + 1).trim();
            if (isValidMalaysianName(nameCandidate)) {
              data.fullName = formatName(nameCandidate);
              console.log('Found Name (method 1):', data.fullName);
              return;
            }
          }
          
          // Check next line
          if (i + 1 < lines.length) {
            const nextLine = lines[i + 1].trim();
            if (isValidMalaysianName(nextLine)) {
              data.fullName = formatName(nextLine);
              console.log('Found Name (method 1 - next line):', data.fullName);
              return;
            }
          }
        }
      }
    }

    // Method 2: Look for typical Malaysian name patterns
    const exclusions = [
      'MALAYSIA', 'MYKAD', 'WARGANEGARA', 'IDENTITY', 'CARD', 'KAD', 'PENGENALAN',
      'KADPENGENALAN', 'MYKAS', 'CITIZENSHIP', 'JANTINA', 'BANGSA', 'AGAMA',
      'TARIKHLAHIR', 'WARGANEGARA', 'ALAMAT', 'ADDRESS', 'LELAKI', 'PEREMPUAN'
    ];
    
    for (const line of lines) {
      // Skip short lines and lines with numbers (likely not names)
      if (line.length < 6 || line.length > 60 || /\d/.test(line)) continue;
      
      // Skip common exclusions
      const upperLine = line.toUpperCase();
      if (exclusions.some(exc => upperLine.includes(exc))) continue;
      
      // Look for lines that could be names (2-5 words, mostly letters)
      const words = line.trim().split(/\s+/);
      if (words.length >= 2 && words.length <= 5) {
        const isLikelyName = words.every(word => 
          word.length >= 2 && 
          /^[A-Za-z]+$/.test(word) && 
          word[0] === word[0].toUpperCase()
        );
        
        if (isLikelyName && isValidMalaysianName(line)) {
          data.fullName = formatName(line);
          console.log('Found Name (method 2):', data.fullName);
          return;
        }
      }
    }
  };

  const extractAddress = (lines: string[], data: ExtractedData): void => {
    const addressKeywords = ['ALAMAT', 'ADDRESS'];
    
    for (let i = 0; i < lines.length; i++) {
      const upperLine = lines[i].toUpperCase();
      
      // Look for address keywords
      if (addressKeywords.some(keyword => upperLine.includes(keyword))) {
        console.log(`Found address keyword at line ${i}: "${lines[i]}"`);
        
        // Method 1: Same line after colon
        const colonIndex = lines[i].indexOf(':');
        if (colonIndex > -1 && colonIndex < lines[i].length - 1) {
          const addressCandidate = lines[i].substring(colonIndex + 1).trim();
          if (addressCandidate.length > 5) {
            data.address = addressCandidate;
            console.log('Found Address (same line):', data.address);
            return;
          }
        }
        
        // Method 2: Collect next several lines as address
        const addressLines = [];
        for (let j = i + 1; j < Math.min(i + 5, lines.length); j++) {
          const line = lines[j].trim();
          
          // Stop if we hit another field label or IC number
          if (isFieldLabel(line) || /\d{6}[-–—]?\d{2}[-–—]?\d{4}/.test(line)) {
            break;
          }
          
          // Add line if it looks like address content
          if (line.length > 3 && !isLikelyName(line)) {
            addressLines.push(line);
          }
        }
        
        if (addressLines.length > 0) {
          data.address = addressLines.join(', ');
          console.log('Found Address (multiple lines):', data.address);
          return;
        }
      }
    }

    // Fallback: Look for address-like patterns (postcode, state names)
    const malaysianStates = [
      'JOHOR', 'KEDAH', 'KELANTAN', 'MELAKA', 'NEGERI SEMBILAN', 'PAHANG',
      'PERAK', 'PERLIS', 'PULAU PINANG', 'PENANG', 'SABAH', 'SARAWAK',
      'SELANGOR', 'TERENGGANU', 'KUALA LUMPUR', 'LABUAN', 'PUTRAJAYA'
    ];
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const upperLine = line.toUpperCase();
      
      // Look for postcode pattern (5 digits) or state names
      if (/\b\d{5}\b/.test(line) || malaysianStates.some(state => upperLine.includes(state))) {
        // Collect this line and previous lines as potential address
        const addressLines = [];
        
        // Go back to collect address lines
        for (let j = Math.max(0, i - 3); j <= i; j++) {
          const addressLine = lines[j].trim();
          if (addressLine.length > 3 && !isFieldLabel(addressLine) && !isLikelyName(addressLine)) {
            addressLines.push(addressLine);
          }
        }
        
        if (addressLines.length > 0) {
          data.address = addressLines.join(', ');
          console.log('Found Address (postcode/state method):', data.address);
          return;
        }
      }
    }
  };

  const isFieldLabel = (line: string): boolean => {
    const labels = ['NAMA', 'NAME', 'ALAMAT', 'ADDRESS', 'JANTINA', 'BANGSA', 'AGAMA', 'TARIKH LAHIR'];
    const upperLine = line.toUpperCase();
    return labels.some(label => upperLine.includes(label));
  };

  const isLikelyName = (line: string): boolean => {
    const words = line.trim().split(/\s+/);
    return words.length >= 2 && words.length <= 5 && 
           words.every(word => /^[A-Za-z]+$/.test(word) && word.length >= 2);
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
        
        // Handle specific error cases
        let errorMessage = 'OCR processing failed. Please try again.';
        
        if (error.message?.includes('non-2xx status code')) {
          errorMessage = 'OCR service error. Please check that Google Cloud Vision API is properly configured.';
        } else if (error.message) {
          errorMessage = error.message;
        }
        
        toast({
          title: "OCR Processing Error",
          description: errorMessage,
          variant: "destructive",
        });
        return;
      }

      console.log('=== GOOGLE CLOUD VISION RESULT ===');
      console.log(data);
      console.log('==================================');

      // Check if there's an error in the response data
      if (data?.error) {
        toast({
          title: "OCR Service Error",
          description: data.error,
          variant: "destructive",
        });
        return;
      }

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
