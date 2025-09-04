import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { VoiceChat } from '@/components/chat/voice-chat';
import { Card } from '@/components/ui/card';
import { MobileNav } from '@/components/layout/mobile-nav';

export default async function ChatPage() {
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

  const { data: affirmation } = await supabase
    .from('daily_affirmations')
    .select('affirmation')
    .eq('user_id', user.id)
    .eq('date', new Date().toISOString().split('T')[0])
    .single();

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <div className="max-w-4xl mx-auto p-4 space-y-6">
        {/* Daily Affirmation */}
        {affirmation && (
          <Card className="p-6 text-center">
            <p className="text-sm text-white/60 mb-2">Today's Affirmation</p>
            <p className="text-lg font-medium italic">"{affirmation.affirmation}"</p>
          </Card>
        )}

        {/* Dynamic Headline */}
        <div className="text-center py-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Ready to explore your narrative?
          </h1>
          <p className="text-white/70">
            NewMe is here to guide your transformation journey
          </p>
        </div>

        {/* Voice Chat Component */}
        <VoiceChat 
          userId={user.id} 
          userProfile={profile}
          onSessionEnd={async (duration) => {
            // Update minutes used
            await supabase.rpc('update_minutes_used', {
              user_id: user.id,
              minutes: Math.ceil(duration / 60)
            });
          }}
        />

        {/* Text Chat Placeholder */}
        <Card className="p-6 text-center">
          <p className="text-white/60">
            Text chat coming soon. For now, try our voice conversation feature above!
          </p>
        </Card>
      </div>

      <MobileNav />
    </div>
  );
}