import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // NOTE: output: 'export' is intentionally NOT set here.
  //
  // This app has server-side API routes (DeepSeek LLM, Supabase auth,
  // Stripe) that cannot be bundled into a static export. Removing them
  // would break the entire feature set.
  //
  // For Capacitor iOS, use "live server" mode instead:
  //   capacitor.config.ts → server.url = 'https://your-vercel-app.vercel.app'
  // The WebView loads the Vercel deployment; API calls work normally.
  // This is the recommended Capacitor approach for apps with a backend.
};

export default nextConfig;
