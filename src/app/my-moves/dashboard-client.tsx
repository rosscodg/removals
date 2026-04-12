'use client';

import Link from 'next/link';
import {
  Truck,
  MapPin,
  Calendar,
  Users,
  ArrowRight,
  LogOut,
  Home,
  Package,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/ui/logo';
import { formatDate } from '@/lib/dates';
import type { CustomerLeadSummary } from '@/types/database';

interface CustomerDashboardProps {
  customerName: string;
  leads: CustomerLeadSummary[];
}

const STATUS_CONFIG: Record<
  string,
  { label: string; variant: 'primary' | 'warning' | 'success' | 'danger' | 'default' }
> = {
  submitted: { label: 'Submitted', variant: 'default' },
  matching: { label: 'Finding Companies', variant: 'primary' },
  companies_reviewing: { label: 'Companies Reviewing', variant: 'primary' },
  quotes_available: { label: 'Quotes Available', variant: 'success' },
  completed: { label: 'Completed', variant: 'default' },
  expired: { label: 'Expired', variant: 'danger' },
};

export function CustomerDashboard({ customerName, leads }: CustomerDashboardProps) {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-surface border-b border-border sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center">
            <Logo height={28} />
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/">
              <Button variant="ghost" size="sm" className="gap-2 text-text-secondary">
                <Home className="w-4 h-4" />
                <span className="hidden sm:inline">Home</span>
              </Button>
            </Link>
            <form action="/api/auth/signout" method="POST">
              <Button variant="ghost" size="sm" className="gap-2 text-text-secondary">
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Sign out</span>
              </Button>
            </form>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Welcome */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-text-primary">
            Hi {customerName}
          </h1>
          <p className="mt-1 text-text-secondary">
            Track your removal quotes and move progress.
          </p>
        </div>

        {/* Leads list */}
        {leads.length === 0 ? (
          <Card variant="elevated" className="p-8 sm:p-10 text-center">
            <Package className="w-12 h-12 text-text-muted mx-auto mb-4" />
            <h2 className="text-lg font-semibold text-text-primary mb-2">
              No moves yet
            </h2>
            <p className="text-text-secondary mb-6">
              You haven&apos;t submitted any quote requests yet.
            </p>
            <Link href="/get-quotes">
              <Button className="gap-2">
                Get free quotes
                <ArrowRight size={16} />
              </Button>
            </Link>
          </Card>
        ) : (
          <div className="space-y-4">
            {leads.map((lead) => {
              const status = STATUS_CONFIG[lead.customer_status] || STATUS_CONFIG.submitted;

              return (
                <Card key={lead.id} variant="elevated" className="overflow-hidden">
                  <CardContent className="p-5 sm:p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      {/* Left: move details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-3">
                          <Badge variant={status.variant}>{status.label}</Badge>
                        </div>

                        <div className="flex items-center gap-2 text-text-primary font-semibold text-lg mb-2">
                          <MapPin className="w-4 h-4 text-primary shrink-0" />
                          <span className="truncate">
                            {lead.from_postcode}
                          </span>
                          <ArrowRight className="w-4 h-4 text-text-muted shrink-0" />
                          <span className="truncate">
                            {lead.to_postcode}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-text-secondary">
                          {lead.move_date && (
                            <span className="flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5" />
                              {formatDate(lead.move_date)}
                            </span>
                          )}
                          <span className="flex items-center gap-1.5">
                            <Truck className="w-3.5 h-3.5" />
                            {lead.property_size.replace(/_/g, ' ')}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Users className="w-3.5 h-3.5" />
                            {lead.total_companies_matched} {lead.total_companies_matched === 1 ? 'company' : 'companies'} matched
                          </span>
                        </div>

                        {lead.companies_interested > 0 && (
                          <p className="mt-2 text-sm text-accent font-medium">
                            {lead.companies_interested} {lead.companies_interested === 1 ? 'company has' : 'companies have'} expressed interest
                          </p>
                        )}
                      </div>

                      {/* Right: date */}
                      <div className="text-sm text-text-muted sm:text-right shrink-0">
                        <p>Submitted</p>
                        <p className="font-medium text-text-secondary">
                          {formatDate(lead.created_at)}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}

            {/* Get more quotes CTA */}
            <div className="text-center pt-4">
              <Link href="/get-quotes">
                <Button variant="outline" className="gap-2">
                  <Truck className="w-4 h-4" />
                  Get quotes for another move
                </Button>
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
