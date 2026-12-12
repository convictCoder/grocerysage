export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "17.1";
  };
  public: {
    Tables: {
      deals: {
        Row: {
          created_at: string;
          created_by: string | null;
          external_id: string | null;
          household_id: number | null;
          id: number;
          item_name: string;
          member_benefit: string;
          price: number;
          regular_price: number | null;
          requires_membership: boolean;
          savings_label: string;
          source: string;
          store_id: number;
          synced_at: string;
          unit: string;
          updated_at: string;
          valid_until: string | null;
          zip_code: string;
        };
        Insert: {
          created_at?: string;
          created_by?: string | null;
          external_id?: string | null;
          household_id?: number | null;
          id?: never;
          item_name: string;
          member_benefit?: string;
          price: number;
          regular_price?: number | null;
          requires_membership?: boolean;
          savings_label?: string;
          source?: string;
          store_id: number;
          synced_at?: string;
          unit?: string;
          updated_at?: string;
          valid_until?: string | null;
          zip_code?: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          external_id?: string | null;
          household_id?: number | null;
          id?: never;
          item_name?: string;
          member_benefit?: string;
          price?: number;
          regular_price?: number | null;
          requires_membership?: boolean;
          savings_label?: string;
          source?: string;
          store_id?: number;
          synced_at?: string;
          unit?: string;
          updated_at?: string;
          valid_until?: string | null;
          zip_code?: string;
        };
        Relationships: [
          {
            foreignKeyName: "deals_household_id_fkey";
            columns: ["household_id"];
            isOneToOne: false;
            referencedRelation: "households";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "deals_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      household_members: {
        Row: {
          created_at: string;
          household_id: number;
          id: number;
          role: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          household_id: number;
          id?: never;
          role?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          household_id?: number;
          id?: never;
          role?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "household_members_household_id_fkey";
            columns: ["household_id"];
            isOneToOne: false;
            referencedRelation: "households";
            referencedColumns: ["id"];
          },
        ];
      };
      households: {
        Row: {
          created_at: string;
          created_by: string | null;
          id: number;
          name: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          created_by?: string | null;
          id?: never;
          name: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          id?: never;
          name?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      memberships: {
        Row: {
          category: string;
          created_at: string;
          created_by: string | null;
          expiration_date: string | null;
          household_id: number;
          id: number;
          member_name: string;
          membership_number: string;
          notes: string;
          store_name: string;
          tier: string;
          updated_at: string;
        };
        Insert: {
          category?: string;
          created_at?: string;
          created_by?: string | null;
          expiration_date?: string | null;
          household_id: number;
          id?: never;
          member_name: string;
          membership_number: string;
          notes?: string;
          store_name: string;
          tier?: string;
          updated_at?: string;
        };
        Update: {
          category?: string;
          created_at?: string;
          created_by?: string | null;
          expiration_date?: string | null;
          household_id?: number;
          id?: never;
          member_name?: string;
          membership_number?: string;
          notes?: string;
          store_name?: string;
          tier?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "memberships_household_id_fkey";
            columns: ["household_id"];
            isOneToOne: false;
            referencedRelation: "households";
            referencedColumns: ["id"];
          },
        ];
      };
      price_history: {
        Row: {
          deal_id: number | null;
          household_id: number;
          id: number;
          item_name: string;
          observed_at: string;
          price: number;
          regular_price: number | null;
          source: string;
          store_id: number;
        };
        Insert: {
          deal_id?: number | null;
          household_id: number;
          id?: never;
          item_name: string;
          observed_at?: string;
          price: number;
          regular_price?: number | null;
          source?: string;
          store_id: number;
        };
        Update: {
          deal_id?: number | null;
          household_id?: number;
          id?: never;
          item_name?: string;
          observed_at?: string;
          price?: number;
          regular_price?: number | null;
          source?: string;
          store_id?: number;
        };
        Relationships: [
          {
            foreignKeyName: "price_history_deal_id_fkey";
            columns: ["deal_id"];
            isOneToOne: false;
            referencedRelation: "deals";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "price_history_household_id_fkey";
            columns: ["household_id"];
            isOneToOne: false;
            referencedRelation: "households";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "price_history_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          email: string | null;
          full_name: string;
          id: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          email?: string | null;
          full_name?: string;
          id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          email?: string | null;
          full_name?: string;
          id?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      shopping_list_items: {
        Row: {
          checked: boolean;
          created_at: string;
          created_by: string | null;
          household_id: number;
          id: number;
          name: string;
          quantity: number;
          shopping_list_id: number;
          store: string;
          updated_at: string;
        };
        Insert: {
          checked?: boolean;
          created_at?: string;
          created_by?: string | null;
          household_id: number;
          id?: never;
          name: string;
          quantity?: number;
          shopping_list_id: number;
          store?: string;
          updated_at?: string;
        };
        Update: {
          checked?: boolean;
          created_at?: string;
          created_by?: string | null;
          household_id?: number;
          id?: never;
          name?: string;
          quantity?: number;
          shopping_list_id?: number;
          store?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "shopping_list_items_household_id_fkey";
            columns: ["household_id"];
            isOneToOne: false;
            referencedRelation: "households";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "shopping_list_items_shopping_list_id_household_id_fkey";
            columns: ["shopping_list_id", "household_id"];
            isOneToOne: false;
            referencedRelation: "shopping_lists";
            referencedColumns: ["id", "household_id"];
          },
        ];
      };
      shopping_lists: {
        Row: {
          created_at: string;
          created_by: string | null;
          household_id: number;
          id: number;
          is_default: boolean;
          name: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          created_by?: string | null;
          household_id: number;
          id?: never;
          is_default?: boolean;
          name: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          household_id?: number;
          id?: never;
          is_default?: boolean;
          name?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "shopping_lists_household_id_fkey";
            columns: ["household_id"];
            isOneToOne: false;
            referencedRelation: "households";
            referencedColumns: ["id"];
          },
        ];
      };
      stores: {
        Row: {
          category: string;
          created_at: string;
          id: number;
          name: string;
          requires_membership: boolean;
          retailer_key: string;
          slug: string;
        };
        Insert: {
          category?: string;
          created_at?: string;
          id?: never;
          name: string;
          requires_membership?: boolean;
          retailer_key: string;
          slug: string;
        };
        Update: {
          category?: string;
          created_at?: string;
          id?: never;
          name?: string;
          requires_membership?: boolean;
          retailer_key?: string;
          slug?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];
export type TablesInsert<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Insert"];
export type TablesUpdate<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Update"];
