# PekkaDex Supabase Authentication Setup

This document contains the manual Supabase Dashboard configuration required for the
PekkaDex email OTP sign-in flow. Code changes alone cannot update these settings.

## 1. Supabase project

- Project URL: `https://hrloxvshgehvkmpnnbyz.supabase.co`
- Frontend publishable key used by the browser: `sb_publishable_eIE7cZwu8FE1727c-Vd1KA_v2CRIYX2`
- Never put the service-role key in frontend code, `.env` committed to Git, or browser storage.

## 2. Authentication providers

Supabase Dashboard -> Authentication -> Providers -> Email

- Enable Email provider: ON
- Confirm email: ON
- Secure email change: ON (recommended)
- Email OTP / magic link: use the email template below so the message contains `{{ .Token }}`
- Apply the OTP template to **both** `Confirm signup` and `Magic Link`. A new user goes through `Confirm signup`, not `Magic Link`; leaving `Confirm signup` on the default template sends a confirmation URL instead of a six-digit code.
- Do not rely on a magic sign-in link for PekkaDex. The frontend verifies a 6-digit code with `type: "email"`.
- If a received PekkaDex email contains `redirect_to=http://localhost:3000`, the Site URL below is still the default localhost value and has not been changed.

## 3. URL configuration

Supabase Dashboard -> Authentication -> URL Configuration

- Site URL:
  `https://beluga-meow.github.io/ClashDex/`
- Redirect URLs:
  `https://beluga-meow.github.io/ClashDex/**`
  `http://localhost:3000/**`
  `http://127.0.0.1:3000/**`

The production Site URL must not be `http://localhost:3000`. The frontend also
passes `emailRedirectTo` for the production URL, but Supabase Dashboard settings are
authoritative for any link-based flow.

## 4. Email template

Supabase Dashboard -> Authentication -> Email Templates -> **Confirm signup** and **Magic Link** (both templates are used by `signInWithOtp` depending on whether the account already exists)

Subject:

```
Your PekkaDex verification code
```

Message body:

```html
<div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; color: #2b1d0e;">
  <h2 style="color: #2b1d0e;">Welcome to PekkaDex</h2>
  <p>Use this verification code to finish signing in to your PekkaDex account:</p>
  <p style="font-size: 32px; font-weight: bold; letter-spacing: 6px; margin: 20px 0; color: #1f5f8b;">
    {{ .Token }}
  </p>
  <p>This code expires soon. If you did not request it, you can safely ignore this email.</p>
  <p style="font-size: 12px; color: #5b4630;">
    PekkaDex website: https://beluga-meow.github.io/ClashDex/
  </p>
</div>
```

Important:
- `{{ .Token }}` is the Supabase OTP variable. Do not use a hardcoded or fake code.
- Remove or avoid `{{ .ConfirmationURL }}` if you want an OTP-only experience.
- `{{ .Email }}` can be added if you want to display the recipient address.

## 5. SMTP / sender address

- Supabase's default email sender is used unless custom SMTP is configured.
- Do not claim a custom sender address unless custom SMTP is configured in:
  Supabase Dashboard -> Project Settings -> Auth -> SMTP Settings.

## 6. Database migration

The file `supabase/migrations/20261203000000_profiles.sql` creates `public.profiles`
with owner-only RLS. It has not been applied automatically.

Review it, then apply with:

```bash
npx supabase db push --project-ref hrloxvshgehvkmpnnbyz
```

or through the Supabase Dashboard SQL editor.

Existing tables already use owner-only RLS:
- `hero_wishlist`
- `user_state`

## 7. Frontend auth redirect behavior

- Production auth flows use `https://beluga-meow.github.io/ClashDex/`.
- Local development may use `http://localhost:3000` or `http://127.0.0.1:3000`.
- No frontend code should hardcode `localhost` as a production redirect.

## 7b. Development-only auth diagnostics

The frontend renders an `Auth diagnostics (development only)` panel only when
`window.location.hostname` is `localhost`, `127.0.0.1`, or `::1`. It uses the
existing `window.supabaseClient` instance and never displays access tokens,
refresh tokens, service-role keys, passwords, or other private credentials.
It is not rendered on GitHub Pages or any other production host.

## 8. Verification checklist

After dashboard configuration:

1. Register with a test email.
2. Confirm the email contains a 6-digit code from `{{ .Token }}`.
3. Enter the code in PekkaDex.
4. Confirm Supabase creates a valid session.
5. Reload the page and verify session persistence.
6. Log out.
7. Log in again.
8. Test an invalid OTP.
9. Test an expired OTP.
10. Test resend cooldown.
11. Confirm no production email redirects to localhost.
12. Test under `https://beluga-meow.github.io/ClashDex/`.
