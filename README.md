# 🛡️ ScamShield

**An AI-powered scam checker that tells you if a message is risky, why it is risky, and what to do next.**

🔗 **Live demo:** https://scamshield-od4o.onrender.com/
(Hosted on a free plan, so the first load can take up to a minute while the server wakes up.)

## The Problem
Phishing messages, fake bank alerts, fake offers and social-engineering tricks reach people every day by SMS, email and chat. Most people cannot tell what is fake in the moment, and warnings that only say "this is a scam" do not teach anyone what to look for.

## The Solution
Paste any suspicious message, email or link into ScamShield and click **Check**. You get:
- 🚦 A clear **risk level**: Low, Medium or High
- 🔍 **Plain-language red flags** explaining why it looks risky
- ✅ **Step-by-step safe actions** to take right now
- ⚡ **Instant quick checks** for common scam signals

## Key Features
- **AI analysis with Gemini**: reads the message in context and explains its reasoning in simple words
- **Built-in quick checks** for four signals: urgency and pressure, OTP or password requests, shortened links, and suspicious domains (lookalike names, risky endings such as .xyz, raw IP links, plain http)
- **AI plus rules together**: the quick-check results are passed to the AI as extra evidence, so explanations are grounded in visible signals
- **Safe by design**: detected links are shown as plain text and cannot be clicked
- **Prompt-injection protection**: submitted text is cleaned, length-limited and treated as untrusted data, so a scam message cannot give the AI instructions
- **Server-side API key**: the Gemini key is never sent to the browser
- **Rate limiting** to prevent abuse
- **India-relevant examples**: fake KYC update and UPI refund scams

## Real-World Applications
- Everyday users and families checking a message before they tap or reply
- Helping less tech-savvy people, such as older relatives, understand online risks
- Digital-literacy and cyber-safety awareness programmes in schools and colleges
- A starting point for banks, telecoms or messaging apps to add a "check this message" feature

## Tech Stack
- **Frontend:** React, Vite, Tailwind CSS
- **Backend:** Node.js, Express (TypeScript)
- **AI:** Google Gemini API (via the Google Gen AI SDK)
- **Built with:** Google AI Studio
- **Hosting:** Render

## Run Locally
1. Clone the repository
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env` and add your Gemini API key as `GEMINI_API_KEY`
4. Start the app: `npm run dev`

## Limitations and Future Work
- ScamShield gives guidance, not a guarantee. When unsure, contact the organisation using its official app or website.
- Planned improvements: Hindi and Bengali explanations, screenshot scanning, and a "share warning" button for family groups.

## Author
Built by Saheli for PromptWars 2026 (PromptWars x Sphoorthy Engineering College).
