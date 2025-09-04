-- Insert initial achievements
INSERT INTO achievements (name, description, icon, crystal_reward, requirement) VALUES
  ('First Steps', 'Complete your first personality assessment', 'footprints', 50, '{"type": "assessment_completed", "count": 1}'),
  ('Self Discovery', 'Complete 5 assessments', 'compass', 100, '{"type": "assessment_completed", "count": 5}'),
  ('Conversation Starter', 'Have your first voice conversation', 'mic', 75, '{"type": "voice_session", "count": 1}'),
  ('Daily Devotee', 'Maintain a 7-day streak', 'calendar', 150, '{"type": "daily_streak", "count": 7}'),
  ('Monthly Master', 'Maintain a 30-day streak', 'crown', 500, '{"type": "daily_streak", "count": 30}'),
  ('Balance Seeker', 'Achieve 50% progress in all life areas', 'scale', 300, '{"type": "life_balance", "percentage": 50}'),
  ('Connection Builder', 'Complete a compatibility challenge', 'heart', 200, '{"type": "compatibility_completed", "count": 1}'),
  ('Narrative Explorer', 'Complete the Narrative Identity Exploration', 'book', 250, '{"type": "narrative_completed", "count": 1}'),
  ('Transformation Beginner', 'Reach Level 5', 'star', 100, '{"type": "level_reached", "level": 5}'),
  ('Transformation Master', 'Reach Level 10', 'trophy', 500, '{"type": "level_reached", "level": 10}');

