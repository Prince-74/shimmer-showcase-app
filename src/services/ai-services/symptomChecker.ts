import { supabase } from "@/integrations/supabase/client";

export interface SymptomAnalysisResult {
  condition: string;
  urgency: 'Low' | 'Medium' | 'High';
  explanation: string;
  recommendations: string;
}

/**
 * AI-powered symptom checker service
 * 
 * CUSTOMIZATION GUIDE:
 * - To modify the AI's medical advice style, edit the system prompt in the edge function
 * - To change response time vs accuracy, switch between AI models in the edge function
 * - To add multilingual support, pass language preference in the request
 * 
 * FUTURE ENHANCEMENTS:
 * - Add symptom history tracking for better diagnosis
 * - Integrate with electronic health records
 * - Add image-based symptom analysis (rashes, wounds, etc.)
 * - Implement follow-up question flow for ambiguous symptoms
 */
export const analyzeSymptoms = async (
  symptoms: string,
  inputType: 'text' | 'voice' = 'text'
): Promise<SymptomAnalysisResult> => {
  try {
    const { data, error } = await supabase.functions.invoke('ai-symptom-checker', {
      body: { symptoms, inputType }
    });

    if (error) throw error;

    return data as SymptomAnalysisResult;
  } catch (error) {
    console.error('Error analyzing symptoms:', error);
    throw new Error('Failed to analyze symptoms. Please try again.');
  }
};
