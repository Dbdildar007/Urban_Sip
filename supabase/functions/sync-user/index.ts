// Supabase Edge Function: sync-user
// Verifies the Firebase ID token (phone sign-in) and creates/updates the customer via the service role.
// Deploy:  supabase functions deploy sync-user --no-verify-jwt   (Firebase tokens are not Supabase JWTs)
// Secret:  supabase secrets set FIREBASE_PROJECT_ID=<your-firebase-project-id>
import {createClient} from 'npm:@supabase/supabase-js@2';
import {createRemoteJWKSet, jwtVerify} from 'npm:jose@5';

const PROJECT_ID = Deno.env.get('FIREBASE_PROJECT_ID') ?? '';
const JWKS = createRemoteJWKSet(
  new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'),
);
const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: {persistSession: false},
});

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {status, headers: {'Content-Type': 'application/json'}});

const E164 = /^\+[1-9][0-9]{7,14}$/;
const clean = (v: unknown, max = 100): string | null =>
  typeof v === 'string' && v.length > 0 ? v.replace(/[\u0000-\u001F<>]/g, '').slice(0, max) : null;

Deno.serve(async req => {
  if (req.method !== 'POST') return json(405, {error: 'METHOD_NOT_ALLOWED'});
  if (!PROJECT_ID) return json(500, {error: 'SERVER_MISCONFIGURED'});

  const token = req.headers.get('x-firebase-token');
  if (!token) return json(401, {error: 'MISSING_TOKEN'});

  let payload;
  try {
    ({payload} = await jwtVerify(token, JWKS, {
      issuer: `https://securetoken.google.com/${PROJECT_ID}`,
      audience: PROJECT_ID,
      algorithms: ['RS256'],
    }));
  } catch {
    return json(401, {error: 'INVALID_TOKEN'});
  }

  const phone = payload.phone_number as string | undefined;
  const provider = (payload.firebase as {sign_in_provider?: string} | undefined)?.sign_in_provider;
  if (!payload.sub || !phone || !E164.test(phone) || provider !== 'phone') {
    return json(401, {error: 'NOT_A_PHONE_LOGIN'});
  }

  let body: Record<string, unknown> = {};
  try {
    body = await req.json();
  } catch {
    /* body is optional */
  }
  const platform = body.platform === 'ios' || body.platform === 'android' ? body.platform : null;

  const {data, error} = await admin.rpc('upsert_user_from_firebase', {
    p_firebase_uid: payload.sub,
    p_phone: phone,
    p_platform: platform,
    p_device_id: clean(body.deviceId, 64),
    p_os_version: clean(body.osVersion, 32),
    p_app_version: clean(body.appVersion, 32),
    p_fcm_token: clean(body.fcmToken, 4096),
    p_ip: (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || null,
    p_user_agent: clean(req.headers.get('user-agent'), 300),
  });

  if (error) {
    if (error.message?.includes('ACCOUNT_BLOCKED')) return json(403, {error: 'ACCOUNT_BLOCKED'});
    console.error('upsert_user_from_firebase failed', error.code);
    return json(500, {error: 'SYNC_FAILED'});
  }
  if (data?.blocked) return json(403, {error: 'ACCOUNT_BLOCKED'});
  return json(200, data);
});
