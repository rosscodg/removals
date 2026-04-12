import type { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'Partner Login',
  description:
    'Sign in to your MoveFox partner portal to manage leads, credits, and your company profile.',
  openGraph: {
    title: 'Partner Login | MoveFox',
    description:
      'Sign in to your MoveFox partner portal to manage leads, credits, and your company profile.',
    url: 'https://www.movefox.co.uk/login',
  },
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <Suspense>{children}</Suspense>;
}
