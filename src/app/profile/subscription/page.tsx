import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MobileNav } from '@/components/layout/mobile-nav';
import { SubscriptionPlans } from '@/components/payments/subscription-plans';
import { PayPalProvider } from '@/components/payments/paypal-provider';
import { Calendar, Clock, Sparkles } from 'lucide-react';

export default async function SubscriptionPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth/login');
  }

  const { data: subscription } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', user.id)
    .eq('status', 'active')
    .single();

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <div className="max-w-4xl mx-auto p-4 space-y-6">
        <div className="py-8">
          <h1 className="text-3xl font-bold mb-2">Subscription Management</h1>
          <p className="text-white/70">Manage your Newomen subscription and minutes</p>
        </div>

        {subscription ? (
          <>
            {/* Current Subscription */}
            <Card>
              <CardHeader>
                <CardTitle>Current Subscription</CardTitle>
                <CardDescription>Your active plan details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-sm text-white/60">Plan</p>
                    <p className="text-lg font-semibold capitalize">{subscription.tier}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-white/60">Status</p>
                    <p className="text-lg font-semibold capitalize">{subscription.status}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-sm text-white/60 flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      Minutes Remaining
                    </p>
                    <p className="text-2xl font-bold">{subscription.minutes_remaining}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-white/60 flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      Renews On
                    </p>
                    <p className="text-lg">{formatDate(subscription.expires_at || '')}</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10">
                  <Button variant="outline" className="w-full">
                    Cancel Subscription
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Upgrade Options */}
            {subscription.tier === 'growth' && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-primary" />
                    Upgrade to Transformation
                  </CardTitle>
                  <CardDescription>
                    Get 10x more minutes and exclusive features
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-white/70 mb-4">
                    Upgrade to our Transformation plan for deeper work, priority support, and advanced analytics.
                  </p>
                  <Button className="w-full">
                    Upgrade Now - $222/month
                  </Button>
                </CardContent>
              </Card>
            )}
          </>
        ) : (
          <>
            {/* No Active Subscription */}
            <Card>
              <CardHeader>
                <CardTitle>No Active Subscription</CardTitle>
                <CardDescription>
                  Choose a plan to continue your transformation journey
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-white/70 mb-6">
                  You're currently on the Discovery tier with limited free minutes. 
                  Upgrade to unlock unlimited potential.
                </p>
              </CardContent>
            </Card>

            {/* Subscription Plans */}
            <PayPalProvider>
              <SubscriptionPlans 
                userId={user.id}
                onSuccess={() => {
                  window.location.reload();
                }}
              />
            </PayPalProvider>
          </>
        )}

        {/* Minutes History */}
        <Card>
          <CardHeader>
            <CardTitle>Usage History</CardTitle>
            <CardDescription>Your recent voice and chat sessions</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-white/60 text-sm">
              Detailed usage history coming soon...
            </p>
          </CardContent>
        </Card>
      </div>

      <MobileNav />
    </div>
  );
}