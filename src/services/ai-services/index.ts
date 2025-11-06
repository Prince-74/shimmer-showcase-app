/**
 * AI Services Module for AI-MED Platform
 * 
 * This module provides AI-powered healthcare services using Lovable AI Gateway.
 * All services use edge functions for secure backend processing.
 * 
 * AVAILABLE SERVICES:
 * 1. Symptom Checker - Analyzes user symptoms and provides preliminary diagnosis
 * 2. Report Analyzer - Extracts and interprets medical reports with OCR support
 * 3. Medication Checker - Identifies drug interactions and suggests alternatives
 * 
 * CUSTOMIZATION:
 * - Each service has detailed customization comments in its respective file
 * - Edge functions can be found in supabase/functions/ directory
 * - To modify AI behavior, edit the system prompts in edge functions
 * - To change AI models, update the model parameter in edge function calls
 * 
 * MODELS AVAILABLE:
 * - google/gemini-2.5-flash (default) - Balanced speed and accuracy
 * - google/gemini-2.5-pro - Higher accuracy for complex analysis
 * - google/gemini-2.5-flash-lite - Faster for simple classifications
 */

export { analyzeSymptoms } from './symptomChecker';
export type { SymptomAnalysisResult } from './symptomChecker';

export { analyzeReport, fileToBase64 } from './reportAnalyzer';
export type { ReportAnalysisResult, MedicalParameter } from './reportAnalyzer';

export { checkMedicationInteractions } from './medicationChecker';
export type { MedicationCheckResult, DrugInteraction } from './medicationChecker';
