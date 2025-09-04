-- Newomen Platform Database Schema
-- Run this in your Supabase SQL editor to set up the database

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Custom types
CREATE TYPE subscription_tier AS ENUM ('discovery', 'growth', 'transformation');
CREATE TYPE connection_status AS ENUM ('pending', 'accepted', 'blocked');
CREATE TYPE session_type AS ENUM ('voice', 'text', 'assessment');
CREATE TYPE provider_type AS ENUM ('llm', 'tts', 'stt', 'emotion');

-- Users table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    nickname TEXT UNIQUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    subscription_tier subscription_tier DEFAULT 'discovery',
    subscription_status TEXT DEFAULT 'active',
    subscription_expires_at TIMESTAMPTZ,
    minutes_used INTEGER DEFAULT 0,
    minutes_remaining INTEGER DEFAULT 10,
    crystals INTEGER DEFAULT 0,
    level INTEGER DEFAULT 1,
    experience_points INTEGER DEFAULT 0,
    cultural_preference TEXT DEFAULT 'global',
    language_preference TEXT DEFAULT 'en',
    personality_type TEXT,
    focus_areas TEXT[] DEFAULT '{}',
    last_active_at TIMESTAMPTZ,
    streak_count INTEGER DEFAULT 0,
    total_sessions INTEGER DEFAULT 0
);

-- User sessions table
CREATE TABLE IF NOT EXISTS public.user_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    session_type session_type NOT NULL,
    duration_minutes INTEGER DEFAULT 0,
    emotions_detected TEXT[] DEFAULT '{}',
    topics_discussed TEXT[] DEFAULT '{}',
    insights_generated TEXT[] DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    ai_provider TEXT,
    model_used TEXT
);

-- Assessments table
CREATE TABLE IF NOT EXISTS public.assessments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    is_premium BOOLEAN DEFAULT FALSE,
    questions JSONB NOT NULL,
    scoring_algorithm JSONB NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES public.users(id),
    is_active BOOLEAN DEFAULT TRUE,
    estimated_duration INTEGER DEFAULT 10
);

-- Assessment results table
CREATE TABLE IF NOT EXISTS public.assessment_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    assessment_id UUID NOT NULL REFERENCES public.assessments(id) ON DELETE CASCADE,
    responses JSONB NOT NULL,
    score INTEGER NOT NULL,
    insights TEXT[] DEFAULT '{}',
    completed_at TIMESTAMPTZ DEFAULT NOW(),
    crystals_earned INTEGER DEFAULT 0
);

-- User achievements table
CREATE TABLE IF NOT EXISTS public.user_achievements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    achievement_type TEXT NOT NULL,
    achievement_name TEXT NOT NULL,
    description TEXT NOT NULL,
    crystals_awarded INTEGER DEFAULT 0,
    unlocked_at TIMESTAMPTZ DEFAULT NOW(),
    is_milestone BOOLEAN DEFAULT FALSE
);

-- User connections table
CREATE TABLE IF NOT EXISTS public.user_connections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    connected_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    connection_type TEXT NOT NULL DEFAULT 'friend',
    status connection_status DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    compatibility_score INTEGER,
    UNIQUE(user_id, connected_user_id)
);

-- Compatibility sessions table
CREATE TABLE IF NOT EXISTS public.compatibility_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_link TEXT NOT NULL UNIQUE,
    user1_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    user2_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    questions JSONB NOT NULL,
    user1_responses JSONB,
    user2_responses JSONB,
    compatibility_analysis JSONB,
    status TEXT DEFAULT 'waiting',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL
);

-- AI providers table
CREATE TABLE IF NOT EXISTS public.ai_providers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    provider_type provider_type NOT NULL,
    api_key_encrypted TEXT NOT NULL,
    api_endpoint TEXT,
    models_available TEXT[] DEFAULT '{}',
    is_active BOOLEAN DEFAULT TRUE,
    configuration JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Environment settings table
CREATE TABLE IF NOT EXISTS public.environment_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    key TEXT NOT NULL UNIQUE,
    value_encrypted TEXT,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    is_required BOOLEAN DEFAULT FALSE,
    is_sensitive BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Wellness resources table
CREATE TABLE IF NOT EXISTS public.wellness_resources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    resource_type TEXT NOT NULL,
    audio_url TEXT,
    duration_minutes INTEGER NOT NULL,
    category TEXT NOT NULL,
    is_premium BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    download_count INTEGER DEFAULT 0
);

