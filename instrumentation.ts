export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { checkSupabaseConnection } = await import(
      "@/lib/check-supabase-connection"
    );
    await checkSupabaseConnection();
  }
}
