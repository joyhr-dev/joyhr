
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

    console.log('Processing Malaysian MyKad image with EasyOCR...');
    
    try {
      // Create FormData to send file to edge function
      const formData = new FormData();
      formData.append('file', file);

      // Call our EasyOCR edge function
      const response = await fetch('https://npwflwnbpfctwjtuwzek.supabase.co/functions/v1/easyocr-extract', {
        method: 'POST',
        body: formData,
        headers: {
          'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5wd2Zsd25icGZjdHdqdHV3emVrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDk5MTg4ODUsImV4cCI6MjA2NTQ5NDg4NX0.fEoRPNjfzyATmTw9oGd5E2MgTBN0S-TB2I3uoy7KERE`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`EasyOCR API error: ${errorText}`);
      }

      const extractedData = await response.json();

      console.log('=== EASYOCR EXTRACTED DATA ===');
      console.log(extractedData);
      console.log('==============================');
      
      return extractedData;
      
    } catch (error) {
      console.error('EasyOCR processing failed:', error);
      throw new Error('Failed to process Malaysian IC with EasyOCR. Please ensure the image is clear and contains a valid Malaysian IC.');
    }
  }
}
