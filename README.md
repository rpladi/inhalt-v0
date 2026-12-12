# Inhalt: studio agent prototype

Inhalt is an AI studio agent for small video production houses. It keeps a studio's record from the messages the studio already sends: client briefs by email, approvals in WhatsApp groups, voice notes and bill photos. It asks the owner with one tap when it isn't sure, and anything that touches a client or money waits for approval.

This branch (`inhalt`) rebuilds the FrameWorks Studio prototype around that agent. It has no backend and no real integrations: the messages are scripted, and the agent's reading of each one is written out in `src/lib/agent.ts`. Data lives in the browser (`localStorage`, key `inhalt-v1`).

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # seed, financial and agent tests
npm run build
```

## Screens

- `/home`: the studio briefing. Needs you, Waiting for your OK, What Inhalt did, What it noticed, What it knows.
- `/clients` and `/clients/[slug]`: overview, work, money, messages, and the month-end statement.
- `/work`: every video by stage, from Brief received to Live, with blockers, sources and corrections.
- `/activity`: what Inhalt did, why, and the message it read.
- `/brain`: everything Inhalt remembers. You can correct it or make it forget.
- `/money`: fees, spend and what's left per job, bills still to sort, and statements.
- `/settings`: sources (simulated), autonomy, notifications, studio and team.

## Demo script

The demo date is pinned to 11 Dec 2026. Open the Inhalt pill at the bottom right, choose **Demo inbox**, and send the ten scripted messages in order:

1. Ananya's January brief by email. Inhalt sets up the campaign and asks whether "Republic Day week" means 23 Jan or 26 Jan.
2. "Video 2 approved" in the Urban Plant group. The video moves to Delivered automatically.
3. Neha says video 4's first cut is ready. The video moves to Review.
4. Your voice note about an ₹8,000 Airbnb. Inhalt listens, then logs it to Urban Plant.
5. A Lightbox bill photo that names no client. Inhalt asks: Brew & Co., Urban Plant, or split it.
6. Ananya asks to move video 5 to 23 Dec. This waits for your OK because it changes a client date.
7. A bank SMS: ₹1,20,000 from Urban Plant. Inhalt matches it to the January advance (50% of ₹2,40,000).
8. Ishaan (Brew & Co.) asks for a longer latte art shot. The hero film gets a revision and a blocker.
9. A Hinglish voice note: ₹7,500 to Sana for Nimbus motion graphics. Logged to Nimbus.
10. Priya (Nimbus) asks for a "quick" extra Instagram cut. Inhalt flags it as outside the contract and asks whether to quote ₹15,000, do it free, or decline.

Then open Urban Plant, then Statement, and choose **Prepare statement**. Review the statement and approve sharing it. Nothing is emailed. To see the error state, choose **Simulate a disconnect** in Settings. Use **Reset demo** to play the story again.

The mascot, Clapper (`src/components/mascot.tsx`), shows Inhalt's real state: idle, thinking, listening, working, success, needs attention and error.
