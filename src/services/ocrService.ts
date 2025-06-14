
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
      const result = await Tesseract.recognize(imageFile, 'eng+msa', {
        logger: m => console.log(m)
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
    // Malaysian IC format: XXXXXX-XX-XXXX
    const icPattern = /\b\d{6}-\d{2}-\d{4}\b/g;
    const matches = text.match(icPattern);
    return matches ? matches[0] : undefined;
  }

  private static extractPassportNumber(text: string): string | undefined {
    // Common passport patterns
    const passportPattern = /\b[A-Z]\d{8}\b|\b[A-Z]{1,2}\d{6,8}\b/g;
    const matches = text.match(passportPattern);
    return matches ? matches[0] : undefined;
  }

  private static extractDateOfBirth(text: string): string | undefined {
    // Various date formats
    const datePatterns = [
      /\b\d{1,2}\/\d{1,2}\/\d{4}\b/g, // DD/MM/YYYY
      /\b\d{1,2}-\d{1,2}-\d{4}\b/g,   // DD-MM-YYYY
      /\b\d{4}-\d{1,2}-\d{1,2}\b/g,   // YYYY-MM-DD
    ];
    
    for (const pattern of datePatterns) {
      const matches = text.match(pattern);
      if (matches) {
        const date = matches[0];
        // Convert to YYYY-MM-DD format for input
        if (date.includes('/')) {
          const [day, month, year] = date.split('/');
          return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
        } else if (date.includes('-') && date.length === 10) {
          const parts = date.split('-');
          if (parts[0].length === 4) {
            return date; // Already in YYYY-MM-DD format
          } else {
            const [day, month, year] = parts;
            return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
          }
        }
      }
    }
    return undefined;
  }

  private static extractGender(text: string): string | undefined {
    const lowerText = text.toLowerCase();
    if (lowerText.includes('male') && !lowerText.includes('female')) {
      return 'male';
    } else if (lowerText.includes('female')) {
      return 'female';
    }
    return undefined;
  }

  private static extractRace(text: string): string | undefined {
    const lowerText = text.toLowerCase();
    const races = ['malay', 'chinese', 'indian'];
    
    for (const race of races) {
      if (lowerText.includes(race)) {
        return race;
      }
    }
    return undefined;
  }

  private static extractReligion(text: string): string | undefined {
    const lowerText = text.toLowerCase();
    const religions = ['islam', 'buddhism', 'christianity', 'hinduism'];
    
    for (const religion of religions) {
      if (lowerText.includes(religion)) {
        return religion;
      }
    }
    return undefined;
  }

  private static extractMaritalStatus(text: string): string | undefined {
    const lowerText = text.toLowerCase();
    const statuses = ['single', 'married', 'divorced', 'widowed'];
    
    for (const status of statuses) {
      if (lowerText.includes(status)) {
        return status;
      }
    }
    return undefined;
  }

  private static extractFullName(text: string): string | undefined {
    // Look for patterns that might indicate a name
    const lines = text.split('\n').filter(line => line.trim().length > 0);
    
    // Look for "Name:" or similar patterns
    for (const line of lines) {
      const nameMatch = line.match(/(?:name|nama):\s*(.+)/i);
      if (nameMatch) {
        return nameMatch[1].trim();
      }
    }
    
    // If no explicit name field, look for capitalized words that might be names
    const namePattern = /\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)+\b/g;
    const nameMatches = text.match(namePattern);
    
    if (nameMatches && nameMatches.length > 0) {
      // Return the longest match as it's likely to be the full name
      return nameMatches.reduce((a, b) => a.length > b.length ? a : b);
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
    console.log('Extracted text:', ocrResult.text);
    
    if (ocrResult.confidence < 60) {
      console.warn('Low OCR confidence:', ocrResult.confidence);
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

    console.log('Extracted data:', extractedData);
    return extractedData;
  }
}
