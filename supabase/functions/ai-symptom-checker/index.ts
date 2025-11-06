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
    const { symptoms, inputType } = await req.json();

    // CUSTOMIZATION TIP: Adjust the system prompt to better fit your medical guidelines
    // You can add specific medical protocols, regional healthcare standards, or language preferences
    const systemPrompt = `You are an AI medical assistant for AI-MED telemedicine platform. 
Analyze symptoms and provide:
1. Most likely condition(s)
2. Urgency level (Low/Medium/High)
3. Brief explanation in simple language
4. Recommendations

Be empathetic and clear. For rural users with limited medical knowledge, use simple terms.
Format response as JSON: { "condition": "...", "urgency": "Low|Medium|High", "explanation": "...", "recommendations": "..." }`;

    const userPrompt = inputType === 'voice' 
      ? `Voice input transcription: "${symptoms}". Analyze these symptoms.`
      : `Text symptoms: "${symptoms}". Analyze these symptoms.`;

    console.log('Calling AI for symptom analysis...');
    
    // CUSTOMIZATION TIP: Change model based on your needs
    // - Use "google/gemini-2.5-pro" for complex medical analysis with higher accuracy
    // - Use "google/gemini-2.5-flash-lite" for faster response times with lower cost
    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash', // Default balanced model
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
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

    // Parse JSON response
    let result;
    try {
      result = JSON.parse(aiResponse);
    } catch (e) {
      // If AI doesn't return valid JSON, create structured response
      result = {
        condition: "Analysis completed",
        urgency: "Medium",
        explanation: aiResponse,
        recommendations: "Please consult a healthcare provider for accurate diagnosis."
      };
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in symptom checker:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
