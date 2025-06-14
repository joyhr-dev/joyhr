
import Tesseract from 'tesseract.js';

interface OCRResult {
  text: string;
  confidence: number;
}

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

export class OCRService {
  private static async extractTextFromImage(imageFile: File): Promise<OCRResult> {
    try {
      // Enhanced OCR configuration for Malaysian documents
      const result = await Tesseract.recognize(imageFile, 'eng+msa', {
        logger: m => console.log(m),
        tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-/.,: ',
        tessedit_pageseg_mode: Tesseract.PSM.AUTO,
        preserve_interword_spaces: '1'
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
        return icNumber;
      }
    }
    return undefined;
  }

  private static extractPassportNumber(text: string): string | undefined {
    // Malaysian passport patterns: A12345678 or K12345678 etc.
    const passportPatterns = [
      /\b[A-Z]\d{8}\b/g,
      /\b[A-Z]{1,2}\d{6,8}\b/g,
      /\bpassport\s*(?:no\.?|number)?\s*:?\s*([A-Z]\d{8})\b/gi
    ];
    
    for (const pattern of passportPatterns) {
      const matches = text.match(pattern);
      if (matches) {
        return matches[0].replace(/passport\s*(?:no\.?|number)?\s*:?\s*/gi, '').trim();
      }
    }
    return undefined;
  }

  private static extractDateOfBirth(text: string): string | undefined {
    // Enhanced date extraction including Malaysian formats
    const datePatterns = [
      /\b\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{4}\b/g,  // DD/MM/YYYY, DD-MM-YYYY, DD.MM.YYYY
      /\b\d{4}[\/\-\.]\d{1,2}[\/\-\.]\d{1,2}\b/g,  // YYYY/MM/DD, YYYY-MM-DD
      /\b\d{1,2}\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{4}\b/gi, // DD MMM YYYY
      /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2},?\s+\d{4}\b/gi, // MMM DD, YYYY
    ];
    
    for (const pattern of datePatterns) {
      const matches = text.match(pattern);
      if (matches) {
        const date = matches[0];
        // Convert to YYYY-MM-DD format for input
        if (date.includes('/') || date.includes('-') || date.includes('.')) {
          const separators = ['.', '/', '-'];
          let parts;
          for (const sep of separators) {
            if (date.includes(sep)) {
              parts = date.split(sep);
              break;
            }
          }
          if (parts && parts.length === 3) {
            if (parts[0].length === 4) {
              // YYYY-MM-DD format
              return `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`;
            } else {
              // DD-MM-YYYY format
              return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
            }
          }
        }
      }
    }
    return undefined;
  }

  private static extractGender(text: string): string | undefined {
    const lowerText = text.toLowerCase();
    // Malaysian IC gender indicators and common terms
    const malePatterns = ['male', 'lelaki', 'l'];
    const femalePatterns = ['female', 'perempuan', 'p'];
    
    for (const pattern of femalePatterns) {
      if (lowerText.includes(pattern) && !malePatterns.some(m => lowerText.includes(m))) {
        return 'female';
      }
    }
    
    for (const pattern of malePatterns) {
      if (lowerText.includes(pattern)) {
        return 'male';
      }
    }
    
    return undefined;
  }

  private static extractRace(text: string): string | undefined {
    const lowerText = text.toLowerCase();
    // Malaysian race categories with Malay terms
    const raceMap = {
      'malay': ['malay', 'melayu'],
      'chinese': ['chinese', 'cina'],
      'indian': ['indian', 'india', 'tamil']
    };
    
    for (const [race, terms] of Object.entries(raceMap)) {
      for (const term of terms) {
        if (lowerText.includes(term)) {
          return race;
        }
      }
    }
    return undefined;
  }

  private static extractReligion(text: string): string | undefined {
    const lowerText = text.toLowerCase();
    // Malaysian religions with Malay terms
    const religionMap = {
      'islam': ['islam'],
      'buddhism': ['buddha', 'buddhism'],
      'christianity': ['christian', 'kristian'],
      'hinduism': ['hindu', 'hinduism']
    };
    
    for (const [religion, terms] of Object.entries(religionMap)) {
      for (const term of terms) {
        if (lowerText.includes(term)) {
          return religion;
        }
      }
    }
    return undefined;
  }

  private static extractMaritalStatus(text: string): string | undefined {
    const lowerText = text.toLowerCase();
    // Malaysian marital status terms
    const statusMap = {
      'single': ['single', 'bujang'],
      'married': ['married', 'berkahwin'],
      'divorced': ['divorced', 'bercerai'],
      'widowed': ['widowed', 'balu']
    };
    
    for (const [status, terms] of Object.entries(statusMap)) {
      for (const term of terms) {
        if (lowerText.includes(term)) {
          return status;
        }
      }
    }
    return undefined;
  }

  private static extractFullName(text: string): string | undefined {
    const lines = text.split('\n').filter(line => line.trim().length > 0);
    
    // Look for Malaysian IC name patterns
    const namePatterns = [
      /(?:name|nama)\s*:?\s*(.+)/gi,
      /^([A-Z][A-Z\s]+[A-Z])$/gm  // All caps names (common in MyKad)
    ];
    
    for (const pattern of namePatterns) {
      const matches = text.match(pattern);
      if (matches) {
        let name = matches[0].replace(/(?:name|nama)\s*:?\s*/gi, '').trim();
        // Clean up extra spaces and formatting
        name = name.replace(/\s+/g, ' ').trim();
        if (name.length > 2 && name.length < 100) {
          return name;
        }
      }
    }
    
    // Look for capitalized names in individual lines
    for (const line of lines) {
      const trimmedLine = line.trim();
      // Check if line contains a name (all caps, proper length)
      if (/^[A-Z][A-Z\s]+[A-Z]$/.test(trimmedLine) && 
          trimmedLine.length > 5 && 
          trimmedLine.length < 50 &&
          !trimmedLine.includes('MALAYSIA') &&
          !trimmedLine.includes('IDENTITY') &&
          !trimmedLine.includes('CARD')) {
        return trimmedLine;
      }
    }
    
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

    const extractedData: ExtractedData = {
      fullName: this.extractFullName(ocrResult.text),
      icNumber: this.extractICNumber(ocrResult.text),
      passportNumber: this.extractPassportNumber(ocrResult.text),
      dateOfBirth: this.extractDateOfBirth(ocrResult.text),
      gender: this.extractGender(ocrResult.text),
      race: this.extractRace(ocrResult.text),
      religion: this.extractReligion(ocrResult.text),
      maritalStatus: this.extractMaritalStatus(ocrResult.text),
    };

    console.log('Extracted data from Malaysian IC:', extractedData);
    return extractedData;
  }
}