-- Row Level Security (RLS) Policies

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.compatibility_sessions ENABLE ROW LEVEL SECURITY;

-- Users can only access their own data
CREATE POLICY "Users can view own profile" ON public.users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.users
    FOR UPDATE USING (auth.uid() = id);

-- User sessions policies
CREATE POLICY "Users can view own sessions" ON public.user_sessions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own sessions" ON public.user_sessions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Assessment results policies
CREATE POLICY "Users can view own assessment results" ON public.assessment_results
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own assessment results" ON public.assessment_results
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- User achievements policies
CREATE POLICY "Users can view own achievements" ON public.user_achievements
    FOR SELECT USING (auth.uid() = user_id);

-- User connections policies
CREATE POLICY "Users can view own connections" ON public.user_connections
    FOR SELECT USING (auth.uid() = user_id OR auth.uid() = connected_user_id);

CREATE POLICY "Users can create connections" ON public.user_connections
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Compatibility sessions policies
CREATE POLICY "Users can view compatibility sessions" ON public.compatibility_sessions
    FOR SELECT USING (auth.uid() = user1_id OR auth.uid() = user2_id);

CREATE POLICY "Users can create compatibility sessions" ON public.compatibility_sessions
    FOR INSERT WITH CHECK (auth.uid() = user1_id);

CREATE POLICY "Users can update compatibility sessions" ON public.compatibility_sessions
    FOR UPDATE USING (auth.uid() = user1_id OR auth.uid() = user2_id);

-- Public read access for assessments and wellness resources
CREATE POLICY "Anyone can view active assessments" ON public.assessments
    FOR SELECT USING (is_active = true);

CREATE POLICY "Anyone can view wellness resources" ON public.wellness_resources
    FOR SELECT USING (true);

-- Admin-only access for AI providers and environment settings
CREATE POLICY "Admin can manage AI providers" ON public.ai_providers
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE auth.users.id = auth.uid() 
            AND auth.users.email = 'admin@newomen.com'
        )
    );

CREATE POLICY "Admin can manage environment settings" ON public.environment_settings
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE auth.users.id = auth.uid() 
            AND auth.users.email = 'admin@newomen.com'
        )
    );

