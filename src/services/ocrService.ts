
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
        } else if (match.length === 6) {
          data.icNumber = `${match[1]}${match[2]}${match[3]}-${match[4]}-${match[5]}`;
        }
        console.log('Found IC Number:', data.icNumber);
        break;
      }
    }
    
    // Enhanced name extraction - try multiple approaches
    this.extractName(lines, data);
    
    // Enhanced address extraction
    this.extractAddress(lines, data);
    
    // Extract race if mentioned
    const raceKeywords = {
      'MELAYU': 'malay',
      'CINA': 'chinese', 
      'INDIA': 'indian',
      'CHINESE': 'chinese',
      'INDIAN': 'indian',
      'MALAY': 'malay',
      'IBAN': 'iban',
      'KADAZAN': 'kadazan',
      'BAJAU': 'bajau'
    };
    
    for (const line of lines) {
      for (const [keyword, race] of Object.entries(raceKeywords)) {
        if (line.toUpperCase().includes(keyword)) {
          data.race = race;
          console.log('Found Race:', data.race);
          break;
        }
      }
      if (data.race) break;
    }
    
    return data;
  }

  private static extractName(lines: string[], data: ExtractedData): void {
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
            if (this.isValidMalaysianName(nameCandidate)) {
              data.fullName = this.formatName(nameCandidate);
              console.log('Found Name (method 1):', data.fullName);
              return;
            }
          }
          
          // Check next line
          if (i + 1 < lines.length) {
            const nextLine = lines[i + 1].trim();
            if (this.isValidMalaysianName(nextLine)) {
              data.fullName = this.formatName(nextLine);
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
        
        if (isLikelyName && this.isValidMalaysianName(line)) {
          data.fullName = this.formatName(line);
          console.log('Found Name (method 2):', data.fullName);
          return;
        }
      }
    }

    // Method 3: Look for lines after common structure words
    const structureWords = ['WARGANEGARA', 'MALAYSIA', 'CITIZEN'];
    for (let i = 0; i < lines.length; i++) {
      const upperLine = lines[i].toUpperCase();
      if (structureWords.some(word => upperLine.includes(word))) {
        // Check next few lines for names
        for (let j = i + 1; j < Math.min(i + 3, lines.length); j++) {
          const candidate = lines[j].trim();
          if (this.isValidMalaysianName(candidate)) {
            data.fullName = this.formatName(candidate);
            console.log('Found Name (method 3):', data.fullName);
            return;
          }
        }
      }
    }
  }

  private static extractAddress(lines: string[], data: ExtractedData): void {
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
          if (this.isFieldLabel(line) || /\d{6}[-–—]?\d{2}[-–—]?\d{4}/.test(line)) {
            break;
          }
          
          // Add line if it looks like address content
          if (line.length > 3 && !this.isLikelyName(line)) {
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
          if (addressLine.length > 3 && !this.isFieldLabel(addressLine) && !this.isLikelyName(addressLine)) {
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
  }

  private static isFieldLabel(line: string): boolean {
    const labels = ['NAMA', 'NAME', 'ALAMAT', 'ADDRESS', 'JANTINA', 'BANGSA', 'AGAMA', 'TARIKH LAHIR'];
    const upperLine = line.toUpperCase();
    return labels.some(label => upperLine.includes(label));
  }

  private static isLikelyName(line: string): boolean {
    const words = line.trim().split(/\s+/);
    return words.length >= 2 && words.length <= 5 && 
           words.every(word => /^[A-Za-z]+$/.test(word) && word.length >= 2);
  }

  private static isValidMalaysianName(name: string): boolean {
    const words = name.trim().split(/\s+/);
    if (words.length < 2 || words.length > 5) return false;
    
    // Check if all words start with letters and are reasonable length
    for (const word of words) {
      if (!word[0]?.match(/[A-Za-z]/) || word.length < 2 || word.length > 20) return false;
    }
    
    // Should not contain numbers or special chars except spaces
    if (!name.match(/^[A-Za-z\s]+$/)) return false;
    
    // Common exclusions
    const exclusions = ['MALAYSIA', 'MYKAD', 'WARGANEGARA', 'IDENTITY', 'CARD'];
    const upperName = name.toUpperCase();
    if (exclusions.some(exc => upperName.includes(exc))) return false;
    
    return true;
  }

  private static formatName(name: string): string {
    return name.split(/\s+/)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }
}
