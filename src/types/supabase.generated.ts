
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "addresses": {
                  Row: {
                    "address_line_1": string,"address_line_2": string | null,"city": string,"country_code": string,"created_at": string,"full_name": string,"id": string,"phone": string | null,"postal_code": string,"state": string,"user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "address_line_1": string,"address_line_2"?: string | null,"city": string,"country_code"?: string,"created_at"?: string,"full_name": string,"id"?: string,"phone"?: string | null,"postal_code": string,"state": string,"user_id"?: string | null
                  }
                  Update: {
                    "address_line_1"?: string,"address_line_2"?: string | null,"city"?: string,"country_code"?: string,"created_at"?: string,"full_name"?: string,"id"?: string,"phone"?: string | null,"postal_code"?: string,"state"?: string,"user_id"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"cart_items": {
                  Row: {
                    "product_id": string,"quantity": number,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "product_id": string,"quantity": number,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "product_id"?: string,"quantity"?: number,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "cart_items_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"cart_merges": {
                  Row: {
                    "merge_id": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "merge_id": string,"user_id": string
                  }
                  Update: {
                    "merge_id"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"checkout_codes": {
                  Row: {
                    "code": string,"created_at": string,"credit_terms_days": number | null,"discount_percentage": number,"expires_at": string | null,"id": string,"is_active": boolean,"name": string,"type": string,"updated_at": string,"user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"created_at"?: string,"credit_terms_days"?: number | null,"discount_percentage"?: number,"expires_at"?: string | null,"id"?: string,"is_active"?: boolean,"name": string,"type": string,"updated_at"?: string,"user_id"?: string | null
                  }
                  Update: {
                    "code"?: string,"created_at"?: string,"credit_terms_days"?: number | null,"discount_percentage"?: number,"expires_at"?: string | null,"id"?: string,"is_active"?: boolean,"name"?: string,"type"?: string,"updated_at"?: string,"user_id"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"consultation_submissions": {
                  Row: {
                    "created_at": string,"id": string,"payload": NonNullable<Json>,"status": string,"submission_type": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"payload": NonNullable<Json>,"status"?: string,"submission_type": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"payload"?: NonNullable<Json>,"status"?: string,"submission_type"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"customer_order_details": {
                  Row: {
                    "address_id": string,"created_at": string,"email": string,"full_name": string,"order_id": string,"phone": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "address_id": string,"created_at"?: string,"email": string,"full_name": string,"order_id": string,"phone"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "address_id"?: string,"created_at"?: string,"email"?: string,"full_name"?: string,"order_id"?: string,"phone"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "customer_order_details_address_id_fkey"
      columns: ["address_id"]
isOneToOne: false
      referencedRelation: "addresses"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "customer_order_details_order_id_fkey"
      columns: ["order_id"]
isOneToOne: true
      referencedRelation: "orders"
      referencedColumns: ["id"]
    }
                  ]
                },"order_invoices": {
                  Row: {
                    "amount_remaining_minor": number,"due_at": string | null,"invoice_number": string | null,"order_id": string,"status": string,"stripe_invoice_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount_remaining_minor": number,"due_at"?: string | null,"invoice_number"?: string | null,"order_id": string,"status": string,"stripe_invoice_id": string
                  }
                  Update: {
                    "amount_remaining_minor"?: number,"due_at"?: string | null,"invoice_number"?: string | null,"order_id"?: string,"status"?: string,"stripe_invoice_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "order_invoices_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    }
                  ]
                },"order_items": {
                  Row: {
                    "created_at": string,"id": string,"line_total": number | null,"order_id": string,"product_id": string,"product_name": string,"quantity": number,"unit_price": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"line_total"?: never,"order_id": string,"product_id": string,"product_name": string,"quantity": number,"unit_price": number
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"line_total"?: never,"order_id"?: string,"product_id"?: string,"product_name"?: string,"quantity"?: number,"unit_price"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "order_items_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "order_items_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"orders": {
                  Row: {
                    "cancellation_reason": string | null,"checkout_code_id": string | null,"checkout_key": string | null,"created_at": string,"credit_terms_days": number | null,"currency": string,"customer_id": string | null,"discount_total": number,"grand_total": number,"id": string,"notes": string | null,"order_number": number,"payment_method": string | null,"payment_status": string,"placed_at": string | null,"quote_id": string | null,"shipping_total": number,"status": string,"stripe_checkout_session_id": string | null,"stripe_create_params": Json | null,"stripe_payment_intent_id": string | null,"subtotal": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "cancellation_reason"?: string | null,"checkout_code_id"?: string | null,"checkout_key"?: string | null,"created_at"?: string,"credit_terms_days"?: number | null,"currency"?: string,"customer_id"?: string | null,"discount_total"?: number,"grand_total"?: number,"id"?: string,"notes"?: string | null,"order_number"?: never,"payment_method"?: string | null,"payment_status"?: string,"placed_at"?: string | null,"quote_id"?: string | null,"shipping_total"?: number,"status"?: string,"stripe_checkout_session_id"?: string | null,"stripe_create_params"?: Json | null,"stripe_payment_intent_id"?: string | null,"subtotal"?: number,"updated_at"?: string
                  }
                  Update: {
                    "cancellation_reason"?: string | null,"checkout_code_id"?: string | null,"checkout_key"?: string | null,"created_at"?: string,"credit_terms_days"?: number | null,"currency"?: string,"customer_id"?: string | null,"discount_total"?: number,"grand_total"?: number,"id"?: string,"notes"?: string | null,"order_number"?: never,"payment_method"?: string | null,"payment_status"?: string,"placed_at"?: string | null,"quote_id"?: string | null,"shipping_total"?: number,"status"?: string,"stripe_checkout_session_id"?: string | null,"stripe_create_params"?: Json | null,"stripe_payment_intent_id"?: string | null,"subtotal"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "orders_checkout_code_id_fkey"
      columns: ["checkout_code_id"]
isOneToOne: false
      referencedRelation: "checkout_codes"
      referencedColumns: ["id"]
    }
                  ]
                },"product_images": {
                  Row: {
                    "alt_text": string,"created_at": string,"id": string,"is_primary": boolean,"product_id": string,"sort_order": number,"storage_path": string
                  }
                  ComputedFields: never
                  Insert: {
                    "alt_text"?: string,"created_at"?: string,"id"?: string,"is_primary"?: boolean,"product_id": string,"sort_order"?: number,"storage_path": string
                  }
                  Update: {
                    "alt_text"?: string,"created_at"?: string,"id"?: string,"is_primary"?: boolean,"product_id"?: string,"sort_order"?: number,"storage_path"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "product_images_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"product_stocks": {
                  Row: {
                    "created_at": string,"product_id": string,"quantity_available": number | null,"quantity_on_hand": number,"quantity_reserved": number,"reorder_level": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"product_id": string,"quantity_available"?: never,"quantity_on_hand"?: number,"quantity_reserved"?: number,"reorder_level"?: number,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"product_id"?: string,"quantity_available"?: never,"quantity_on_hand"?: number,"quantity_reserved"?: number,"reorder_level"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "product_stocks_product_id_fkey"
      columns: ["product_id"]
isOneToOne: true
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"products": {
                  Row: {
                    "created_at": string,"description": string,"has_video": boolean,"id": string,"is_active": boolean,"is_featured": boolean,"long_description": string,"name": string,"price": number,"slug": string,"sort_order": number,"updated_at": string,"video_url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"description"?: string,"has_video"?: boolean,"id"?: string,"is_active"?: boolean,"is_featured"?: boolean,"long_description"?: string,"name": string,"price": number,"slug": string,"sort_order"?: number,"updated_at"?: string,"video_url"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"description"?: string,"has_video"?: boolean,"id"?: string,"is_active"?: boolean,"is_featured"?: boolean,"long_description"?: string,"name"?: string,"price"?: number,"slug"?: string,"sort_order"?: number,"updated_at"?: string,"video_url"?: string | null
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            "order_invoice_status": {
                  Row: {
                    "amount_remaining_minor": number,"due_at": string | null,"invoice_number": string | null,"is_overdue": boolean | null,"order_id": string,"status": string,"stripe_invoice_id": string
                  }
                  ComputedFields: never
                  Insert: {
                           "amount_remaining_minor"?: number | null,"due_at"?: string | null,"invoice_number"?: string | null,"is_overdue"?: never,"order_id"?: string | null,"status"?: string | null,"stripe_invoice_id"?: string | null
                         }
                        Update: {
                           "amount_remaining_minor"?: number | null,"due_at"?: string | null,"invoice_number"?: string | null,"is_overdue"?: never,"order_id"?: string | null,"status"?: string | null,"stripe_invoice_id"?: string | null
                         }
                        Relationships: [
                    {
      foreignKeyName: "order_invoices_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Functions: {
            "add_cart_items":
{ Args: { "p_items": Json,"p_merge_id"?: string,"p_user_id": string }; Returns: undefined
                           },
"apply_checkout_event":
{ Args: { "p_amount_total": number,"p_currency": string,"p_event": string,"p_order_id": string,"p_payment_intent_id": string,"p_payment_method": string,"p_session_id": string }; Returns: undefined
                           },
"create_checkout_order":
{ Args: { "p_address_id": string,"p_buyer": string,"p_cart_updated_at": string,"p_code_id": string,"p_credit_days": number,"p_currency": string,"p_discount": number,"p_email": string,"p_items": Json,"p_quote_id": string,"p_stripe_params": Json,"p_subtotal": number }; Returns: string
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            
          }
        }
} as const
