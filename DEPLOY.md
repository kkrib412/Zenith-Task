# Deployment and Release Playbook: ZenithTask

This playbook details the step-by-step procedures for launching, validating, and rolling back the **ZenithTask** SaaS MVP in a production-minded environment.

## 1. Release Verification Steps

Before declaring the version ready for release, run the following automated and structural checks:

1. **Verify Asset Presence**: Ensure all three core files exist in the target directory:
   - `index.html` (Markup)
   - `index.css` (Design System & Styles)
   - `app.js` (State & Audio Logic)
2. **Perform JS Syntax Auditing**:
   ```bash
   node -c app.js
   ```
   *Expectation: Exit code 0, no compilation errors.*

## 2. Launching the Local Server

Run the static web server in the background:
```bash
python3 -m http.server 8080 --directory /path/to/zenith-task
```
Navigate to `http://localhost:8080` to access the application.

## 3. Manual QA Sanity Checklist

Perform these manual checks to guarantee a successful user experience:

- [ ] **Navigation Menu**: Click through the Planner, Focus Room, AI Priority, and Analytics tabs to verify views transition smoothly.
- [ ] **Task Creation**: Click "New Task", fill in the form with a title/energy, and click "Add to Board". Verify the card appears in the correct column with the matching color accent.
- [ ] **Drag and Drop**: Drag a task card from *Deep Focus* to *Quick Wins*. Verify the column counts update immediately.
- [ ] **Active Task Selection**: Click the Play/Focus button on any task card. Verify you are redirected to the Focus Space and the task name is displayed as the active task.
- [ ] **Audio Synthesis**: In the Focus Space, click the play icon for *Summer Rain*. Adjust the volume slider. Verify that white noise/rain audio is synthesized in your speakers. Repeat for *Cafe Chatter* and *Synthwave Lofi*.
- [ ] **Pomodoro Timer**: Click the Play button in the circular timer. Verify the ring pulse animation starts, the countdown timer ticks down every second, and the SVG circular border progresses.
- [ ] **AI priority Scheduler**: Under AI Priority, type "I feel tired and busy" and click "Optimize Timeline". Verify that the schedule list displays low-energy/routine tasks first to combat fatigue.

## 4. Observability & Debugging

Because ZenithTask is a client-side application, use the browser's developer console (F12) for diagnostics:

- **State Inspector**:
  To check the currently saved state in the browser storage, run this in the console:
  ```javascript
  JSON.parse(localStorage.getItem('zenith_tasks'));
  ```
- **Web Audio Debugging**:
  If audio does not play, check the browser console for `AudioContext was not allowed to start` warning. Ensure you click or interact with the page before toggling sounds (browser security policy requires user gesture).

## 5. Rollback Procedure

In the event of a critical failure (e.g., audio loop crash or drag-and-drop blockage):

1. **Static Reversion**:
   Revert the files to the last known stable git commit:
   ```bash
   git checkout HEAD -- index.html index.css app.js
   ```
2. **Clear Corrupted State**:
   If a corrupted task object is stored in the user's browser, run this in the browser console to reset the app state:
   ```javascript
   localStorage.clear();
   window.location.reload();
   ```
