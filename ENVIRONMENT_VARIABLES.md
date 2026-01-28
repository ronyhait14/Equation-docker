# Environment Variables Configuration Guide

## Overview

This document explains all environment variables used by the Analyst Workbench application. The application uses environment variables to configure API keys, database connections, authentication, and feature flags.

## Quick Start

### For Local Development

1. Copy `.env.local.example` to `.env.local`:
   \`\`\`bash
   cp .env.local.example .env.local
   \`\`\`

2. Fill in required values (see sections below)

3. Start development server:
   \`\`\`bash
   npm run dev
   \`\`\`

### For Vercel Deployment

1. Go to [Vercel Dashboard](https://vercel.com)
2. Select your project
3. Go to Settings → Environment Variables
4. Add all variables from `.env.example`
5. Redeploy the project

### For Production

1. Copy `.env.example` to `.env.production`:
   \`\`\`bash
   cp .env.example .env.production
   \`\`\`

2. Replace all placeholder values with production credentials

3. Deploy with your hosting platform

## Required Variables (Cannot Skip)

These variables **must** be configured for the application to work:

### 1. Google Gemini API Key
**Variable:** `GOOGLE_API_KEY`

**Purpose:** Enables AI-powered stock analysis using Google's Gemini model

**How to Get:**
1. Visit [Google AI Studio](https://ai.google.dev/)
2. Click "Get API key" button
3. Create new API key in Google Cloud Console
4. Copy the key

**Example:** `AIzaSyBYDKjq5y991ecbSijlmQ-N8bSPOskdNZ8`

**Troubleshooting:**
- Error "Quota exceeded": Free tier has daily limits (~60 requests/day). Consider upgrading or using `USE_MOCK_DATA=true` for testing
- Error "API key invalid": Check key is copied correctly and enabled in Google Cloud

### 2. Finnhub API Key
**Variable:** `FINNHUB_API_KEY`

**Purpose:** Provides real-time stock prices, financial metrics, and market data

**How to Get:**
1. Sign up at [Finnhub.io](https://finnhub.io/)
2. Go to Dashboard → API Keys
3. Copy the API key (free tier available)

**Example:** `c9xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`

**Limits:** Free tier has 60 API calls/minute limit

**Troubleshooting:**
- Error "Rate limit exceeded": Space out API calls or upgrade plan
- Error "No data": Verify ticker symbol is correct (use uppercase)

## Optional Variables

These variables are optional but enable additional features:

### Authentication & Security

**`NEXTAUTH_SECRET`**
- **Purpose:** Session management secret key
- **Generate:** `openssl rand -base64 32`
- **Required if:** Using authentication features
- **Default:** None (auth disabled if not set)

**`NEXTAUTH_URL`**
- **Purpose:** Callback URL for authentication provider
- **Format:** `https://yourdomain.com` (production) or `http://localhost:3000` (local)
- **Required if:** Using NextAuth authentication
- **Default:** None

**`JWT_SECRET`**
- **Purpose:** Signing JWT tokens for API requests
- **Generate:** `openssl rand -base64 32`
- **Required if:** Building custom authentication
- **Default:** Random string generated at runtime

### Database Configuration

**`DATABASE_URL`**
- **Purpose:** PostgreSQL/Neon database connection string
- **Format:** `postgresql://user:password@host:port/database`
- **Example:** `postgresql://postgres:mypassword@localhost:5432/analyst_db`
- **Required if:** Using database features (authentication, watchlists, saved analyses)
- **Providers:**
  - Local: PostgreSQL on localhost
  - Production: Neon, Supabase, AWS RDS, Heroku Postgres
- **Default:** None (database disabled if not set)

**`DATABASE_SSL`**
- **Purpose:** Enable SSL for database connections
- **Values:** `true` (production) or `false` (local development)
- **Default:** `false`

### Email Configuration (Optional)

