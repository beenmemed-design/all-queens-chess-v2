import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.89.0';
import { createMultiplayerHandler } from '../_shared/multiplayer-handler.mjs';

const supabaseUrl = Deno.env.get('SUPABASE_URL');
const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
if (!supabaseUrl || !serviceKey) throw new Error('Supabase server configuration is missing.');

const db = createClient(supabaseUrl, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false }
});

const allowedOrigin = Deno.env.get('ALLOWED_ORIGIN') || 'http://localhost:4173,http://127.0.0.1:4173';
Deno.serve(createMultiplayerHandler({ db, allowedOrigin }));
