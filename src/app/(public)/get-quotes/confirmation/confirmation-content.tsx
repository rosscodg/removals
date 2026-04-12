'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  CheckCircle,
  ArrowRight,
  Clock,
  Users,
  Phone,
  UserPlus,
  Mail,
  BarChart3,
  Bell,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export function ConfirmationContent() {
  const searchParams = useSearchParams();
  const leadId = searchParams.get('lead');
  const email = searchParams.get('email');

  const [accountState, setAccountState] = useState<
    'idle' | 'loading' | 'success' | 'existing' | 'error'
  >('idle');
  const [accountMessage, setAccountMessage] = useState('');

  async function handleCreateAccount() {
    if (!leadId || !email) return;

    setAccountState('loading');
    try {
      const res = await fetch('/api/customer/create-account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadId, email }),
      });

      const data = await res.json();

      if (!res.ok) {
        setAccountState('error');
        setAccountMessage(data.error || 'Something went wrong.');
        return;
      }

      setAccountState(data.existing ? 'existing' : 'success');
      setAccountMessage(data.message);
    } catch {
      setAccountState('error');
      setAccountMessage('Something went wrong. Please try again.');
    }
  }

  return (
    <section className="py-16 sm:py-24">
      <div className="max-w-xl mx-auto px-4 sm:px-6 space-y-6">
        {/* Main confirmation card */}
        <Card variant="elevated" className="p-8 sm:p-10 text-center">
          {/* Success icon */}
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 rounded-full bg-accent/10 border-2 border-accent flex items-center justify-center">
              <CheckCircle size={40} className="text-accent" />
            </div>
          </div>

          {/* Heading */}
          <h1 className="text-2xl sm:text-3xl font-bold text-text-primary mb-3">
            Quote request submitted.
          </h1>
          <p className="text-text-secondary mb-8 leading-relaxed">
            Thank you for using MoveFox. Your details have been securely
            received and we&apos;re now matching you with trusted removal
            companies in your area.
          </p>

          {/* What happens next */}
          <div className="text-left space-y-5 mb-8">
            <h2 className="text-sm font-semibold text-text-primary uppercase tracking-wider">
              What happens next
            </h2>

            <div className="flex items-start gap-4">
              <div className="w-9 h-9 rounded-full bg-primary/10 flex-shrink-0 flex items-center justify-center mt-0.5">
                <Users size={18} className="text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-text-primary">
                  Matched with up to 5 companies
                </p>
                <p className="text-sm text-text-secondary">
                  We select verified removal companies that cover your route
                  and meet your requirements.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-9 h-9 rounded-full bg-primary/10 flex-shrink-0 flex items-center justify-center mt-0.5">
                <Phone size={18} className="text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-text-primary">
                  Companies get in touch
                </p>
                <p className="text-sm text-text-secondary">
                  Matched companies will contact you directly by phone or email
                  to discuss your move and provide a tailored quote.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-9 h-9 rounded-full bg-primary/10 flex-shrink-0 flex items-center justify-center mt-0.5">
                <Clock size={18} className="text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-text-primary">
                  Compare and choose
                </p>
                <p className="text-sm text-text-secondary">
                  Review the quotes you receive and pick the company that suits
                  you best. There&apos;s no obligation to accept any offer.
                </p>
              </div>
            </div>
          </div>

          {/* CTA */}
          <Link href="/">
            <Button size="lg" className="gap-2 w-full sm:w-auto">
              Back to homepage
              <ArrowRight size={16} />
            </Button>
          </Link>
        </Card>

        {/* Account creation card — only shown if we have leadId and email */}
        {leadId && email && (
          <Card variant="elevated" className="p-8 sm:p-10">
            {accountState === 'success' || accountState === 'existing' ? (
              <div className="text-center">
                <div className="flex justify-center mb-4">
                  <div className="w-14 h-14 rounded-full bg-accent/10 flex items-center justify-center">
                    <Mail size={28} className="text-accent" />
                  </div>
                </div>
                <h3 className="text-lg font-bold text-text-primary mb-2">
                  {accountState === 'existing' ? 'Welcome back!' : 'Check your email'}
                </h3>
                <p className="text-sm text-text-secondary leading-relaxed">
                  {accountMessage} Click the link in the email to access your dashboard and track your quotes.
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <UserPlus size={20} className="text-primary" />
                  </div>
                  <h3 className="text-lg font-bold text-text-primary">
                    Track your quotes online
                  </h3>
                </div>

                <p className="text-sm text-text-secondary mb-5 leading-relaxed">
                  Create a free account to see how your quotes are progressing.
                  We&apos;ll send a magic link to <span className="font-medium text-text-primary">{email}</span> — no password needed.
                </p>

                <div className="space-y-3 mb-6">
                  {[
                    { icon: BarChart3, text: 'See how many companies are reviewing your move' },
                    { icon: Bell, text: 'Get notified when companies express interest' },
                    { icon: Clock, text: 'Access your move details anytime' },
                  ].map((item) => (
                    <div key={item.text} className="flex items-center gap-3">
                      <item.icon className="w-4 h-4 text-primary shrink-0" />
                      <span className="text-sm text-text-secondary">{item.text}</span>
                    </div>
                  ))}
                </div>

                {accountState === 'error' && (
                  <div className="mb-4 p-3 rounded-xl bg-danger/10 border border-danger/30 text-sm text-danger">
                    {accountMessage}
                  </div>
                )}

                <Button
                  onClick={handleCreateAccount}
                  loading={accountState === 'loading'}
                  size="lg"
                  className="w-full gap-2"
                >
                  {accountState === 'loading' ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Creating account...
                    </>
                  ) : (
                    <>
                      <UserPlus size={16} />
                      Create my account
                    </>
                  )}
                </Button>

                <p className="text-xs text-text-muted text-center mt-3">
                  100% free. No password required.
                </p>
              </>
            )}
          </Card>
        )}
      </div>
    </section>
  );
}
