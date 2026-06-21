/**
 * Database type definitions for Supabase
 * Auto-generated schema types for type-safe queries.
 * 
 * To regenerate: npx supabase gen types typescript --project-id YOUR_PROJECT_ID > app/lib/database.types.ts
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string | null;
          avatar_url: string | null;
          onboarded_at: string | null;
          preferences: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          display_name?: string | null;
          avatar_url?: string | null;
          onboarded_at?: string | null;
          preferences?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          display_name?: string | null;
          avatar_url?: string | null;
          onboarded_at?: string | null;
          preferences?: Json;
          updated_at?: string;
        };
      };
      lifestyle_inputs: {
        Row: {
          id: string;
          user_id: string;
          transport: Json;
          electricity: Json;
          food: Json;
          shopping: Json;
          waste: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          transport: Json;
          electricity: Json;
          food: Json;
          shopping: Json;
          waste: Json;
          created_at?: string;
        };
        Update: {
          transport?: Json;
          electricity?: Json;
          food?: Json;
          shopping?: Json;
          waste?: Json;
        };
      };
      carbon_records: {
        Row: {
          id: string;
          user_id: string;
          period_start: string;
          period_end: string;
          transport_kg: number;
          electricity_kg: number;
          food_kg: number;
          shopping_kg: number;
          waste_kg: number;
          total_kg: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          period_start: string;
          period_end: string;
          transport_kg: number;
          electricity_kg: number;
          food_kg: number;
          shopping_kg: number;
          waste_kg: number;
          total_kg: number;
          created_at?: string;
        };
        Update: {
          transport_kg?: number;
          electricity_kg?: number;
          food_kg?: number;
          shopping_kg?: number;
          waste_kg?: number;
          total_kg?: number;
        };
      };
      score_history: {
        Row: {
          id: string;
          user_id: string;
          score: number;
          tier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
          computed_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          score: number;
          tier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
          computed_at?: string;
        };
        Update: {
          score?: number;
          tier?: 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
        };
      };
      goals: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          type: string;
          target_value: number;
          current_value: number;
          baseline_value: number;
          deadline: string;
          status: 'active' | 'completed' | 'paused' | 'archived';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          type?: string;
          target_value: number;
          current_value?: number;
          baseline_value: number;
          deadline: string;
          status?: 'active' | 'completed' | 'paused' | 'archived';
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          title?: string;
          type?: string;
          target_value?: number;
          current_value?: number;
          baseline_value?: number;
          deadline?: string;
          status?: 'active' | 'completed' | 'paused' | 'archived';
          updated_at?: string;
        };
      };
      ai_insights: {
        Row: {
          id: string;
          user_id: string;
          kind: string;
          payload: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          kind?: string;
          payload: Json;
          created_at?: string;
        };
        Update: {
          kind?: string;
          payload?: Json;
        };
      };
      simulations: {
        Row: {
          id: string;
          user_id: string;
          params: Json;
          result: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          params: Json;
          result: Json;
          created_at?: string;
        };
        Update: {
          params?: Json;
          result?: Json;
        };
      };
      activity_log: {
        Row: {
          id: string;
          user_id: string;
          action: string;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          action: string;
          metadata?: Json;
          created_at?: string;
        };
        Update: {
          action?: string;
          metadata?: Json;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}
