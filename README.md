# NOVA AI: put it online, become the owner, start earning

Visitors never need an API key. Your Groq key is stored once on the server (Vercel) and stays hidden.

## What's inside
| File | What it does |
|---|---|
| `index.html` | The whole website: 3D interface, chat, web search, coding, chatbots, surveys, images, Video Studio, voice, API page, plans |
| `api/chat.js` | Talks to Groq using your hidden key |
| `api/license.js` | Owner pass, unlock codes and code checks |
| `lib/license.js` | Signs and checks the codes |

## Step 1: Change your details (2 min)
Open `index.html` in Notepad. Near the top of the `<script>`, change:
- `BRAND`: your AI's name
- `UPI_ID`: your UPI ID for payments
- `CONTACT`: your WhatsApp number or email

## Step 2: Upload to GitHub (3 min)
1. Make a free account at **github.com**.
2. Click **+ → New repository**, name it `nova-ai`, and click **Create**.
3. Click **uploading an existing file**, then drag in everything from the unzipped `nova-ai` folder: `index.html`, `package.json`, `README.md`, and the `api` and `lib` folders.
4. Click **Commit changes**.

## Step 3: Put it online with Vercel (5 min, free)
1. Go to **vercel.com** and sign up with your GitHub account.
2. Click **Add New → Project** and import `nova-ai`.
3. Open **Environment Variables** and add:
   - `GROQ_API_KEY` = your Groq key (make a fresh one at console.groq.com/keys)
   - `LICENSE_SECRET` = any long random text, e.g. `nova-secret-8f3k2-2026-qx91`
   - `ADMIN_TOKEN` = your owner password. Make it strong, and don't share it.
4. Click **Deploy**. Your site is now live at an address like **nova-ai.vercel.app**. It opens in Chrome or any browser, on phones and computers.

## Step 4: Make yourself the owner (1 min)
1. Open **your-site/#admin**, for example `nova-ai.vercel.app/#admin`.
2. Type your `ADMIN_TOKEN` and tap **Make me the owner**.
3. You now have every plan free for life: unlimited chats, the best model, 2-minute videos, chatbots and API.
4. Repeat this once on each device you use, or after clearing browser data.

## Step 5: Your own domain (optional)
`nova.ai.com` can't be used: it would be part of **ai.com**, which belongs to another company. Instead, buy a name you can own, like `novaai.in`, `getnova.ai` or `novaai.xyz`, from GoDaddy, Hostinger or Namecheap. Check which ones are available. Then in Vercel go to **Project → Settings → Domains**, add it, and follow the DNS steps it shows.

## Step 6: How you earn money
1. A customer pays your UPI ID ₹100 (Pro) or ₹250 (Premium) and sends you the screenshot.
2. Open **your-site/#admin**, choose the plan and 30 days, and press **Create code**.
3. Send them the code. They paste it in **Plans → Already paid?** and it unlocks right away. The code is also their API key for the Pro API feature.

## Plan limits
| | Free | Pro ₹100 | Premium ₹250 | You (Owner) |
|---|---|---|---|---|
| Chats per day | 20 | 30 | 50 | Unlimited |
| Video length | 15s | 20s | 2 min | 2 min |
| Chatbots + API | No | Yes | Yes | Yes |

## Good to know
- Web search uses Groq's `compound` models. Images come from Pollinations (free). Videos are made in the browser from AI scenes with camera motion.
- Daily chat limits are counted in each visitor's browser. Add a database like Upstash later to make them strict.
- Groq's free tier has rate limits. Upgrade your Groq account when you get many users.
- Never put your Groq key inside `index.html`. Keep it only in Vercel's Environment Variables.
