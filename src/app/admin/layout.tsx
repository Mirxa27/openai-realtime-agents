import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Check if user is admin (you'll need to implement this logic)
  // For now, we'll just check if user is authenticated
  if (!user) {
    redirect('/auth/login');
  }

  return (
    <div className="min-h-screen">
      <div className="border-b border-white/10 glass">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold">Admin Panel</h1>
        </div>
      </div>
      <div className="max-w-7xl mx-auto p-4">
        {children}
      </div>
    </div>
  );
}