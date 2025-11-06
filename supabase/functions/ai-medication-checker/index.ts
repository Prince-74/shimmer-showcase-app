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
    const { medications } = await req.json();

    if (!medications || medications.length === 0) {
      throw new Error('No medications provided');
    }

    // CUSTOMIZATION TIP: Update the system prompt to include local drug databases,
    // regional medication naming conventions, or specific interaction guidelines
    const systemPrompt = `You are an AI medication interaction checker for AI-MED platform.
Analyze the provided list of medications and check for:
1. Drug-drug interactions
2. Severity level (Low/Medium/High)
3. Clear explanation of the interaction
4. Safer alternatives if high-risk interactions found

Be thorough but clear. Use simple language.
Format as JSON:
{
  "hasInteractions": true/false,
  "overallRisk": "Low|Medium|High",
  "interactions": [
    {
      "drugs": ["Drug A", "Drug B"],
      "severity": "Low|Medium|High",
      "description": "...",
      "recommendation": "..."
    }
  ],
  "safeAlternatives": ["..."]
}`;

    const medicationList = Array.isArray(medications) 
      ? medications.join(', ') 
      : medications;

    const userPrompt = `Check for drug interactions in this medication list: ${medicationList}`;

    console.log('Calling AI for medication interaction check...');

    // CUSTOMIZATION TIP: For comprehensive drug interaction analysis,
    // "google/gemini-2.5-pro" provides more detailed pharmaceutical knowledge
    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash', // Good balance for medication analysis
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

    let result;
    try {
      result = JSON.parse(aiResponse);
    } catch (e) {
      // Fallback structure
      result = {
        hasInteractions: false,
        overallRisk: "Low",
        interactions: [],
        safeAlternatives: [],
        note: aiResponse
      };
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in medication checker:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
