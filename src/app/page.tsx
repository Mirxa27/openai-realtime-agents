'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Sparkles, Brain, Heart, Users, ArrowRight, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

const features = [
  {
    icon: Brain,
    title: 'Narrative Identity Exploration',
    description: 'Discover and reshape your personal story for a more empowered future',
  },
  {
    icon: Heart,
    title: 'Emotionally Intelligent AI',
    description: 'Experience conversations that understand and respond to your emotional state',
  },
  {
    icon: Users,
    title: 'Community & Connection',
    description: 'Join a supportive community and explore compatibility with loved ones',
  },
  {
    icon: Sparkles,
    title: 'Gamified Growth',
    description: 'Earn crystals, unlock achievements, and track your transformation journey',
  },
];

const assessments = [
  'Quick Personality Check',
  'Stress Level Assessment',
  'Relationship Style Quiz',
  'Wellness Check',
  'Career Satisfaction Survey',
];

export default function HomePage() {
  const router = useRouter();
  const [currentAssessment, setCurrentAssessment] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentAssessment((prev) => (prev + 1) % assessments.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Hero Section */}
      <section className="relative z-10 px-4 pt-20 pb-32">
        <div className="max-w-6xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
              Welcome to Newomen
            </h1>
            <p className="text-xl md:text-2xl text-white/80 mb-8 max-w-3xl mx-auto">
              Your AI companion for personal growth. Transform your narrative, discover your authentic self, and embark on a journey of meaningful change.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="gap-2"
                onClick={() => router.push('/auth/signup')}
              >
                Start Your Journey
                <ArrowRight className="w-5 h-5" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="gap-2"
                onClick={() => router.push('/assessments')}
              >
                Take Free Assessment
                <Star className="w-5 h-5" />
              </Button>
            </div>
          </motion.div>

          {/* Animated Assessment Banner */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-12 glass-card max-w-md mx-auto"
          >
            <p className="text-sm text-white/60 mb-2">Try our free assessments:</p>
            <motion.p
              key={currentAssessment}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-lg font-semibold"
            >
              {assessments[currentAssessment]}
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative z-10 px-4 py-20">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Transform Your Story
            </h2>
            <p className="text-lg text-white/70 max-w-2xl mx-auto">
              Newomen combines cutting-edge AI with proven psychological frameworks to support your personal growth journey
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * index }}
              >
                <Card className="h-full hover:bg-white/10 transition-colors">
                  <CardHeader>
                    <feature.icon className="w-10 h-10 text-primary mb-4" />
                    <CardTitle>{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-white/70">
                      {feature.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="relative z-10 px-4 py-20">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Choose Your Growth Path
            </h2>
            <p className="text-lg text-white/70">
              Flexible plans designed to support your transformation journey
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            <Card className="relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-gradient-to-bl from-purple-500/20 to-transparent w-32 h-32" />
              <CardHeader>
                <CardTitle>Discovery</CardTitle>
                <div className="text-3xl font-bold">Free</div>
                <CardDescription>10 minutes to explore</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-white/70">
                  <li>• Voice & text conversations</li>
                  <li>• Basic personality assessment</li>
                  <li>• Limited AI interactions</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden border-primary">
              <div className="absolute top-0 right-0 bg-gradient-to-bl from-pink-500/20 to-transparent w-32 h-32" />
              <CardHeader>
                <CardTitle>Growth</CardTitle>
                <div className="text-3xl font-bold">$22</div>
                <CardDescription>100 minutes of guidance</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-white/70">
                  <li>• Full voice & text access</li>
                  <li>• All assessments unlocked</li>
                  <li>• Personalized AI memory</li>
                  <li>• Progress tracking</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-gradient-to-bl from-blue-500/20 to-transparent w-32 h-32" />
              <CardHeader>
                <CardTitle>Transformation</CardTitle>
                <div className="text-3xl font-bold">$222</div>
                <CardDescription>1000 minutes of deep work</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-white/70">
                  <li>• Everything in Growth</li>
                  <li>• Priority support</li>
                  <li>• Advanced analytics</li>
                  <li>• Community features</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 px-4 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <Card className="p-8 md:p-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Transform Your Story?
            </h2>
            <p className="text-lg text-white/70 mb-8 max-w-2xl mx-auto">
              Join thousands of women who are rewriting their narratives and discovering their authentic selves with Newomen.
            </p>
            <Button
              size="lg"
              className="gap-2"
              onClick={() => router.push('/auth/signup')}
            >
              Begin Your Journey
              <Sparkles className="w-5 h-5" />
            </Button>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 px-4 py-8 border-t border-white/10">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-white/60">
            © 2024 Newomen. Founded by Katrina Zhuk.
          </p>
          <div className="flex gap-6 text-sm">
            <Link href="/privacy" className="text-white/60 hover:text-white transition-colors">
              Privacy
            </Link>
            <Link href="/terms" className="text-white/60 hover:text-white transition-colors">
              Terms
            </Link>
            <Link href="/about" className="text-white/60 hover:text-white transition-colors">
              About
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}