import { createClient } from '@/lib/supabase/server';
import { CustomerDashboard } from './dashboard-client';

export default async function MyMovesPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Fetch leads with their contact details and assignment counts
  const { data: leads } = await supabase
    .from('leads')
    .select(`
      id,
      from_postcode,
      to_postcode,
      move_date,
      property_size,
      customer_status,
      created_at,
      lead_contact_details (full_name)
    `)
    .eq('user_id', user!.id)
    .order('created_at', { ascending: false });

  // Get profile for welcome message
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('user_id', user!.id)
    .single();

  // For each lead, get assignment counts (done server-side to avoid exposing company data)
  const leadsWithCounts = await Promise.all(
    (leads ?? []).map(async (lead) => {
      const { count: totalMatched } = await supabase
        .from('lead_assignments')
        .select('*', { count: 'exact', head: true })
        .eq('lead_id', lead.id);

      const { count: interested } = await supabase
        .from('lead_assignments')
        .select('*', { count: 'exact', head: true })
        .eq('lead_id', lead.id)
        .in('status', ['revealed', 'contacted', 'quoted']);

      return {
        id: lead.id,
        from_postcode: lead.from_postcode,
        to_postcode: lead.to_postcode,
        move_date: lead.move_date,
        property_size: lead.property_size,
        customer_status: lead.customer_status ?? 'submitted',
        created_at: lead.created_at,
        total_companies_matched: totalMatched ?? 0,
        companies_interested: interested ?? 0,
      };
    })
  );

  return (
    <CustomerDashboard
      customerName={profile?.full_name || 'there'}
      leads={leadsWithCounts}
    />
  );
}
