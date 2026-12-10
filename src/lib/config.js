const booleanEnv = (name, defaultValue) =>
  process.env[name] ? process.env[name] === "true" : defaultValue;

export const appConfig = {
  API: {
    BASE_URL: process.env.API_BASE_URL || "http://localhost:5007",
    PATHS: {
      SESSION: "/session",
      CHECK: "/check-driving-licence",
      AUTHORIZATION: "/authorization",
      PERSON_INFO: "/person-info"
    }
  },
  APP: {
    BASE_URL: process.env.EXTERNAL_WEBSITE_HOST || "http://localhost:5030",
    PATHS: {
      DRIVING_LICENCE: "/"
    },
    GTM: {
      GA4_ID: process.env.GOOGLE_ANALYTICS_4_GTM_CONTAINER_ID || "GTM-XXXXXXX",
      ANALYTICS_COOKIE_DOMAIN: process.env.FRONTEND_DOMAIN || "localhost",
      GA4_ENABLED: booleanEnv("GA4_ENABLED", true),
      ANALYTICS_DATA_SENSITIVE: booleanEnv("ANALYTICS_DATA_SENSITIVE", true),
      GA4_PAGE_VIEW_ENABLED: booleanEnv("GA4_PAGE_VIEW_ENABLED", true),
      GA4_FORM_RESPONSE_ENABLED: booleanEnv("GA4_FORM_RESPONSE_ENABLED", true),
      GA4_FORM_ERROR_ENABLED: booleanEnv("GA4_FORM_ERROR_ENABLED", true),
      GA4_FORM_CHANGE_ENABLED: booleanEnv("GA4_FORM_CHANGE_ENABLED", true),
      GA4_NAVIGATION_ENABLED: booleanEnv("GA4_NAVIGATION_ENABLED", true),
      GA4_SELECT_CONTENT_ENABLED: booleanEnv("GA4_SELECT_CONTENT_ENABLED", true)
    },
    LANGUAGE_TOGGLE_DISABLED: booleanEnv("LANGUAGE_TOGGLE_DISABLED", false),
    DEVICE_INTELLIGENCE_ENABLED: booleanEnv(
      "DEVICE_INTELLIGENCE_ENABLED",
      false
    ),
    DEVICE_INTELLIGENCE_DOMAIN:
      process.env.DEVICE_INTELLIGENCE_DOMAIN || "localhost",
    AUTH_SOURCE_ENABLED: process.env.AUTH_SOURCE_ENABLED || "true"
  },
  PORT: process.env.PORT || 5030,
  SESSION_SECRET: process.env.SESSION_SECRET,
  SESSION_TABLE_NAME: process.env.SESSION_TABLE_NAME,
  SESSION_TTL: process.env.SESSION_TTL || 7200000, // two hours in ms
  REDIS: {
    SESSION_URL: process.env.REDIS_SESSION_URL,
    PORT: process.env.REDIS_PORT || 6379
  }
};

export default appConfig;
