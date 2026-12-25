# Debate sparring

Timed debate practice against an AI opponent, with an AI judge.

## Run it
1. Install Node.js 18 or newer.
2. Get an API key from the Claude Console. API use is billed separately from a Claude app plan.
3. In this folder:
   - macOS/Linux: `ANTHROPIC_API_KEY=your-key npm start`
   - Windows PowerShell: `$env:ANTHROPIC_API_KEY="your-key"; npm start`
4. Open http://localhost:3000

No packages to install. Fonts load from Google Fonts. The mic uses the browser's speech recognition (best in Chrome).

## Structure
    server.js           static files + /api/ask (keeps the key off the page)
    public/index.html
    public/css/styles.css
    public/js/motions.js  topic list
    public/js/state.js    shared state
    public/js/ui.js       DOM and timer helpers
    public/js/bot.js      opponent
    public/js/speech.js   typing and mic input
    public/js/debate.js   veto, sides, rounds
    public/js/judge.js    scoring
    public/js/review.js   highlighted transcript
    public/js/main.js     start

The server only listens on your own computer. Add sign-in and rate limits before putting it online.