-- Insert free assessments (available without login)
INSERT INTO assessments (title, description, type, questions, is_free, requires_auth) VALUES
  (
    'Quick Personality Check',
    'Discover your basic personality traits in just 5 minutes',
    'personality',
    '[
      {
        "id": "q1",
        "text": "I feel energized when I spend time with others",
        "type": "scale",
        "options": {"min": 1, "max": 5, "labels": ["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]}
      },
      {
        "id": "q2",
        "text": "I prefer to plan things in advance rather than be spontaneous",
        "type": "scale",
        "options": {"min": 1, "max": 5, "labels": ["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]}
      },
      {
        "id": "q3",
        "text": "I often think about abstract concepts and possibilities",
        "type": "scale",
        "options": {"min": 1, "max": 5, "labels": ["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]}
      },
      {
        "id": "q4",
        "text": "I make decisions based on logic rather than emotions",
        "type": "scale",
        "options": {"min": 1, "max": 5, "labels": ["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]}
      },
      {
        "id": "q5",
        "text": "I feel comfortable being the center of attention",
        "type": "scale",
        "options": {"min": 1, "max": 5, "labels": ["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]}
      }
    ]',
    true,
    false
  ),
  (
    'Stress Level Assessment',
    'Evaluate your current stress levels and get insights',
    'diagnostic',
    '[
      {
        "id": "q1",
        "text": "How often have you felt overwhelmed in the past week?",
        "type": "multiple_choice",
        "options": ["Never", "Rarely", "Sometimes", "Often", "Always"]
      },
      {
        "id": "q2",
        "text": "How would you rate your sleep quality recently?",
        "type": "scale",
        "options": {"min": 1, "max": 10, "labels": ["Very Poor", "Poor", "Fair", "Good", "Excellent"]}
      },
      {
        "id": "q3",
        "text": "Which areas of life are causing you the most stress? (Select all that apply)",
        "type": "multi_select",
        "options": ["Work/Career", "Relationships", "Health", "Finances", "Family", "Personal Growth"]
      },
      {
        "id": "q4",
        "text": "How often do you practice stress-relief activities?",
        "type": "multiple_choice",
        "options": ["Never", "Monthly", "Weekly", "Several times a week", "Daily"]
      },
      {
        "id": "q5",
        "text": "On a scale of 1-10, how well do you feel you''re managing stress?",
        "type": "scale",
        "options": {"min": 1, "max": 10}
      }
    ]',
    true,
    false
  ),
  (
    'Relationship Style Quiz',
    'Understand your attachment style and relationship patterns',
    'diagnostic',
    '[
      {
        "id": "q1",
        "text": "I find it easy to trust others",
        "type": "scale",
        "options": {"min": 1, "max": 5, "labels": ["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]}
      },
      {
        "id": "q2",
        "text": "I worry about being abandoned by people I care about",
        "type": "scale",
        "options": {"min": 1, "max": 5, "labels": ["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]}
      },
      {
        "id": "q3",
        "text": "I prefer to keep some emotional distance in relationships",
        "type": "scale",
        "options": {"min": 1, "max": 5, "labels": ["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]}
      },
      {
        "id": "q4",
        "text": "I feel comfortable depending on others",
        "type": "scale",
        "options": {"min": 1, "max": 5, "labels": ["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]}
      },
      {
        "id": "q5",
        "text": "I often seek reassurance from my partner",
        "type": "scale",
        "options": {"min": 1, "max": 5, "labels": ["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]}
      }
    ]',
    true,
    false
  ),
  (
    'Wellness Check',
    'Quick assessment of your overall wellbeing',
    'diagnostic',
    '[
      {
        "id": "q1",
        "text": "How would you rate your overall physical health?",
        "type": "scale",
        "options": {"min": 1, "max": 10}
      },
      {
        "id": "q2",
        "text": "How satisfied are you with your current lifestyle?",
        "type": "scale",
        "options": {"min": 1, "max": 10}
      },
      {
        "id": "q3",
        "text": "How often do you engage in physical activity?",
        "type": "multiple_choice",
        "options": ["Never", "Rarely", "1-2 times per week", "3-4 times per week", "Daily"]
      },
      {
        "id": "q4",
        "text": "How would you describe your eating habits?",
        "type": "multiple_choice",
        "options": ["Very unhealthy", "Somewhat unhealthy", "Neutral", "Mostly healthy", "Very healthy"]
      },
      {
        "id": "q5",
        "text": "How connected do you feel to others?",
        "type": "scale",
        "options": {"min": 1, "max": 10, "labels": ["Very Isolated", "Somewhat Isolated", "Neutral", "Connected", "Very Connected"]}
      }
    ]',
    true,
    false
  ),
  (
    'Career Satisfaction Survey',
    'Evaluate your current career satisfaction and growth potential',
    'diagnostic',
    '[
      {
        "id": "q1",
        "text": "How satisfied are you with your current career path?",
        "type": "scale",
        "options": {"min": 1, "max": 10}
      },
      {
        "id": "q2",
        "text": "Do you feel your work aligns with your values?",
        "type": "scale",
        "options": {"min": 1, "max": 5, "labels": ["Not at all", "Slightly", "Moderately", "Mostly", "Completely"]}
      },
      {
        "id": "q3",
        "text": "How often do you feel motivated at work?",
        "type": "multiple_choice",
        "options": ["Never", "Rarely", "Sometimes", "Often", "Always"]
      },
      {
        "id": "q4",
        "text": "Do you see growth opportunities in your current position?",
        "type": "multiple_choice",
        "options": ["None", "Very few", "Some", "Many", "Abundant"]
      },
      {
        "id": "q5",
        "text": "How well does your work-life balance meet your needs?",
        "type": "scale",
        "options": {"min": 1, "max": 10}
      }
    ]',
    true,
    false
  );

-- Insert the comprehensive Narrative Identity Exploration assessment (requires auth)
INSERT INTO assessments (title, description, type, questions, is_free, requires_auth) VALUES
  (
    'Narrative Identity Exploration',
    'Deep exploration of your personal narrative and life story',
    'narrative',
    '[
      {
        "id": "q1",
        "text": "What stories do you tell yourself about who you are?",
        "type": "long_text",
        "placeholder": "Reflect on the recurring narratives you have about your identity..."
      },
      {
        "id": "q2",
        "text": "Which characters do you play in the story of your life?",
        "type": "long_text",
        "placeholder": "Consider the different roles you take on (e.g., caregiver, rebel, achiever)..."
      },
      {
        "id": "q3",
        "text": "What past chapters still influence your present?",
        "type": "long_text",
        "placeholder": "Think about experiences that continue to shape your current decisions..."
      },
      {
        "id": "q4",
        "text": "If you were the author, what would you write for your next chapter?",
        "type": "long_text",
        "placeholder": "Imagine the story you want to create moving forward..."
      },
      {
        "id": "q5",
        "text": "Describe the protagonist you want to become.",
        "type": "long_text",
        "placeholder": "Envision the qualities and characteristics of your ideal self..."
      },
      {
        "id": "q6",
        "text": "What limiting beliefs from your past narrative are you ready to rewrite?",
        "type": "long_text",
        "placeholder": "Identify beliefs that no longer serve you..."
      },
      {
        "id": "q7",
        "text": "Who are the supporting characters in your life story, and how do they influence your narrative?",
        "type": "long_text",
        "placeholder": "Consider the people who shape your story..."
      },
      {
        "id": "q8",
        "text": "What themes keep recurring in your life story?",
        "type": "long_text",
        "placeholder": "Notice patterns that appear across different chapters..."
      },
      {
        "id": "q9",
        "text": "If your life was a book, what would be its title and why?",
        "type": "long_text",
        "placeholder": "Think about the overarching theme of your journey..."
      },
      {
        "id": "q10",
        "text": "What plot twist would you introduce to transform your story?",
        "type": "long_text",
        "placeholder": "Imagine a change that would redirect your narrative..."
      }
    ]',
    false,
    true
  );

-- Insert default admin configuration
INSERT INTO admin_config (key, value, category, description) VALUES
  ('site_name', 'Newomen', 'branding', 'The name of the platform'),
  ('site_tagline', 'Your AI companion for personal growth', 'branding', 'Platform tagline'),
  ('welcome_message', 'Welcome to Newomen, where your transformation journey begins', 'content', 'Welcome message for new users'),
  ('discovery_minutes', '10', 'subscriptions', 'Free minutes for discovery tier'),
  ('growth_price', '22', 'subscriptions', 'Price for growth tier'),
  ('growth_minutes', '100', 'subscriptions', 'Minutes included in growth tier'),
  ('transformation_price', '222', 'subscriptions', 'Price for transformation tier'),
  ('transformation_minutes', '1000', 'subscriptions', 'Minutes included in transformation tier'),
  ('daily_crystal_reward', '10', 'gamification', 'Crystals earned for daily check-in'),
  ('assessment_crystal_reward', '25', 'gamification', 'Crystals earned for completing an assessment'),
  ('voice_session_crystal_reward', '15', 'gamification', 'Crystals earned per voice session'),
  ('level_up_threshold', '100', 'gamification', 'Crystals needed per level');