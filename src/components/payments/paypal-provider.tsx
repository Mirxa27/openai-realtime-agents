'use client';

import { PayPalScriptProvider } from '@paypal/react-paypal-js';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export function PayPalProvider({ children }: { children: React.ReactNode }) {
  const [clientId, setClientId] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    // Fetch PayPal client ID from admin config
    const fetchConfig = async () => {
      const { data } = await supabase
        .from('admin_config')
        .select('value')
        .eq('key', 'NEXT_PUBLIC_PAYPAL_CLIENT_ID')
        .single();
      
      if (data?.value) {
        setClientId(data.value);
      }
    };
    
    fetchConfig();
  }, []);

  if (!clientId) {
    return <>{children}</>;
  }

  return (
    <PayPalScriptProvider
      options={{
        clientId,
        currency: 'USD',
        intent: 'subscription',
        vault: true,
      }}
    >
      {children}
    </PayPalScriptProvider>
  );
}