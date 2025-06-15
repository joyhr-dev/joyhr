
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    if (req.method !== 'POST') {
      return new Response('Method not allowed', { 
        status: 405, 
        headers: corsHeaders 
      });
    }

    const formData = await req.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return new Response(JSON.stringify({ error: 'No file provided' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log('Processing file:', file.name, 'Size:', file.size);

    // Convert file to base64 for Python processing
    const arrayBuffer = await file.arrayBuffer();
    const base64Image = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));

    // Python script for EasyOCR processing
    const pythonScript = `
import easyocr
import base64
import io
import sys
from PIL import Image
import json
import re

def extract_malaysian_data(text):
    """Extract Malaysian IC data from OCR text"""
    data = {}
    
    # Extract IC number
    ic_patterns = [
        r'(\\d{6})\\s*[-]\\s*(\\d{2})\\s*[-]\\s*(\\d{4})',
        r'(\\d{6})\\s*(\\d{2})\\s*(\\d{4})'
    ]
    
    for pattern in ic_patterns:
        match = re.search(pattern, text)
        if match:
            if len(match.groups()) == 3:
                data['icNumber'] = f"{match.group(1)}-{match.group(2)}-{match.group(3)}"
                # Derive date of birth from IC
                year = int(match.group(1)[:2])
                month = int(match.group(1)[2:4])
                day = int(match.group(1)[4:6])
                full_year = 2000 + year if year <= 30 else 1900 + year
                data['dateOfBirth'] = f"{full_year}-{month:02d}-{day:02d}"
                # Derive gender from IC (last digit)
                last_digit = int(match.group(3)[-1])
                data['gender'] = 'male' if last_digit % 2 == 1 else 'female'
            break
    
    # Extract name (enhanced pattern for Malaysian names)
    name_patterns = [
        r'(?:NAMA|NAME)\\s*:?\\s*([A-Z][A-Za-z\\s]{3,50})',
        r'^([A-Z]{2,}\\s+[A-Z]{2,}(?:\\s+[A-Z]{2,})?)$',
        r'^([A-Z][a-z]+(?:\\s+[A-Z][a-z]+){1,4})$'
    ]
    
    lines = text.split('\\n')
    for line in lines:
        line = line.strip()
        if len(line) < 6 or len(line) > 50:
            continue
            
        # Skip lines with common exclusions
        exclusions = ['MALAYSIA', 'MYKAD', 'WARGANEGARA', 'IDENTITY', 'CARD']
        if any(exc in line.upper() for exc in exclusions):
            continue
            
        for pattern in name_patterns:
            match = re.search(pattern, line)
            if match:
                name = match.group(1) if match.lastindex else match.group(0)
                if is_valid_malaysian_name(name):
                    data['fullName'] = format_name(name)
                    break
        if 'fullName' in data:
            break
    
    return data

def is_valid_malaysian_name(name):
    """Validate if text looks like a Malaysian name"""
    words = name.strip().split()
    if len(words) < 2 or len(words) > 5:
        return False
    
    # Check if all words start with letters
    for word in words:
        if not word[0].isalpha() or len(word) < 2:
            return False
    
    # Should not contain numbers or special chars
    if not re.match(r'^[A-Za-z\\s]+$', name):
        return False
        
    return True

def format_name(name):
    """Format name to proper case"""
    return ' '.join(word.capitalize() for word in name.split())

# Read base64 image from stdin
base64_data = sys.stdin.read().strip()

try:
    # Decode base64 image
    image_data = base64.b64decode(base64_data)
    image = Image.open(io.BytesIO(image_data))
    
    # Initialize EasyOCR reader for English and Malay
    reader = easyocr.Reader(['en', 'ms'])
    
    # Perform OCR
    results = reader.readtext(image, detail=0)
    
    # Combine all text
    full_text = '\\n'.join(results)
    
    # Extract Malaysian IC data
    extracted_data = extract_malaysian_data(full_text)
    
    # Output results
    output = {
        'success': True,
        'extractedData': extracted_data,
        'fullText': full_text
    }
    
    print(json.dumps(output))
    
except Exception as e:
    error_output = {
        'success': False,
        'error': str(e)
    }
    print(json.dumps(error_output))
`;

    // Save Python script to temp file
    const scriptPath = '/tmp/easyocr_script.py';
    await Deno.writeTextFile(scriptPath, pythonScript);

    // Run Python script with EasyOCR
    const process = new Deno.Command('python3', {
      args: [scriptPath],
      stdin: 'piped',
      stdout: 'piped',
      stderr: 'piped',
    });

    const child = process.spawn();

    // Send base64 image to Python script
    const writer = child.stdin.getWriter();
    await writer.write(new TextEncoder().encode(base64Image));
    await writer.close();

    // Get results
    const { code, stdout, stderr } = await child.output();

    if (code !== 0) {
      const error = new TextDecoder().decode(stderr);
      console.error('Python script error:', error);
      throw new Error(`EasyOCR processing failed: ${error}`);
    }

    const output = new TextDecoder().decode(stdout);
    const result = JSON.parse(output);

    if (!result.success) {
      throw new Error(result.error);
    }

    console.log('EasyOCR extraction successful:', result.extractedData);

    return new Response(JSON.stringify(result.extractedData), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in easyocr-extract function:', error);
    return new Response(JSON.stringify({ 
      error: error.message || 'Failed to process document with EasyOCR' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
