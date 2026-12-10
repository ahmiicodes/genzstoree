export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      admin_login_attempts: {
        Row: {
          attempts: number
          first_attempt_at: string
          id: string
          ip: string
          locked_until: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          first_attempt_at?: string
          id?: string
          ip: string
          locked_until?: string | null
          updated_at?: string
        }
        Update: {
          attempts?: number
          first_attempt_at?: string
          id?: string
          ip?: string
          locked_until?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      blog_posts: {
        Row: {
          category: string | null
          content: string
          cover_image: string | null
          created_at: string | null
          excerpt: string | null
          id: string
          meta_description: string | null
          meta_keywords: string | null
          meta_title: string | null
          published: boolean | null
          slug: string
          tags: string[] | null
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          content: string
          cover_image?: string | null
          created_at?: string | null
          excerpt?: string | null
          id?: string
          meta_description?: string | null
          meta_keywords?: string | null
          meta_title?: string | null
          published?: boolean | null
          slug: string
          tags?: string[] | null
          title: string
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          content?: string
          cover_image?: string | null
          created_at?: string | null
          excerpt?: string | null
          id?: string
          meta_description?: string | null
          meta_keywords?: string | null
          meta_title?: string | null
          published?: boolean | null
          slug?: string
          tags?: string[] | null
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      chat_support_usage: {
        Row: {
          request_count: number
          user_id: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          request_count?: number
          user_id: string
          window_start: string
        }
        Update: {
          request_count?: number
          user_id?: string
          window_start?: string
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          body_html: string | null
          body_text: string | null
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          subject: string | null
          template_name: string
        }
        ComputedFields: never
        Insert: {
          body_html?: string | null
          body_text?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          subject?: string | null
          template_name: string
        }
        Update: {
          body_html?: string | null
          body_text?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          subject?: string | null
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_trigger_failures: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          order_id: string | null
          order_number: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          order_id?: string | null
          order_number?: string | null
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          order_id?: string | null
          order_number?: string | null
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      order_events: {
        Row: {
          created_at: string
          event_type: string
          id: string
          note: string | null
          order_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          note?: string | null
          order_id: string
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          note?: string | null
          order_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_events_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          bundle_tier: number | null
          cod_fee_pkr: number
          created_at: string | null
          customization: Json | null
          delivery_fee_pkr: number
          id: string
          line_total: number
          markaz_serial: string | null
          order_id: string | null
          product_id: string | null
          product_image: string | null
          product_name: string
          quantity: number
          size: string | null
          unit_cost_pkr: number | null
          unit_price: number
          unit_price_pkr: number | null
          unit_profit_pkr: number | null
        }
        ComputedFields: never
        Insert: {
          bundle_tier?: number | null
          cod_fee_pkr?: number
          created_at?: string | null
          customization?: Json | null
          delivery_fee_pkr?: number
          id?: string
          line_total?: number
          markaz_serial?: string | null
          order_id?: string | null
          product_id?: string | null
          product_image?: string | null
          product_name: string
          quantity?: number
          size?: string | null
          unit_cost_pkr?: number | null
          unit_price?: number
          unit_price_pkr?: number | null
          unit_profit_pkr?: number | null
        }
        Update: {
          bundle_tier?: number | null
          cod_fee_pkr?: number
          created_at?: string | null
          customization?: Json | null
          delivery_fee_pkr?: number
          id?: string
          line_total?: number
          markaz_serial?: string | null
          order_id?: string | null
          product_id?: string | null
          product_image?: string | null
          product_name?: string
          quantity?: number
          size?: string | null
          unit_cost_pkr?: number | null
          unit_price?: number
          unit_price_pkr?: number | null
          unit_profit_pkr?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      order_returns: {
        Row: {
          created_at: string
          customer_name: string | null
          customer_phone: string | null
          id: string
          markaz_return_reference: string | null
          markaz_return_status: string
          message_at: string | null
          message_text: string | null
          order_id: string
          outcome: string | null
          pickup_date: string | null
          pickup_status: string
          product_name: string | null
          profit_reversed_pkr: number | null
          reason: string | null
          return_delivery_cost_pkr: number | null
          return_delivery_paid_by: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_name?: string | null
          customer_phone?: string | null
          id?: string
          markaz_return_reference?: string | null
          markaz_return_status?: string
          message_at?: string | null
          message_text?: string | null
          order_id: string
          outcome?: string | null
          pickup_date?: string | null
          pickup_status?: string
          product_name?: string | null
          profit_reversed_pkr?: number | null
          reason?: string | null
          return_delivery_cost_pkr?: number | null
          return_delivery_paid_by?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          customer_name?: string | null
          customer_phone?: string | null
          id?: string
          markaz_return_reference?: string | null
          markaz_return_status?: string
          message_at?: string | null
          message_text?: string | null
          order_id?: string
          outcome?: string | null
          pickup_date?: string | null
          pickup_status?: string
          product_name?: string | null
          profit_reversed_pkr?: number | null
          reason?: string | null
          return_delivery_cost_pkr?: number | null
          return_delivery_paid_by?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_returns_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          cancel_reason: string | null
          cod_collected_at: string | null
          cod_status: string | null
          confirmation_last_call_at: string | null
          confirmation_reminder_at: string | null
          confirmation_sent_at: string | null
          country: string | null
          created_at: string
          currency: string | null
          customer_email: string | null
          customer_name: string | null
          customer_phone: string | null
          delivered_at: string | null
          expected_delivery_date: string | null
          fulfillment_status: string | null
          id: string
          markaz_order_id: string | null
          markaz_status: string | null
          notes: string | null
          order_number: string | null
          payment_status: string | null
          payout_method: string | null
          payout_received_at: string | null
          payout_reference: string | null
          payout_status: string | null
          product_id: string | null
          product_name: string
          product_price: string
          return_status: string | null
          shipping_address: Json | null
          shipping_total: number | null
          status: string
          subtotal: number | null
          total: number | null
          tracking_carrier: string | null
          tracking_number: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          cancel_reason?: string | null
          cod_collected_at?: string | null
          cod_status?: string | null
          confirmation_last_call_at?: string | null
          confirmation_reminder_at?: string | null
          confirmation_sent_at?: string | null
          country?: string | null
          created_at?: string
          currency?: string | null
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          delivered_at?: string | null
          expected_delivery_date?: string | null
          fulfillment_status?: string | null
          id?: string
          markaz_order_id?: string | null
          markaz_status?: string | null
          notes?: string | null
          order_number?: string | null
          payment_status?: string | null
          payout_method?: string | null
          payout_received_at?: string | null
          payout_reference?: string | null
          payout_status?: string | null
          product_id?: string | null
          product_name: string
          product_price: string
          return_status?: string | null
          shipping_address?: Json | null
          shipping_total?: number | null
          status?: string
          subtotal?: number | null
          total?: number | null
          tracking_carrier?: string | null
          tracking_number?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          cancel_reason?: string | null
          cod_collected_at?: string | null
          cod_status?: string | null
          confirmation_last_call_at?: string | null
          confirmation_reminder_at?: string | null
          confirmation_sent_at?: string | null
          country?: string | null
          created_at?: string
          currency?: string | null
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          delivered_at?: string | null
          expected_delivery_date?: string | null
          fulfillment_status?: string | null
          id?: string
          markaz_order_id?: string | null
          markaz_status?: string | null
          notes?: string | null
          order_number?: string | null
          payment_status?: string | null
          payout_method?: string | null
          payout_received_at?: string | null
          payout_reference?: string | null
          payout_status?: string | null
          product_id?: string | null
          product_name?: string
          product_price?: string
          return_status?: string | null
          shipping_address?: Json | null
          shipping_total?: number | null
          status?: string
          subtotal?: number | null
          total?: number | null
          tracking_carrier?: string | null
          tracking_number?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          bundle_2_discount_pct: number | null
          bundle_3_discount_pct: number | null
          category: string
          cod_fee_pkr: number
          colors: NonNullable<Json>
          created_at: string
          delivery_fee_pkr: number
          demo_url: string | null
          description: string | null
          digital_occasion: string | null
          discount_percent: number | null
          faq: Json | null
          id: string
          image: string | null
          image_alt: string | null
          images: string[] | null
          is_hidden: boolean
          is_new: boolean | null
          markaz_cost_pkr: number | null
          markaz_serial: string | null
          markaz_stock_checked_at: string | null
          markaz_stock_qty: number | null
          markaz_stock_status: string
          markaz_url: string | null
          meta_description: string | null
          meta_title: string | null
          name: string
          original_price: string | null
          price: string
          regional_prices: Json | null
          return_window_days: number
          returnable: boolean
          sizes: Json | null
          slug: string | null
          stock: number | null
          updated_at: string
          videos: string[] | null
        }
        ComputedFields: never
        Insert: {
          bundle_2_discount_pct?: number | null
          bundle_3_discount_pct?: number | null
          category?: string
          cod_fee_pkr?: number
          colors?: NonNullable<Json>
          created_at?: string
          delivery_fee_pkr?: number
          demo_url?: string | null
          description?: string | null
          digital_occasion?: string | null
          discount_percent?: number | null
          faq?: Json | null
          id?: string
          image?: string | null
          image_alt?: string | null
          images?: string[] | null
          is_hidden?: boolean
          is_new?: boolean | null
          markaz_cost_pkr?: number | null
          markaz_serial?: string | null
          markaz_stock_checked_at?: string | null
          markaz_stock_qty?: number | null
          markaz_stock_status?: string
          markaz_url?: string | null
          meta_description?: string | null
          meta_title?: string | null
          name: string
          original_price?: string | null
          price?: string
          regional_prices?: Json | null
          return_window_days?: number
          returnable?: boolean
          sizes?: Json | null
          slug?: string | null
          stock?: number | null
          updated_at?: string
          videos?: string[] | null
        }
        Update: {
          bundle_2_discount_pct?: number | null
          bundle_3_discount_pct?: number | null
          category?: string
          cod_fee_pkr?: number
          colors?: NonNullable<Json>
          created_at?: string
          delivery_fee_pkr?: number
          demo_url?: string | null
          description?: string | null
          digital_occasion?: string | null
          discount_percent?: number | null
          faq?: Json | null
          id?: string
          image?: string | null
          image_alt?: string | null
          images?: string[] | null
          is_hidden?: boolean
          is_new?: boolean | null
          markaz_cost_pkr?: number | null
          markaz_serial?: string | null
          markaz_stock_checked_at?: string | null
          markaz_stock_qty?: number | null
          markaz_stock_status?: string
          markaz_url?: string | null
          meta_description?: string | null
          meta_title?: string | null
          name?: string
          original_price?: string | null
          price?: string
          regional_prices?: Json | null
          return_window_days?: number
          returnable?: boolean
          sizes?: Json | null
          slug?: string | null
          stock?: number | null
          updated_at?: string
          videos?: string[] | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          address: string | null
          avatar_url: string | null
          city: string | null
          created_at: string
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          avatar_url?: string | null
          city?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          address?: string | null
          avatar_url?: string | null
          city?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          comment: string | null
          created_at: string
          id: string
          is_approved: boolean
          product_id: string
          rating: number
          reviewer_name: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string
          id?: string
          is_approved?: boolean
          product_id: string
          rating?: number
          reviewer_name?: string
          user_id?: string | null
        }
        Update: {
          comment?: string | null
          created_at?: string
          id?: string
          is_approved?: boolean
          product_id?: string
          rating?: number
          reviewer_name?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_email_queue_counts: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      anonymise_customer: {
        Args: { p_email?: string; p_phone?: string }
        Returns: Json
      }
      check_chat_rate_limit: {
        Args: { p_limit?: number; p_user_id: string }
        Returns: boolean
      }
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      email_queue_dispatch: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      html_escape: { Args: { v: string }; Returns: string }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      place_order: { Args: { items?: Json; order_data: Json }; Returns: Json }
      purge_expired_data: { Args: Record<PropertyKey, never>; Returns: Json }
      queue_token_is_valid: { Args: { p_token: string }; Returns: boolean }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
