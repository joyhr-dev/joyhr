
import Tesseract from 'tesseract.js';

interface ExtractedData {
  fullName?: string;
  icNumber?: string;
  dateOfBirth?: string;
  gender?: string;
}

export class OCRService {
  private static async preprocessImage(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        
        if (ctx) {
          // Draw original image
          ctx.drawImage(img, 0, 0);
          
          // Get image data for processing
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const data = imageData.data;
          
          // Enhance contrast and brightness for better OCR
          for (let i = 0; i < data.length; i += 4) {
            // Increase contrast
            const contrast = 1.5;
            const intercept = 128 * (1 - contrast);
            
            data[i] = data[i] * contrast + intercept;     // Red
            data[i + 1] = data[i + 1] * contrast + intercept; // Green
            data[i + 2] = data[i + 2] * contrast + intercept; // Blue
            
            // Ensure values stay within bounds
            data[i] = Math.max(0, Math.min(255, data[i]));
            data[i + 1] = Math.max(0, Math.min(255, data[i + 1]));
            data[i + 2] = Math.max(0, Math.min(255, data[i + 2]));
          }
          
          // Put processed image data back
          ctx.putImageData(imageData, 0, 0);
          
          // Convert to base64
          resolve(canvas.toDataURL());
        } else {
          reject(new Error('Canvas context not available'));
        }
      };
      
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = URL.createObjectURL(file);
    });
  }

  private static extractMalaysianName(text: string): string | undefined {
    console.log('Extracting Malaysian name from text:', text);
    
    const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    
    // Look for name patterns in Malaysian MyKads
    const namePatterns = [
      // Look for lines that might contain names (after "Name" or similar)
      /(?:nama|name)\s*:?\s*(.+)/i,
      // Look for lines with typical Malaysian name patterns
      /^([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,4})$/,
      // Look for lines that start with capital letters and contain name-like words
      /^([A-Z][A-Za-z\s]{3,50})$/
    ];
    
    for (const line of lines) {
      for (const pattern of namePatterns) {
        const match = line.match(pattern);
        if (match) {
          const candidateName = match[1] || match[0];
          
          // Filter out common non-name text found on MyKads
          const excludePatterns = [
            /MALAYSIA/i,
            /MYKAD/i,
            /WARGANEGARA/i,
            /\d{6}-\d{2}-\d{4}/,
            /^\d+$/,
            /^[A-Z]$/,
            /LELAKI|PEREMPUAN/i
          ];
          
          const isExcluded = excludePatterns.some(pattern => pattern.test(candidateName));
          
          if (!isExcluded && candidateName.length >= 5 && candidateName.length <= 50) {
            const cleanName = candidateName.replace(/[^\w\s]/g, '').trim();
            if (cleanName.split(' ').length >= 2) {
              console.log('Found potential name:', cleanName);
              return this.formatMalaysianName(cleanName);
            }
          }
        }
      }
    }
    
    console.log('No name found in text');
    return undefined;
  }

  private static extractICNumber(text: string): string | undefined {
    console.log('Extracting IC number from text:', text);
    
    // Pattern for Malaysian IC format: XXXXXX-XX-XXXX
    const icPattern = /(\d{6})-?(\d{2})-?(\d{4})/g;
    const matches = text.match(icPattern);
    
    if (matches && matches.length > 0) {
      // Clean and format the IC number
      const icNumber = matches[0].replace(/[^\d-]/g, '');
      const cleanIC = icNumber.replace(/[^\d]/g, '');
      
      if (cleanIC.length === 12) {
        const formattedIC = `${cleanIC.substring(0, 6)}-${cleanIC.substring(6, 8)}-${cleanIC.substring(8, 12)}`;
        console.log('Found IC number:', formattedIC);
        return formattedIC;
      }
    }
    
    console.log('No IC number found');
    return undefined;
  }

  private static deriveDateOfBirthFromIC(icNumber: string): string | undefined {
    if (!icNumber) return undefined;
    
    console.log('Deriving date of birth from IC:', icNumber);
    
    const cleanIC = icNumber.replace(/[-\s]/g, '');
    if (cleanIC.length < 6) return undefined;
    
    const dateStr = cleanIC.substring(0, 6);
    const year = parseInt(dateStr.substring(0, 2));
    const month = parseInt(dateStr.substring(2, 4));
    const day = parseInt(dateStr.substring(4, 6));
    
    const fullYear = year <= 30 ? 2000 + year : 1900 + year;
    
    if (month < 1 || month > 12 || day < 1 || day > 31) {
      console.warn('Invalid date components in IC:', { year: fullYear, month, day });
      return undefined;
    }
    
    const formattedDate = `${fullYear}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
    console.log('Derived date of birth:', formattedDate);
    return formattedDate;
  }

  private static deriveGenderFromIC(icNumber: string): string | undefined {
    if (!icNumber) return undefined;
    
    console.log('Deriving gender from IC:', icNumber);
    
    const cleanIC = icNumber.replace(/[-\s]/g, '');
    if (cleanIC.length < 12) return undefined;
    
    const lastDigit = parseInt(cleanIC.charAt(11));
    const gender = lastDigit % 2 === 1 ? 'male' : 'female';
    
    console.log('Derived gender:', gender);
    return gender;
  }

  private static formatMalaysianName(name: string): string {
    if (!name) return name;
    
    return name
      .split(/\s+/)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }

  public static async extractDataFromPDF(file: File): Promise<ExtractedData> {
    if (!file.type.includes('image')) {
      throw new Error('Please upload an image file (JPG/PNG) for better OCR accuracy');
    }

    console.log('Processing Malaysian MyKad image with Tesseract.js...');
    
    try {
      // Preprocess the image for better OCR
      const processedImageUrl = await this.preprocessImage(file);
      
      // Use Tesseract.js for OCR
      const { data: { text } } = await Tesseract.recognize(
        processedImageUrl,
        'eng',
        {
          logger: m => console.log('Tesseract:', m)
        }
      );
      
      console.log('OCR extracted text:', text);
      
      // Extract data using Malaysian MyKad patterns
      const extractedData: ExtractedData = {};
      
      // Extract IC number first as it's needed for other derivations
      extractedData.icNumber = this.extractICNumber(text);
      
      // Extract name
      extractedData.fullName = this.extractMalaysianName(text);
      
      // Derive other information from IC number if available
      if (extractedData.icNumber) {
        extractedData.dateOfBirth = this.deriveDateOfBirthFromIC(extractedData.icNumber);
        extractedData.gender = this.deriveGenderFromIC(extractedData.icNumber);
      }

      console.log('Final extracted data:', extractedData);
      return extractedData;
      
    } catch (error) {
      console.error('OCR processing failed:', error);
      throw new Error('Failed to process Malaysian IC. Please ensure the image is clear and contains a valid Malaysian IC.');
    }
  }
}
