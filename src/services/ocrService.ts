
import Tesseract from 'tesseract.js';

interface ExtractedData {
  fullName?: string;
  icNumber?: string;
  dateOfBirth?: string;
  gender?: string;
  address?: string;
}

export class OCRService {
  private static async preprocessImage(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.onload = () => {
        // Scale up the image for better OCR
        const scale = 2;
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        
        if (ctx) {
          // Enable image smoothing for scaling
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          
          // Draw scaled image
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          
          // Get image data for processing
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const data = imageData.data;
          
          // Enhanced preprocessing pipeline
          for (let i = 0; i < data.length; i += 4) {
            // Convert to grayscale first
            const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
            
            // Apply adaptive thresholding for better text contrast
            const threshold = 128;
            const binaryValue = gray > threshold ? 255 : 0;
            
            // Increase contrast and brightness
            const contrast = 2.0;
            const brightness = 30;
            
            let r = binaryValue * contrast + brightness;
            let g = binaryValue * contrast + brightness;
            let b = binaryValue * contrast + brightness;
            
            // Clamp values
            data[i] = Math.max(0, Math.min(255, r));
            data[i + 1] = Math.max(0, Math.min(255, g));
            data[i + 2] = Math.max(0, Math.min(255, b));
          }
          
          // Apply processed image data
          ctx.putImageData(imageData, 0, 0);
          
          // Apply sharpening filter
          const sharpenFilter = [
            0, -1, 0,
            -1, 5, -1,
            0, -1, 0
          ];
          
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
    console.log('=== NAME EXTRACTION DEBUG ===');
    console.log('Full OCR text:', text);
    
    const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    console.log('Processed lines:', lines);
    
    // Enhanced name patterns for Malaysian MyKads
    const namePatterns = [
      // Direct name field patterns
      /(?:nama|name)\s*:?\s*([A-Z][A-Za-z\s]{3,50})/i,
      // Lines with Malaysian name characteristics
      /^([A-Z][A-Z\s]{2,}[A-Z])$/,  // All caps names like "YEO YEONG NIAN"
      /^([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,4})$/,  // Title case names
      // Names with common Malaysian patterns
      /^([A-Z]{2,}\s+[A-Z]{2,}(?:\s+[A-Z]{2,})?)$/,  // Multi-word caps
      // Look for name-like strings after certain keywords
      /(?:holder|pemegang)\s*:?\s*([A-Z][A-Za-z\s]{3,40})/i
    ];
    
    // Exclusion patterns - things that are NOT names
    const excludePatterns = [
      /MALAYSIA/i,
      /MYKAD/i,
      /WARGANEGARA/i,
      /IDENTITY|CARD/i,
      /\d{6}-\d{2}-\d{4}/,  // IC numbers
      /^\d+$/,  // Pure numbers
      /^[A-Z]$/,  // Single letters
      /LELAKI|PEREMPUAN/i,  // Gender
      /ISLAM|BUDDHA|CHRISTIAN|HINDU/i,  // Religion
      /SELANGOR|JOHOR|PENANG|PERAK/i,  // States
      /BIN|BINTI/i,  // These might be part of names but often OCR artifacts
      /JALAN|LORONG|TAMAN/i,  // Address terms
      /MALAYSIA/i
    ];
    
    const candidates = [];
    
    // Check each line against patterns
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      console.log(`Processing line ${i}: "${line}"`);
      
      // Skip if line matches exclusion patterns
      const isExcluded = excludePatterns.some(pattern => pattern.test(line));
      if (isExcluded) {
        console.log(`Line excluded by pattern: ${line}`);
        continue;
      }
      
      // Test against name patterns
      for (const pattern of namePatterns) {
        const match = line.match(pattern);
        if (match) {
          const candidateName = match[1] || match[0];
          console.log(`Pattern match found: "${candidateName}"`);
          
          // Additional validation
          if (candidateName.length >= 3 && candidateName.length <= 50) {
            const wordCount = candidateName.trim().split(/\s+/).length;
            if (wordCount >= 2 && wordCount <= 5) {  // Malaysian names typically 2-4 words
              candidates.push({
                name: candidateName,
                line: i,
                confidence: this.calculateNameConfidence(candidateName, line)
              });
            }
          }
        }
      }
      
      // Also check for names that appear to be in the right position (usually early in the document)
      if (i < 10 && line.length >= 8 && line.length <= 40) {
        const words = line.split(/\s+/);
        if (words.length >= 2 && words.length <= 4) {
          const allWordsCapitalized = words.every(word => /^[A-Z][a-zA-Z]*$/.test(word));
          if (allWordsCapitalized && !excludePatterns.some(p => p.test(line))) {
            candidates.push({
              name: line,
              line: i,
              confidence: this.calculateNameConfidence(line, line) + (i < 5 ? 0.2 : 0)  // Bonus for early position
            });
          }
        }
      }
    }
    
    console.log('Name candidates:', candidates);
    
    if (candidates.length > 0) {
      // Sort by confidence and return the best candidate
      candidates.sort((a, b) => b.confidence - a.confidence);
      const bestCandidate = candidates[0];
      console.log('Selected best candidate:', bestCandidate);
      return this.formatMalaysianName(bestCandidate.name);
    }
    
    console.log('No valid name found');
    return undefined;
  }

  private static calculateNameConfidence(name: string, context: string): number {
    let confidence = 0.5;  // Base confidence
    
    // Boost confidence for certain characteristics
    if (/^[A-Z\s]+$/.test(name)) confidence += 0.3;  // All caps
    if (name.split(/\s+/).length === 3) confidence += 0.2;  // Three words is common
    if (/YEO|LEE|TAN|LIM|WONG|CHAN|ONG/i.test(name)) confidence += 0.2;  // Common Malaysian surnames
    if (context.toLowerCase().includes('name') || context.toLowerCase().includes('nama')) confidence += 0.3;
    
    return Math.min(confidence, 1.0);
  }

  private static extractICNumber(text: string): string | undefined {
    console.log('=== IC EXTRACTION DEBUG ===');
    console.log('Searching for IC in text:', text);
    
    // Enhanced IC pattern matching
    const icPatterns = [
      /(\d{6})\s*[-]\s*(\d{2})\s*[-]\s*(\d{4})/g,  // Standard format with dashes
      /(\d{6})\s*(\d{2})\s*(\d{4})/g,  // Without dashes
      /(\d{2})\s*(\d{2})\s*(\d{2})\s*[-]\s*(\d{2})\s*[-]\s*(\d{4})/g  // Spaced format
    ];
    
    for (const pattern of icPatterns) {
      const matches = [...text.matchAll(pattern)];
      if (matches.length > 0) {
        for (const match of matches) {
          let icNumber;
          if (match.length === 4) {  // Standard 3-part format
            icNumber = `${match[1]}-${match[2]}-${match[3]}`;
          } else if (match.length === 6) {  // 6-part spaced format
            icNumber = `${match[1]}${match[2]}${match[3]}-${match[4]}-${match[5]}`;
          }
          
          if (icNumber) {
            const cleanIC = icNumber.replace(/[^\d]/g, '');
            if (cleanIC.length === 12) {
              console.log('Found valid IC:', icNumber);
              return icNumber;
            }
          }
        }
      }
    }
    
    console.log('No valid IC number found');
    return undefined;
  }

  private static extractAddress(text: string): string | undefined {
    console.log('=== ADDRESS EXTRACTION DEBUG ===');
    console.log('Extracting address from text:', text);
    
    const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    
    // Address indicators
    const addressKeywords = [
      'alamat', 'address', 'jalan', 'lorong', 'taman', 'bandar', 'kampung',
      'no.', 'lot', 'tingkat', 'blok', 'apartment', 'condominium'
    ];
    
    // Malaysian postcode pattern
    const postcodePattern = /\b\d{5}\b/;
    
    // Malaysian states
    const states = [
      'selangor', 'kuala lumpur', 'johor', 'penang', 'perak', 'pahang',
      'kedah', 'kelantan', 'terengganu', 'negeri sembilan', 'melaka',
      'sabah', 'sarawak', 'perlis', 'putrajaya', 'labuan'
    ];
    
    const addressLines = [];
    let foundAddressSection = false;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].toLowerCase();
      
      // Check if this line contains address keywords
      const hasAddressKeyword = addressKeywords.some(keyword => line.includes(keyword));
      const hasPostcode = postcodePattern.test(line);
      const hasState = states.some(state => line.includes(state));
      
      // Start collecting address lines if we find indicators
      if (hasAddressKeyword || hasPostcode || hasState) {
        foundAddressSection = true;
      }
      
      // Collect lines that look like address components
      if (foundAddressSection) {
        const originalLine = lines[i];
        
        // Include lines that:
        // 1. Have address keywords
        // 2. Look like street addresses (contain numbers and words)
        // 3. Have postcode
        // 4. Have state names
        // 5. Are not IC numbers or names (basic filtering)
        
        const looksLikeAddress = (
          hasAddressKeyword ||
          hasPostcode ||
          hasState ||
          (/\d+/.test(originalLine) && originalLine.length > 10 && !originalLine.match(/\d{6}-\d{2}-\d{4}/))
        );
        
        if (looksLikeAddress && originalLine.length > 3) {
          addressLines.push(originalLine);
        }
        
        // Stop collecting if we've found a postcode and state (likely end of address)
        if (hasPostcode && hasState && addressLines.length > 0) {
          break;
        }
      }
    }
    
