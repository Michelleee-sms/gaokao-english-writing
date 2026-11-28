# 北京高考英语作文评分系统 / Beijing Gaokao English Writing Assessment

A static, client-side web app that helps teachers and students assess Beijing Gaokao English essays (满分 20 分). Built with plain HTML, CSS, and JavaScript — no backend, no build tools. All data is stored in the browser via `localStorage`.

## Features / 功能

- **Two modes / 双模式**
  - **Test Mode / 测试模式** — Standard Gaokao scoring: Content (8) + Language (8) + Structure (4).
  - **Practice Mode / 练习模式** — Teacher-defined custom criteria that sum to 20 (e.g. Content / Language / Structure / Handwriting), with optional handwriting photo upload.
- **Rule-based grammar checking / 语法检查** — verb patterns, agreement, tense/voice, articles, non-finite verbs, Chinglish, plus advanced-pattern detection (relative clauses, inversion, emphasis, with-compound, etc.).
- **Optional Kimi AI grading / 可选 Kimi AI 评分** — connect a Moonshot model for more accurate scores and grammar corrections; falls back to the rule-based grader when not configured or if the request fails.
- **Example-based calibration / 范文学习** — upload scored model essays; the scorer compares submissions against similar examples.
- **Cross-device portability / 跨设备** — export/import all data as a JSON file.

## Optional: Enable Kimi AI grading / 启用 Kimi AI 评分

The app grades with built-in rules by default. For higher accuracy you can route grading through a Moonshot (Kimi) model. The API key is kept **only** as a server-side secret in a Cloudflare Worker — it never appears in the public client code.

1. **Get a key** — create an API key on the Moonshot open platform.
2. **Deploy the proxy** — deploy [`proxy/worker.js`](proxy/worker.js) as a Cloudflare Worker (free tier is enough).
   - With the Wrangler CLI: `npx wrangler deploy proxy/worker.js --name gaokao-grader --compatibility-date 2024-11-01`
   - Or paste the file into a new Worker in the Cloudflare dashboard.
3. **Set the secret** — in the Worker's **Settings → Variables**, add `MOONSHOT_API_KEY` as a **Secret** (or run `npx wrangler secret put MOONSHOT_API_KEY`).
4. **Connect the app** — open the teacher dashboard → **AI 设置 / AI Settings**, paste the Worker's public URL (e.g. `https://gaokao-grader.<you>.workers.dev`), and save.
5. Leave the field empty to use rule-based grading. If the AI request fails or times out, the app automatically falls back to the rule-based grader.

The proxy accepts a POST with the essay and rubric, returns normalized JSON scores/corrections, and handles CORS. The default model is `moonshot-v1-8k` (change it in `proxy/worker.js`).

## Usage / 使用

Open `index.html` in any modern browser, or visit the live site (GitHub Pages).

1. Select a mode, then log in as **Teacher** or **Student**.
2. Teachers create tasks (prompt, word-count range, scoring criteria).
3. Students write and submit; the app auto-scores and gives feedback.
4. Use **导出 / 导入** in the teacher dashboard to move data between devices.

## Tech / 技术栈

Pure HTML + CSS + vanilla JavaScript. Zero dependencies.

## License

Educational prototype. Use freely.
