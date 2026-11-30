# Espace Renggli (`renggli.dev`)

A lightweight static link hub for the Renggli family, paired with a virtual mailbox (`/mailbox`) that forwards visitor messages and file attachments to Discord via a Cloudflare Worker proxy.

## Features

- **Data-driven link hub:** Add, edit, or reorganize categories and links from a single array in `app.js`.
- **Virtual mailbox (`/mailbox`):** Visitors can send messages with up to **10 attachments** (max **19 MB** total).
- **File filtering:** Restricts uploads to common image formats (`JPG`, `PNG`, `WebP`, `GIF`, `HEIC`, `HEIF`) and `PDF`, validated both client-side and server-side.
- **Secure webhook proxy:** Uses a Cloudflare Worker to keep the Discord Webhook URL hidden, enforce CORS, and filter bots with a honeypot field.
- **Zero build step:** Uses Tailwind CSS via CDN, FontAwesome, and vanilla JavaScript.

## Project Structure

```text
.
├── index.html            # Main link hub
├── app.js                # Link data and card rendering
├── style.css             # Shared animated background & base styles
├── tailwind-config.js    # Shared Tailwind font & color config
├── res/
│   └── Capucine.jpeg     # Profile picture
├── mailbox/
│   ├── index.html        # Dedicated mailbox page (renggli.dev/mailbox)
│   └── mailbox.js        # Multi-file validation & form submission
└── worker.js             # Cloudflare Worker proxy for Discord Webhook

```

## Managing Links

Open `app.js` and edit the `sections` array to add or update links. Supported color themes are `rose`, `orange`, `red`, and `purple` (defined in `colorThemes`).

```javascript
{
    title: 'Example',
    subtitle: 'Short description',
    url: 'https://example.com',
    icon: 'fa-solid fa-link', // FontAwesome class
    color: 'rose',
}

```

## Mailbox Setup (Cloudflare Worker)

The static site does not talk to Discord directly. Instead, `mailbox/mailbox.js` sends form data to `worker.js`, which forwards it to Discord.

1. **Create a Discord Webhook:**
In Discord, go to **Channel Settings → Integrations → Webhooks → New Webhook** and copy the URL.
2. **Deploy the Worker:**
In the [Cloudflare Dashboard](https://dash.cloudflare.com), go to **Workers & Pages → Create Worker**, paste the contents of `worker.js`, and deploy.
3. **Add the Secret:**
In the Worker's **Settings → Variables and Secrets**, add a **Secret** named `DISCORD_WEBHOOK_URL` with your Discord Webhook URL, then redeploy.
4. **Connect the Frontend:**
Update `PROXY_URL` at the top of `mailbox/mailbox.js` with your deployed `*.workers.dev` URL.

## Local Development

Serve the repository with any local static server (e.g., VS Code Live Server or `npx serve`).

> **Note:** To test `/mailbox` locally, add your local origin (e.g., `http://localhost:5500`) to `ALLOWED_ORIGINS` in `worker.js` and redeploy the Worker.