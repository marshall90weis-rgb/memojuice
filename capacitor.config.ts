import { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.memojuice.app',
  appName: 'MemoJuice',
  // webDir points to a minimal placeholder — in production the WebView
  // loads directly from server.url (the live Vercel deployment).
  // For local dev: start Next.js with `npm run dev` then use
  // server.url = 'http://YOUR_LOCAL_IP:3000' (see comment below).
  webDir: 'ios-web-placeholder',
  server: {
    // ─── Production ─────────────────────────────────────────────────────────
    // Set this to your actual Vercel deployment URL before running:
    //   npx cap sync ios
    //   npx cap open ios
    url: process.env.CAPACITOR_SERVER_URL ?? 'https://memojuice.vercel.app',
    // Allow cleartext for local dev only — remove in production
    cleartext: process.env.NODE_ENV !== 'production',
    androidScheme: 'https',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      backgroundColor: '#111111',
      showSpinner: false,
    },
    StatusBar: {
      style: 'Dark',
      backgroundColor: '#111111',
    },
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert'],
    },
  },
}

export default config
