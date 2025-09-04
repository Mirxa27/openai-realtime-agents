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
          nickname: string | null
          avatar_url: string | null
          language_preference: string
          cultural_preference: string
          personality_type: string | null
          onboarding_completed: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          nickname?: string | null
          avatar_url?: string | null
          language_preference?: string
          cultural_preference?: string
          personality_type?: string | null
          onboarding_completed?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          nickname?: string | null
          avatar_url?: string | null
          language_preference?: string
          cultural_preference?: string
          personality_type?: string | null
          onboarding_completed?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      subscriptions: {
        Row: {
          id: string
          user_id: string
          tier: 'discovery' | 'growth' | 'transformation'
          minutes_remaining: number
          minutes_used: number
          paypal_subscription_id: string | null
          status: 'active' | 'cancelled' | 'expired'
          expires_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          tier: 'discovery' | 'growth' | 'transformation'
          minutes_remaining?: number
          minutes_used?: number
          paypal_subscription_id?: string | null
          status?: 'active' | 'cancelled' | 'expired'
          expires_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          tier?: 'discovery' | 'growth' | 'transformation'
          minutes_remaining?: number
          minutes_used?: number
          paypal_subscription_id?: string | null
          status?: 'active' | 'cancelled' | 'expired'
          expires_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      chat_sessions: {
        Row: {
          id: string
          user_id: string
          started_at: string
          ended_at: string | null
          duration_minutes: number
          mode: 'text' | 'voice'
          emotion_summary: Json | null
        }
        Insert: {
          id?: string
          user_id: string
          started_at?: string
          ended_at?: string | null
          duration_minutes?: number
          mode: 'text' | 'voice'
          emotion_summary?: Json | null
        }
        Update: {
          id?: string
          user_id?: string
          started_at?: string
          ended_at?: string | null
          duration_minutes?: number
          mode?: 'text' | 'voice'
          emotion_summary?: Json | null
        }
      }
      chat_messages: {
        Row: {
          id: string
          session_id: string
          user_id: string
          role: 'user' | 'assistant'
          content: string | null
          audio_url: string | null
          emotion_data: Json | null
          created_at: string
        }
        Insert: {
          id?: string
          session_id: string
          user_id: string
          role: 'user' | 'assistant'
          content?: string | null
          audio_url?: string | null
          emotion_data?: Json | null
          created_at?: string
        }
        Update: {
          id?: string
          session_id?: string
          user_id?: string
          role?: 'user' | 'assistant'
          content?: string | null
          audio_url?: string | null
          emotion_data?: Json | null
          created_at?: string
        }
      }
      user_memory: {
        Row: {
          id: string
          user_id: string
          memory_type: string
          content: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          memory_type: string
          content: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          memory_type?: string
          content?: Json
          created_at?: string
          updated_at?: string
        }
      }
      assessments: {
        Row: {
          id: string
          title: string
          description: string | null
          type: 'personality' | 'diagnostic' | 'narrative' | 'compatibility'
          questions: Json
          is_free: boolean
          requires_auth: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          type: 'personality' | 'diagnostic' | 'narrative' | 'compatibility'
          questions: Json
          is_free?: boolean
          requires_auth?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string | null
          type?: 'personality' | 'diagnostic' | 'narrative' | 'compatibility'
          questions?: Json
          is_free?: boolean
          requires_auth?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      assessment_results: {
        Row: {
          id: string
          user_id: string
          assessment_id: string
          answers: Json
          analysis: Json | null
          score: Json | null
          completed_at: string
        }
        Insert: {
          id?: string
          user_id: string
          assessment_id: string
          answers: Json
          analysis?: Json | null
          score?: Json | null
          completed_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          assessment_id?: string
          answers?: Json
          analysis?: Json | null
          score?: Json | null
          completed_at?: string
        }
      }
      user_progress: {
        Row: {
          id: string
          user_id: string
          level: number
          crystals: number
          total_crystals_earned: number
          daily_streak: number
          last_check_in: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          level?: number
          crystals?: number
          total_crystals_earned?: number
          daily_streak?: number
          last_check_in?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          level?: number
          crystals?: number
          total_crystals_earned?: number
          daily_streak?: number
          last_check_in?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      life_area_progress: {
        Row: {
          id: string
          user_id: string
          area: 'relationships' | 'health' | 'self_esteem' | 'family' | 'career'
          progress_percentage: number
          last_updated: string
        }
        Insert: {
          id?: string
          user_id: string
          area: 'relationships' | 'health' | 'self_esteem' | 'family' | 'career'
          progress_percentage?: number
          last_updated?: string
        }
        Update: {
          id?: string
          user_id?: string
          area?: 'relationships' | 'health' | 'self_esteem' | 'family' | 'career'
          progress_percentage?: number
          last_updated?: string
        }
      }
      achievements: {
        Row: {
          id: string
          name: string
          description: string | null
          icon: string | null
          crystal_reward: number
          requirement: Json | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          icon?: string | null
          crystal_reward?: number
          requirement?: Json | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          icon?: string | null
          crystal_reward?: number
          requirement?: Json | null
          created_at?: string
        }
      }
      user_achievements: {
        Row: {
          id: string
          user_id: string
          achievement_id: string
          earned_at: string
        }
        Insert: {
          id?: string
          user_id: string
          achievement_id: string
          earned_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          achievement_id?: string
          earned_at?: string
        }
      }
      daily_affirmations: {
        Row: {
          id: string
          user_id: string
          affirmation: string
          date: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          affirmation: string
          date?: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          affirmation?: string
          date?: string
          created_at?: string
        }
      }
      community_connections: {
        Row: {
          id: string
          requester_id: string
          requested_id: string
          status: 'pending' | 'accepted' | 'rejected'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          requester_id: string
          requested_id: string
          status?: 'pending' | 'accepted' | 'rejected'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          requester_id?: string
          requested_id?: string
          status?: 'pending' | 'accepted' | 'rejected'
          created_at?: string
          updated_at?: string
        }
      }
      compatibility_challenges: {
        Row: {
          id: string
          initiator_id: string
          participant_id: string | null
          share_link: string
          questions: Json
          initiator_answers: Json | null
          participant_answers: Json | null
          compatibility_result: Json | null
          status: 'pending' | 'in_progress' | 'completed'
          created_at: string
          completed_at: string | null
        }
        Insert: {
          id?: string
          initiator_id: string
          participant_id?: string | null
          share_link: string
          questions: Json
          initiator_answers?: Json | null
          participant_answers?: Json | null
          compatibility_result?: Json | null
          status?: 'pending' | 'in_progress' | 'completed'
          created_at?: string
          completed_at?: string | null
        }
        Update: {
          id?: string
          initiator_id?: string
          participant_id?: string | null
          share_link?: string
          questions?: Json
          initiator_answers?: Json | null
          participant_answers?: Json | null
          compatibility_result?: Json | null
          status?: 'pending' | 'in_progress' | 'completed'
          created_at?: string
          completed_at?: string | null
        }
      }
      admin_config: {
        Row: {
          id: string
          key: string
          value: string | null
          category: string | null
          description: string | null
          is_encrypted: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          key: string
          value?: string | null
          category?: string | null
          description?: string | null
          is_encrypted?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          key?: string
          value?: string | null
          category?: string | null
          description?: string | null
          is_encrypted?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      env_backups: {
        Row: {
          id: string
          snapshot: Json
          created_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          snapshot: Json
          created_by?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          snapshot?: Json
          created_by?: string | null
          created_at?: string
        }
      }
      audio_resources: {
        Row: {
          id: string
          title: string
          description: string | null
          category: string | null
          duration_seconds: number | null
          file_url: string
          is_premium: boolean
          created_at: string
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          category?: string | null
          duration_seconds?: number | null
          file_url: string
          is_premium?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string | null
          category?: string | null
          duration_seconds?: number | null
          file_url?: string
          is_premium?: boolean
          created_at?: string
        }
      }
      user_audio_progress: {
        Row: {
          id: string
          user_id: string
          audio_id: string
          completed: boolean
          progress_seconds: number
          last_played_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          audio_id: string
          completed?: boolean
          progress_seconds?: number
          last_played_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          audio_id?: string
          completed?: boolean
          progress_seconds?: number
          last_played_at?: string | null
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
      [_ in never]: never
    }
  }
}