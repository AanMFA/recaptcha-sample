This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Login API (reCAPTCHA Enterprise)

- Endpoint: `POST /api/login`
- Request JSON:
  ```json
  {
    "email": "any@demo.com",
    "password": "anything",
    "token": "RECAPTCHA_ENTERPRISE_TOKEN",
    "platform": "android" // or "ios"
  }
  ```
- Response:
  - 200: `{ "ok": true, "message": "Login accepted (demo only)" }`
  - 400: missing/invalid body
  - 401: CAPTCHA failed with `{ ok: false, error, reasons, platformMismatch, score }`
- No real authentication is performed; this is a CAPTCHA-gated placeholder for mobile clients.

### Required environment

Set these variables (e.g., in `.env.local`):
- `RECAPTCHA_SERVICE_ACCOUNT_FILE` - optional path to the service account JSON. Defaults to `service-account.json` in the project root.
- `RECAPTCHA_PROJECT_ID` - GCP project ID.
- `RECAPTCHA_KEY` - Recaptcha Enterprise key (projects/{id}/keys/{key}).
- `RECAPTCHA_ACTION=login` - expected action string.
- `RECAPTCHA_MIN_SCORE=0.5` - minimum acceptable score.
- Optional: `RECAPTCHA_ANDROID_PACKAGE`, `RECAPTCHA_IOS_BUNDLE_ID` to enforce app identity.
