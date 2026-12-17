export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      coding_problems: {
        Row: {
          constraints: string[]
          created_at: string
          description: string
          difficulty: string
          examples: Json
          function_signature: string
          hidden_test_cases: Json
          id: string
          input_format: string
          is_published: boolean
          memory_limit_mb: number
          output_format: string
          reference_solution: string | null
          slug: string
          starter_code: string
          time_limit_ms: number
          title: string
          topics: string[]
          visible_test_cases: Json
        }
        Insert: {
          constraints?: string[]
          created_at?: string
          description: string
          difficulty: string
          examples?: Json
          function_signature: string
          hidden_test_cases?: Json
          id?: string
          input_format: string
          is_published?: boolean
          memory_limit_mb?: number
          output_format: string
          reference_solution?: string | null
          slug: string
          starter_code: string
          time_limit_ms?: number
          title: string
          topics?: string[]
          visible_test_cases?: Json
        }
        Update: {
          constraints?: string[]
          created_at?: string
          description?: string
          difficulty?: string
          examples?: Json
          function_signature?: string
          hidden_test_cases?: Json
          id?: string
          input_format?: string
          is_published?: boolean
          memory_limit_mb?: number
          output_format?: string
          reference_solution?: string | null
          slug?: string
          starter_code?: string
          time_limit_ms?: number
          title?: string
          topics?: string[]
          visible_test_cases?: Json
        }
        Relationships: []
      }
      contest_coding_sessions: {
        Row: {
          created_at: string
          duration_seconds: number
          evaluation: Json | null
          expires_at: string
          finalization_reason: string | null
          id: string
          language: string
          problem_ids: string[]
          problems_solved: number | null
          started_at: string
          status: string
          submitted_at: string | null
          tests_passed: number | null
          tests_total: number | null
          total_score: number | null
          updated_at: string
          user_id: string
          warning_count: number
        }
        Insert: {
          created_at?: string
          duration_seconds?: number
          evaluation?: Json | null
          expires_at: string
          finalization_reason?: string | null
          id?: string
          language?: string
          problem_ids: string[]
          problems_solved?: number | null
          started_at: string
          status?: string
          submitted_at?: string | null
          tests_passed?: number | null
          tests_total?: number | null
          total_score?: number | null
          updated_at?: string
          user_id: string
          warning_count?: number
        }
        Update: {
          created_at?: string
          duration_seconds?: number
          evaluation?: Json | null
          expires_at?: string
          finalization_reason?: string | null
          id?: string
          language?: string
          problem_ids?: string[]
          problems_solved?: number | null
          started_at?: string
          status?: string
          submitted_at?: string | null
          tests_passed?: number | null
          tests_total?: number | null
          total_score?: number | null
          updated_at?: string
          user_id?: string
          warning_count?: number
        }
        Relationships: []
      }
      contest_problem_drafts: {
        Row: {
          code: string
          problem_id: string
          session_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          code?: string
          problem_id: string
          session_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          code?: string
          problem_id?: string
          session_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      core_java_user_state: {
        Row: {
          created_at: string
          id: string
          is_bookmarked: boolean
          is_completed: boolean
          notes: string
          question_id: string
          reading_section: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_bookmarked?: boolean
          is_completed?: boolean
          notes?: string
          question_id: string
          reading_section?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_bookmarked?: boolean
          is_completed?: boolean
          notes?: string
          question_id?: string
          reading_section?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      cp_templates: {
        Row: {
          code: string
          created_at: string
          description: string
          id: string
          name: string
          prefix: string
        }
        Insert: {
          code: string
          created_at?: string
          description?: string
          id?: string
          name: string
          prefix: string
        }
        Update: {
          code?: string
          created_at?: string
          description?: string
          id?: string
          name?: string
          prefix?: string
        }
        Relationships: []
      }
      daily_challenge_cache: {
        Row: {
          date: string
          fetched_at: string
          problem_data: Json
          source: string
        }
        Insert: {
          date: string
          fetched_at?: string
          problem_data: Json
          source?: string
        }
        Update: {
          date?: string
          fetched_at?: string
          problem_data?: Json
          source?: string
        }
        Relationships: []
      }
      daily_challenge_user_code: {
        Row: {
          code: string
          id: string
          question_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          code?: string
          id?: string
          question_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          code?: string
          id?: string
          question_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      guru_chat_sessions: {
        Row: {
          created_at: string
          id: string
          is_pinned: boolean
          messages: Json
          model: string
          scope: string
          session_date: number
          session_id: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_pinned?: boolean
          messages?: Json
          model?: string
          scope?: string
          session_date?: number
          session_id: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_pinned?: boolean
          messages?: Json
          model?: string
          scope?: string
          session_date?: number
          session_id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      guru_chat_feedback: {
        Row: {
          created_at: string
          id: string
          message_index: number
          rating: number
          session_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          message_index: number
          rating: number
          session_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message_index?: number
          rating?: number
          session_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      playground_submissions: {
        Row: {
          code: string
          created_at: string
          hidden_evaluated: boolean
          id: string
          language: string
          passed: number
          problem_id: string
          runtime_ms: number
          total: number
          user_id: string
          verdict: string
        }
        Insert: {
          code?: string
          created_at?: string
          hidden_evaluated?: boolean
          id?: string
          language: string
          passed?: number
          problem_id: string
          runtime_ms?: number
          total?: number
          user_id: string
          verdict: string
        }
        Update: {
          code?: string
          created_at?: string
          hidden_evaluated?: boolean
          id?: string
          language?: string
          passed?: number
          problem_id?: string
          runtime_ms?: number
          total?: number
          user_id?: string
          verdict?: string
        }
        Relationships: []
      }
      playground_problem_drafts: {
        Row: {
          code: string
          created_at: string
          id: string
          language: string
          problem_id: string
          test_cases: Json
          updated_at: string
          user_id: string
        }
        Insert: {
          code?: string
          created_at?: string
          id?: string
          language: string
          problem_id: string
          test_cases?: Json
          updated_at?: string
          user_id: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          language?: string
          problem_id?: string
          test_cases?: Json
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      playground_preferences: {
        Row: {
          ask_guru_on_selection: boolean
          editor_options?: Json
          font_size: number
          relative_lines: boolean
          tab_size: number
          theme: string
          updated_at: string
          user_id: string
        }
        Insert: {
          ask_guru_on_selection?: boolean
          editor_options?: Json
          font_size?: number
          relative_lines?: boolean
          tab_size?: number
          theme?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          ask_guru_on_selection?: boolean
          editor_options?: Json
          font_size?: number
          relative_lines?: boolean
          tab_size?: number
          theme?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      playground_template_overrides: {
        Row: {
          code: string
          created_at: string
          description: string
          id: string
          prefix: string
          updated_at: string
          user_id: string
        }
        Insert: {
          code?: string
          created_at?: string
          description?: string
          id?: string
          prefix: string
          updated_at?: string
          user_id: string
        }
        Update: {
          code?: string
          created_at?: string
          description?: string
          id?: string
          prefix?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      playground_user_templates: {
        Row: {
          code: string
          created_at: string
          description: string
          id: string
          name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          code?: string
          created_at?: string
          description?: string
          id?: string
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          code?: string
          created_at?: string
          description?: string
          id?: string
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      playground_workspace: {
        Row: {
          active_tab_id: string | null
          tabs: Json
          updated_at: string
          user_id: string
        }
        Insert: {
          active_tab_id?: string | null
          tabs?: Json
          updated_at?: string
          user_id: string
        }
        Update: {
          active_tab_id?: string | null
          tabs?: Json
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      practice_problem_user_state: {
        Row: {
          created_at: string
          id: string
          is_completed: boolean
          is_saved_for_revision: boolean
          notes: string
          problem_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_completed?: boolean
          is_saved_for_revision?: boolean
          notes?: string
          problem_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_completed?: boolean
          is_saved_for_revision?: boolean
          notes?: string
          problem_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      system_design_user_state: {
        Row: {
          created_at: string
          id: string
          is_completed: boolean
          notes: string
          question_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_completed?: boolean
          notes?: string
          question_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_completed?: boolean
          notes?: string
          question_id?: string
          updated_at?: string
          user_id?: string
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
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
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
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      health_ping: { Args: never; Returns: number }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const

