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

    console.log('Processing Malaysian MyKad image with Google Cloud Vision...');
    
    try {
      // Convert image to base64 for Google Cloud Vision
      const base64Image = await this.convertImageToBase64(file);
      
      // Call Google Cloud Vision API via Supabase Edge Function
      const response = await fetch('/api/ocr-vision', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image: base64Image,
          type: 'malaysian_ic'
        })
      });

      if (!response.ok) {
        throw new Error(`OCR API failed with status: ${response.status}`);
      }

      const result = await response.json();
      
      console.log('=== GOOGLE VISION EXTRACTED TEXT ===');
      console.log(result.text);
      console.log('====================================');

      // Extract Malaysian IC data
      const extractedData = this.extractMalaysianData(result.text);
      
      console.log('=== EXTRACTED DATA ===');
      console.log(extractedData);
      console.log('======================');
      
      return extractedData;
      
    } catch (error) {
      console.error('OCR processing failed:', error);
      throw new Error('Failed to process Malaysian IC with Google Cloud Vision. Please ensure the image is clear and contains a valid Malaysian IC.');
    }
  }

  private static async convertImageToBase64(file: File): Promise<string> {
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
