export const applicationUrl = "http://localhost:3100";

export const serviceSettings = {
  APPLICATION_URL: applicationUrl,
  AUTHENTICATION_SECRET: "only-for-tests-".repeat(4),
  MONGODB_URI:
    process.env.TEST_MONGODB_URI ??
    "mongodb://127.0.0.1:27017/oncetold_e2e",
  MONGODB_DATABASE: "oncetold_e2e",
  GOOGLE_CLIENT_ID: "",
  GOOGLE_CLIENT_SECRET: "",
  BREVO_API_KEY: "",
  EMAIL_SERVER_URL: "",
  EMAIL_FROM_ADDRESS: "",
  ALLOWED_SIGN_UP_EMAILS: "",
  ADD_ON_PACKAGE: "",
  ADD_ON_MARKETPLACE: "",
};