-- Functions and Triggers

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_assessments_updated_at BEFORE UPDATE ON public.assessments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ai_providers_updated_at BEFORE UPDATE ON public.ai_providers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_environment_settings_updated_at BEFORE UPDATE ON public.environment_settings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to handle new user signup
CREATE OR REPLACE FUNCTION handle_new_user() 
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, email, full_name)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', '')
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user signup
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Insert default assessments
INSERT INTO public.assessments (title, description, category, is_premium, questions, scoring_algorithm, estimated_duration) VALUES
(
    'Personality Discovery',
    'Discover your unique personality traits and growth patterns',
    'Personality',
    false,
    '[
        {
            "id": "energy_source",
            "text": "Where do you typically get your energy?",
            "type": "multiple_choice",
            "options": ["Social interactions", "Quiet reflection", "Physical activities", "Creative pursuits"]
        },
        {
            "id": "decision_style",
            "text": "How do you prefer to make important decisions?",
            "type": "multiple_choice",
            "options": ["Analyze all facts first", "Trust my intuition", "Seek advice from others", "Consider long-term impact"]
        },
        {
            "id": "stress_response",
            "text": "When facing stress, I typically:",
            "type": "multiple_choice",
            "options": ["Take action immediately", "Step back and reflect", "Talk it through with someone", "Find a creative outlet"]
        }
    ]',
    '{"type": "simple", "max_score": 100}',
    8
),
(
    'Self-Esteem Assessment',
    'Explore your relationship with yourself and identify areas for self-compassion',
    'Self-Esteem',
    false,
    '[
        {
            "id": "self_talk",
            "text": "Rate how kind you are to yourself on a daily basis",
            "type": "scale",
            "scale_min": 1,
            "scale_max": 10,
            "scale_labels": ["Very critical", "Very kind"]
        },
        {
            "id": "self_worth",
            "text": "I believe I deserve good things in life",
            "type": "scale",
            "scale_min": 1,
            "scale_max": 10,
            "scale_labels": ["Strongly disagree", "Strongly agree"]
        },
        {
            "id": "comparison",
            "text": "How often do you compare yourself to others?",
            "type": "multiple_choice",
            "options": ["Very rarely", "Sometimes", "Often", "Almost constantly"]
        }
    ]',
    '{"type": "weighted", "weights": {"self_talk": 0.4, "self_worth": 0.4, "comparison": 0.2}}',
    10
),
(
    'Relationship Patterns',
    'Understand your patterns in relationships and connection styles',
    'Relationships',
    false,
    '[
        {
            "id": "attachment_style",
            "text": "In close relationships, I tend to:",
            "type": "multiple_choice",
            "options": ["Feel secure and comfortable", "Worry about being abandoned", "Value independence highly", "Have mixed feelings about closeness"]
        },
        {
            "id": "conflict_style",
            "text": "When there is conflict in a relationship, I:",
            "type": "multiple_choice",
            "options": ["Address it directly", "Avoid confrontation", "Seek compromise", "Get emotionally overwhelmed"]
        },
        {
            "id": "love_language",
            "text": "I feel most loved when someone:",
            "type": "multiple_choice",
            "options": ["Tells me loving words", "Spends quality time with me", "Does helpful things for me", "Gives me thoughtful gifts", "Shows physical affection"]
        }
    ]',
    '{"type": "categorical", "categories": {"secure": 25, "anxious": 25, "avoidant": 25, "mixed": 25}}',
    12
),
(
    'Wellness & Balance Check',
    'Assess your current state of physical, mental, and emotional wellness',
    'Wellness',
    false,
    '[
        {
            "id": "energy_level",
            "text": "Rate your average energy level this week",
            "type": "scale",
            "scale_min": 1,
            "scale_max": 10,
            "scale_labels": ["Completely drained", "Highly energized"]
        },
        {
            "id": "sleep_quality",
            "text": "How would you rate your sleep quality?",
            "type": "scale",
            "scale_min": 1,
            "scale_max": 10,
            "scale_labels": ["Very poor", "Excellent"]
        },
        {
            "id": "stress_level",
            "text": "Rate your current stress level",
            "type": "scale",
            "scale_min": 1,
            "scale_max": 10,
            "scale_labels": ["No stress", "Extremely stressed"]
        }
    ]',
    '{"type": "wellness_score", "reverse_stress": true}',
    7
),
(
    'Family Dynamics Explorer',
    'Explore your family relationships and their impact on your growth',
    'Family',
    false,
    '[
        {
            "id": "family_support",
            "text": "Rate how supported you feel by your family",
            "type": "scale",
            "scale_min": 1,
            "scale_max": 10,
            "scale_labels": ["Not at all supported", "Completely supported"]
        },
        {
            "id": "family_expectations",
            "text": "How do family expectations affect your life choices?",
            "type": "multiple_choice",
            "options": ["They guide me positively", "They create some pressure", "They cause significant stress", "I live independently of them"]
        },
        {
            "id": "family_communication",
            "text": "Communication in my family is:",
            "type": "multiple_choice",
            "options": ["Open and honest", "Polite but surface-level", "Often tense or difficult", "Varies by family member"]
        }
    ]',
    '{"type": "family_health", "support_weight": 0.5}',
    15
),
(
    'Career & Purpose Assessment',
    'Explore your professional life and sense of purpose',
    'Career',
    true,
    '[
        {
            "id": "career_satisfaction",
            "text": "Rate your satisfaction with your current career path",
            "type": "scale",
            "scale_min": 1,
            "scale_max": 10,
            "scale_labels": ["Completely unsatisfied", "Completely satisfied"]
        },
        {
            "id": "purpose_clarity",
            "text": "How clear are you about your life purpose?",
            "type": "scale",
            "scale_min": 1,
            "scale_max": 10,
            "scale_labels": ["No clarity", "Crystal clear"]
        },
        {
            "id": "work_life_balance",
            "text": "Describe your work-life balance",
            "type": "multiple_choice",
            "options": ["Excellent balance", "Mostly balanced", "Work dominates", "Life dominates", "Constantly shifting"]
        }
    ]',
    '{"type": "career_analysis", "satisfaction_weight": 0.4, "purpose_weight": 0.4, "balance_weight": 0.2}',
    20
);

