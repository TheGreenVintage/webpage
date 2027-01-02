This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/basic-features/font-optimization) to automatically optimize and load Inter, a custom Google Font.

## Contact form

The form sends an email with Mailgun. It reads these environment variables:

| Variable | Needed | Value |
|---|---|---|
| `MAILGUN_API_KEY` | Yes | Key allowed to send from the domain below |
| `MAILGUN_DOMAIN` | Recommended | Verified sending domain. Without it, the Mailgun sandbox is used |
| `MAILGUN_API_URL` | EU domains only | `https://api.eu.mailgun.net` |
| `CONTACT_TO` | No | Who receives the requests; separate several with commas |
| `CONTACT_BCC` | No | Who gets a hidden copy; leave it empty for nobody |

The email is sent from `web@<MAILGUN_DOMAIN>`, and replying to it writes to the visitor.

A request is treated as a bot, and not sent, when the hidden field is filled in, nobody tapped, typed or pasted in a field, it was sent less than 2 seconds after starting, or the text is random letters. The visitor sees the "couldn't send" message with our address. The logs show the reason, never the text.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.
