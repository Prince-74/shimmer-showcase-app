import { supabase } from "@/integrations/supabase/client";

export interface MedicalParameter {
  name: string;
  value: string;
  status: 'normal' | 'abnormal';
  unit?: string;
}

export interface ReportAnalysisResult {
  extractedText: string;
  summary: string;
  parameters: MedicalParameter[];
}

/**
 * AI-powered medical report analyzer with OCR capabilities
 * 
 * CUSTOMIZATION GUIDE:
 * - To extract specific lab parameters, update the system prompt in the edge function
 * - To handle different report formats (labs, radiology, pathology), add format detection
 * - To improve OCR accuracy for low-quality images, switch to gemini-2.5-pro model
 * 
 * FUTURE ENHANCEMENTS:
 * - Add support for multi-page PDF reports
 * - Implement trend analysis by comparing with previous reports
 * - Add automatic flagging of critical values requiring immediate attention
 * - Support for handwritten prescription OCR
 * - Integration with health records timeline
 */
export const analyzeReport = async (
  reportText?: string,
  reportImage?: string
): Promise<ReportAnalysisResult> => {
  try {
    if (!reportText && !reportImage) {
      throw new Error('Either report text or image must be provided');
    }

    const { data, error } = await supabase.functions.invoke('ai-report-analyzer', {
      body: { reportText, reportImage }
    });

    if (error) throw error;

    return data as ReportAnalysisResult;
  } catch (error) {
    console.error('Error analyzing report:', error);
    throw new Error('Failed to analyze report. Please try again.');
  }
};

/**
 * Helper function to convert file to base64 for image analysis
 * 
 * USAGE:
 * const base64Image = await fileToBase64(file);
 * const result = await analyzeReport(undefined, base64Image);
 */
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};
