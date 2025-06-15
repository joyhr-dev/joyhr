
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.0'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface OCRRequest {
  image: string; // base64 encoded image
  type: string; // 'malaysian_ic' or other types
}

interface OCRResponse {
  text: string;
  confidence?: number;
  error?: string;
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { image, type }: OCRRequest = await req.json();

    if (!image) {
      return new Response(
        JSON.stringify({ error: 'Image data is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const apiKey = Deno.env.get('GOOGLE_CLOUD_VISION_API_KEY');
    if (!apiKey) {
      console.error('Google Cloud Vision API key not configured');
      return new Response(
        JSON.stringify({ 
          error: 'Google Cloud Vision API key not configured. Please add GOOGLE_CLOUD_VISION_API_KEY to your Supabase project secrets.' 
        }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Processing OCR request with Google Cloud Vision API');

    // Call Google Cloud Vision API
    const visionResponse = await fetch(
      `https://vision.googleapis.com/v1/images:annotate?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          requests: [
            {
              image: {
                content: image,
              },
              features: [
                {
                  type: 'TEXT_DETECTION',
                  maxResults: 1,
                },
              ],
            },
          ],
        }),
      }
    );

    if (!visionResponse.ok) {
      const errorText = await visionResponse.text();
      console.error('Google Cloud Vision API error:', errorText);
      
      // Parse the error to provide more helpful messages
      let errorMessage = 'Google Cloud Vision API error';
      try {
        const errorData = JSON.parse(errorText);
        if (errorData.error) {
          if (errorData.error.code === 403 && errorData.error.message.includes('Vision API has not been used')) {
            errorMessage = 'Google Cloud Vision API is not enabled. Please enable it in your Google Cloud Console at: https://console.developers.google.com/apis/api/vision.googleapis.com/overview';
          } else if (errorData.error.code === 400) {
            errorMessage = 'Invalid request to Google Cloud Vision API. Please check your image format.';
          } else if (errorData.error.code === 401) {
            errorMessage = 'Invalid API key for Google Cloud Vision API.';
          } else {
            errorMessage = errorData.error.message || 'Google Cloud Vision API error';
          }
        }
      } catch (parseError) {
        console.error('Failed to parse error response:', parseError);
      }
      
      return new Response(
        JSON.stringify({ error: errorMessage }),
        { status: visionResponse.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const visionResult = await visionResponse.json();
    
    console.log('Google Cloud Vision response received');
    console.log('Response structure:', JSON.stringify(visionResult, null, 2));

    // Extract text from the response
    const annotations = visionResult.responses?.[0]?.textAnnotations;
    if (!annotations || annotations.length === 0) {
      console.log('No text detected in image');
      return new Response(
        JSON.stringify({ 
          text: '', 
          confidence: 0,
          error: 'No text detected in the uploaded image. Please ensure the image is clear and contains readable text.'
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // The first annotation contains all detected text
    const detectedText = annotations[0].description;
    const confidence = annotations[0].score || 0;

    console.log('Extracted text length:', detectedText?.length || 0);
    console.log('Confidence score:', confidence);

    const response: OCRResponse = {
      text: detectedText || '',
      confidence: confidence,
    };

    return new Response(
      JSON.stringify(response),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('OCR processing error:', error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : 'Internal server error during OCR processing'
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
