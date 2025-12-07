export interface Ad {
  id: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  location: string;
  category: string;
  images: string[];
  date: string;
  featured?: boolean;
}

export interface Category {
  id: number;
  name: string;
  name_l1?: string;
  slug: string;
  icon?: string;
  children?: Category[];
  parentId?: number;
}

export interface CategoryField {
  id: string;
  name: string;
  label: string;
  type: 'text' | 'number' | 'select' | 'multiselect' | 'date' | 'checkbox' | 'textarea';
  required: boolean;
  placeholder?: string;
  choices?: FieldChoice[];
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
  };
  section?: string;
  order?: number;
}

export interface FieldChoice {
  id: string | number;
  value: string;
  label: string;
}

export interface CategoryFieldsResponse {
  [categoryId: string]: CategoryField[];
}

export interface AdFormData {
  category: string;
  subcategory?: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  location: string;
  phone: string;
  [key: string]: any; // For dynamic fields
}

