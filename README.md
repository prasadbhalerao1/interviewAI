# HireFlow - AI Mock Interview Platform

HireFlow is an advanced AI-powered mock interview platform designed to help candidates prepare for their dream jobs. It leverages cutting-edge AI technologies to simulate real-world interview scenarios, provide instant feedback, and optimize resumes and LinkedIn profiles.

## Architecture

The application is built using a modern **Next.js** framework, integrating various third-party services for AI, authentication, and payments.

### High-Level Architecture

- **Frontend/Backend**: Next.js (App Router) handles both the UI and API routes.
- **Database**: PostgreSQL (via Supabase).
- **Authentication**: Clerk for secure user authentication and management.
- **AI Services**:
  - **Google Gemini**: Generates interview questions, feedback, and analyzes resumes.
  - **Vapi**: Provides voice-based AI interaction for real-time mock interviews.
- **Payments**: Multi-gateway support including Stripe, Razorpay, and Dodo Payments.

## Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/)
- **Language**: JavaScript / Node.js
- **Styling**: TailwindCSS, Shadcn UI, Framer Motion
- **Database**: PostgreSQL, Supabase
- **Auth**: Clerk
- **AI**: Google Gemini API, Vapi AI
- **Payments**: Stripe, Razorpay, Dodo Payments, PayPal

## Use Case Diagram

The following Mermaid diagram illustrates the core user flows within HireFlow:

```mermaid
graph TD
    User((User))

    subgraph "Auth & Profile"
        User -->|Sign Up/In| Auth[Clerk Auth]
        User -->|Manage Profile| Profile[User Profile]
    end

    subgraph "Interview Preparation"
        User -->|Upload Resume| Resume[Resume Parser]
        User -->|Start Interview| Setup[Interview Setup]
        Setup -->|Select Job Desc| AI_Q[Gemini Question Gen]
        AI_Q -->|Start Session| VoiceAI[Vapi Voice Agent]
        VoiceAI -->|Real-time Q&A| User
        VoiceAI -->|End Interview| Feedback[Gemini Feedback Gen]
        Feedback -->|View Report| Report[Interview Report]
    end

    subgraph "Subscription"
        User -->|Buy Credits| Payment[Payment Gateways]
        Payment -->|Stripe/Razorpay/Dodo| Credits[Credit System]
    end
```

## Libraries and Modules

### Core

- `next`: The React framework for the web.
- `react`, `react-dom`: UI library.

### UI & Styling

- `tailwindcss`: Utility-first CSS framework.
- `lucide-react`: Icon set.
- `framer-motion`: Animation library.
- `sonner`: Toast notifications.

### Backend & Database

- `@supabase/supabase-js`: Supabase client.

### AI & Processing

- `@google/genai`: Google Gemini API client.
- `@vapi-ai/web`: Vapi Voice AI client.
- `pdf-parse`: PDF text extraction (for resumes).

### Payments

- `stripe`: Stripe API.
- `razorpay`: Razorpay API.
- `@dodopayments/nextjs`: Dodo Payments integration.
- `@paypal/checkout-server-sdk`: PayPal integration.

## Getting Started

1.  **Clone the repository**:

    ```bash
    git clone <repository-url>
    cd HireFlow
    ```

2.  **Install dependencies**:

    ```bash
    npm install
    ```

3.  **Environment Setup**:

    - Copy `.env` file and fill in the placeholders with your API keys.

    ```bash
    # Ensure .env is populated
    ```

4.  **Database Setup**:

    - Ensure your Supabase database is clear or ready.

5.  **Run the application**:

    ```bash
    npm run dev
    ```

6.  **Open in browser**:
    Navigate to `http://localhost:3000`.
