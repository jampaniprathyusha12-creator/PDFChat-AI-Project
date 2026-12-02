
const SUPABASE_URL = "https://nmcxivrhhjlpinrqsyyv.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable__jQ74RD_FaKeb2VsO8lFmQ_7G5EHMSe";

if (!window.supabase) {
    throw new Error("Supabase library failed to load.");
}

window.supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

console.log("Supabase connected successfully.");
