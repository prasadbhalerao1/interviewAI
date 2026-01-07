/**
 * Environment Variable Validator
 * Validates all required environment variables and logs detailed warnings
 */

const ENV_GROUPS = {
  firebase: {
    name: "🔥 Firebase (Auth + Database)",
    required: [
      "NEXT_PUBLIC_FIREBASE_API_KEY",
      "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
      "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
    ],
    optional: [
      "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
      "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
      "NEXT_PUBLIC_FIREBASE_APP_ID",
    ],
  },
  gemini: {
    name: "🤖 Google Gemini AI",
    required: ["GEMINI_API_KEY"],
    optional: [],
  },

  stripe: {
    name: "💳 Stripe Payments",
    required: [],
    optional: [
      "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY",
      "STRIPE_SECRET_KEY",
      "STRIPE_WEBHOOK_SECRET",
    ],
  },
  razorpay: {
    name: "💰 Razorpay Payments",
    required: [],
    optional: [
      "RAZORPAY_KEY_ID",
      "RAZORPAY_KEY_SECRET",
      "RAZORPAY_WEBHOOK_SECRET",
    ],
  },
  dodo: {
    name: "🦤 Dodo Payments",
    required: [],
    optional: [
      "NEXT_PUBLIC_DODO_PAYMENTS_BASIC_MONTHLY",
      "NEXT_PUBLIC_DODO_PAYMENTS_PROFESSIONAL_MONTHLY",
      "NEXT_PUBLIC_DODO_PAYMENTS_ENTERPRISE_MONTHLY",
      "NEXT_PUBLIC_DODO_PAYMENTS_BASIC_YEARLY",
      "NEXT_PUBLIC_DODO_PAYMENTS_PROFESSIONAL_YEARLY",
      "NEXT_PUBLIC_DODO_PAYMENTS_ENTERPRISE_YEARLY",
    ],
  },
  app: {
    name: "🌐 Application Config",
    required: ["NEXT_PUBLIC_APP_URL"],
    optional: [],
  },
};

const PLACEHOLDER_PATTERNS = [
  "your-",
  "...",
  "[YOUR-PASSWORD]",
  "[PASSWORD]",
  "[PROJECT-REF]",
  "pk_test_...",
  "sk_test_...",
  "whsec_...",
  "prod_...",
];

function isPlaceholder(value) {
  if (!value) return true;
  return PLACEHOLDER_PATTERNS.some((pattern) => value.includes(pattern));
}

function validateEnvGroup(groupKey, group) {
  const issues = {
    missing: [],
    placeholder: [],
    configured: [],
  };

  // Check required variables
  group.required.forEach((envVar) => {
    const value = process.env[envVar];
    if (!value) {
      issues.missing.push(envVar);
    } else if (isPlaceholder(value)) {
      issues.placeholder.push(envVar);
    } else {
      issues.configured.push(envVar);
    }
  });

  // Check optional variables
  group.optional.forEach((envVar) => {
    const value = process.env[envVar];
    if (value && !isPlaceholder(value)) {
      issues.configured.push(envVar);
    }
  });

  return issues;
}

export function validateEnvironment() {
  if (process.env.NODE_ENV === "production") {
    return; // Skip validation in production
  }

  console.log("\n" + "=".repeat(60));
  console.log("🔍 ENVIRONMENT VARIABLE VALIDATION");
  console.log("=".repeat(60) + "\n");

  let hasErrors = false;
  let hasWarnings = false;

  Object.entries(ENV_GROUPS).forEach(([groupKey, group]) => {
    const issues = validateEnvGroup(groupKey, group);

    // Determine status
    const hasMissing = issues.missing.length > 0;
    const hasPlaceholder = issues.placeholder.length > 0;
    const hasConfigured = issues.configured.length > 0;

    let status = "✅";
    if (hasMissing && group.required.length > 0) {
      status = "❌";
      hasErrors = true;
    } else if (hasPlaceholder) {
      status = "⚠️ ";
      hasWarnings = true;
    } else if (!hasConfigured) {
      status = "⏭️ ";
    }

    console.log(`${status} ${group.name}`);

    if (issues.missing.length > 0) {
      console.log(`   ❌ Missing: ${issues.missing.join(", ")}`);
    }

    if (issues.placeholder.length > 0) {
      console.log(`   ⚠️  Placeholder: ${issues.placeholder.join(", ")}`);
    }

    if (issues.configured.length > 0) {
      console.log(`   ✅ Configured: ${issues.configured.length} variable(s)`);
    }

    console.log("");
  });

  console.log("=".repeat(60));

  if (hasErrors) {
    console.log(
      "❌ ERRORS FOUND: Some required environment variables are missing!"
    );
    console.log(
      "   Please check your .env file and add the missing variables.\n"
    );
  } else if (hasWarnings) {
    console.log(
      "⚠️  WARNINGS: Some environment variables contain placeholder values."
    );
    console.log(
      "   The app will run, but some features may not work correctly.\n"
    );
  } else {
    console.log("✅ All required environment variables are configured!\n");
  }

  console.log("=".repeat(60) + "\n");
}
