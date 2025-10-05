// Global ambient module to satisfy import "./types" used by Supabase client
// This is a minimal stub; replace with generated types if you enable Supabase
declare module "./types" {
  export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[];

  export interface Database {}
}
