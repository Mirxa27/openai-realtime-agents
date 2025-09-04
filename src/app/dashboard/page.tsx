import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MobileNav } from '@/components/layout/mobile-nav';
import Link from 'next/link';
import { Sparkles, Trophy, Calendar, MessageCircle } from 'lucide-react';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth/login');
  }

  // Get user data
  const [
    { data: profile },
    { data: progress },
    { data: subscription },
    { data: lifeAreas },
    { data: recentAchievements }
  ] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('user_progress').select('*').eq('user_id', user.id).single(),
    supabase.from('subscriptions').select('*').eq('user_id', user.id).eq('status', 'active').single(),
    supabase.from('life_area_progress').select('*').eq('user_id', user.id),
    supabase.from('user_achievements')
      .select('*, achievements(*)')
      .eq('user_id', user.id)
      .order('earned_at', { ascending: false })
      .limit(3)
  ]);

  const greetingTime = new Date().getHours() < 12 ? 'morning' : 
                       new Date().getHours() < 18 ? 'afternoon' : 'evening';

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <div className="max-w-6xl mx-auto p-4 space-y-6">
        {/* Welcome Section */}
        <div className="py-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Good {greetingTime}, {profile?.nickname || 'Beautiful Soul'}
          </h1>
          <p className="text-white/70">
            Your transformation journey continues...
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardDescription className="text-xs">Level</CardDescription>
                  <CardTitle className="text-2xl">{progress?.level || 1}</CardTitle>
                </div>
                <Trophy className="w-8 h-8 text-primary" />
              </div>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardDescription className="text-xs">Crystals</CardDescription>
                  <CardTitle className="text-2xl">{progress?.crystals || 0}</CardTitle>
                </div>
                <Sparkles className="w-8 h-8 text-primary" />
              </div>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardDescription className="text-xs">Streak</CardDescription>
                  <CardTitle className="text-2xl">{progress?.daily_streak || 0} days</CardTitle>
                </div>
                <Calendar className="w-8 h-8 text-primary" />
              </div>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardDescription className="text-xs">Minutes</CardDescription>
                  <CardTitle className="text-2xl">{subscription?.minutes_remaining || 0}</CardTitle>
                </div>
                <MessageCircle className="w-8 h-8 text-primary" />
              </div>
            </CardHeader>
          </Card>
        </div>

        {/* Life Areas Progress */}
        {lifeAreas && lifeAreas.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Life Areas Progress</CardTitle>
              <CardDescription>Your growth across different life dimensions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {lifeAreas.map((area) => (
                  <div key={area.id} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="capitalize">{area.area.replace('_', ' ')}</span>
                      <span>{area.progress_percentage}%</span>
                    </div>
                    <div className="progress-bar">
                      <div 
                        className="progress-fill"
                        style={{ width: `${area.progress_percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recent Achievements */}
        {recentAchievements && recentAchievements.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Recent Achievements</CardTitle>
              <CardDescription>Your latest accomplishments</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentAchievements.map((item: any) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full glass flex items-center justify-center">
                      <Trophy className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{item.achievements.name}</p>
                      <p className="text-sm text-white/60">{item.achievements.description}</p>
                    </div>
                    <div className="crystal">
                      +{item.achievements.crystal_reward} 💎
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-4">
          <Card className="hover:bg-white/10 transition-colors">
            <CardContent className="p-6 text-center">
              <MessageCircle className="w-12 h-12 mx-auto mb-4 text-primary" />
              <h3 className="font-semibold mb-2">Continue Chat</h3>
              <p className="text-sm text-white/60 mb-4">Resume your conversation with NewMe</p>
              <Button asChild className="w-full">
                <Link href="/chat">Open Chat</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:bg-white/10 transition-colors">
            <CardContent className="p-6 text-center">
              <Sparkles className="w-12 h-12 mx-auto mb-4 text-primary" />
              <h3 className="font-semibold mb-2">Take Assessment</h3>
              <p className="text-sm text-white/60 mb-4">Discover more about yourself</p>
              <Button asChild variant="outline" className="w-full">
                <Link href="/assessments">Explore</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:bg-white/10 transition-colors">
            <CardContent className="p-6 text-center">
              <Trophy className="w-12 h-12 mx-auto mb-4 text-primary" />
              <h3 className="font-semibold mb-2">View Progress</h3>
              <p className="text-sm text-white/60 mb-4">Track your transformation</p>
              <Button asChild variant="outline" className="w-full">
                <Link href="/progress">View Stats</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <MobileNav />
    </div>
  );
}