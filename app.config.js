import "dotenv/config";

export default ({ config }) => ({
  ...config,
  ios: {
    ...(config.ios || {}),
    bundleIdentifier:
      config.ios?.bundleIdentifier || process.env.EXPO_PUBLIC_IOS_BUNDLE_IDENTIFIER || "com.chipcookie.app",
  },
  extra: {
    ...(config.extra || {}),
    eas: {
      ...(config.extra?.eas || {}),
      projectId: process.env.EXPO_PUBLIC_EAS_PROJECT_ID,
    },
    EAS_PROJECT_ID: process.env.EXPO_PUBLIC_EAS_PROJECT_ID,
    SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL,
    SUPABASE_ANON_KEY: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
  },
});
