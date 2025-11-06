import { supabase } from "@/integrations/supabase/client";

export interface DrugInteraction {
  drugs: string[];
  severity: 'Low' | 'Medium' | 'High';
  description: string;
  recommendation: string;
}

export interface MedicationCheckResult {
  hasInteractions: boolean;
  overallRisk: 'Low' | 'Medium' | 'High';
  interactions: DrugInteraction[];
  safeAlternatives?: string[];
  note?: string;
}

/**
 * AI-powered medication interaction checker
 * 
 * CUSTOMIZATION GUIDE:
 * - To include local drug databases, update the system prompt with regional medication names
 * - To add food-drug interactions, extend the prompt to ask about dietary habits
 * - To improve accuracy, switch to gemini-2.5-pro for more comprehensive pharmaceutical knowledge
 * 
 * FUTURE ENHANCEMENTS:
 * - Add patient allergy checking against prescribed medications
 * - Implement dosage verification based on age, weight, and medical conditions
 * - Add reminder system for medication schedules
 * - Support for barcode/QR code scanning of medicine packages
 * - Integration with pharmacy inventory for availability checking
 * - Add contraindication checking based on patient medical history
 */
export const checkMedicationInteractions = async (
  medications: string[]
): Promise<MedicationCheckResult> => {
  try {
    if (!medications || medications.length === 0) {
      throw new Error('Please provide at least one medication');
    }

    const { data, error } = await supabase.functions.invoke('ai-medication-checker', {
      body: { medications }
    });

    if (error) throw error;

    return data as MedicationCheckResult;
  } catch (error) {
    console.error('Error checking medication interactions:', error);
    throw new Error('Failed to check medication interactions. Please try again.');
  }
};