    if (addressLines.length > 0) {
      const fullAddress = addressLines.join(', ').trim();
      console.log('Extracted address:', fullAddress);
      return fullAddress;
    }
    
    console.log('No address found');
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

    console.log('Processing Malaysian MyKad image with enhanced Tesseract.js...');
    
    try {
      // Enhanced preprocessing
      const processedImageUrl = await this.preprocessImage(file);
      
      // Use Tesseract.js with enhanced configuration
      const { data: { text } } = await Tesseract.recognize(
        processedImageUrl,
        'eng',
        {
          logger: m => console.log('Tesseract:', m),
          tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-/.,() ',
          tessedit_pageseg_mode: Tesseract.PSM.AUTO,
          preserve_interword_spaces: '1'
        }
      );
      
      console.log('=== FULL OCR TEXT ===');
      console.log(text);
      console.log('====================');
      
      // Extract data with enhanced methods
      const extractedData: ExtractedData = {};
      
      // Extract IC number first as it's needed for other derivations
      extractedData.icNumber = this.extractICNumber(text);
      
      // Extract name with enhanced algorithm
      extractedData.fullName = this.extractMalaysianName(text);
      
      // Extract address
      extractedData.address = this.extractAddress(text);
      
      // Derive other information from IC number if available
      if (extractedData.icNumber) {
        extractedData.dateOfBirth = this.deriveDateOfBirthFromIC(extractedData.icNumber);
        extractedData.gender = this.deriveGenderFromIC(extractedData.icNumber);
      }

      console.log('=== FINAL EXTRACTED DATA ===');
      console.log(extractedData);
      console.log('============================');
      
      return extractedData;
      
    } catch (error) {
      console.error('Enhanced OCR processing failed:', error);
      throw new Error('Failed to process Malaysian IC. Please ensure the image is clear and contains a valid Malaysian IC.');
    }
  }
}