**`EMAIL_PROVIDER`**
- **Purpose:** Email service provider for notifications
- **Options:** `sendgrid`, `mailgun`, `smtp`
- **Default:** None (email disabled if not set)

**`SENDGRID_API_KEY`**
- **Purpose:** SendGrid API key for sending emails
- **Get from:** [SendGrid Dashboard](https://app.sendgrid.com/settings/api_keys)
- **Required if:** `EMAIL_PROVIDER=sendgrid`

**`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`**
- **Purpose:** SMTP server credentials for email
- **Example:**
  \`\`\`
  SMTP_HOST=smtp.gmail.com
  SMTP_PORT=587
  SMTP_USER=your-email@gmail.com
  SMTP_PASSWORD=your-app-password
  \`\`\`
- **Required if:** `EMAIL_PROVIDER=smtp`

### File Storage (Optional)

**`UPLOAD_DIR`**
- **Purpose:** Directory for file uploads
- **Default:** `./public/uploads`
- **Example:** `/var/uploads`

**`MAX_FILE_SIZE`**
- **Purpose:** Maximum upload file size in bytes
- **Default:** `10485760` (10 MB)
- **Example:** `5242880` (5 MB)

### Stripe Integration (Optional)

**`NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`**
- **Purpose:** Public key for Stripe payments (safe to expose)
- **Get from:** [Stripe Dashboard](https://dashboard.stripe.com/)
- **Format:** Starts with `pk_test_` (testing) or `pk_live_` (production)
- **Required if:** Using Stripe for payments

**`STRIPE_SECRET_KEY`**
- **Purpose:** Secret key for Stripe backend operations (keep private)
- **Get from:** [Stripe Dashboard](https://dashboard.stripe.com/)
- **Format:** Starts with `sk_test_` (testing) or `sk_live_` (production)
- **Required if:** Using Stripe for payments

## Feature Flags

Control which features are enabled/disabled:

\`\`\`bash
# PDF Export
FEATURE_PDF_EXPORT=true

# Real-time Quote Updates (WebSocket)
FEATURE_REALTIME_QUOTES=false

# Advanced Charting
FEATURE_ADVANCED_CHARTS=true

# Watchlists
FEATURE_WATCHLIST=true

# Stock Comparison
FEATURE_COMPARISON=true
\`\`\`

## Public vs Private Variables

### Public Variables (Safe to Expose)
Prefixed with `NEXT_PUBLIC_` and visible to browser:
- `NEXT_PUBLIC_APP_URL`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_ENVIRONMENT`
- `NEXT_PUBLIC_DEBUG_MODE`

**Never put secrets in public variables!**

### Private Variables (Server-Only)
Not prefixed and only available in Node.js:
- `GOOGLE_API_KEY`
- `FINNHUB_API_KEY`
- `JWT_SECRET`
- `STRIPE_SECRET_KEY`

## Environment-Specific Configurations

### Development (.env.local)

\`\`\`bash
NODE_ENV=development
NEXT_PUBLIC_ENVIRONMENT=development
NEXT_PUBLIC_APP_URL=http://localhost:3000
LOG_LEVEL=debug
NEXT_PUBLIC_DEBUG_MODE=true
\`\`\`

### Staging (.env.staging)

\`\`\`bash
NODE_ENV=production
NEXT_PUBLIC_ENVIRONMENT=staging
NEXT_PUBLIC_APP_URL=https://staging.analyst-workbench.com
LOG_LEVEL=info
\`\`\`

### Production (.env.production)

\`\`\`bash
NODE_ENV=production
NEXT_PUBLIC_ENVIRONMENT=production
NEXT_PUBLIC_APP_URL=https://analyst-workbench.com
LOG_LEVEL=warn
NEXT_PUBLIC_DEBUG_MODE=false
\`\`\`

## How to Generate Secure Keys

### OpenSSL Method
\`\`\`bash
# Generate random 32-byte hex string
openssl rand -hex 32

# Generate random base64 string
openssl rand -base64 32
\`\`\`

### Node.js Method
\`\`\`bash
# In Node.js REPL or script
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
\`\`\`

## Common Issues & Troubleshooting

### Issue: "API Key Not Found"
**Cause:** Variable not set or wrong name
**Solution:** 
- Check `.env.local` or Vercel dashboard for variable
- Verify variable name matches exactly (case-sensitive)
- Restart dev server after changing `.env.local`

### Issue: "CORS Error - Origin Not Allowed"
**Cause:** `NEXT_PUBLIC_APP_URL` doesn't match actual URL
**Solution:**
- Update `NEXT_PUBLIC_APP_URL` to match your actual URL
- Local: `http://localhost:3000`
- Vercel: `https://your-project.vercel.app`

### Issue: "Database Connection Failed"
**Cause:** `DATABASE_URL` is incorrect or database is offline
**Solution:**
- Verify database URL format: `postgresql://user:password@host:port/db`
- Check database is running and accessible
- For Neon: Copy URL from Neon dashboard
- For local: Verify PostgreSQL is running on port 5432

### Issue: "Gemini API Quota Exceeded"
**Cause:** Free tier daily limit reached (60 requests/day)
**Solution:**
- Use `USE_MOCK_DATA=true` to test without API calls
- Upgrade to paid Gemini API
- Wait until next day for quota reset

### Issue: "Finnhub Rate Limit Exceeded"
**Cause:** API call limit reached (60 calls/minute)
**Solution:**
- Space out API calls
- Use caching to reduce calls
- Upgrade to paid Finnhub plan

### Issue: Secret Keys Changed But App Still Using Old Values
**Cause:** Next.js caches environment variables
**Solution:**
\`\`\`bash
# Clear Next.js cache
rm -rf .next/

# Restart dev server
npm run dev

# Or for Vercel: redeploy project
\`\`\`

## Vercel Deployment Steps

1. **Connect GitHub Repository**
   - Go to [Vercel Dashboard](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository

2. **Add Environment Variables**
   - In Vercel dashboard, go to: Settings → Environment Variables
   - Add all variables from `.env.example`
   - Set production values for production environment

3. **Deploy**
   - Vercel auto-deploys on git push
   - Or manually trigger deployment

4. **Verify**
   - Check deployment logs for errors
   - Visit your deployed site and test functionality

## Security Best Practices

1. **Never commit `.env.local` or `.env.production`**
   - These files are git-ignored by default
   - They contain sensitive credentials

2. **Use Different Keys for Each Environment**
   - Development: Use free tier or test keys
   - Production: Use separate, restricted keys with rate limits

3. **Rotate Keys Regularly**
   - Change API keys every 90 days
   - Immediately rotate if exposed

4. **Use Least Privilege**
   - Grant API keys minimum required permissions
   - Restrict IP addresses if possible

5. **Monitor Usage**
   - Check API quotas regularly
   - Set up alerts for unusual activity

6. **Keep Secrets Out of Logs**
   - Don't log environment variables
   - Use `LOG_LEVEL=warn` in production

## References

- [Next.js Environment Variables Documentation](https://nextjs.org/docs/basic-features/environment-variables)
- [Vercel Environment Variables](https://vercel.com/docs/projects/environment-variables)
- [Google Gemini API](https://ai.google.dev/)
- [Finnhub API Documentation](https://finnhub.io/docs/api)
- [NextAuth.js Configuration](https://next-auth.js.org/getting-started/example)

## Support

For issues with specific services:

- **Google Gemini:** Check [Google Cloud Console](https://console.cloud.google.com/)
- **Finnhub:** Visit [Finnhub Support](https://finnhub.io/support)
- **Vercel:** Check [Vercel Documentation](https://vercel.com/docs)
- **NextAuth:** See [NextAuth Documentation](https://next-auth.js.org/)
