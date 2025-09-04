'use client';

import { useState } from 'react';
import { PayPalButtons } from '@paypal/react-paypal-js';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, Sparkles } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils/cn';

interface Plan {
  id: string;
  name: string;
  price: number;
  minutes: number;
  features: string[];
  recommended?: boolean;
}

const plans: Plan[] = [
  {
    id: 'growth',
    name: 'Growth',
    price: 22,
    minutes: 100,
    features: [
      'Full voice & text access',
      'All assessments unlocked',
      'Personalized AI memory',
      'Progress tracking',
      'Crystal rewards',
    ],
    recommended: true,
  },
  {
    id: 'transformation',
    name: 'Transformation',
    price: 222,
    minutes: 1000,
    features: [
      'Everything in Growth',
      'Priority support',
      'Advanced analytics',
      'Community features',
      'Exclusive content',
    ],
  },
];

interface SubscriptionPlansProps {
  userId: string;
  onSuccess?: () => void;
}

export function SubscriptionPlans({ userId, onSuccess }: SubscriptionPlansProps) {
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const supabase = createClient();

  const createSubscription = async (planId: string, paypalSubscriptionId: string) => {
    const plan = plans.find(p => p.id === planId);
    if (!plan) return;

    try {
      // Create subscription record
      await supabase.from('subscriptions').insert({
        user_id: userId,
        tier: planId as any,
        minutes_remaining: plan.minutes,
        minutes_used: 0,
        paypal_subscription_id: paypalSubscriptionId,
        status: 'active',
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
      });

      // Award crystals for subscription
      await supabase.rpc('award_crystals', {
        user_id: userId,
        amount: plan.price * 10, // 10 crystals per dollar
      });

      onSuccess?.();
    } catch (error) {
      console.error('Failed to create subscription:', error);
      throw error;
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        {plans.map((plan) => (
          <Card
            key={plan.id}
            className={cn(
              "relative cursor-pointer transition-all",
              selectedPlan?.id === plan.id && "ring-2 ring-primary",
              plan.recommended && "border-primary"
            )}
            onClick={() => setSelectedPlan(plan)}
          >
            {plan.recommended && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="px-3 py-1 rounded-full bg-primary text-primary-foreground text-xs font-medium">
                  Recommended
                </span>
              </div>
            )}
            
            <CardHeader>
              <CardTitle className="text-2xl">{plan.name}</CardTitle>
              <div className="flex items-baseline gap-1 mt-2">
                <span className="text-3xl font-bold">${plan.price}</span>
                <span className="text-white/60">/ month</span>
              </div>
              <CardDescription>{plan.minutes} minutes included</CardDescription>
            </CardHeader>
            
            <CardContent>
              <ul className="space-y-2">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-center gap-2 text-sm">
                    <Check className="w-4 h-4 text-primary" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>

      {selectedPlan && (
        <Card>
          <CardHeader>
            <CardTitle>Complete Your Subscription</CardTitle>
            <CardDescription>
              You've selected the {selectedPlan.name} plan for ${selectedPlan.price}/month
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="max-w-md mx-auto">
              <PayPalButtons
                style={{ layout: 'vertical' }}
                disabled={isProcessing}
                forceReRender={[selectedPlan]}
                createSubscription={(data, actions) => {
                  return actions.subscription.create({
                    plan_id: selectedPlan.id, // This would be your PayPal plan ID
                  });
                }}
                onApprove={async (data, actions) => {
                  setIsProcessing(true);
                  try {
                    await createSubscription(selectedPlan.id, data.subscriptionID!);
                    alert('Subscription successful!');
                  } catch (error) {
                    alert('Failed to activate subscription');
                  } finally {
                    setIsProcessing(false);
                  }
                }}
                onError={(err) => {
                  console.error('PayPal error:', err);
                  alert('Payment failed. Please try again.');
                }}
              />
            </div>
          </CardContent>
        </Card>
      )}

      <div className="text-center">
        <p className="text-sm text-white/60">
          <Sparkles className="w-4 h-4 inline mr-1" />
          Subscriptions include automatic renewal. Cancel anytime.
        </p>
      </div>
    </div>
  );
}