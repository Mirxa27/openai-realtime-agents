export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          full_name?: string
          avatar_url?: string
          nickname?: string
          created_at: string
          updated_at: string
          subscription_tier: 'discovery' | 'growth' | 'transformation'
          subscription_status: 'active' | 'inactive' | 'cancelled'
          subscription_expires_at?: string
          minutes_used: number
          minutes_remaining: number
          crystals: number
          level: number
          experience_points: number
          cultural_preference?: string
          language_preference: string
          personality_type?: string
          focus_areas: string[]
          last_active_at?: string
          streak_count: number
          total_sessions: number
        }
        Insert: {
          id?: string
          email: string
          full_name?: string
          avatar_url?: string
          nickname?: string
          created_at?: string
          updated_at?: string
          subscription_tier?: 'discovery' | 'growth' | 'transformation'
          subscription_status?: 'active' | 'inactive' | 'cancelled'
          subscription_expires_at?: string
          minutes_used?: number
          minutes_remaining?: number
          crystals?: number
          level?: number
          experience_points?: number
          cultural_preference?: string
          language_preference?: string
          personality_type?: string
          focus_areas?: string[]
          last_active_at?: string
          streak_count?: number
          total_sessions?: number
        }
        Update: {
          id?: string
          email?: string
          full_name?: string
          avatar_url?: string
          nickname?: string
          created_at?: string
          updated_at?: string
          subscription_tier?: 'discovery' | 'growth' | 'transformation'
          subscription_status?: 'active' | 'inactive' | 'cancelled'
          subscription_expires_at?: string
          minutes_used?: number
          minutes_remaining?: number
          crystals?: number
          level?: number
          experience_points?: number
          cultural_preference?: string
          language_preference?: string
          personality_type?: string
          focus_areas?: string[]
          last_active_at?: string
          streak_count?: number
          total_sessions?: number
        }
      }
      user_sessions: {
        Row: {
          id: string
          user_id: string
          session_type: 'voice' | 'text' | 'assessment'
          duration_minutes: number
          emotions_detected: string[]
          topics_discussed: string[]
          insights_generated: string[]
          created_at: string
          ai_provider: string
          model_used: string
        }
        Insert: {
          id?: string
          user_id: string
          session_type: 'voice' | 'text' | 'assessment'
          duration_minutes: number
          emotions_detected?: string[]
          topics_discussed?: string[]
          insights_generated?: string[]
          created_at?: string
          ai_provider: string
          model_used: string
        }
        Update: {
          id?: string
          user_id?: string
          session_type?: 'voice' | 'text' | 'assessment'
          duration_minutes?: number
          emotions_detected?: string[]
          topics_discussed?: string[]
          insights_generated?: string[]
          created_at?: string
          ai_provider?: string
          model_used?: string
        }
      }
      assessments: {
        Row: {
          id: string
          title: string
          description: string
          category: string
          is_premium: boolean
          questions: any[]
          scoring_algorithm: any
          created_at: string
          updated_at: string
          created_by: string
          is_active: boolean
          estimated_duration: number
        }
        Insert: {
          id?: string
          title: string
          description: string
          category: string
          is_premium?: boolean
          questions: any[]
          scoring_algorithm: any
          created_at?: string
          updated_at?: string
          created_by: string
          is_active?: boolean
          estimated_duration: number
        }
        Update: {
          id?: string
          title?: string
          description?: string
          category?: string
          is_premium?: boolean
          questions?: any[]
          scoring_algorithm?: any
          created_at?: string
          updated_at?: string
          created_by?: string
          is_active?: boolean
          estimated_duration?: number
        }
      }
      assessment_results: {
        Row: {
          id: string
          user_id: string
          assessment_id: string
          responses: any[]
          score: number
          insights: string[]
          completed_at: string
          crystals_earned: number
        }
        Insert: {
          id?: string
          user_id: string
          assessment_id: string
          responses: any[]
          score: number
          insights?: string[]
          completed_at?: string
          crystals_earned?: number
        }
        Update: {
          id?: string
          user_id?: string
          assessment_id?: string
          responses?: any[]
          score?: number
          insights?: string[]
          completed_at?: string
          crystals_earned?: number
        }
      }
      user_achievements: {
        Row: {
          id: string
          user_id: string
          achievement_type: string
          achievement_name: string
          description: string
          crystals_awarded: number
          unlocked_at: string
          is_milestone: boolean
        }
        Insert: {
          id?: string
          user_id: string
          achievement_type: string
          achievement_name: string
          description: string
          crystals_awarded: number
          unlocked_at?: string
          is_milestone?: boolean
        }
        Update: {
          id?: string
          user_id?: string
          achievement_type?: string
          achievement_name?: string
          description?: string
          crystals_awarded?: number
          unlocked_at?: string
          is_milestone?: boolean
        }
      }
      user_connections: {
        Row: {
          id: string
          user_id: string
          connected_user_id: string
          connection_type: 'friend' | 'community' | 'couple'
          status: 'pending' | 'accepted' | 'blocked'
          created_at: string
          compatibility_score?: number
        }
        Insert: {
          id?: string
          user_id: string
          connected_user_id: string
          connection_type: 'friend' | 'community' | 'couple'
          status?: 'pending' | 'accepted' | 'blocked'
          created_at?: string
          compatibility_score?: number
        }
        Update: {
          id?: string
          user_id?: string
          connected_user_id?: string
          connection_type?: 'friend' | 'community' | 'couple'
          status?: 'pending' | 'accepted' | 'blocked'
          created_at?: string
          compatibility_score?: number
        }
      }
      compatibility_sessions: {
        Row: {
          id: string
          session_link: string
          user1_id?: string
          user2_id?: string
          questions: any[]
          user1_responses?: any[]
          user2_responses?: any[]
          compatibility_analysis?: any
          status: 'waiting' | 'in_progress' | 'completed'
          created_at: string
          expires_at: string
        }
        Insert: {
          id?: string
          session_link: string
          user1_id?: string
          user2_id?: string
          questions: any[]
          user1_responses?: any[]
          user2_responses?: any[]
          compatibility_analysis?: any
          status?: 'waiting' | 'in_progress' | 'completed'
          created_at?: string
          expires_at: string
        }
        Update: {
          id?: string
          session_link?: string
          user1_id?: string
          user2_id?: string
          questions?: any[]
          user1_responses?: any[]
          user2_responses?: any[]
          compatibility_analysis?: any
          status?: 'waiting' | 'in_progress' | 'completed'
          created_at?: string
          expires_at?: string
        }
      }
      ai_providers: {
        Row: {
          id: string
          name: string
          provider_type: 'llm' | 'tts' | 'stt' | 'emotion'
          api_key_encrypted: string
          api_endpoint?: string
          models_available: string[]
          is_active: boolean
          configuration: any
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          provider_type: 'llm' | 'tts' | 'stt' | 'emotion'
          api_key_encrypted: string
          api_endpoint?: string
          models_available?: string[]
          is_active?: boolean
          configuration?: any
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          provider_type?: 'llm' | 'tts' | 'stt' | 'emotion'
          api_key_encrypted?: string
          api_endpoint?: string
          models_available?: string[]
          is_active?: boolean
          configuration?: any
          created_at?: string
          updated_at?: string
        }
      }
      environment_settings: {
        Row: {
          id: string
          key: string
          value_encrypted?: string
          category: string
          description: string
          is_required: boolean
          is_sensitive: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          key: string
          value_encrypted?: string
          category: string
          description: string
          is_required?: boolean
          is_sensitive?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          key?: string
          value_encrypted?: string
          category?: string
          description?: string
          is_required?: boolean
          is_sensitive?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      wellness_resources: {
        Row: {
          id: string
          title: string
          description: string
          resource_type: 'breathing' | 'meditation' | 'affirmation' | 'exercise'
          audio_url?: string
          duration_minutes: number
          category: string
          is_premium: boolean
          created_at: string
          download_count: number
        }
        Insert: {
          id?: string
          title: string
          description: string
          resource_type: 'breathing' | 'meditation' | 'affirmation' | 'exercise'
          audio_url?: string
          duration_minutes: number
          category: string
          is_premium?: boolean
          created_at?: string
          download_count?: number
        }
        Update: {
          id?: string
          title?: string
          description?: string
          resource_type?: 'breathing' | 'meditation' | 'affirmation' | 'exercise'
          audio_url?: string
          duration_minutes?: number
          category?: string
          is_premium?: boolean
          created_at?: string
          download_count?: number
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      subscription_tier: 'discovery' | 'growth' | 'transformation'
      connection_status: 'pending' | 'accepted' | 'blocked'
      session_type: 'voice' | 'text' | 'assessment'
    }
  }
}