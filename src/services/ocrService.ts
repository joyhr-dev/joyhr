
import Tesseract from 'tesseract.js';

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
  private static async extractTextFromImage(imageFile: File): Promise<OCRResult> {
    try {
      // Enhanced OCR configuration for Malaysian documents
      const result = await Tesseract.recognize(imageFile, 'eng+msa', {
        logger: m => console.log(m),
      });
      
      return {
        text: result.data.text,
        confidence: result.data.confidence
      };
    } catch (error) {
      console.error('OCR extraction failed:', error);
      throw new Error('Failed to extract text from image');
    }
  }

  private static extractICNumber(text: string): string | undefined {
    // Malaysian IC format: XXXXXX-XX-XXXX (with possible OCR variations)
    const icPatterns = [
      /\b\d{6}-\d{2}-\d{4}\b/g,           // Standard format
      /\b\d{6}\s*-\s*\d{2}\s*-\s*\d{4}\b/g, // With spaces
      /\b\d{12}\b/g,                       // Without dashes (12 consecutive digits)
      /\b\d{6}\s+\d{2}\s+\d{4}\b/g        // Space separated
    ];
    
    for (const pattern of icPatterns) {
      const matches = text.match(pattern);
      if (matches) {
        let icNumber = matches[0].replace(/\s/g, ''); // Remove spaces
        // Format to standard XXXXXX-XX-XXXX if needed
        if (icNumber.length === 12 && !icNumber.includes('-')) {
          icNumber = `${icNumber.substring(0, 6)}-${icNumber.substring(6, 8)}-${icNumber.substring(8, 12)}`;
        }
        console.log('Extracted IC number:', icNumber);
        return icNumber;
      }
    }
    return undefined;
  }

  private static deriveDateOfBirthFromIC(icNumber: string): string | undefined {
    if (!icNumber) return undefined;
    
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
    
    // Extract last digit
    const cleanIC = icNumber.replace(/[-\s]/g, '');
    if (cleanIC.length < 12) return undefined;
    
    const lastDigit = parseInt(cleanIC.charAt(11));
    const gender = lastDigit % 2 === 1 ? 'male' : 'female';
    
    console.log('Derived gender from IC last digit:', lastDigit, '→', gender);
    return gender;
  }

  private static extractFullName(text: string): string | undefined {
    const lines = text.split('\n').filter(line => line.trim().length > 0);
    console.log('OCR text lines for name extraction:', lines);
    
    // Look for address-related keywords to identify address lines
    const addressKeywords = [
      'alamat', 'address', 'jalan', 'jln', 'lorong', 'lg', 'taman', 'tmn',
      'kampung', 'kg', 'bandar', 'shah alam', 'kuala lumpur', 'selangor',
      'johor', 'penang', 'perak', 'negeri', 'wilayah', 'persekutuan'
    ];
    
    // Find the first line that contains address keywords
    let addressLineIndex = -1;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].toLowerCase();
      if (addressKeywords.some(keyword => line.includes(keyword))) {
        addressLineIndex = i;
        console.log('Found address line at index:', i, '→', lines[i]);
        break;
      }
    }
    
    // Look for name patterns above the address
    if (addressLineIndex > 0) {
      // Check lines above the address for potential names
      for (let i = addressLineIndex - 1; i >= 0; i--) {
        const line = lines[i].trim();
        
        // Skip lines that look like labels or system text
        if (line.toLowerCase().includes('nama') || 
            line.toLowerCase().includes('name') ||
            line.toLowerCase().includes('identity') ||
            line.toLowerCase().includes('malaysia') ||
            line.toLowerCase().includes('mykad') ||
            line.length < 3) {
          continue;
        }
        
        // Look for lines with proper name characteristics
        if (/^[A-Z][A-Z\s]+[A-Z]$/.test(line) && 
            line.length > 5 && 
            line.length < 50) {
          console.log('Found potential name above address:', line);
          return line;
        }
        
        // Also check for mixed case names
        if (/^[A-Z][a-zA-Z\s]+$/.test(line) && 
            line.length > 5 && 
            line.length < 50 &&
            line.split(' ').length >= 2) {
          console.log('Found potential mixed case name above address:', line);
          return line.toUpperCase();
        }
      }
    }
    
    // Fallback: Look for Malaysian IC name patterns anywhere
    const namePatterns = [
      /(?:nama|name)\s*:?\s*(.+)/gi,
      /^([A-Z][A-Z\s]+[A-Z])$/gm  // All caps names (common in MyKad)
    ];
    
    for (const pattern of namePatterns) {
      const matches = text.match(pattern);
      if (matches) {
        let name = matches[0].replace(/(?:nama|name)\s*:?\s*/gi, '').trim();
        // Clean up extra spaces and formatting
        name = name.replace(/\s+/g, ' ').trim();
        if (name.length > 2 && name.length < 100) {
          console.log('Found name via pattern matching:', name);
          return name;
        }
      }
    }
    
    // Last resort: Look for capitalized names in individual lines
    for (const line of lines) {
      const trimmedLine = line.trim();
      // Check if line contains a name (all caps, proper length)
      if (/^[A-Z][A-Z\s]+[A-Z]$/.test(trimmedLine) && 
          trimmedLine.length > 5 && 
          trimmedLine.length < 50 &&
          !trimmedLine.includes('MALAYSIA') &&
          !trimmedLine.includes('IDENTITY') &&
          !trimmedLine.includes('CARD') &&
          !trimmedLine.includes('MYKAD')) {
        console.log('Found name as fallback:', trimmedLine);
        return trimmedLine;
      }
    }
    
    console.log('No name found in OCR text');
    return undefined;
  }

  public static async extractDataFromPDF(file: File): Promise<ExtractedData> {
    if (!file.type.includes('pdf') && !file.type.includes('image')) {
      throw new Error('Please upload a PDF file or image');
    }

    // For PDF files, we need to convert to image first
    let imageFile: File;
    
    if (file.type.includes('pdf')) {
      // For now, we'll ask user to convert PDF to image manually
      // In production, you might want to use pdf2pic or similar library
      throw new Error('Please convert PDF to image (JPG/PNG) and upload the image file for OCR processing');
    } else {
      imageFile = file;
    }

    const ocrResult = await this.extractTextFromImage(imageFile);
    console.log('Extracted text from Malaysian IC:', ocrResult.text);
    
    if (ocrResult.confidence < 60) {
      console.warn('Low OCR confidence for Malaysian IC:', ocrResult.confidence);
    }

    // Extract IC number first as it's needed for deriving other data
    const icNumber = this.extractICNumber(ocrResult.text);
    
    const extractedData: ExtractedData = {
      fullName: this.extractFullName(ocrResult.text),
      icNumber: icNumber,
      dateOfBirth: this.deriveDateOfBirthFromIC(icNumber || ''),
      gender: this.deriveGenderFromIC(icNumber || ''),
    };

    console.log('Extracted data from Malaysian IC:', extractedData);
    return extractedData;
  }
}
