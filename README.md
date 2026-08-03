# 🥑 AvoFuel — Calorie Tracker

A bold, playful calorie & meal tracker with an **avocado everywhere**, light green +
beige palette, and chunky borders. Snap a photo of every meal, search a built-in food
database, and watch your daily ring and monthly calendar fill up.

## Run it

Just open `index.html` in any browser. That's it — no build step, no server.

> Some browsers block `file://` for camera access. If photo capture doesn't work,
> serve the folder locally:
>
> ```bash
> cd calorie-tracker
> python -m http.server 8080
> # then open http://localhost:8080
> ```

## Features

- 📸 **Snap a photo** of every meal (mobile camera or upload)
- 🧠 **Optional** AI food recognition via Claude — paste your Anthropic API key in
  Settings and the photo gets analyzed and added to your log automatically
- 🔍 **Search** a built-in 80+ food database (avocado, banana, oats, sushi, …)
- 🎯 **Daily calorie + macro ring** with auto-calculated BMR/TDEE
- 📅 **Monthly calendar** with color-coded days, totals, best-day, daily averages —
  click any day to see the meal detail
- 📒 **7/30/all-time log** with thumbnail strips
- 📊 **30-day bar chart** of calories with goal line
- 🥑 Avocado **everywhere**: floating background emojis, toast messages, badges
- 💾 All data lives in your browser (localStorage); export/import JSON

## AI recognition (optional)

By default the app works **without** any API key — you search and log foods manually.
If you paste an `sk-ant-...` key in Settings → AI, the "analyze with claude" button
will send the photo to Claude (Sonnet 5 / Opus 5 / Haiku 4.5) and auto-fill the food
list with estimated portions. Your key never leaves your browser except to call the
Anthropic API directly.
