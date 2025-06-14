
import { MalaysianICOCR } from 'malaysian-ic-ocr';

interface OCRResult {
  text: string;
  confidence: number;
}

interface ExtractedData {
  fullName?: string;
  icNumber?: string;
  dateOfBirth?: string;
  gender?: string;
}

export class OCRService {
  private static ocrInstance = new MalaysianICOCR();

  private static async extractDataFromIC(imageFile: File): Promise<ExtractedData> {
    try {
      console.log('Processing Malaysian MyKad with Malaysian-IC-OCR...');
      
      // Convert File to base64 for the library
      const base64Image = await this.fileToBase64(imageFile);
      
      // Use the Malaysian IC OCR library
      const result = await this.ocrInstance.extractData(base64Image);
      
      console.log('Malaysian-IC-OCR result:', result);
      
      // Map the result to our ExtractedData interface
      const extractedData: ExtractedData = {
        fullName: result.name || undefined,
        icNumber: result.icNumber || undefined,
        dateOfBirth: result.dateOfBirth || undefined,
        gender: result.gender || undefined,
      };

      console.log('Extracted data from Malaysian MyKad:', extractedData);
      return extractedData;
      
    } catch (error) {
      console.error('Malaysian-IC-OCR extraction failed:', error);
      throw new Error('Failed to extract data from Malaysian IC');
    }
  }

  private static async fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        // Remove the data URL prefix (data:image/...;base64,)
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = (error) => reject(error);
    });
  }

  private static deriveDateOfBirthFromIC(icNumber: string): string | undefined {
    if (!icNumber) return undefined;
    
    console.log('Deriving date of birth from IC:', icNumber);
    
    // Extract first 6 digits (YYMMDD format)
    const cleanIC = icNumber.replace(/[-\s]/g, '');
    if (cleanIC.length < 6) return undefined;
    
    const dateStr = cleanIC.substring(0, 6);
    const year = parseInt(dateStr.substring(0, 2));
    const month = parseInt(dateStr.substring(2, 4));
    const day = parseInt(dateStr.substring(4, 6));
    
    // Determine century - Malaysian IC uses 2-digit year
    // Years 00-30 are assumed to be 2000-2030, 31-99 are 1931-1999
    const fullYear = year <= 30 ? 2000 + year : 1900 + year;
    
    // Validate date components
    if (month < 1 || month > 12 || day < 1 || day > 31) {
      console.warn('Invalid date components in IC:', { year: fullYear, month, day });
      return undefined;
    }
    
    // Format as YYYY-MM-DD for input compatibility
    const formattedDate = `${fullYear}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
    console.log('Derived date of birth from IC:', formattedDate);
    return formattedDate;
  }

  private static deriveGenderFromIC(icNumber: string): string | undefined {
    if (!icNumber) return undefined;
    
    console.log('Deriving gender from IC:', icNumber);
    
    // Extract last digit
    const cleanIC = icNumber.replace(/[-\s]/g, '');
    if (cleanIC.length < 12) return undefined;
    
    const lastDigit = parseInt(cleanIC.charAt(11));
    const gender = lastDigit % 2 === 1 ? 'male' : 'female';
    
    console.log('Derived gender from IC last digit:', lastDigit, '→', gender);
    return gender;
  }

  private static formatMalaysianName(name: string): string {
    if (!name) return name;
    
    // Clean up the name and ensure proper capitalization
    return name
      .split(/\s+/)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }

  public static async extractDataFromPDF(file: File): Promise<ExtractedData> {
    if (!file.type.includes('pdf') && !file.type.includes('image')) {
      throw new Error('Please upload a PDF file or image');
    }

    // For PDF files, we need to convert to image first
    let imageFile: File;
    
    if (file.type.includes('pdf')) {
      throw new Error('Please convert PDF to image (JPG/PNG) and upload the image file for better OCR accuracy');
    } else {
      imageFile = file;
    }

    console.log('Processing Malaysian MyKad image with Malaysian-IC-OCR library...');
    
    try {
      // Use the specialized Malaysian IC OCR library
      const extractedData = await this.extractDataFromIC(imageFile);
      
      // If the library doesn't provide date of birth or gender, derive from IC number
      if (extractedData.icNumber) {
        if (!extractedData.dateOfBirth) {
          extractedData.dateOfBirth = this.deriveDateOfBirthFromIC(extractedData.icNumber);
        }
        if (!extractedData.gender) {
          extractedData.gender = this.deriveGenderFromIC(extractedData.icNumber);
        }
      }
      
      // Format the name properly
      if (extractedData.fullName) {
        extractedData.fullName = this.formatMalaysianName(extractedData.fullName);
      }

      console.log('Final extracted data from Malaysian MyKad:', extractedData);
      return extractedData;
      
    } catch (error) {
      console.error('Malaysian-IC-OCR processing failed:', error);
      throw new Error('Failed to process Malaysian IC. Please ensure the image is clear and contains a valid Malaysian IC.');
    }
  }
}
