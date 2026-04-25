# AuraHealth — Healthcare Operations Support Platform

AuraHealth is a production-grade, AI-driven platform designed to streamline medical support triage and volunteer coordination for NGOs and healthcare providers.

![AuraHealth Banner](https://via.placeholder.com/1200x400/000000/00f0ff?text=AuraHealth+Operations+Center)

## 🚀 Key Features

- **Smart Triage Engine**: Real-time patient intake with automated urgency detection (Critical/High/Medium/Low).
- **AI-Powered Summarization**: Generates structured medical case summaries for responders.
- **Live Operations Dashboard**: Real-time metrics, case volume trends, and audit logs for admins.
- **Volunteer Matching**: Intelligent skills-based matching between patients and verified responders.
- **Context-Aware AI Chatbot**: Interactive triage assistant for initial patient assessment.

## 🛠️ Tech Stack

- **Frontend**: Next.js 14+ (App Router), Tailwind CSS, Framer Motion, Lucide Icons.
- **Backend**: Next.js Server Actions, PostgreSQL (Supabase), Zod Validation.
- **Database**: Supabase with Row Level Security (RLS).
- **Notifications**: Sonner (Toaster).

## 📦 Getting Started

### Prerequisites
- Node.js 18+
- Supabase Account

### Installation
1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables:
   - Copy `.env.local.example` to `.env.local`.
   - Fill in your Supabase URL and Keys.
4. Initialize the database:
   - Execute the SQL in `supabase/schema.sql` in your Supabase SQL Editor.
5. Run the development server:
   ```bash
   npm run dev
   ```

## ☁️ Deployment

The project is optimized for one-click deployment on **Vercel**. 

1. Push your code to GitHub.
2. Connect the repository to Vercel.
3. Add your environment variables in the project settings.
4. Deploy!

## 🔐 Security

- All database operations are handled via Server Actions with strict input validation.
- Supabase Admin client is strictly isolated to server-side code.
- HIPAA-aligned data structure and encrypted transmission.

## 📄 License

MIT © [AuraHealth](https://aurahealth.io)