-- Insert default wellness resources
INSERT INTO public.wellness_resources (title, description, resource_type, duration_minutes, category, is_premium) VALUES
(
    '4-7-8 Breathing Technique',
    'A powerful breathing pattern to reduce anxiety and promote relaxation. Inhale for 4, hold for 7, exhale for 8.',
    'breathing',
    5,
    'Stress Relief',
    false
),
(
    'Morning Self-Love Affirmations',
    'Start your day with positive affirmations designed to boost self-esteem and self-compassion.',
    'affirmation',
    8,
    'Self-Esteem',
    false
),
(
    'Body Scan Meditation',
    'A gentle guided meditation to connect with your body and release physical and emotional tension.',
    'meditation',
    12,
    'Mindfulness',
    true
),
(
    'Heart Coherence Practice',
    'Synchronize your heart, mind, and emotions for optimal well-being using HeartMath techniques.',
    'breathing',
    10,
    'Emotional Balance',
    true
),
(
    'Gentle Movement Flow',
    'Mindful movement exercises designed to energize your body and calm your mind.',
    'exercise',
    15,
    'Physical Wellness',
    false
);

-- Insert default environment settings
INSERT INTO public.environment_settings (key, category, description, is_required, is_sensitive) VALUES
('SUPABASE_URL', 'Database', 'Supabase project URL', true, false),
('SUPABASE_ANON_KEY', 'Database', 'Supabase anonymous key', true, true),
('SUPABASE_SERVICE_ROLE_KEY', 'Database', 'Supabase service role key', true, true),
('OPENAI_API_KEY', 'AI Providers', 'OpenAI API key for GPT models', true, true),
('ELEVENLABS_API_KEY', 'AI Providers', 'ElevenLabs API key for voice synthesis', false, true),
('DEEPGRAM_API_KEY', 'AI Providers', 'Deepgram API key for speech recognition', false, true),
('PAYPAL_CLIENT_ID', 'Payments', 'PayPal client ID for payment processing', true, false),
('PAYPAL_CLIENT_SECRET', 'Payments', 'PayPal client secret', true, true),
('SMTP_HOST', 'Email', 'SMTP server host for email delivery', true, false),
('SMTP_USER', 'Email', 'SMTP username', true, false),
('SMTP_PASSWORD', 'Email', 'SMTP password', true, true),
('SITE_NAME', 'Site Branding', 'Site name displayed in UI', false, false),
('SITE_LOGO_URL', 'Site Branding', 'URL to site logo image', false, false);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_nickname ON public.users(nickname);
CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON public.user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_assessment_results_user_id ON public.assessment_results(user_id);
CREATE INDEX IF NOT EXISTS idx_user_achievements_user_id ON public.user_achievements(user_id);
CREATE INDEX IF NOT EXISTS idx_user_connections_user_id ON public.user_connections(user_id);
CREATE INDEX IF NOT EXISTS idx_compatibility_sessions_link ON public.compatibility_sessions(session_link);
CREATE INDEX IF NOT EXISTS idx_assessments_category ON public.assessments(category);
CREATE INDEX IF NOT EXISTS idx_wellness_resources_type ON public.wellness_resources(resource_type);

-- Create functions for user stats
CREATE OR REPLACE FUNCTION get_user_stats(user_uuid UUID)
RETURNS TABLE (
    total_sessions INTEGER,
    total_crystals INTEGER,
    current_level INTEGER,
    achievements_count INTEGER,
    connections_count INTEGER
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COALESCE(u.total_sessions, 0) as total_sessions,
        COALESCE(u.crystals, 0) as total_crystals,
        COALESCE(u.level, 1) as current_level,
        COALESCE(achievement_count.count, 0)::INTEGER as achievements_count,
        COALESCE(connection_count.count, 0)::INTEGER as connections_count
    FROM public.users u
    LEFT JOIN (
        SELECT user_id, COUNT(*) as count
        FROM public.user_achievements
        WHERE user_id = user_uuid
        GROUP BY user_id
    ) achievement_count ON u.id = achievement_count.user_id
    LEFT JOIN (
        SELECT user_id, COUNT(*) as count
        FROM public.user_connections
        WHERE (user_id = user_uuid OR connected_user_id = user_uuid) 
        AND status = 'accepted'
        GROUP BY user_id
    ) connection_count ON u.id = connection_count.user_id
    WHERE u.id = user_uuid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;