import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MobileNav } from '@/components/layout/mobile-nav';
import Link from 'next/link';
import { User, Settings, CreditCard, LogOut, Globe, Heart } from 'lucide-react';

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth/login');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  const menuItems = [
    {
      icon: User,
      title: 'Profile Settings',
      description: 'Update your nickname and avatar',
      href: '/profile/settings',
    },
    {
      icon: CreditCard,
      title: 'Subscription',
      description: 'Manage your plan and billing',
      href: '/profile/subscription',
    },
    {
      icon: Globe,
      title: 'Language & Culture',
      description: 'Update your preferences',
      href: '/profile/preferences',
    },
    {
      icon: Heart,
      title: 'Privacy & Connections',
      description: 'Manage your community settings',
      href: '/profile/privacy',
    },
  ];

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <div className="max-w-4xl mx-auto p-4 space-y-6">
        {/* Profile Header */}
        <div className="py-8 text-center">
          <div className="w-24 h-24 mx-auto mb-4 rounded-full glass flex items-center justify-center">
            {profile?.avatar_url ? (
              <img 
                src={profile.avatar_url} 
                alt="Avatar" 
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <User className="w-12 h-12 text-white/60" />
            )}
          </div>
          <h1 className="text-3xl font-bold mb-2">
            {profile?.nickname || 'Beautiful Soul'}
          </h1>
          <p className="text-white/70">{user.email}</p>
        </div>

        {/* Quick Stats */}
        <Card>
          <CardContent className="p-6">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold">
                  {profile?.language_preference === 'ar' ? 'العربية' : 
                   profile?.language_preference === 'es' ? 'Español' :
                   profile?.language_preference === 'fr' ? 'Français' : 'English'}
                </p>
                <p className="text-sm text-white/60">Language</p>
              </div>
              <div>
                <p className="text-2xl font-bold capitalize">
                  {profile?.cultural_preference?.replace('_', ' ') || 'Global'}
                </p>
                <p className="text-sm text-white/60">Culture</p>
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {profile?.onboarding_completed ? 'Complete' : 'Pending'}
                </p>
                <p className="text-sm text-white/60">Onboarding</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Menu Items */}
        <div className="space-y-3">
          {menuItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <Card className="hover:bg-white/10 transition-colors cursor-pointer">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl glass flex items-center justify-center">
                    <item.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold">{item.title}</h3>
                    <p className="text-sm text-white/60">{item.description}</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Sign Out */}
        <Card className="border-destructive/50">
          <CardContent className="p-4">
            <Button
              variant="destructive"
              className="w-full gap-2"
              onClick={async () => {
                'use server';
                const supabase = await createClient();
                await supabase.auth.signOut();
                redirect('/');
              }}
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </Button>
          </CardContent>
        </Card>
      </div>

      <MobileNav />
    </div>
  );
}