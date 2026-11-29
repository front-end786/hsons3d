# Hsons Label & Printing Industries

The Hsons website is built with Next.js, GSAP ScrollTrigger, Lenis and Three.js.

## Local development

```bash
npm install
npm run dev
```

The enquiry form sends mail through the Resend API. Copy `.env.example` to `.env.local` and fill in the required settings before testing email delivery.

## Deploy

Required environment variables:

- `RESEND_API_KEY`
- `ENQUIRY_TO`
- `ENQUIRY_CC`
- `ENQUIRY_FROM`
- `NEXT_PUBLIC_SITE_URL`

To deploy on Vercel, import the project into Vercel, add these variables in the project’s Environment Variables settings for the environments you use, then deploy the project. `NEXT_PUBLIC_SITE_URL` should be the public site origin.

The Resend sender domain must be verified before emails can be sent to `info@hsonslabel.com`.
