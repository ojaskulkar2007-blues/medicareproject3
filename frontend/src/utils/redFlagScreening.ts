import type { EmergencyNotice, EmergencyRegionCode } from '@/types'

export const EMERGENCY_NUMBERS: Record<
  EmergencyRegionCode,
  { label: string; number: string; secondary?: string }
> = {
  IN: { label: 'India', number: '112', secondary: '108 (Ambulance)' },
  US: { label: 'United States', number: '911' },
  UK: { label: 'United Kingdom', number: '999', secondary: '111 (Urgent Advice)' },
  EU: { label: 'European Union', number: '112' },
  AU: { label: 'Australia', number: '000' },
}

const RED_FLAG_PATTERNS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /chest\s*pain|sharp\s*chest\s*pain|burning\s*chest\s*pain|chest\s*tightness/i, label: 'Chest pain or tightness' },
  { pattern: /shortness\s*of\s*breath|difficulty\s*breathing|breathing\s*fast|hurts\s*to\s*breath|cannot\s*breathe/i, label: 'Severe breathing difficulty' },
  { pattern: /loss\s*of\s*consciousness|fainting|unresponsive|seizure/i, label: 'Fainting, seizures, or loss of consciousness' },
  { pattern: /sudden\s*weakness|paralysis|focal\s*weakness|hemiplegia/i, label: 'Sudden or focal weakness / paralysis' },
  { pattern: /slurred\s*speech|speech\s*difficult|aphasia|trouble\s*speaking/i, label: 'Sudden speech difficulty' },
  { pattern: /coughing\s*up\s*blood|vomiting\s*blood|blood\s*in\s*stool|rectal\s*bleeding/i, label: 'Significant internal bleeding signs' },
  { pattern: /suicidal|self[\s-]*harm/i, label: 'Mental health crisis warning' },
]

/**
 * Independent red-flag symptom screening executed locally without waiting for ML inference.
 * Never claims to be an exhaustive emergency detector.
 */
export function evaluateLocalRedFlags(
  selectedSymptoms: string[],
  freeTextDescription: string,
  severity: 'mild' | 'moderate' | 'severe',
  region: EmergencyRegionCode = 'IN',
): EmergencyNotice {
  const matched = new Set<string>()

  for (const symptom of selectedSymptoms) {
    const normalizedSymptom = symptom.replace(/[_-]+/g, ' ')
    for (const rule of RED_FLAG_PATTERNS) {
      if (rule.pattern.test(normalizedSymptom)) {
        matched.add(rule.label)
      }
    }
  }

  if (freeTextDescription.trim()) {
    const normalizedText = freeTextDescription.replace(/[_-]+/g, ' ')
    for (const rule of RED_FLAG_PATTERNS) {
      if (rule.pattern.test(normalizedText)) {
        matched.add(rule.label)
      }
    }
  }

  const triggered = matched.size > 0
  const emergencyInfo = EMERGENCY_NUMBERS[region] ?? EMERGENCY_NUMBERS.IN
  const numberDisplay = emergencyInfo.secondary
    ? `${emergencyInfo.number} / ${emergencyInfo.secondary}`
    : emergencyInfo.number

  return {
    triggered,
    region,
    emergency_number: numberDisplay,
    matched_red_flags: Array.from(matched),
    headline: triggered
      ? `Urgent Symptom Warning — Contact Emergency Services (${emergencyInfo.number})`
      : 'Emergency Awareness Notice',
    guidance: triggered
      ? severity === 'severe'
        ? `You selected potentially critical warning signs combined with severe intensity. Do not wait for automated predictions—call ${numberDisplay} or go to the nearest emergency department immediately.`
        : `One or more selected or described symptoms can be associated with urgent medical emergencies. If symptoms are sudden, severe, or worsening, seek immediate emergency medical care (${numberDisplay}).`
      : `If you experience sudden chest pain, severe shortness of breath, facial drooping, slurred speech, or fainting, seek emergency care immediately (${numberDisplay}).`,
    disclaimer:
      'This automated screening highlights common red-flag patterns only and is not an exhaustive emergency detector.',
  }
}
