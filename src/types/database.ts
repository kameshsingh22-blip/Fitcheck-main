// ============================================================================
// FitCheck — Supabase Database TypeScript Types
// Aligned with database/migrations/001_initial_schema.sql
// Uses the exact shape expected by @supabase/supabase-js generics.
// ============================================================================

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string
          avatar_url: string
          email: string
          body_shape: string
          skin_tone: string
          gender: string
          age_range: string
          preferred_colors: string[]
          disliked_colors: string[]
          budget_min: number
          budget_max: number
          preferred_brands: string[]
          style_goals: string
          is_admin: boolean
          is_pro: boolean
          pro_expires_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          full_name?: string
          avatar_url?: string
          email?: string
          body_shape?: string
          skin_tone?: string
          gender?: string
          age_range?: string
          preferred_colors?: string[]
          disliked_colors?: string[]
          budget_min?: number
          budget_max?: number
          preferred_brands?: string[]
          style_goals?: string
          is_admin?: boolean
          is_pro?: boolean
          pro_expires_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          full_name?: string
          avatar_url?: string
          email?: string
          body_shape?: string
          skin_tone?: string
          gender?: string
          age_range?: string
          preferred_colors?: string[]
          disliked_colors?: string[]
          budget_min?: number
          budget_max?: number
          preferred_brands?: string[]
          style_goals?: string
          is_admin?: boolean
          is_pro?: boolean
          pro_expires_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      outfits: {
        Row: {
          id: string
          user_id: string
          name: string
          occasion: string
          category: string
          budget_used: number
          style_notes: string
          items: Json
          is_public: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name?: string
          occasion?: string
          category?: string
          budget_used?: number
          style_notes?: string
          items?: Json
          is_public?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          occasion?: string
          category?: string
          budget_used?: number
          style_notes?: string
          items?: Json
          is_public?: boolean
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "outfits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      saved_outfits: {
        Row: {
          id: string
          user_id: string
          outfit_id: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          outfit_id: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          outfit_id?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_outfits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_outfits_outfit_id_fkey"
            columns: ["outfit_id"]
            isOneToOne: false
            referencedRelation: "outfits"
            referencedColumns: ["id"]
          }
        ]
      }
      wardrobe_items: {
        Row: {
          id: string
          user_id: string
          name: string
          category: string
          color: string
          brand: string
          size: string
          purchase_price: number
          image_url: string
          tags: string[]
          notes: string
          times_worn: number
          last_worn: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          category: string
          color?: string
          brand?: string
          size?: string
          purchase_price?: number
          image_url?: string
          tags?: string[]
          notes?: string
          times_worn?: number
          last_worn?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          category?: string
          color?: string
          brand?: string
          size?: string
          purchase_price?: number
          image_url?: string
          tags?: string[]
          notes?: string
          times_worn?: number
          last_worn?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "wardrobe_items_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      try_on_results: {
        Row: {
          id: string
          user_id: string
          person_image_url: string
          garment_image_url: string
          result_image_url: string
          status: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          person_image_url: string
          garment_image_url: string
          result_image_url?: string
          status?: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          person_image_url?: string
          garment_image_url?: string
          result_image_url?: string
          status?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "try_on_results_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      gallery_posts: {
        Row: {
          id: string
          user_id: string
          outfit_id: string | null
          caption: string
          occasion_tag: string
          style_tag: string
          likes_count: number
          is_public: boolean
          is_flagged: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          outfit_id?: string | null
          caption?: string
          occasion_tag?: string
          style_tag?: string
          likes_count?: number
          is_public?: boolean
          is_flagged?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          outfit_id?: string | null
          caption?: string
          occasion_tag?: string
          style_tag?: string
          likes_count?: number
          is_public?: boolean
          is_flagged?: boolean
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gallery_posts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gallery_posts_outfit_id_fkey"
            columns: ["outfit_id"]
            isOneToOne: false
            referencedRelation: "outfits"
            referencedColumns: ["id"]
          }
        ]
      }
      post_likes: {
        Row: {
          id: string
          user_id: string
          post_id: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          post_id: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          post_id?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_likes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "gallery_posts"
            referencedColumns: ["id"]
          }
        ]
      }
      contact_messages: {
        Row: {
          id: string
          name: string
          email: string
          subject: string
          message: string
          is_read: boolean
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          email: string
          subject?: string
          message: string
          is_read?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          email?: string
          subject?: string
          message?: string
          is_read?: boolean
          created_at?: string
        }
        Relationships: []
      }
      testimonials: {
        Row: {
          id: string
          user_id: string
          content: string
          rating: number
          is_approved: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          content: string
          rating: number
          is_approved?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          content?: string
          rating?: number
          is_approved?: boolean
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "testimonials_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      subscriptions: {
        Row: {
          id: string
          user_id: string
          razorpay_order_id: string
          razorpay_payment_id: string | null
          razorpay_signature: string | null
          amount: number
          status: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          razorpay_order_id: string
          razorpay_payment_id?: string | null
          razorpay_signature?: string | null
          amount: number
          status?: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          razorpay_order_id?: string
          razorpay_payment_id?: string | null
          razorpay_signature?: string | null
          amount?: number
          status?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: Record<string, never>
    Functions: {
      increment_likes: {
        Args: { target_post_id: string }
        Returns: undefined
      }
      decrement_likes: {
        Args: { target_post_id: string }
        Returns: undefined
      }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

// ---------------------------------------------------------------------------
// Convenience aliases — use these in app code
// ---------------------------------------------------------------------------

export type Profile = Database['public']['Tables']['profiles']['Row']
export type ProfileInsert = Database['public']['Tables']['profiles']['Insert']
export type ProfileUpdate = Database['public']['Tables']['profiles']['Update']

export type Outfit = Database['public']['Tables']['outfits']['Row']
export type OutfitInsert = Database['public']['Tables']['outfits']['Insert']
export type OutfitUpdate = Database['public']['Tables']['outfits']['Update']

export type SavedOutfit = Database['public']['Tables']['saved_outfits']['Row']
export type SavedOutfitInsert = Database['public']['Tables']['saved_outfits']['Insert']

export type WardrobeItem = Database['public']['Tables']['wardrobe_items']['Row']
export type WardrobeItemInsert = Database['public']['Tables']['wardrobe_items']['Insert']
export type WardrobeItemUpdate = Database['public']['Tables']['wardrobe_items']['Update']

export type TryOnResult = Database['public']['Tables']['try_on_results']['Row']
export type TryOnResultInsert = Database['public']['Tables']['try_on_results']['Insert']
export type TryOnResultUpdate = Database['public']['Tables']['try_on_results']['Update']

export type GalleryPost = Database['public']['Tables']['gallery_posts']['Row']
export type GalleryPostInsert = Database['public']['Tables']['gallery_posts']['Insert']
export type GalleryPostUpdate = Database['public']['Tables']['gallery_posts']['Update']

export type PostLike = Database['public']['Tables']['post_likes']['Row']
export type PostLikeInsert = Database['public']['Tables']['post_likes']['Insert']

export type ContactMessage = Database['public']['Tables']['contact_messages']['Row']
export type ContactMessageInsert = Database['public']['Tables']['contact_messages']['Insert']
export type ContactMessageUpdate = Database['public']['Tables']['contact_messages']['Update']

export type Testimonial = Database['public']['Tables']['testimonials']['Row']
export type TestimonialInsert = Database['public']['Tables']['testimonials']['Insert']
export type TestimonialUpdate = Database['public']['Tables']['testimonials']['Update']
