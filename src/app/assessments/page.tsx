import { createClient } from '@/lib/supabase/server';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { MobileNav } from '@/components/layout/mobile-nav';
import { Brain, Heart, Sparkles, Target, TrendingUp } from 'lucide-react';

const iconMap: Record<string, any> = {
  'personality': Brain,
  'diagnostic': Heart,
  'narrative': Sparkles,
  'compatibility': Target,
};

export default async function AssessmentsPage() {
  const supabase = await createClient();
  
  // Get free assessments
  const { data: freeAssessments } = await supabase
    .from('assessments')
    .select('*')
    .eq('is_free', true)
    .order('created_at', { ascending: true });

  // Get user assessments if logged in
  const { data: { user } } = await supabase.auth.getUser();
  let userAssessments = null;
  
  if (user) {
    const { data } = await supabase
      .from('assessments')
      .select('*')
      .eq('requires_auth', true)
      .order('created_at', { ascending: true });
    userAssessments = data;
  }

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <div className="max-w-6xl mx-auto p-4 space-y-8">
        {/* Header */}
        <div className="text-center py-8">
          <h1 className="text-4xl font-bold mb-4">Explore & Discover</h1>
          <p className="text-xl text-white/70 max-w-2xl mx-auto">
            Take assessments to understand yourself better and track your growth journey
          </p>
        </div>

        {/* Free Assessments */}
        <section>
          <div className="flex items-center gap-2 mb-6">
            <Sparkles className="w-6 h-6 text-primary" />
            <h2 className="text-2xl font-semibold">Free Assessments</h2>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {freeAssessments?.map((assessment) => {
              const Icon = iconMap[assessment.type] || Brain;
              return (
                <Card key={assessment.id} className="hover:bg-white/10 transition-colors">
                  <CardHeader>
                    <div className="flex items-center gap-3 mb-2">
                      <Icon className="w-8 h-8 text-primary" />
                      <CardTitle className="text-lg">{assessment.title}</CardTitle>
                    </div>
                    <CardDescription className="text-white/70">
                      {assessment.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-white/60">
                        {(assessment.questions as any[]).length} questions
                      </span>
                      <Button asChild size="sm">
                        <Link href={`/assessments/${assessment.id}`}>
                          Start
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* User Assessments */}
        {user && userAssessments && userAssessments.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-6">
              <TrendingUp className="w-6 h-6 text-primary" />
              <h2 className="text-2xl font-semibold">Premium Assessments</h2>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {userAssessments.map((assessment) => {
                const Icon = iconMap[assessment.type] || Brain;
                return (
                  <Card key={assessment.id} className="hover:bg-white/10 transition-colors relative overflow-hidden">
                    <div className="absolute top-2 right-2">
                      <span className="px-2 py-1 rounded-full bg-primary/20 text-xs">
                        Premium
                      </span>
                    </div>
                    <CardHeader>
                      <div className="flex items-center gap-3 mb-2">
                        <Icon className="w-8 h-8 text-primary" />
                        <CardTitle className="text-lg">{assessment.title}</CardTitle>
                      </div>
                      <CardDescription className="text-white/70">
                        {assessment.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-white/60">
                          {(assessment.questions as any[]).length} questions
                        </span>
                        <Button asChild size="sm">
                          <Link href={`/assessments/${assessment.id}`}>
                            Start
                          </Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </section>
        )}

        {/* CTA for non-users */}
        {!user && (
          <Card className="p-8 text-center">
            <h3 className="text-2xl font-semibold mb-4">
              Unlock Your Full Potential
            </h3>
            <p className="text-white/70 mb-6 max-w-xl mx-auto">
              Sign up to access premium assessments, track your progress, and get personalized AI guidance
            </p>
            <Button asChild size="lg">
              <Link href="/auth/signup">Create Free Account</Link>
            </Button>
          </Card>
        )}
      </div>
      
      {user && <MobileNav />}
    </div>
  );
}