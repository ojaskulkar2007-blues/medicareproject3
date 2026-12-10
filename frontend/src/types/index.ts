export type SymptomCategory =
  | 'General'
  | 'Respiratory'
  | 'Digestive'
  | 'Neurological'
  | 'Skin'
  | 'Musculoskeletal'
  | 'Cardiovascular'

export type EmergencyRegionCode = 'IN' | 'US' | 'UK' | 'EU' | 'AU'

export interface SymptomItem {
  id: number
  slug: string
  display_name: string
  dataset_column: string
  category: SymptomCategory
  is_red_flag: boolean
  description: string
}

export interface DiseaseReference {
  title: string
  organization: string
  url: string
}

export interface DiseaseSummary {
  id: number
  slug: string
  name: string
  category: string
  overview: string
  common_symptoms: string[]
  in_ml_model: boolean
  last_reviewed_at: string
}

export interface DiseaseDetail extends DiseaseSummary {
  causes: string[]
  risk_factors: string[]
  when_to_seek_care: string
  references: DiseaseReference[]
}

export interface PredictionContextInput {
  duration?: string
  severity?: 'mild' | 'moderate' | 'severe'
  frequency?: string
  description?: string
  emergency_region?: EmergencyRegionCode
}

export interface RankedCondition {
  rank: number
  disease_name: string
  disease_slug: string | null
  model_score: number
  score_label: string
  matched_symptoms: string[]
  explanation: string
}

export interface EmergencyNotice {
  triggered: boolean
  region: EmergencyRegionCode
  emergency_number: string
  matched_red_flags: string[]
  headline: string
  guidance: string
  disclaimer: string
}

export interface PredictionResponse {
  session_uuid: string
  analyzed_at: string
  validated_symptoms: string[]
  unsupported_symptoms: string[]
  model_identifier: string
  model_algorithm: string
  model_version: string
  result_status: 'ranked' | 'insufficient_information' | 'emergency_flagged'
  abstention_reason: string | null
  emergency_notice: EmergencyNotice
  predictions: RankedCondition[]
  context_usage_note: string
  limitations: string[]
  safety_notice: string
}

export interface ModelMetricEntry {
  algorithm_name: string
  version_tag: string
  is_active: boolean
  split_type: string
  accuracy: number
  precision_macro: number
  recall_macro: number
  f1_macro: number
  precision_weighted: number
  recall_weighted: number
  f1_weighted: number
  top_3_accuracy: number | null
  cv_accuracy_mean: number | null
  cv_f1_macro_mean: number | null
  evaluated_at: string
}

export interface ClassPerformanceRow {
  disease: string
  precision: number
  recall: number
  f1_score: number
  support: number
}

export interface AnalyticsPayload {
  models_trained: boolean
  active_model: string | null
  dataset_info: {
    source_name: string
    source_license: string
    raw_row_count: number
    cleaned_row_count: number
    feature_count: number
    class_count: number
    train_split_count: number
    test_split_count: number
    split_ratio: string
    evaluation_timestamp: string | null
    limitations: string[]
  } | null
  models: ModelMetricEntry[]
  confusion_matrix_sample: {
    labels: string[]
    matrix: number[][]
    note: string
  } | null
  class_performance: ClassPerformanceRow[]
}

export interface AuthUser {
  id: number
  email: string
  full_name: string
  preferred_emergency_region: EmergencyRegionCode
  created_at: string
}

export interface HistorySessionEntry {
  session_uuid: string
  analyzed_at: string
  selected_symptoms: string[]
  emergency_triggered: boolean
  abstention_triggered: boolean
  model_algorithm: string | null
  top_prediction: string | null
  top_score: number | null
}
