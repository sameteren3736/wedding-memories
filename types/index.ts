export interface Couple {
  id: string;
  bride_name: string;
  groom_name: string;
  names: string;
  phone: string;
  password_hash: string;
  slug: string;
  wedding_date: string | null;
  created_at: string;
  expires_at: string;
  is_admin: boolean;
  storage_used: number;
}

export interface Upload {
  id: string;
  couple_id: string;
  file_url: string;
  file_type: "image" | "video";
  file_name: string;
  file_size: number;
  note: string | null;
  created_at: string;
}

export interface CoupleFormData {
  bride_name: string;
  groom_name: string;
  phone: string;
  password: string;
  wedding_date: string;
}

export interface UploadFormData {
  files: File[];
  notes: string[];
}

export interface FilterOptions {
  type: "all" | "image" | "video";
  search: string;
  sort: "newest" | "oldest";
}

export type UserRole = "admin" | "couple" | "guest";

export interface AuthUser {
  id: string;
  phone: string;
  names: string;
  is_admin: boolean;
  slug?: string;
}

