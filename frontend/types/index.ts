export type FormFieldType =
  | 'short_text'
  | 'long_text'
  | 'email'
  | 'number'
  | 'dropdown'
  | 'checkbox'
  | 'date';

export interface FormField {
  id: string;
  type: FormFieldType;
  label: string;
  placeholder: string;
  required: boolean;
  options?: string[]; // only for dropdown
}

export interface Form {
  id: string;
  name: string;
  schema: FormField[];
  created_at: string;
  response_count?: number;
}

export interface FormResponse {
  id: string;
  form_id: string;
  data: Record<string, unknown>;
  submitted_at: string;
}
