# ZenithTask — AI-Infused Flow State Planner

ZenithTask is a premium, glassmorphism-themed productivity planner designed to align tasks with cognitive energy levels, play synthesized ambient sound environments, and optimize focus timelines.

![SaaS MVP Preview](https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&h=600&q=80)

## 🌟 Key Features

- **🧠 Cognitive Load Task Board**: Organize tasks into distinct columns based on your mental energy: *Deep Focus* (High energy), *Routine Tasks* (Medium energy), and *Quick Wins* (Low energy).
- **⏳ Dynamic Focus Room**: Custom Pomodoro timer supporting variable focus durations (15m, 25m, 45m, and 60m blocks) complete with a breathing-pulse visualizer.
- **🎵 Native Ambient Sound Synthesizer**: Immersive focus audio generated completely in-browser via the **Web Audio API** (no external MP3 downloads required):
  - *Summer Rain*: Relaxing white noise rain filter.
  - *Cafe Chatter*: Muffled band-pass room hums and random cup/dish clinks.
  - *Synthwave Lofi*: Triangle-wave minor chord arpeggios.
  - *Campfire Crackle*: Cozy low-frequency crackle sparks.
  - *Binaural Beats*: 150Hz left / 154Hz right theta focus waves.
- **🤖 AI Schedule Priority Engine (Simulated)**: Analyzes your task list and fatigue status to automatically generate an optimized chronologically ordered focus timeline.
- **📊 Interactive Analytics**: Monitors focused duration, completed blocks, and deep-focus ratios, displaying results via an animated SVG weekly output chart.
- **📱 Mobile & Touch First**: Responsive switcher tabs and tap-to-swap energy controls optimized for mobile touch screens.

## 🛠️ Technology Stack

- **Frontend**: Pure Semantic HTML5 & Vanilla ES6 JavaScript (No frameworks required).
- **Styling**: Vanilla CSS3 custom variables, CSS grids/flexbox, backdrop filter blur, and custom keyframe animations.
- **Audio Logic**: Web Audio API (oscillators, biquad filters, gain nodes, and channel merger routing).
- **Persistence**: HTML5 local storage synchronization.

## 🚀 Running Locally

To run the application locally, you can serve the directory using Python's static server or any HTTP server:

```bash
# Serve the app
python3 -m http.server 8080 --directory zenith-task
```

Once running, navigate to:
👉 **`http://localhost:8080`**

## 📂 Project Structure

- `index.html` — Semantic markup skeleton, layouts, and SVG icon sets.
- `index.css` — Styling variables, glassmorphic layout properties, and media queries.
- `app.js` — Core state engine, local persistence, audio synthesizers, and scheduling algorithms.
- `DEPLOY.md` — QA release verification checklist and troubleshooting guide.

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
