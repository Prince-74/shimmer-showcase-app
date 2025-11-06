import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { reportText, reportImage } = await req.json();

    // CUSTOMIZATION TIP: Modify the system prompt to extract specific medical parameters
    // relevant to your region or specialty (e.g., add local normal ranges for lab values)
    const systemPrompt = `You are an AI medical report analyzer for AI-MED platform.
Analyze medical reports and provide:
1. Extracted key text from report
2. Simplified summary in layman's terms
3. Detected medical parameters with values
4. Status for each parameter (normal/abnormal)

Be clear and avoid medical jargon. Format as JSON:
{
  "extractedText": "...",
  "summary": "...",
  "parameters": [
    { "name": "...", "value": "...", "status": "normal|abnormal", "unit": "..." }
  ]
}`;

    const messages: any[] = [
      { role: 'system', content: systemPrompt }
    ];

    // Handle image-based reports (OCR capability)
    if (reportImage) {
      messages.push({
        role: 'user',
        content: [
          { type: 'text', text: 'Analyze this medical report image and extract all medical information.' },
          { type: 'image_url', image_url: { url: reportImage } }
        ]
      });
    } else if (reportText) {
      messages.push({
        role: 'user',
        content: `Analyze this medical report text:\n\n${reportText}`
      });
    } else {
      throw new Error('No report data provided');
    }

    console.log('Calling AI for report analysis...');

    // CUSTOMIZATION TIP: For image-heavy reports with complex layouts, 
    // consider using "google/gemini-2.5-pro" for better OCR and understanding
    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash', // Good balance for OCR and text analysis
        messages: messages,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Payment required. Please add credits to your workspace." }), {
          status: 402,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      throw new Error(`AI API error: ${response.status}`);
    }

    const data = await response.json();
    const aiResponse = data.choices[0].message.content;

    console.log('AI Response:', aiResponse);

    let result;
    try {
      result = JSON.parse(aiResponse);
    } catch (e) {
      // Fallback if AI doesn't return valid JSON
      result = {
        extractedText: aiResponse.substring(0, 500),
        summary: "Report analyzed. Please review the extracted text.",
        parameters: []
      };
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in report analyzer:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
