import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'My Moves',
  description: 'Track your removal quotes and move progress with MoveFox.',
  openGraph: {
    title: 'My Moves | MoveFox',
    description: 'Track your removal quotes and move progress with MoveFox.',
    url: 'https://www.movefox.co.uk/my-moves',
  },
};

export default async function MyMovesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?redirect=/my-moves');
  }

  // Verify the user is a customer
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('user_id', user.id)
    .single();

  if (profile?.role === 'admin') redirect('/admin');
  if (profile?.role === 'company_user') redirect('/portal');

  return <>{children}</>;
}
