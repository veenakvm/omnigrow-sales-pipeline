# OmniGrow sales pipeline

A sales pipeline board for OmniGrow with built-in AI sales agents. Leads move from **New** to **Researched**, **Contacted**, **Replied**, **Demo booked** and **Won** (or **Lost**). Each lead has four agents:

- **Research & score**: scores how well the lead fits OmniGrow (1 to 5), names their main problem, the best OmniGrow module for them and a hook for the first message.
- **Write outreach**: drafts an email, a WhatsApp message and a LinkedIn note.
- **Write follow-up**: drafts the day 3, 7 or 14 follow-up.
- **Handle a reply**: you paste their reply. The agent sorts it (Interested, Question, Not now or Not interested) and drafts your answer.

The agents only write drafts. You copy each one and send it yourself, then press **I sent the message**. The board then shows when each follow-up is due. **Weekly report** gives you the numbers and 3 suggested actions.

The app is password-protected, and the AI key stays on the server.

## GTM engine (GitHub Pages version)

The live page has a **GTM engine** panel with 8 agents:

| Agent | What it does | Uses web search |
| --- | --- | --- |
| Scout | Finds new businesses for the chosen segment and city. Free by default from OpenStreetMap (no key), or by web search on Claude | No (OpenStreetMap) / Yes (web) |
| Researcher | Scores fit 1-5, names the main pain, best module and hook | Yes, up to 3 searches |
| Writer | Drafts email, WhatsApp and LinkedIn messages for leads scored 4-5 | No |
| Editor | Cuts AI-sounding phrases and extra words | No |
| Scorer | Grades each draft out of 100 | No |
| Content agent | Drafts a LinkedIn post for the segment | No |
| AI search checker | Checks which tools are recommended for "best CRM for <segment> in <city>" and whether OmniGrow is named | Yes |
| Follow-up agent | Drafts the day 3, 7 and 14 follow-ups that are due | No |

**Run all** runs Scout → Researcher → Writer → Editor → Scorer → Follow-up. Every draft lands in **Needs approval**. You approve, edit or reject it, copy it, send it yourself, then press **I sent it**. The agents run while the page is open. There's no background schedule without a server.

Web search must be allowed for your organization in the Claude Console (Settings → Privacy, or ask your admin). It costs $10 per 1,000 searches plus tokens.

## Option A: run it straight from GitHub (GitHub Pages)

The `docs/` folder is a version that runs on GitHub Pages with no server:

- Open **https://veenakvm.github.io/omnigrow-sales-pipeline/**.
- Press **Settings** and pick an AI provider:
  - **Google Gemini (free):** get a key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey) with just a Google account. Free daily limits apply, and Google may use free-tier prompts (including lead details) to improve its products. Most free Gemini models don't include Google Search, so keep Scout on **OpenStreetMap (free)**. The AI search checker still needs search, so it may not work on free Gemini; the other seven agents do.
  - **About OpenStreetMap leads:** free and needs no key, but coverage of small Indian businesses is patchy (fewer insurance and loan agents), phone and email are often missing, and "signals" are simple checks like "no website listed" rather than real buying signals.
  - **Claude (paid):** key from [platform.claude.com](https://platform.claude.com) → API keys. Best quality, and Scout and the AI search checker can search the web.
- On the empty board, press **Load the 10 starter leads**.

Good to know:

- Your API key and your leads are saved **only in your browser**. They are never put in GitHub. Use **Settings → Download backup** now and then, and **Restore backup** to move to another computer or browser.
- Anyone can open the page, but it does nothing without a key, and they can't see your leads.
- Every push to `main` updates the page within a minute or two.

To turn Pages on or off: repo **Settings → Pages → Branch: `main`, folder `/docs`**.

## Option B: put it online with a shared database (Vercel, about 15 minutes)

Use this version if you want the same leads on every device, or a team using one board.

You need three free accounts: GitHub (you have it), [Vercel](https://vercel.com) and the [Claude Console](https://platform.claude.com) for the API key.

1. **Get a Claude API key.** In the [Claude Console](https://platform.claude.com), open **API keys** and create a key. Copy it somewhere safe. Usage is paid per use, so add a small amount of credit and set a monthly limit under **Billing**.
2. **Import this repo into Vercel.** On [vercel.com/new](https://vercel.com/new), sign in with GitHub, pick `omnigrow-sales-pipeline` and press **Import**. Keep **Framework Preset** as **Other**. Don't deploy yet.
3. **Add the settings.** Under **Environment Variables** on the same screen, add:
   - `ANTHROPIC_API_KEY`: the key from step 1.
   - `APP_PASSWORD`: a password you'll use to open the app. Make it long.
   - Optional: `CLAUDE_MODEL`. The default is `claude-opus-5-5`, which gives the best quality. Set it to `claude-haiku-5-5` for much lower cost.
4. **Press Deploy.** Wait for it to finish.
5. **Add the database.** In your Vercel project, open **Storage**, choose **Upstash for Redis** from the Marketplace, pick the free plan and connect it to this project. Vercel adds the database settings for you.
6. **Redeploy.** Open **Deployments**, then the **...** menu on the latest one, then **Redeploy**. The app needs this to pick up the database.
7. **Open your app.** Use the link Vercel shows, which looks like `omnigrow-sales-pipeline.vercel.app`. Enter your password. On the empty board, press **Load the 10 starter leads** to add the Bengaluru skin clinics from the first test run.

After this, every push to the `main` branch on GitHub goes live by itself.

## Change the sales brief

Every agent reads the **Sales brief** (button at the top). Add your pricing, demo booking link and sender name there. The agents won't mention prices until you do.

## Costs

- Vercel Hobby and Upstash Redis free plans are enough for one person.
- Each agent click is one Claude API call, usually a few thousand tokens. It runs with `low` effort to keep it cheap. Switch `CLAUDE_MODEL` to `claude-haiku-5-5` to lower costs further.
- On Claude Opus 5.5 the app turns on Anthropic's server-side fallback. If the model declines a request, another model answers instead.

## What's inside

| Path | What it does |
| --- | --- |
| `index.html` | The board, lead panel, forms and report |
| `api/leads.js` | List, add, update and delete leads |
| `api/brief.js` | Read and save the sales brief |
| `api/agent.js` | Runs the four agents and the report on the Claude API |
| `api/seed.js` | Loads the starter leads into an empty pipeline |
| `api/_lib/common.js` | Password check, database connection, default brief |
| `data/seed-leads.js` | The 10 starter leads (Bengaluru skin clinics) |

## Run it on your computer (optional)

```bash
npm install
npm i -g vercel
cp .env.example .env.local   # fill in the values
vercel dev
```
