import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MobileNav } from '@/components/layout/mobile-nav';
import { Trophy, TrendingUp, Calendar, Target, Sparkles, Award } from 'lucide-react';

export default async function ProgressPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth/login');
  }

  // Fetch all progress data
  const [
    { data: progress },
    { data: lifeAreas },
    { data: achievements },
    { data: assessmentCount },
    { data: sessionStats }
  ] = await Promise.all([
    supabase.from('user_progress').select('*').eq('user_id', user.id).single(),
    supabase.from('life_area_progress').select('*').eq('user_id', user.id).order('progress_percentage', { ascending: false }),
    supabase.from('user_achievements')
      .select('*, achievements(*)')
      .eq('user_id', user.id)
      .order('earned_at', { ascending: false }),
    supabase.from('assessment_results').select('id').eq('user_id', user.id),
    supabase.from('chat_sessions')
      .select('duration_minutes')
      .eq('user_id', user.id)
      .not('ended_at', 'is', null)
  ]);

  const totalMinutes = sessionStats?.reduce((sum, session) => sum + (session.duration_minutes || 0), 0) || 0;
  const totalHours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;

  const levelProgress = ((progress?.total_crystals_earned || 0) % 100) / 100;

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <div className="max-w-6xl mx-auto p-4 space-y-6">
        {/* Header */}
        <div className="py-8">
          <h1 className="text-3xl font-bold mb-2">Your Progress</h1>
          <p className="text-white/70">Track your transformation journey</p>
        </div>

        {/* Level Progress */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="w-6 h-6 text-primary" />
                  Level {progress?.level || 1}
                </CardTitle>
                <CardDescription>
                  {progress?.total_crystals_earned || 0} total crystals earned
                </CardDescription>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold">{progress?.crystals || 0}</p>
                <p className="text-sm text-white/60">Current Crystals</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress to Level {(progress?.level || 1) + 1}</span>
                <span>{Math.floor(levelProgress * 100)}%</span>
              </div>
              <div className="progress-bar">
                <div 
                  className="progress-fill"
                  style={{ width: `${levelProgress * 100}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <Calendar className="w-8 h-8 mx-auto mb-2 text-primary" />
              <p className="text-2xl font-bold">{progress?.daily_streak || 0}</p>
              <p className="text-sm text-white/60">Day Streak</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <Target className="w-8 h-8 mx-auto mb-2 text-primary" />
              <p className="text-2xl font-bold">{assessmentCount?.length || 0}</p>
              <p className="text-sm text-white/60">Assessments</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <Award className="w-8 h-8 mx-auto mb-2 text-primary" />
              <p className="text-2xl font-bold">{achievements?.length || 0}</p>
              <p className="text-sm text-white/60">Achievements</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <TrendingUp className="w-8 h-8 mx-auto mb-2 text-primary" />
              <p className="text-2xl font-bold">{totalHours}h {remainingMinutes}m</p>
              <p className="text-sm text-white/60">Total Time</p>
            </CardContent>
          </Card>
        </div>

        {/* Life Areas Progress */}
        {lifeAreas && lifeAreas.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Life Areas Progress</CardTitle>
              <CardDescription>Your growth across different dimensions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {lifeAreas.map((area) => {
                  const areaEmojis: Record<string, string> = {
                    relationships: '❤️',
                    health: '🌱',
                    self_esteem: '✨',
                    family: '👨‍👩‍👧‍👦',
                    career: '🚀',
                  };
                  
                  return (
                    <div key={area.id} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{areaEmojis[area.area] || '📊'}</span>
                          <span className="capitalize">{area.area.replace('_', ' ')}</span>
                        </div>
                        <span className="font-semibold">{area.progress_percentage}%</span>
                      </div>
                      <div className="progress-bar">
                        <div 
                          className="progress-fill"
                          style={{ width: `${area.progress_percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Achievements */}
        {achievements && achievements.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-primary" />
                Achievements Unlocked
              </CardTitle>
              <CardDescription>Your earned badges and milestones</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {achievements.map((item: any) => (
                  <div key={item.id} className="glass rounded-lg p-4 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full glass flex items-center justify-center">
                      <Trophy className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold">{item.achievements.name}</h4>
                      <p className="text-sm text-white/60">{item.achievements.description}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">+{item.achievements.crystal_reward}</p>
                      <p className="text-xs text-white/60">crystals</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Motivational Message */}
        <Card className="bg-gradient-to-br from-primary/20 to-purple-500/20">
          <CardContent className="p-6 text-center">
            <Sparkles className="w-12 h-12 mx-auto mb-4 text-primary" />
            <h3 className="text-xl font-semibold mb-2">Keep Growing!</h3>
            <p className="text-white/80">
              Every step forward is a victory. Your journey of transformation is uniquely yours.
            </p>
          </CardContent>
        </Card>
      </div>

      <MobileNav />
    </div>
  );
}