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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      admin_cash_withdrawals: {
        Row: {
          amount: number
          created_at: string
          created_by: string
          currency: string
          id: string
          note: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          created_by: string
          currency: string
          id?: string
          note?: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string
          currency?: string
          id?: string
          note?: string
        }
        Relationships: []
      }
      area_notifications: {
        Row: {
          area: string
          body: string
          created_at: string
          dedupe_key: string
          id: string
          kind: string
          push_claimed_at: string | null
          push_retry_at: string | null
          pushed_at: string | null
          read_at: string | null
          title: string
          url: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          area: string
          body: string
          created_at?: string
          dedupe_key: string
          id?: string
          kind: string
          push_claimed_at?: string | null
          push_retry_at?: string | null
          pushed_at?: string | null
          read_at?: string | null
          title: string
          url?: string
          user_id: string
        }
        Update: {
          area?: string
          body?: string
          created_at?: string
          dedupe_key?: string
          id?: string
          kind?: string
          push_claimed_at?: string | null
          push_retry_at?: string | null
          pushed_at?: string | null
          read_at?: string | null
          title?: string
          url?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "area_notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_visits: {
        Row: {
          ended_at: string | null
          last_seen_at: string
          partner_id: string | null
          signup_at: string | null
          signup_user_id: string | null
          source: string
          started_at: string
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          ended_at?: string | null
          last_seen_at?: string
          partner_id?: string | null
          signup_at?: string | null
          signup_user_id?: string | null
          source: string
          started_at?: string
          token_hash: string
        }
        Update: {
          ended_at?: string | null
          last_seen_at?: string
          partner_id?: string | null
          signup_at?: string | null
          signup_user_id?: string | null
          source?: string
          started_at?: string
          token_hash?: string
        }
        Relationships: []
      }
      certificates: {
        Row: {
          code: string
          id: string
          issued_at: string
          level: number
          scores: NonNullable<Json>
          student_name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          id?: string
          issued_at?: string
          level: number
          scores: NonNullable<Json>
          student_name: string
          user_id: string
        }
        Update: {
          code?: string
          id?: string
          issued_at?: string
          level?: number
          scores?: NonNullable<Json>
          student_name?: string
          user_id?: string
        }
        Relationships: []
      }
      class_exam_entries: {
        Row: {
          class_number: number
          entered_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          class_number: number
          entered_at?: string
          user_id: string
        }
        Update: {
          class_number?: number
          entered_at?: string
          user_id?: string
        }
        Relationships: []
      }
      class_voice_attempts: {
        Row: {
          class_number: number
          created_at: string
          duration_ms: number
          expires_at: string
          feedback: string
          finished_at: string | null
          id: string
          mistakes: NonNullable<Json>
          mode: string
          review_completed_at: string | null
          score: number | null
          started_at: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          class_number: number
          created_at?: string
          duration_ms: number
          expires_at?: string
          feedback?: string
          finished_at?: string | null
          id?: string
          mistakes?: NonNullable<Json>
          mode?: string
          review_completed_at?: string | null
          score?: number | null
          started_at?: string | null
          status?: string
          user_id: string
        }
        Update: {
          class_number?: number
          created_at?: string
          duration_ms?: number
          expires_at?: string
          feedback?: string
          finished_at?: string | null
          id?: string
          mistakes?: NonNullable<Json>
          mode?: string
          review_completed_at?: string | null
          score?: number | null
          started_at?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      launch_offers: {
        Row: {
          advanced_price: number
          basic_price: number
          created_at: string
          expires_at: string
          premium_price: number
          reset_v2: boolean
          signup_country: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          advanced_price: number
          basic_price: number
          created_at?: string
          expires_at: string
          premium_price?: number
          reset_v2?: boolean
          signup_country?: string
          user_id: string
        }
        Update: {
          advanced_price?: number
          basic_price?: number
          created_at?: string
          expires_at?: string
          premium_price?: number
          reset_v2?: boolean
          signup_country?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "launch_offers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      learning_leader: {
        Row: {
          id: number
          updated_at: string
          user_id: string | null
          xp: number
        }
        ComputedFields: never
        Insert: {
          id?: number
          updated_at?: string
          user_id?: string | null
          xp?: number
        }
        Update: {
          id?: number
          updated_at?: string
          user_id?: string | null
          xp?: number
        }
        Relationships: []
      }
      level_exam_attempts: {
        Row: {
          created_at: string
          feedback: string
          finished_at: string | null
          id: string
          level: number
          part: string
          score: number
          status: string
          topics: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          feedback?: string
          finished_at?: string | null
          id?: string
          level: number
          part: string
          score?: number
          status?: string
          topics?: NonNullable<Json>
          user_id: string
        }
        Update: {
          created_at?: string
          feedback?: string
          finished_at?: string | null
          id?: string
          level?: number
          part?: string
          score?: number
          status?: string
          topics?: NonNullable<Json>
          user_id?: string
        }
        Relationships: []
      }
      lilas_notifications: {
        Row: {
          created_at: string
          id: string
          message: string
          read_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message: string
          read_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          read_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lilas_notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lilas_purchase_requests: {
        Row: {
          ai_amount: number | null
          ai_lilas: number | null
          ai_note: string
          ai_recipient_name: string
          amount: number
          country: string
          created_at: string
          id: string
          lilas: number
          method: string
          proof_path: string
          proof_text: string
          recipient_name: string
          rejection_reason: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_amount?: number | null
          ai_lilas?: number | null
          ai_note?: string
          ai_recipient_name?: string
          amount: number
          country: string
          created_at?: string
          id?: string
          lilas: number
          method: string
          proof_path?: string
          proof_text?: string
          recipient_name?: string
          rejection_reason?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id?: string
        }
        Update: {
          ai_amount?: number | null
          ai_lilas?: number | null
          ai_note?: string
          ai_recipient_name?: string
          amount?: number
          country?: string
          created_at?: string
          id?: string
          lilas?: number
          method?: string
          proof_path?: string
          proof_text?: string
          recipient_name?: string
          rejection_reason?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lilas_purchase_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lilas_settings: {
        Row: {
          economy_per_minute: number
          id: number
          premium_per_minute: number
          text_price: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          economy_per_minute?: number
          id?: number
          premium_per_minute?: number
          text_price?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          economy_per_minute?: number
          id?: number
          premium_per_minute?: number
          text_price?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      lilas_transactions: {
        Row: {
          actor_id: string | null
          created_at: string
          delta: number
          id: string
          kind: string
          reason: string
          reference_id: string | null
          seconds: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          created_at?: string
          delta: number
          id?: string
          kind: string
          reason?: string
          reference_id?: string | null
          seconds?: number | null
          user_id: string
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          delta?: number
          id?: string
          kind?: string
          reason?: string
          reference_id?: string | null
          seconds?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lilas_transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lilas_wallets: {
        Row: {
          balance: number
          economy_seconds: number
          premium_seconds: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          economy_seconds?: number
          premium_seconds?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          balance?: number
          economy_seconds?: number
          premium_seconds?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lilas_wallets_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_events: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: string
          kind: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          kind: string
          user_id: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          kind?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_log: {
        Row: {
          body: string
          category: string
          clicked_at: string | null
          dedupe_key: string
          id: string
          kind: string
          local_day: string | null
          sent_at: string
          title: string
          url: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          category: string
          clicked_at?: string | null
          dedupe_key: string
          id?: string
          kind: string
          local_day?: string | null
          sent_at?: string
          title: string
          url: string
          user_id: string
        }
        Update: {
          body?: string
          category?: string
          clicked_at?: string | null
          dedupe_key?: string
          id?: string
          kind?: string
          local_day?: string | null
          sent_at?: string
          title?: string
          url?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_preferences: {
        Row: {
          account: boolean
          preferred_hour: number
          sales: boolean
          study_reminders: boolean
          timezone: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account?: boolean
          preferred_hour?: number
          sales?: boolean
          study_reminders?: boolean
          timezone?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          account?: boolean
          preferred_hour?: number
          sales?: boolean
          study_reminders?: boolean
          timezone?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      oral_defense_attempts: {
        Row: {
          answers: NonNullable<Json>
          claimed_at: string | null
          correct: number
          created_at: string
          expires_at: string
          feedback: string
          finished_at: string | null
          id: string
          level: number
          started_at: string | null
          status: string
          total: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          claimed_at?: string | null
          correct?: number
          created_at?: string
          expires_at?: string
          feedback?: string
          finished_at?: string | null
          id?: string
          level: number
          started_at?: string | null
          status?: string
          total?: number
          user_id: string
        }
        Update: {
          answers?: NonNullable<Json>
          claimed_at?: string | null
          correct?: number
          created_at?: string
          expires_at?: string
          feedback?: string
          finished_at?: string | null
          id?: string
          level?: number
          started_at?: string | null
          status?: string
          total?: number
          user_id?: string
        }
        Relationships: []
      }
      partner_commissions: {
        Row: {
          amount: number
          available_at: string
          buyer_id: string
          created_at: string
          currency: string
          id: string
          partner_id: string
          payment_request_id: string
          plan: string
          status: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          available_at: string
          buyer_id: string
          created_at?: string
          currency: string
          id?: string
          partner_id: string
          payment_request_id: string
          plan: string
          status?: string
        }
        Update: {
          amount?: number
          available_at?: string
          buyer_id?: string
          created_at?: string
          currency?: string
          id?: string
          partner_id?: string
          payment_request_id?: string
          plan?: string
          status?: string
        }
        Relationships: []
      }
      partner_payout_details: {
        Row: {
          account: string
          currency: string
          holder: string
          key_type: string
          method: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account: string
          currency: string
          holder: string
          key_type?: string
          method: string
          updated_at?: string
          user_id: string
        }
        Update: {
          account?: string
          currency?: string
          holder?: string
          key_type?: string
          method?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      partner_withdrawals: {
        Row: {
          account: string
          amount: number
          created_at: string
          currency: string
          holder: string
          id: string
          key_type: string
          method: string
          partner_id: string
          rejection_reason: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          account: string
          amount: number
          created_at?: string
          currency: string
          holder: string
          id?: string
          key_type?: string
          method: string
          partner_id: string
          rejection_reason?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
        }
        Update: {
          account?: string
          amount?: number
          created_at?: string
          currency?: string
          holder?: string
          id?: string
          key_type?: string
          method?: string
          partner_id?: string
          rejection_reason?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
        }
        Relationships: []
      }
      payment_requests: {
        Row: {
          ai_approved_at: string | null
          ai_note: string
          amount: string
          commission_enabled: boolean
          country: string
          created_at: string
          id: string
          is_manual: boolean
          method: string
          plan: string
          proof_path: string
          receipt_hash: string | null
          reference: string
          rejection_reason: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_approved_at?: string | null
          ai_note?: string
          amount?: string
          commission_enabled?: boolean
          country: string
          created_at?: string
          id?: string
          is_manual?: boolean
          method: string
          plan: string
          proof_path?: string
          receipt_hash?: string | null
          reference?: string
          rejection_reason?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id?: string
        }
        Update: {
          ai_approved_at?: string | null
          ai_note?: string
          amount?: string
          commission_enabled?: boolean
          country?: string
          created_at?: string
          id?: string
          is_manual?: boolean
          method?: string
          plan?: string
          proof_path?: string
          receipt_hash?: string | null
          reference?: string
          rejection_reason?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      payment_settings: {
        Row: {
          data: NonNullable<Json>
          id: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          data?: NonNullable<Json>
          id?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          data?: NonNullable<Json>
          id?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      placement_interviews: {
        Row: {
          created_at: string
          expires_at: string
          finished_at: string | null
          id: string
          start_class: number | null
          started_at: string | null
          status: string
          summary: string
          user_id: string
          wait_c1: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string
          finished_at?: string | null
          id?: string
          start_class?: number | null
          started_at?: string | null
          status?: string
          summary?: string
          user_id: string
          wait_c1?: boolean
        }
        Update: {
          created_at?: string
          expires_at?: string
          finished_at?: string | null
          id?: string
          start_class?: number | null
          started_at?: string | null
          status?: string
          summary?: string
          user_id?: string
          wait_c1?: boolean
        }
        Relationships: []
      }
      plan_entitlements: {
        Row: {
          expires_at: string
          granted_at: string
          lilas_granted: number
          lilas_remaining: number
          months: number
          paid_amount: string
          payment_request_id: string
          plan: string
          revoked_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          expires_at: string
          granted_at?: string
          lilas_granted: number
          lilas_remaining: number
          months: number
          paid_amount: string
          payment_request_id: string
          plan: string
          revoked_at?: string | null
          user_id: string
        }
        Update: {
          expires_at?: string
          granted_at?: string
          lilas_granted?: number
          lilas_remaining?: number
          months?: number
          paid_amount?: string
          payment_request_id?: string
          plan?: string
          revoked_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "plan_entitlements_payment_request_id_fkey"
            columns: ["payment_request_id"]
            isOneToOne: true
            referencedRelation: "payment_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "plan_entitlements_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          contact_method: string
          country: string
          created_at: string
          id: string
          name: string
          referral_code: string | null
          updated_at: string
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          contact_method?: string
          country?: string
          created_at?: string
          id: string
          name?: string
          referral_code?: string | null
          updated_at?: string
          whatsapp?: string | null
        }
        Update: {
          contact_method?: string
          country?: string
          created_at?: string
          id?: string
          name?: string
          referral_code?: string | null
          updated_at?: string
          whatsapp?: string | null
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          failed_count: number
          id: string
          last_success_at: string | null
          p256dh: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          failed_count?: number
          id?: string
          last_success_at?: string | null
          p256dh: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          failed_count?: number
          id?: string
          last_success_at?: string | null
          p256dh?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      referrals: {
        Row: {
          created_at: string
          points: number
          referred_id: string
          referrer_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          points?: number
          referred_id: string
          referrer_id: string
        }
        Update: {
          created_at?: string
          points?: number
          referred_id?: string
          referrer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "referrals_referred_id_fkey"
            columns: ["referred_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referrals_referrer_id_fkey"
            columns: ["referrer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      student_access: {
        Row: {
          changed_by: string | null
          free_from: number | null
          free_to: number | null
          full_access: boolean
          payment_source_id: string | null
          plan: string
          plan_expires_at: string | null
          temporary_expires_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          changed_by?: string | null
          free_from?: number | null
          free_to?: number | null
          full_access?: boolean
          payment_source_id?: string | null
          plan?: string
          plan_expires_at?: string | null
          temporary_expires_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          changed_by?: string | null
          free_from?: number | null
          free_to?: number | null
          full_access?: boolean
          payment_source_id?: string | null
          plan?: string
          plan_expires_at?: string | null
          temporary_expires_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_access_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      student_activity: {
        Row: {
          last_access_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          last_access_at?: string
          user_id: string
        }
        Update: {
          last_access_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_activity_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      student_free_trials: {
        Row: {
          class_number: number
          expires_at: string
          last_completed_topic: string | null
          last_progress_at: string
          revocation_reason: string
          revoked_at: string | null
          started_at: string
          user_id: string
          whatsapp: string
        }
        ComputedFields: never
        Insert: {
          class_number: number
          expires_at?: string
          last_completed_topic?: string | null
          last_progress_at?: string
          revocation_reason?: string
          revoked_at?: string | null
          started_at?: string
          user_id: string
          whatsapp: string
        }
        Update: {
          class_number?: number
          expires_at?: string
          last_completed_topic?: string | null
          last_progress_at?: string
          revocation_reason?: string
          revoked_at?: string | null
          started_at?: string
          user_id?: string
          whatsapp?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_free_trials_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      teacher_nano_memory: {
        Row: {
          dream: string | null
          english_level: string | null
          interests: NonNullable<Json>
          last_summary: string | null
          name: string | null
          repeated_errors: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          dream?: string | null
          english_level?: string | null
          interests?: NonNullable<Json>
          last_summary?: string | null
          name?: string | null
          repeated_errors?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          dream?: string | null
          english_level?: string | null
          interests?: NonNullable<Json>
          last_summary?: string | null
          name?: string | null
          repeated_errors?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      teacher_nano_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          role: string
          thread_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          role: string
          thread_id: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          role?: string
          thread_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "teacher_nano_messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "teacher_nano_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      teacher_nano_threads: {
        Row: {
          created_at: string
          id: string
          kind: string
          mode: string
          title: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kind: string
          mode?: string
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          mode?: string
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_progress: {
        Row: {
          data: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          data?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          data?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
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
      activate_free_trial: {
        Args: { _class: number; _whatsapp: string }
        Returns: undefined
      }
      admin_adjust_lilas: {
        Args: { _delta: number; _reason: string; _user: string }
        Returns: Json
      }
      admin_assign_paid_plan: {
        Args: { _key: string; _plan: string; _user: string }
        Returns: string
      }
      admin_grant_access: {
        Args: { _from?: number; _to?: number; _until?: string; _user: string }
        Returns: undefined
      }
      admin_manual_payment: {
        Args: {
          _amount: number
          _commission: boolean
          _key: string
          _plan: string
          _user: string
        }
        Returns: string
      }
      admin_notification_stats: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_partner_finance: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_partner_network: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_students: { Args: Record<PropertyKey, never>; Returns: Json }
      area_person_name: { Args: { _user: string }; Returns: string }
      begin_level_exam_part: {
        Args: { _level: number; _part: string; _user: string }
        Returns: string
      }
      campaign_report: {
        Args: { _admin?: boolean; _day?: string }
        Returns: Json
      }
      cancel_free_trial: {
        Args: { _reason: string; _user: string }
        Returns: undefined
      }
      claim_area_notification_pushes: {
        Args: Record<PropertyKey, never>
        Returns: {
          area: string
          body: string
          created_at: string
          dedupe_key: string
          id: string
          kind: string
          push_claimed_at: string | null
          push_retry_at: string | null
          pushed_at: string | null
          read_at: string | null
          title: string
          url: string
          user_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "area_notifications"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      claim_launch_offer: { Args: Record<PropertyKey, never>; Returns: Json }
      class_exercises_passed: {
        Args: { _class: number; _user: string }
        Returns: boolean
      }
      complete_teacher_turn: {
        Args: {
          _mode: string
          _reference: string
          _reply: string
          _seconds: number
          _thread_id: string
          _user_text: string
        }
        Returns: Json
      }
      complete_teacher_turn_trusted: {
        Args: {
          _mode: string
          _reference: string
          _reply: string
          _seconds: number
          _thread_id: string
          _user: string
          _user_text: string
        }
        Returns: Json
      }
      consume_teacher_lilas: {
        Args: { _mode: string; _reference: string; _seconds: number }
        Returns: Json
      }
      consume_teacher_lilas_trusted: {
        Args: {
          _mode: string
          _reference: string
          _seconds: number
          _user: string
        }
        Returns: Json
      }
      enter_class_exam: { Args: { _class: number }; Returns: undefined }
      enter_class_exam_for: {
        Args: { _class: number; _user: string }
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      level_exam_passed: {
        Args: { _level: number; _user: string }
        Returns: boolean
      }
      level_exam_scores: {
        Args: { _level: number; _user: string }
        Returns: {
          part: string
          score: number
        }[]
      }
      mark_area_notifications_read: {
        Args: { _area: string }
        Returns: undefined
      }
      mark_area_notifications_seen: {
        Args: { _area: string; _through: string }
        Returns: undefined
      }
      money: { Args: { t: string }; Returns: number }
      my_defense_results: {
        Args: Record<PropertyKey, never>
        Returns: {
          correct: number
          feedback: string
          level: number
          passed: boolean
          retry_at: string
          total: number
        }[]
      }
      my_free_trial: { Args: Record<PropertyKey, never>; Returns: Json }
      my_paid_plan: { Args: Record<PropertyKey, never>; Returns: string }
      my_partner_overview: { Args: Record<PropertyKey, never>; Returns: Json }
      my_plan: { Args: Record<PropertyKey, never>; Returns: string }
      my_plan_expiry: { Args: Record<PropertyKey, never>; Returns: string }
      my_referrals: {
        Args: Record<PropertyKey, never>
        Returns: {
          active: boolean
          contact: string
          contact_method: string
          joined_at: string
          name: string
        }[]
      }
      notify_admins: {
        Args: {
          _body: string
          _dedupe: string
          _kind: string
          _title: string
          _url: string
        }
        Returns: undefined
      }
      notify_partner: {
        Args: {
          _body: string
          _dedupe: string
          _kind: string
          _pushed: boolean
          _title: string
          _url: string
          _user: string
        }
        Returns: undefined
      }
      partner_wallet: { Args: { _cur: string; _uid: string }; Returns: Json }
      prepare_class_voice: {
        Args: { _class: number; _mode?: string }
        Returns: string
      }
      prepare_oral_defense: { Args: { _level: number }; Returns: string }
      prepare_placement_interview: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      record_admin_cash_withdrawal: {
        Args: { _amount: number; _currency: string; _note: string }
        Returns: undefined
      }
      record_ai_payment_verdict: {
        Args: { _approved: boolean; _id: string; _note: string }
        Returns: undefined
      }
      record_campaign_visit: {
        Args: {
          _action?: string
          _ref?: string
          _source?: string
          _token: string
        }
        Returns: undefined
      }
      record_payment_checkout: { Args: { _plan: string }; Returns: undefined }
      record_receipt_verdict: {
        Args: { _approved: boolean; _hash: string; _id: string; _note: string }
        Returns: undefined
      }
      record_student_visit: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      record_trial_lesson: { Args: { _topic: string }; Returns: undefined }
      request_partner_withdrawal: {
        Args: {
          _account: string
          _currency: string
          _holder: string
          _key_type: string
          _method: string
        }
        Returns: number
      }
      review_lilas_purchase: {
        Args: { _approve: boolean; _id: string; _reason: string }
        Returns: Json
      }
      review_partner_withdrawal: {
        Args: { _id: string; _pay: boolean; _reason: string }
        Returns: undefined
      }
      sales_plan_prices: { Args: Record<PropertyKey, never>; Returns: Json }
      save_my_whatsapp: { Args: { _phone?: string }; Returns: undefined }
      save_partner_payout: {
        Args: {
          _account: string
          _currency: string
          _holder: string
          _key_type: string
          _method: string
        }
        Returns: undefined
      }
      student_payment_info: { Args: Record<PropertyKey, never>; Returns: Json }
      verify_certificate: {
        Args: { _code: string }
        Returns: {
          code: string
          issued_at: string
          level: number
          scores: Json
          student_name: string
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
