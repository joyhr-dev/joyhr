
import Tesseract from 'tesseract.js';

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

export class OCRService {
  public static async extractDataFromPDF(file: File): Promise<ExtractedData> {
    if (!file.type.includes('image')) {
      throw new Error('Please upload an image file (JPG/PNG) for better OCR accuracy');
    }

    console.log('Processing Malaysian MyKad image with Tesseract.js...');
    
    try {
      // Preprocess the image for better OCR accuracy
      const preprocessedImage = await this.preprocessImage(file);
      
      // Perform OCR with optimized settings for Malaysian IC
      const { data: { text } } = await Tesseract.recognize(
        preprocessedImage,
        'eng+msa', // English and Malay languages
        {
          logger: m => console.log('OCR Progress:', m),
          tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-.,/ ',
          tessedit_pageseg_mode: Tesseract.PSM.AUTO,
        }
      );

      console.log('=== TESSERACT EXTRACTED TEXT ===');
      console.log(text);
      console.log('================================');

      // Extract Malaysian IC data
      const extractedData = this.extractMalaysianData(text);
      
      console.log('=== EXTRACTED DATA ===');
      console.log(extractedData);
      console.log('======================');
      
      return extractedData;
      
    } catch (error) {
      console.error('OCR processing failed:', error);
      throw new Error('Failed to process Malaysian IC. Please ensure the image is clear and contains a valid Malaysian IC.');
    }
  }

  private static async preprocessImage(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.onload = () => {
        // Set canvas size
        canvas.width = img.width;
        canvas.height = img.height;
        
        if (!ctx) {
          reject(new Error('Could not get canvas context'));
          return;
        }
        
        // Draw image
        ctx.drawImage(img, 0, 0);
        
        // Get image data for preprocessing
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        
        // Convert to grayscale and increase contrast
        for (let i = 0; i < data.length; i += 4) {
          const gray = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
          
          // Increase contrast
          const contrast = 1.5;
          const factor = (259 * (contrast + 255)) / (255 * (259 - contrast));
          const newGray = Math.min(255, Math.max(0, factor * (gray - 128) + 128));
          
          data[i] = newGray;     // Red
          data[i + 1] = newGray; // Green
          data[i + 2] = newGray; // Blue
          // Alpha stays the same
        }
        
        // Put processed image data back
        ctx.putImageData(imageData, 0, 0);
        
        // Return as data URL
        resolve(canvas.toDataURL());
      };
      
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = URL.createObjectURL(file);
    });
  }

  private static extractMalaysianData(text: string): ExtractedData {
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
        } else if (match.length === 6) {
          data.icNumber = `${match[1]}${match[2]}${match[3]}-${match[4]}-${match[5]}`;
        }
        break;
      }
    }
    
    // Extract name with better patterns for Malaysian names
    const namePatterns = [
      /(?:NAMA|NAME)\s*:?\s*([A-Z][A-Za-z\s]{3,50})/i,
      /^([A-Z]{2,}\s+[A-Z]{2,}(?:\s+[A-Z]{2,})?)$/,
      /^([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,4})$/
    ];
    
    for (const line of lines) {
      if (line.length < 6 || line.length > 50) continue;
      
      // Skip common exclusions
      const exclusions = ['MALAYSIA', 'MYKAD', 'WARGANEGARA', 'IDENTITY', 'CARD', 'KAD', 'PENGENALAN'];
      if (exclusions.some(exc => line.toUpperCase().includes(exc))) continue;
      
      for (const pattern of namePatterns) {
        const match = pattern.exec(line);
        if (match) {
          const name = match[1] || match[0];
          if (this.isValidMalaysianName(name)) {
            data.fullName = this.formatName(name);
            break;
          }
        }
      }
      if (data.fullName) break;
    }
    
    // Extract address
    const addressKeywords = ['ALAMAT', 'ADDRESS'];
    for (let i = 0; i < lines.length; i++) {
      if (addressKeywords.some(keyword => lines[i].toUpperCase().includes(keyword))) {
        // Look for address in next few lines
        const addressLines = [];
        for (let j = i + 1; j < Math.min(i + 4, lines.length); j++) {
          if (lines[j] && lines[j].length > 5 && !lines[j].match(/^\d+$/)) {
            addressLines.push(lines[j]);
          }
        }
        if (addressLines.length > 0) {
          data.address = addressLines.join(', ');
        }
        break;
      }
    }
    
    // Extract race if mentioned
    const raceKeywords = {
      'MELAYU': 'malay',
      'CINA': 'chinese',
      'INDIA': 'indian',
      'CHINESE': 'chinese',
      'INDIAN': 'indian',
      'MALAY': 'malay'
    };
    
    for (const line of lines) {
      for (const [keyword, race] of Object.entries(raceKeywords)) {
        if (line.toUpperCase().includes(keyword)) {
          data.race = race;
          break;
        }
      }
      if (data.race) break;
    }
    
    return data;
  }

  private static isValidMalaysianName(name: string): boolean {
    const words = name.trim().split(/\s+/);
    if (words.length < 2 || words.length > 5) return false;
    
    // Check if all words start with letters and are reasonable length
    for (const word of words) {
      if (!word[0]?.match(/[A-Za-z]/) || word.length < 2) return false;
    }
    
    // Should not contain numbers or special chars except spaces
    if (!name.match(/^[A-Za-z\s]+$/)) return false;
    
    return true;
  }

  private static formatName(name: string): string {
    return name.split(/\s+/)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }
}
