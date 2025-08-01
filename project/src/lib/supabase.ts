import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          username: string;
          display_name: string;
          bio: string | null;
          avatar_url: string | null;
          location: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          username: string;
          display_name: string;
          bio?: string | null;
          avatar_url?: string | null;
          location?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          username?: string;
          display_name?: string;
          bio?: string | null;
          avatar_url?: string | null;
          location?: string | null;
          updated_at?: string;
        };
      };
      taste_profiles: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string | null;
          mood_tags: string[];
          taste_summary: string;
          cities: string[];
          cultural_matches: string[];
          taste_groups: string[];
          local_place_recs: string[] | null;
          nearby_match: string | null;
          confidence: number;
          form_data: any;
          is_public: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          description?: string | null;
          mood_tags: string[];
          taste_summary: string;
          cities: string[];
          cultural_matches: string[];
          taste_groups: string[];
          local_place_recs?: string[] | null;
          nearby_match?: string | null;
          confidence: number;
          form_data: any;
          is_public?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          description?: string | null;
          mood_tags?: string[];
          taste_summary?: string;
          cities?: string[];
          cultural_matches?: string[];
          taste_groups?: string[];
          local_place_recs?: string[] | null;
          nearby_match?: string | null;
          confidence?: number;
          form_data?: any;
          is_public?: boolean;
          updated_at?: string;
        };
      };
      follows: {
        Row: {
          id: string;
          follower_id: string;
          following_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          follower_id: string;
          following_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          follower_id?: string;
          following_id?: string;
        };
      };
      likes: {
        Row: {
          id: string;
          user_id: string;
          profile_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          profile_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          profile_id?: string;
        };
      };
      comments: {
        Row: {
          id: string;
          user_id: string;
          profile_id: string;
          content: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          profile_id: string;
          content: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          profile_id?: string;
          content?: string;
          updated_at?: string;
        };
      };
    };
  };
}