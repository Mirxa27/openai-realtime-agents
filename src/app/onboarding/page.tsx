'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { motion } from 'framer-motion';
import { Globe, Heart, Brain, Target, ArrowRight } from 'lucide-react';

const steps = [
  {
    id: 'language',
    title: 'Choose Your Language',
    description: 'Select your preferred language for conversations',
    icon: Globe,
  },
  {
    id: 'culture',
    title: 'Cultural Preferences',
    description: 'Help us understand your cultural context',
    icon: Heart,
  },
  {
    id: 'personality',
    title: 'Quick Personality Check',
    description: 'A few questions to personalize your experience',
    icon: Brain,
  },
  {
    id: 'focus',
    title: 'Select Your Focus Areas',
    description: 'What areas of life would you like to work on?',
    icon: Target,
  },
];

const languages = [
  { code: 'en', name: 'English' },
  { code: 'ar', name: 'العربية (Arabic)' },
  { code: 'es', name: 'Español' },
  { code: 'fr', name: 'Français' },
];

const cultures = [
  { code: 'global', name: 'Global/International' },
  { code: 'middle_eastern', name: 'Middle Eastern' },
  { code: 'western', name: 'Western' },
  { code: 'asian', name: 'Asian' },
];

const focusAreas = [
  { id: 'relationships', name: 'Relationships & Connection', icon: '❤️' },
  { id: 'health', name: 'Health & Wellness', icon: '🌱' },
  { id: 'self_esteem', name: 'Self-Esteem & Identity', icon: '✨' },
  { id: 'family', name: 'Family Dynamics', icon: '👨‍👩‍👧‍👦' },
  { id: 'career', name: 'Career & Self-Development', icon: '🚀' },
];

export default function OnboardingPage() {
  const router = useRouter();
  const supabase = createClient();
  const [currentStep, setCurrentStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [selections, setSelections] = useState({
    language: 'en',
    culture: 'global',
    focusAreas: [] as string[],
  });

  const handleNext = async () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Complete onboarding
      setIsLoading(true);
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          await supabase.from('profiles').update({
            language_preference: selections.language,
            cultural_preference: selections.culture,
            onboarding_completed: true,
          }).eq('id', user.id);

          // Initialize life area progress
          for (const area of selections.focusAreas) {
            await supabase.from('life_area_progress').insert({
              user_id: user.id,
              area: area as any,
              progress_percentage: 0,
            });
          }

          router.push('/chat');
        }
      } catch (error) {
        console.error('Failed to complete onboarding:', error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const toggleFocusArea = (area: string) => {
    setSelections(prev => ({
      ...prev,
      focusAreas: prev.focusAreas.includes(area)
        ? prev.focusAreas.filter(a => a !== area)
        : [...prev.focusAreas, area],
    }));
  };

  const CurrentIcon = steps[currentStep].icon;

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-2xl"
      >
        <Card>
          <CardHeader className="text-center">
            <motion.div
              key={currentStep}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="w-16 h-16 mx-auto mb-4 rounded-full glass flex items-center justify-center"
            >
              <CurrentIcon className="w-8 h-8 text-primary" />
            </motion.div>
            <CardTitle className="text-2xl">{steps[currentStep].title}</CardTitle>
            <CardDescription>{steps[currentStep].description}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Language Selection */}
              {currentStep === 0 && (
                <div className="grid grid-cols-2 gap-3">
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => setSelections(prev => ({ ...prev, language: lang.code }))}
                      className={`p-4 rounded-xl transition-all ${
                        selections.language === lang.code
                          ? 'glass bg-primary/20 border-primary'
                          : 'glass hover:bg-white/10'
                      }`}
                    >
                      {lang.name}
                    </button>
                  ))}
                </div>
              )}

              {/* Culture Selection */}
              {currentStep === 1 && (
                <div className="grid grid-cols-2 gap-3">
                  {cultures.map((culture) => (
                    <button
                      key={culture.code}
                      onClick={() => setSelections(prev => ({ ...prev, culture: culture.code }))}
                      className={`p-4 rounded-xl transition-all ${
                        selections.culture === culture.code
                          ? 'glass bg-primary/20 border-primary'
                          : 'glass hover:bg-white/10'
                      }`}
                    >
                      {culture.name}
                    </button>
                  ))}
                </div>
              )}

              {/* Personality Test */}
              {currentStep === 2 && (
                <div className="text-center space-y-4">
                  <p className="text-white/70">
                    This would include a quick 5-question personality assessment
                  </p>
                  <Button variant="outline">
                    Take Personality Test
                  </Button>
                </div>
              )}

              {/* Focus Areas */}
              {currentStep === 3 && (
                <div className="space-y-3">
                  {focusAreas.map((area) => (
                    <button
                      key={area.id}
                      onClick={() => toggleFocusArea(area.id)}
                      className={`w-full p-4 rounded-xl flex items-center gap-3 transition-all ${
                        selections.focusAreas.includes(area.id)
                          ? 'glass bg-primary/20 border-primary'
                          : 'glass hover:bg-white/10'
                      }`}
                    >
                      <span className="text-2xl">{area.icon}</span>
                      <span className="flex-1 text-left">{area.name}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Progress Indicator */}
              <div className="flex justify-center gap-2 mt-8">
                {steps.map((_, index) => (
                  <div
                    key={index}
                    className={`h-2 w-8 rounded-full transition-all ${
                      index <= currentStep ? 'bg-primary' : 'bg-white/20'
                    }`}
                  />
                ))}
              </div>

              {/* Navigation */}
              <div className="flex justify-between mt-8">
                <Button
                  variant="outline"
                  onClick={handleBack}
                  disabled={currentStep === 0}
                >
                  Back
                </Button>
                <Button
                  onClick={handleNext}
                  disabled={isLoading || (currentStep === 3 && selections.focusAreas.length === 0)}
                  className="gap-2"
                >
                  {currentStep === steps.length - 1 ? (
                    isLoading ? 'Starting...' : 'Start Journey'
                  ) : (
                    <>
                      Next
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}