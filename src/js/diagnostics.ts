/* ============================================
   VAIDYA — Diagnostic Analysis Engine
   ============================================ */

import type { AnalysisModeId, AnalysisMode, DiagnosticResult, DiagnosticFinding, DiagnosticHistoryEntry } from '../types/index.js';

export const ANALYSIS_MODES: Record<string, AnalysisMode> = {
  GENERAL: { id: 'general', label: 'General Assessment', description: 'Overall health visual assessment', icon: '🔍' },
  SKIN: { id: 'skin', label: 'Skin Analysis', description: 'Analyze skin conditions and dermatological concerns', icon: '🔬' },
  EYE: { id: 'eye', label: 'Eye Scan', description: 'Pupil response, sclera analysis, and visual health indicators', icon: '👁️' },
  WOUND: { id: 'wound', label: 'Wound Assessment', description: 'Wound classification, infection detection, and healing progress', icon: '🩹' },
  ORAL: { id: 'oral', label: 'Oral Health', description: 'Dental and oral cavity visual assessment', icon: '🦷' },
  POSTURE: { id: 'posture', label: 'Posture Analysis', description: 'Body alignment and posture assessment via camera', icon: '🧍' },
};

export class DiagnosticEngine {
  private history: DiagnosticHistoryEntry[] = [];
  private isProcessing = false;

  async analyze(
    imageData: string,
    mode: AnalysisModeId = 'general',
    metadata: Record<string, unknown> = {}
  ): Promise<DiagnosticResult> {
    if (this.isProcessing) throw new Error('Analysis already in progress');
    this.isProcessing = true;

    try {
      await this.simulateProcessing(mode);
      const result = this.generatePlaceholderResult(mode);

      this.history.push({
        id: crypto.randomUUID(),
        mode,
        result,
        timestamp: new Date().toISOString(),
      });

      return result;
    } finally {
      this.isProcessing = false;
    }
  }

  private async simulateProcessing(mode: AnalysisModeId): Promise<void> {
    const delays: Record<string, number> = {
      general: 1500, skin: 2500, eye: 2000, wound: 2200, oral: 1800, posture: 3000,
    };
    await new Promise(resolve => setTimeout(resolve, (delays[mode] || 1500) + Math.random() * 1000));
  }

  private generatePlaceholderResult(mode: AnalysisModeId): DiagnosticResult {
    const resultsMap: Record<string, { findings: DiagnosticFinding[]; summary: string; recommendations: string[]; confidence: number }> = {
      general: {
        confidence: 0.85,
        findings: [
          { label: 'Overall Health Indicators', value: 'Normal', confidence: 0.87, severity: 'low' },
          { label: 'Vital Signs Assessment', value: 'Within Expected Range', confidence: 0.82, severity: 'low' },
        ],
        summary: 'No immediate health concerns detected in the visual assessment.',
        recommendations: ['Continue regular health check-ups', 'Maintain balanced nutrition and exercise'],
      },
      skin: {
        confidence: 0.78,
        findings: [
          { label: 'Skin Texture', value: 'Normal', confidence: 0.82, severity: 'low' },
          { label: 'Pigmentation', value: 'Even Distribution', confidence: 0.79, severity: 'low' },
          { label: 'Hydration Level', value: 'Adequate', confidence: 0.75, severity: 'low' },
        ],
        summary: 'Skin analysis shows normal texture and pigmentation.',
        recommendations: ['Apply SPF 30+ sunscreen daily', 'Keep skin hydrated', 'Monitor for new or changing moles'],
      },
      eye: {
        confidence: 0.72,
        findings: [
          { label: 'Sclera Color', value: 'Normal (White)', confidence: 0.80, severity: 'low' },
          { label: 'Pupil Response', value: 'Symmetric', confidence: 0.68, severity: 'low' },
        ],
        summary: 'Preliminary eye scan shows normal sclera coloration and pupil response.',
        recommendations: ['Follow the 20-20-20 rule for screen time', 'Schedule comprehensive eye exam if experiencing vision changes'],
      },
      wound: {
        confidence: 0.68,
        findings: [
          { label: 'Wound Type', value: 'Superficial', confidence: 0.71, severity: 'medium' },
          { label: 'Infection Markers', value: 'None Detected', confidence: 0.65, severity: 'low' },
        ],
        summary: 'Wound appears to be superficial with no visible signs of infection.',
        recommendations: ['Keep wound clean and dry', 'Apply appropriate wound dressing', 'Seek medical care for deep wounds'],
      },
    };

    const data = resultsMap[mode] || resultsMap.general;

    return {
      status: 'complete',
      confidence: data.confidence,
      mode,
      findings: data.findings,
      summary: data.summary,
      recommendations: data.recommendations,
      disclaimer: 'This AI-powered analysis is for informational purposes only.',
      analyzedAt: new Date().toISOString(),
    };
  }

  getHistory(limit = 10): DiagnosticHistoryEntry[] {
    return this.history.slice(-limit).reverse();
  }

  clearHistory(): void {
    this.history = [];
  }
}

export const diagnosticEngine = new DiagnosticEngine();
export default DiagnosticEngine;
