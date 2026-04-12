import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ConfirmationContent } from './confirmation-content';

export const metadata: Metadata = {
  title: 'Quote Request Submitted',
  description:
    'Your removal quote request has been submitted successfully. You will be contacted by up to 5 removal companies shortly.',
};

export default function ConfirmationPage() {
  return (
    <Suspense
      fallback={
        <section className="py-16 sm:py-24">
          <div className="max-w-xl mx-auto px-4 sm:px-6 text-center text-text-muted">
            Loading...
          </div>
        </section>
      }
    >
      <ConfirmationContent />
    </Suspense>
  );
}
