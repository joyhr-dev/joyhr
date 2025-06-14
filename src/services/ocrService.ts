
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
      // Enhanced OCR configuration for Malaysian documents with better preprocessing
      const result = await Tesseract.recognize(imageFile, 'eng+msa', {
        logger: m => console.log(m),
        // Enhanced OCR settings for better accuracy on Malaysian ICs
        tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@/- ',
        tessedit_pageseg_mode: Tesseract.PSM.SPARSE_TEXT,
        preserve_interword_spaces: '1',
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
    
    // Clean each line and remove common OCR artifacts
    const cleanedLines = lines.map(line => {
      return line
        .replace(/[|_=]/g, '') // Remove common OCR artifacts
        .replace(/\s+/g, ' ')  // Normalize spaces
        .trim()
        .toUpperCase();
    }).filter(line => line.length > 0);
    
    console.log('Cleaned OCR text lines:', cleanedLines);
    
    // Step 1: Find IC number line to establish position reference
    let icLineIndex = -1;
    for (let i = 0; i < cleanedLines.length; i++) {
      if (/\d{6}[-\s]?\d{2}[-\s]?\d{4}/.test(cleanedLines[i])) {
        icLineIndex = i;
        console.log('Found IC number at line index:', i, '→', cleanedLines[i]);
        break;
      }
    }
    
    // Step 2: Look for name in lines ABOVE the IC number
    if (icLineIndex > 0) {
      // Search backwards from IC line to find the name
      for (let i = icLineIndex - 1; i >= 0; i--) {
        const line = cleanedLines[i];
        
        // Skip system text and labels
        if (this.isSystemText(line)) {
          console.log('Skipping system text:', line);
          continue;
        }
        
        // Check if this looks like a name
        if (this.isValidName(line)) {
          console.log('Found name above IC:', line);
          return line;
        }
      }
    }
    
    // Step 3: Fallback - look for names anywhere in the text
    for (const line of cleanedLines) {
      if (this.isSystemText(line)) continue;
      
      if (this.isValidName(line)) {
        console.log('Found name via fallback search:', line);
        return line;
      }
    }
    
    console.log('No valid name found in OCR text');
    return undefined;
  }
  
  private static isSystemText(line: string): boolean {
    const systemKeywords = [
      'MALAYSIA', 'IDENTITY', 'CARD', 'MYKAD', 'PENDAFTARAN', 'NEGARA',
      'ALAMAT', 'ADDRESS', 'WARGANEGARA', 'CITIZENSHIP', 'JANTINA', 'SEX',
      'TARIKH', 'LAHIR', 'DATE', 'BIRTH', 'TEMPAT', 'PLACE'
    ];
    
    return systemKeywords.some(keyword => line.includes(keyword)) ||
           line.length < 3 ||
           line.length > 50 ||
           /^\d+$/.test(line) || // Pure numbers
           /^[-\s@/]+$/.test(line); // Only symbols/spaces
  }
  
  private static isValidName(line: string): boolean {
    // Must contain at least 2 alphabetic characters
    if (!/[A-Z].*[A-Z]/.test(line)) return false;
    
    // Should be reasonable length for a name
    if (line.length < 3 || line.length > 40) return false;
    
    // Should contain mostly letters and spaces
    const alphaSpaceCount = (line.match(/[A-Z\s]/g) || []).length;
    const totalLength = line.length;
    
    // At least 70% should be letters or spaces
    if (alphaSpaceCount / totalLength < 0.7) return false;
    
    // Should have at least 2 words for Malaysian names
    const words = line.split(/\s+/).filter(word => word.length > 0);
    if (words.length < 2) return false;
    
    // Each word should be mostly alphabetic
    const validWords = words.filter(word => /^[A-Z]+$/.test(word));
    if (validWords.length < 2) return false;
    
    return true;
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
