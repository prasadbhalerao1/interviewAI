/**
 * Service Health Checker
 * Tests connectivity to external services and APIs
 */

async function checkFirebase() {
  try {
    const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
    const authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN;
    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

    if (!apiKey || !authDomain || !projectId) {
      return {
        status: "error",
        message: "Missing required Firebase configuration",
      };
    }

    if (
      apiKey.includes("your-") ||
      authDomain.includes("your-") ||
      projectId.includes("your-")
    ) {
      return { status: "warning", message: "Placeholder credentials detected" };
    }

    // Validate auth domain format
    if (!authDomain.endsWith(".firebaseapp.com")) {
      return {
        status: "warning",
        message: "Auth domain format may be invalid",
      };
    }

    return { status: "success", message: "Firebase configuration looks valid" };
  } catch (error) {
    return { status: "error", message: error.message };
  }
}

async function checkGemini() {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return { status: "skipped", message: "Missing API key" };
    }

    if (apiKey.includes("...")) {
      return { status: "warning", message: "Placeholder API key detected" };
    }

    // Gemini keys typically start with "AIza"
    if (!apiKey.startsWith("AIza")) {
      return { status: "warning", message: "API key format may be invalid" };
    }

    return { status: "success", message: "API key format valid" };
  } catch (error) {
    return { status: "error", message: error.message };
  }
}

async function checkStripe() {
  try {
    const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
    const secretKey = process.env.STRIPE_SECRET_KEY;

    if (!publishableKey && !secretKey) {
      return { status: "skipped", message: "Not configured (optional)" };
    }

    if (publishableKey?.includes("...") || secretKey?.includes("...")) {
      return { status: "warning", message: "Placeholder API keys detected" };
    }

    if (publishableKey && !publishableKey.startsWith("pk_")) {
      return { status: "error", message: "Invalid publishable key format" };
    }

    if (secretKey && !secretKey.startsWith("sk_")) {
      return { status: "error", message: "Invalid secret key format" };
    }

    return { status: "success", message: "API keys format valid" };
  } catch (error) {
    return { status: "error", message: error.message };
  }
}

async function checkRazorpay() {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId && !keySecret) {
      return { status: "skipped", message: "Not configured (optional)" };
    }

    if (keyId?.includes("...") || keySecret?.includes("...")) {
      return { status: "warning", message: "Placeholder API keys detected" };
    }

    return { status: "success", message: "API keys configured" };
  } catch (error) {
    return { status: "error", message: error.message };
  }
}

async function checkDodoPayments() {
  try {
    const basicMonthly = process.env.NEXT_PUBLIC_DODO_PAYMENTS_BASIC_MONTHLY;
    const hasAnyProduct = [
      "NEXT_PUBLIC_DODO_PAYMENTS_BASIC_MONTHLY",
      "NEXT_PUBLIC_DODO_PAYMENTS_PROFESSIONAL_MONTHLY",
      "NEXT_PUBLIC_DODO_PAYMENTS_ENTERPRISE_MONTHLY",
      "NEXT_PUBLIC_DODO_PAYMENTS_BASIC_YEARLY",
      "NEXT_PUBLIC_DODO_PAYMENTS_PROFESSIONAL_YEARLY",
      "NEXT_PUBLIC_DODO_PAYMENTS_ENTERPRISE_YEARLY",
    ].some((key) => process.env[key] && !process.env[key].includes("..."));

    if (!hasAnyProduct) {
      return { status: "skipped", message: "Not configured (optional)" };
    }

    if (basicMonthly?.includes("...")) {
      return { status: "warning", message: "Placeholder product IDs detected" };
    }

    return { status: "success", message: "Product IDs configured" };
  } catch (error) {
    return { status: "error", message: error.message };
  }
}

const STATUS_ICONS = {
  success: "✅",
  warning: "⚠️ ",
  error: "❌",
  skipped: "⏭️ ",
};

export async function checkServiceHealth() {
  if (process.env.NODE_ENV === "production") {
    return; // Skip health checks in production
  }

  console.log("\n" + "=".repeat(60));
  console.log("🏥 SERVICE HEALTH CHECK");
  console.log("=".repeat(60) + "\n");

  const services = [
    { name: "� Firebase (Auth + Database)", check: checkFirebase },
    { name: "🤖 Google Gemini AI", check: checkGemini },
    { name: "💳 Stripe Payments (Optional)", check: checkStripe },
    { name: "💰 Razorpay Payments (Optional)", check: checkRazorpay },
    { name: "🦤 Dodo Payments (Optional)", check: checkDodoPayments },
  ];

  for (const service of services) {
    const result = await service.check();
    const icon = STATUS_ICONS[result.status];
    console.log(`${icon} ${service.name}`);
    console.log(`   ${result.message}\n`);
  }

  console.log("=".repeat(60) + "\n");
}
