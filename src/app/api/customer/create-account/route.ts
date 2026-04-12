import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { leadId, email } = body;

    if (!leadId || !email) {
      return NextResponse.json(
        { error: 'Lead ID and email are required' },
        { status: 400 }
      );
    }

    const supabase = await createAdminClient();

    // Verify the lead exists and email matches
    const { data: contact } = await supabase
      .from('lead_contact_details')
      .select('full_name, email')
      .eq('lead_id', leadId)
      .single();

    if (!contact || contact.email.toLowerCase() !== email.toLowerCase()) {
      return NextResponse.json(
        { error: 'Could not verify your details. Please try again.' },
        { status: 400 }
      );
    }

    // Check if a user already exists with this email
    const { data: existingUsers } = await supabase.auth.admin.listUsers();
    const existingUser = existingUsers?.users?.find(
      (u) => u.email?.toLowerCase() === email.toLowerCase()
    );

    if (existingUser) {
      // Check their role
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('user_id', existingUser.id)
        .single();

      if (profile?.role === 'company_user' || profile?.role === 'admin') {
        return NextResponse.json(
          { error: 'This email is associated with a partner account. Please use the partner login.' },
          { status: 409 }
        );
      }

      // Already a customer — link the lead and return success
      await supabase
        .from('leads')
        .update({ user_id: existingUser.id })
        .eq('id', leadId);

      // Also link any other unlinked leads with the same email
      const { data: otherLeads } = await supabase
        .from('lead_contact_details')
        .select('lead_id')
        .eq('email', email.toLowerCase());

      if (otherLeads) {
        for (const l of otherLeads) {
          await supabase
            .from('leads')
            .update({ user_id: existingUser.id })
            .eq('id', l.lead_id)
            .is('user_id', null);
        }
      }

      return NextResponse.json({
        success: true,
        message: 'Account already exists. Check your email for a sign-in link.',
        existing: true,
      });
    }

    // Create new customer user
    const { data: newUser, error: createError } = await supabase.auth.admin.createUser({
      email,
      email_confirm: true,
      user_metadata: {
        role: 'customer',
        full_name: contact.full_name,
      },
    });

    if (createError || !newUser?.user) {
      console.error('[customer/create-account] Failed to create user:', createError);
      return NextResponse.json(
        { error: 'Failed to create your account. Please try again.' },
        { status: 500 }
      );
    }

    // Link the lead to the new user
    await supabase
      .from('leads')
      .update({ user_id: newUser.user.id })
      .eq('id', leadId);

    // Link any other leads with the same email
    const { data: otherLeads } = await supabase
      .from('lead_contact_details')
      .select('lead_id')
      .eq('email', email.toLowerCase());

    if (otherLeads) {
      for (const l of otherLeads) {
        await supabase
          .from('leads')
          .update({ user_id: newUser.user.id })
          .eq('id', l.lead_id)
          .is('user_id', null);
      }
    }

    // Send magic link for initial sign-in
    const { error: otpError } = await supabase.auth.admin.generateLink({
      type: 'magiclink',
      email,
      options: {
        redirectTo: `${process.env.NEXT_PUBLIC_APP_URL || 'https://www.movefox.co.uk'}/auth/callback?redirect=/my-moves`,
      },
    });

    if (otpError) {
      console.error('[customer/create-account] Failed to send magic link:', otpError);
      // Account was created, but magic link failed — not fatal
    }

    return NextResponse.json({
      success: true,
      message: 'Account created! Check your email for a sign-in link.',
      existing: false,
    });
  } catch (error) {
    console.error('[customer/create-account] Unexpected error:', error);

    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: 'Invalid request body' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'An unexpected error occurred. Please try again.' },
      { status: 500 }
    );
  }
}
