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
      // Enhanced OCR configuration specifically for Malaysian MyKad
      const result = await Tesseract.recognize(imageFile, 'eng+msa', {
        logger: m => console.log(m),
      });
      
      console.log('Raw OCR text:', result.data.text);
      console.log('OCR confidence:', result.data.confidence);
      
      return {
        text: result.data.text,
        confidence: result.data.confidence
      };
    } catch (error) {
      console.error('OCR extraction failed:', error);
      throw new Error('Failed to extract text from image');
    }
  }

  private static async extractFrontPartOnly(imageFile: File): Promise<File> {
    try {
      // Create canvas to extract only the front part of the IC (red box area)
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      
      const img = new Image();
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = URL.createObjectURL(imageFile);
      });

      // Focus on the front part only (top portion of the IC)
      // Assuming typical MyKad dimensions, extract top 60% to avoid back side interference
      const frontHeight = Math.floor(img.height * 0.6);
      canvas.width = img.width;
      canvas.height = frontHeight;
      
      // Draw only the front part
      ctx.drawImage(img, 0, 0, img.width, frontHeight, 0, 0, img.width, frontHeight);

      // Convert canvas to blob
      const blob = await new Promise<Blob>((resolve) => {
        canvas.toBlob((blob) => resolve(blob!), 'image/png');
      });

      return new File([blob], 'front-only.png', { type: 'image/png' });
    } catch (error) {
      console.error('Front extraction failed:', error);
      throw new Error('Failed to extract front part of IC');
    }
  }

  private static async extractNameRegion(imageFile: File): Promise<OCRResult> {
    try {
      // Create canvas to extract the name region (green box area)
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      
      const img = new Image();
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = URL.createObjectURL(imageFile);
      });

      // Define name region based on typical MyKad layout (green box area)
      // Name is typically positioned below the IC number and to the left of the photo
      const nameRegion = {
        left: Math.floor(img.width * 0.05),    // Start from left edge
        top: Math.floor(img.height * 0.25),    // Below IC number area
        width: Math.floor(img.width * 0.55),   // Width to avoid photo area
        height: Math.floor(img.height * 0.12)  // Height for name area only
      };

      // Set canvas size to region dimensions
      canvas.width = nameRegion.width;
      canvas.height = nameRegion.height;
      
      // Draw the specific name region
      ctx.drawImage(
        img, 
        nameRegion.left, nameRegion.top, nameRegion.width, nameRegion.height,
        0, 0, nameRegion.width, nameRegion.height
      );

      // Preprocess specifically for name recognition
      this.preprocessForName(canvas);

      // Convert canvas to blob
      const blob = await new Promise<Blob>((resolve) => {
        canvas.toBlob((blob) => resolve(blob!), 'image/png');
      });

      const regionFile = new File([blob], 'name-region.png', { type: 'image/png' });

      // Enhanced OCR for name region with specific settings
      const result = await Tesseract.recognize(regionFile, 'eng', {
        logger: m => console.log('Name Region OCR:', m),
        tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz',
        tessedit_pageseg_mode: Tesseract.PSM.SINGLE_BLOCK
      });
      
      console.log('Name Region OCR text:', result.data.text);
      console.log('Name Region OCR confidence:', result.data.confidence);
      
      return {
        text: result.data.text,
        confidence: result.data.confidence
      };
    } catch (error) {
      console.error('Name region OCR extraction failed:', error);
      throw new Error('Failed to extract text from name region');
    }
  }

  private static preprocessForName(canvas: HTMLCanvasElement): HTMLCanvasElement {
    const ctx = canvas.getContext('2d')!;
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    // Enhanced preprocessing specifically for name recognition
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      
      // Convert to grayscale
      const gray = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
      
      // Apply strong contrast for clear text separation
      const enhanced = gray > 160 ? 255 : gray < 80 ? 0 : gray;
      
      data[i] = enhanced;     // Red
      data[i + 1] = enhanced; // Green
      data[i + 2] = enhanced; // Blue
      // Alpha channel remains unchanged
    }

    ctx.putImageData(imageData, 0, 0);
    return canvas;
  }

  private static preprocessImage(canvas: HTMLCanvasElement): HTMLCanvasElement {
    const ctx = canvas.getContext('2d')!;
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    // Enhance contrast and convert to grayscale
    for (let i = 0; i < data.length; i += 4) {
      const gray = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
      
      // Apply threshold for better text clarity
      const threshold = gray > 128 ? 255 : 0;
      
      data[i] = threshold;     // Red
      data[i + 1] = threshold; // Green
      data[i + 2] = threshold; // Blue
      // Alpha channel remains unchanged
    }

    ctx.putImageData(imageData, 0, 0);
    return canvas;
  }

  private static extractICNumber(text: string): string | undefined {
    console.log('Searching for IC number in text:', text);
    
    // Enhanced Malaysian IC patterns with better OCR error handling
    const icPatterns = [
      /\b\d{6}[-\s]*\d{2}[-\s]*\d{4}\b/g,           // Standard format with optional spaces
      /\b\d{12}\b/g,                                 // 12 consecutive digits
      /\b\d{6}\s+\d{2}\s+\d{4}\b/g,                // Space separated
      /\b\d{6}[oO0]\d{1}[-\s]*\d{4}\b/g,           // OCR might confuse O with 0
      /\b\d{6}[lI1]\d{1}[-\s]*\d{4}\b/g,           // OCR might confuse 1 with l or I
    ];
    
    for (const pattern of icPatterns) {
      const matches = text.match(pattern);
      if (matches) {
        for (const match of matches) {
          let icNumber = match
            .replace(/[oO]/g, '0')  // Convert O to 0
            .replace(/[lI]/g, '1')  // Convert l,I to 1
            .replace(/\s/g, '');    // Remove spaces
          
          // Validate the IC number format
          if (icNumber.length === 12 && /^\d{12}$/.test(icNumber)) {
            // Format to standard XXXXXX-XX-XXXX
            icNumber = `${icNumber.substring(0, 6)}-${icNumber.substring(6, 8)}-${icNumber.substring(8, 12)}`;
            console.log('Extracted and formatted IC number:', icNumber);
            return icNumber;
          }
        }
      }
    }
    
    console.log('No valid IC number found');
    return undefined;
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

  private static extractNameFromRegion(text: string): string | undefined {
    console.log('Extracting name from region text:', text);
    
    // Clean the text and remove system artifacts
    const cleanedText = text
      .replace(/KETUA\s*PENGARAH/gi, '')     // Remove system text
      .replace(/PENDAFTARAN\s*NEGARA/gi, '') // Remove system text
      .replace(/MALAYSIA/gi, '')              // Remove country name
      .replace(/KAD\s*PENGENALAN/gi, '')     // Remove card type text
      .replace(/[|_=~`@#$%^&*()+=\[\]{}\\:";'<>?,./]/g, ' ') // Remove special chars
      .replace(/\s+/g, ' ')                   // Normalize spaces
      .trim()
      .toUpperCase();
    
    console.log('Cleaned region text:', cleanedText);
    
    // Split into lines and process each
    const lines = cleanedText.split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);
    
    for (const line of lines) {
      const processedLine = line
        .replace(/[^A-Z\s]/g, '') // Keep only letters and spaces
        .replace(/\s+/g, ' ')     // Normalize spaces
        .trim();
      
      if (this.isValidName(processedLine)) {
        console.log('Found valid name from region:', processedLine);
        return this.formatMalaysianName(processedLine);
      }
    }
    
    // If no valid lines found, try the entire cleaned text
    const fullCleanedText = cleanedText
      .replace(/[^A-Z\s]/g, '') // Keep only letters and spaces
      .replace(/\s+/g, ' ')     // Normalize spaces
      .trim();
    
    if (this.isValidName(fullCleanedText)) {
      console.log('Found valid name from full text:', fullCleanedText);
      return this.formatMalaysianName(fullCleanedText);
    }
    
    console.log('No valid name found in region text');
    return undefined;
  }

  private static isValidName(text: string): boolean {
    // Must be reasonable length
    if (text.length < 3 || text.length > 50) return false;
    
    // Should contain mostly letters
    const letterCount = (text.match(/[A-Z]/g) || []).length;
    if (letterCount < 4) return false;
    
    // Should have at least 2 words for Malaysian names
    const words = text.split(/\s+/).filter(word => word.length > 1);
    if (words.length < 2 || words.length > 6) return false;
    
    // Each word should be alphabetic only
    const validWords = words.filter(word => /^[A-Z]+$/.test(word) && word.length > 1);
    if (validWords.length < 2) return false;
    
    // Reject if contains system keywords
    const systemKeywords = ['KETUA', 'PENGARAH', 'MALAYSIA', 'PENDAFTARAN', 'NEGARA', 'KAD', 'PENGENALAN'];
    if (systemKeywords.some(keyword => text.includes(keyword))) return false;
    
    return true;
  }

  private static extractFullNameWithRegion(imageFile: File, fullText: string): Promise<string | undefined> {
    console.log('Starting enhanced name extraction with region detection');
    
    // Try to extract from specific name region first
    try {
      // Define name region based on typical MyKad layout
      // Name is typically in the upper portion, below the photo
      const nameRegion = {
        left: Math.floor(0.1 * 500), // Assuming typical card width
        top: Math.floor(0.3 * 300),  // Start below photo area
        width: Math.floor(0.8 * 500), // Most of card width
        height: Math.floor(0.2 * 300) // Height for name area
      };

      const regionResult = await this.extractTextFromRegion(imageFile, nameRegion);
      const regionName = this.extractNameFromText(regionResult.text);
      
      if (regionName && this.isValidMalaysianName(regionName)) {
        console.log('Successfully extracted name from region:', regionName);
        return this.formatMalaysianName(regionName);
      }
    } catch (error) {
      console.log('Region extraction failed, falling back to full text:', error);
    }

    // Fallback to full text extraction
    return this.extractFullName(fullText);
  }

  private static extractNameFromText(text: string): string | undefined {
    console.log('Extracting name from text:', text);
    
    // Clean and split text into lines
    const lines = text.split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);
    
    // Clean each line and look for name patterns
    for (const line of lines) {
      const cleanedLine = line
        .replace(/[|_=~`@#$%^&*()+=\[\]{}\\:";'<>?,./]/g, ' ') // Remove special chars
        .replace(/\s+/g, ' ') // Normalize spaces
        .trim()
        .toUpperCase();
      
      console.log('Processing line for name:', cleanedLine);
      
      // Look for Malaysian name patterns
      if (this.couldBeMalaysianName(cleanedLine)) {
        // Additional validation for common OCR mistakes
        const correctedName = this.correctCommonOCRErrors(cleanedLine);
        if (this.isValidMalaysianName(correctedName)) {
          console.log('Found valid name:', correctedName);
          return correctedName;
        }
      }
    }
    
    return undefined;
  }

  private static correctCommonOCRErrors(text: string): string {
    // Fix common OCR errors for Malaysian names
    return text
      .replace(/\b0\b/g, 'O') // Replace standalone 0 with O
      .replace(/\bl\b/g, 'I') // Replace standalone l with I
      .replace(/\b1\b/g, 'I') // Replace standalone 1 with I
      .replace(/KETUA PENGARAH/gi, '') // Remove system text
      .replace(/\bJ\b$/g, '') // Remove trailing J
      .replace(/\s+/g, ' ') // Normalize spaces
      .trim();
  }

  private static extractFullName(text: string): string | undefined {
    console.log('Starting name extraction from OCR text');
    
    // Split text into lines and clean them
    const lines = text.split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);
    
    console.log('OCR text lines:', lines);
    
    // Clean and normalize each line
    const cleanedLines = lines.map(line => {
      return line
        .replace(/[|_=~`]/g, '')           // Remove OCR artifacts
        .replace(/\s+/g, ' ')             // Normalize spaces
        .replace(/[^\w\s@/-]/g, '')       // Keep only alphanumeric, spaces, and common symbols
        .trim()
        .toUpperCase();
    }).filter(line => line.length > 2);
    
    console.log('Cleaned lines for name extraction:', cleanedLines);
    
    // Strategy 1: Find IC number and look for name above it
    let icLineIndex = -1;
    for (let i = 0; i < cleanedLines.length; i++) {
      if (/\d{6}[-\s]?\d{2}[-\s]?\d{4}/.test(cleanedLines[i])) {
        icLineIndex = i;
        console.log('Found IC at line', i, ':', cleanedLines[i]);
        break;
      }
    }
    
    // Look for name in lines above IC
    if (icLineIndex > 0) {
      for (let i = icLineIndex - 1; i >= 0; i--) {
        const line = cleanedLines[i];
        
        if (this.isValidMalaysianName(line)) {
          console.log('Found name above IC:', line);
          return this.formatMalaysianName(line);
        }
      }
    }
    
    // Strategy 2: Look for Malaysian name patterns throughout the text
    for (const line of cleanedLines) {
      if (this.isValidMalaysianName(line)) {
        console.log('Found name via pattern matching:', line);
        return this.formatMalaysianName(line);
      }
    }
    
    // Strategy 3: Look for lines with multiple words that could be names
    for (const line of cleanedLines) {
      if (this.couldBeMalaysianName(line)) {
        console.log('Found potential name:', line);
        return this.formatMalaysianName(line);
      }
    }
    
    console.log('No valid name found in OCR text');
    return undefined;
  }
  
  private static isValidMalaysianName(line: string): boolean {
    // Skip obvious system text
    if (this.isSystemText(line)) return false;
    
    // Must be reasonable length
    if (line.length < 3 || line.length > 50) return false;
    
    // Should contain mostly letters
    const letterCount = (line.match(/[A-Z]/g) || []).length;
    if (letterCount < 4) return false;
    
    // Should have at least 2 words for Malaysian names
    const words = line.split(/\s+/).filter(word => word.length > 1);
    if (words.length < 2) return false;
    
    // Each word should be mostly alphabetic
    const validWords = words.filter(word => /^[A-Z]+$/.test(word) && word.length > 1);
    if (validWords.length < 2) return false;
    
    // Check for common Malaysian name patterns
    const malayPatterns = /BIN|BINTI|A\/L|A\/P|MOHD|MUHAMMAD|SITI|NUR/;
    const hasCommonPattern = malayPatterns.test(line);
    
    // Higher confidence if contains Malaysian name patterns
    if (hasCommonPattern) return true;
    
    // Otherwise, check if it's a reasonable name format
    return validWords.length >= 2 && letterCount / line.length > 0.6;
  }
  
  private static couldBeMalaysianName(line: string): boolean {
    if (this.isSystemText(line)) return false;
    
    const words = line.split(/\s+/).filter(word => word.length > 1);
    if (words.length < 2 || words.length > 6) return false;
    
    // All words should be alphabetic
    const allAlphabetic = words.every(word => /^[A-Z]+$/.test(word));
    
    return allAlphabetic && line.length >= 6 && line.length <= 40;
  }
  
  private static isSystemText(line: string): boolean {
    const systemKeywords = [
      'MALAYSIA', 'IDENTITY', 'CARD', 'MYKAD', 'PENDAFTARAN', 'NEGARA',
      'ALAMAT', 'ADDRESS', 'WARGANEGARA', 'CITIZENSHIP', 'JANTINA', 'SEX',
      'TARIKH', 'LAHIR', 'DATE', 'BIRTH', 'TEMPAT', 'PLACE', 'KAD', 'PENGENALAN',
      'NATIONALITY', 'RELIGION', 'AGAMA', 'RACE', 'BANGSA', 'KETUA', 'PENGARAH'
    ];
    
    // Check for system keywords
    if (systemKeywords.some(keyword => line.includes(keyword))) return true;
    
    // Check for pure numbers or symbols
    if (/^\d+$/.test(line) || /^[-\s@/]+$/.test(line)) return true;
    
    // Check for very short or very long lines
    if (line.length < 3 || line.length > 50) return true;
    
    return false;
  }
  
  private static formatMalaysianName(name: string): string {
    // Clean up the name and ensure proper capitalization
    return name
      .split(/\s+/)
      .map(word => word.charAt(0) + word.slice(1).toLowerCase())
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

    console.log('Processing Malaysian MyKad image for OCR...');
    
    // Step 1: Extract only the front part of the IC
    const frontOnlyFile = await this.extractFrontPartOnly(imageFile);
    
    // Step 2: Get full OCR text from front part only
    const frontOcrResult = await this.extractTextFromImage(frontOnlyFile);
    
    // Step 3: Extract name from specific region (green box)
    let fullName: string | undefined;
    try {
      const nameRegionResult = await this.extractNameRegion(frontOnlyFile);
      fullName = this.extractNameFromRegion(nameRegionResult.text);
      console.log('Name extracted from region:', fullName);
    } catch (error) {
      console.log('Region-based name extraction failed, using fallback:', error);
      // Fallback to previous method if region extraction fails
      fullName = this.extractFullName(frontOcrResult.text);
    }
    
    // Step 4: Extract IC number from front part text
    const icNumber = this.extractICNumber(frontOcrResult.text);
    
    if (frontOcrResult.confidence < 50) {
      console.warn('Low OCR confidence detected:', frontOcrResult.confidence);
    }

    const extractedData: ExtractedData = {
      fullName: fullName,
      icNumber: icNumber,
      dateOfBirth: this.deriveDateOfBirthFromIC(icNumber || ''),
      gender: this.deriveGenderFromIC(icNumber || ''),
    };

    console.log('Final extracted data from Malaysian MyKad:', extractedData);
    return extractedData;
  }
}
