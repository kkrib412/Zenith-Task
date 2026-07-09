// ZenithTask Application Logic

// ----------------------------------------------------
// State Management & Local Storage
// ----------------------------------------------------
let state = {
  tasks: [],
  activeTaskId: null,
  completedPomodoros: 0,
  totalFocusedMinutes: 0,
  weeklyStats: {
    Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0
  },
  // Timer State
  timerInterval: null,
  timerTimeLeft: 25 * 60,
  timerTotalTime: 25 * 60,
  timerIsRunning: false,
  timerState: 'focus', // 'focus' or 'break'
  // Sound environment state
  audioCtx: null,
  synthTracks: {
    rain: { playing: false, node: null, gainNode: null, volume: 0.5 },
    cafe: { playing: false, node: null, gainNode: null, volume: 0.5 },
    synth: { playing: false, node: null, gainNode: null, volume: 0.5 },
    campfire: { playing: false, node: null, gainNode: null, volume: 0.5 },
    binaural: { playing: false, node: null, gainNode: null, volume: 0.5 }
  }
};

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
  loadData();
  setupNavigation();
  setupDragAndDrop();
  setupTaskModal();
  setupTimer();
  setupAIEngine();
  renderTasks();
  updateAnalytics();
  
  // Create some demo tasks if empty
  if (state.tasks.length === 0) {
    state.tasks = [
      { id: 'demo-1', title: 'Draft marketing copy', desc: 'Write copy for landing page', energy: 'high', pomodoros: 2, completed: 0 },
      { id: 'demo-2', title: 'Review PR & Code Audit', desc: 'Check compliance checklist', energy: 'medium', pomodoros: 1, completed: 0 },
      { id: 'demo-3', title: 'Clear Inbox & Admin Work', desc: 'Process backlog emails', energy: 'low', pomodoros: 1, completed: 0 }
    ];
    saveData();
    renderTasks();
  }
});

// Load state from localStorage
function loadData() {
  const savedTasks = localStorage.getItem('zenith_tasks');
  const savedFocusedMinutes = localStorage.getItem('zenith_focused_minutes');
  const savedBlocks = localStorage.getItem('zenith_blocks');
  const savedWeekly = localStorage.getItem('zenith_weekly_stats');
  
  if (savedTasks) state.tasks = JSON.parse(savedTasks);
  if (savedFocusedMinutes) state.totalFocusedMinutes = parseInt(savedFocusedMinutes, 10);
  if (savedBlocks) state.completedPomodoros = parseInt(savedBlocks, 10);
  if (savedWeekly) state.weeklyStats = JSON.parse(savedWeekly);
}

// Save state to localStorage
function saveData() {
  localStorage.setItem('zenith_tasks', JSON.stringify(state.tasks));
  localStorage.setItem('zenith_focused_minutes', state.totalFocusedMinutes);
  localStorage.setItem('zenith_blocks', state.completedPomodoros);
  localStorage.setItem('zenith_weekly_stats', JSON.stringify(state.weeklyStats));
}

// ----------------------------------------------------
// Navigation
// ----------------------------------------------------
function setupNavigation() {
  const navBtns = document.querySelectorAll('.nav-btn');
  const sections = document.querySelectorAll('.view-section');

  navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Toggle nav buttons
      navBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Toggle views
      const targetView = btn.getAttribute('data-view');
      sections.forEach(sec => {
        if (sec.id === targetView) {
          sec.classList.add('active');
        } else {
          sec.classList.remove('active');
        }
      });
      
      // Update charts if viewing analytics
      if (targetView === 'analytics-view') {
        updateAnalytics();
      }
    });
  });

  // Mobile board column tabs switching setup
  const mobileTabBtns = document.querySelectorAll('.mobile-tab-btn');
  const wrapper = document.getElementById('task-columns-wrapper');

  mobileTabBtns.forEach(tab => {
    tab.addEventListener('click', () => {
      mobileTabBtns.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const col = tab.getAttribute('data-col');
      if (wrapper) {
        wrapper.className = `task-columns show-${col}`;
      }
    });
  });
}

// ----------------------------------------------------
// Task Board & Drag and Drop Mechanics
// ----------------------------------------------------
function renderTasks() {
  const columns = {
    high: document.getElementById('list-high'),
    medium: document.getElementById('list-medium'),
    low: document.getElementById('list-low')
  };

  // Clear existing items
  Object.values(columns).forEach(col => col.innerHTML = '');

  // Reset counts
  let counts = { high: 0, medium: 0, low: 0 };

  state.tasks.forEach(task => {
    counts[task.energy]++;
    
    const taskCard = document.createElement('div');
    taskCard.className = `task-card ${task.energy}-energy`;
    taskCard.setAttribute('draggable', 'true');
    taskCard.setAttribute('id', task.id);
    
    // Set up dragging classes
    taskCard.addEventListener('dragstart', () => {
      taskCard.classList.add('dragging');
    });
    
    taskCard.addEventListener('dragend', () => {
      taskCard.classList.remove('dragging');
    });

    // Check if active task
    const isActive = state.activeTaskId === task.id;
    const activeBadge = isActive ? `<span class="logo-badge" style="background:var(--color-primary-glow); font-size: 0.6rem;">Active</span>` : '';

    taskCard.innerHTML = `
      <div class="task-header">
        <span class="task-title">${task.title}</span>
        ${activeBadge}
      </div>
      <p style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 0.5rem; line-height: 1.3;">${task.desc || 'No description'}</p>
      <div class="task-meta">
        <span style="display: flex; align-items: center; gap: 4px;">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
          </svg>
          ${task.completed}/${task.pomodoros} Blocks
        </span>
        <div class="task-actions">
          <button class="task-action-btn cycle-btn" title="Move task category (Touch-Friendly)" onclick="cycleTaskEnergy('${task.id}')">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
            </svg>
          </button>
          <button class="task-action-btn focus-btn" title="Focus on this task" onclick="activateTask('${task.id}')">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polygon points="5 3 19 12 5 21 5 3"/>
            </svg>
          </button>
          <button class="task-action-btn delete-btn" title="Delete task" onclick="deleteTask('${task.id}')">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
            </svg>
          </button>
        </div>
      </div>
    `;

    columns[task.energy].appendChild(taskCard);
  });

  // Update counts in DOM
  document.getElementById('count-high').textContent = counts.high;
  document.getElementById('count-medium').textContent = counts.medium;
  document.getElementById('count-low').textContent = counts.low;
}

function setupDragAndDrop() {
  const lists = document.querySelectorAll('.task-list');
  
  lists.forEach(list => {
    list.addEventListener('dragover', e => {
      e.preventDefault();
      const draggingCard = document.querySelector('.dragging');
      list.appendChild(draggingCard);
    });

    list.addEventListener('drop', e => {
      e.preventDefault();
      const draggingCard = document.querySelector('.dragging');
      const taskId = draggingCard.getAttribute('id');
      const targetColumn = list.parentElement.getAttribute('data-energy');

      // Update state
      const task = state.tasks.find(t => t.id === taskId);
      if (task && task.energy !== targetColumn) {
        task.energy = targetColumn;
        saveData();
        renderTasks();
      }
    });
  });
}

function activateTask(taskId) {
  state.activeTaskId = taskId;
  const task = state.tasks.find(t => t.id === taskId);
  
  // Update Focus Room indicator
  const titleDisplay = document.getElementById('active-focus-task-title');
  if (task) {
    titleDisplay.textContent = task.title;
    titleDisplay.className = `active-focus-task-title`;
  }
  
  saveData();
  renderTasks();
  
  // Transition to Focus room automatically
  document.querySelector('[data-view="focus-view"]').click();
}

function deleteTask(taskId) {
  state.tasks = state.tasks.filter(t => t.id !== taskId);
  if (state.activeTaskId === taskId) {
    state.activeTaskId = null;
    document.getElementById('active-focus-task-title').textContent = 'No task selected';
  }
  saveData();
  renderTasks();
}

function cycleTaskEnergy(taskId) {
  const task = state.tasks.find(t => t.id === taskId);
  if (task) {
    const sequence = { high: 'medium', medium: 'low', low: 'high' };
    task.energy = sequence[task.energy];
    saveData();
    renderTasks();
  }
}

// ----------------------------------------------------
// Task Modal Window
// ----------------------------------------------------
function setupTaskModal() {
  const modal = document.getElementById('task-modal');
  const trigger = document.getElementById('add-task-trigger');
  const closeBtn = document.getElementById('modal-close-btn');

  trigger.addEventListener('click', () => modal.classList.add('active'));
  closeBtn.addEventListener('click', () => modal.classList.remove('active'));
  
  // Close on background click
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('active');
  });
}

function handleTaskSubmit(event) {
  event.preventDefault();
  
  const titleInput = document.getElementById('task-title');
  const descInput = document.getElementById('task-desc');
  const energySelect = document.getElementById('task-energy');
  const durationSelect = document.getElementById('task-duration');

  const newTask = {
    id: 'task_' + Date.now(),
    title: titleInput.value,
    desc: descInput.value,
    energy: energySelect.value,
    pomodoros: parseInt(durationSelect.value, 10),
    completed: 0
  };

  state.tasks.push(newTask);
  saveData();
  renderTasks();
  
  // Reset and close
  event.target.reset();
  document.getElementById('task-modal').classList.remove('active');
}

// ----------------------------------------------------
// Focus Room Timer Logic
// ----------------------------------------------------
function setupTimer() {
  const toggleBtn = document.getElementById('timer-toggle-btn');
  const resetBtn = document.getElementById('timer-reset-btn');
  const durationSelect = document.getElementById('focus-duration-select');
  
  toggleBtn.addEventListener('click', toggleTimer);
  resetBtn.addEventListener('click', resetTimer);
  
  if (durationSelect) {
    durationSelect.addEventListener('change', () => {
      if (!state.timerIsRunning && state.timerState === 'focus') {
        const val = parseInt(durationSelect.value, 10);
        state.timerTimeLeft = val * 60;
        state.timerTotalTime = val * 60;
        updateTimerDisplay();
      }
    });
  }
  
  updateTimerDisplay();
}

function toggleTimer() {
  if (state.timerIsRunning) {
    pauseTimer();
  } else {
    startTimer();
  }
}

function startTimer() {
  // Resume Web Audio context if suspended
  initAudio();
  if (state.audioCtx && state.audioCtx.state === 'suspended') {
    state.audioCtx.resume();
  }

  state.timerIsRunning = true;
  document.querySelector('.focus-main-panel').classList.add('focus-active');
  
  document.getElementById('play-icon').style.display = 'none';
  document.getElementById('pause-icon').style.display = 'block';

  state.timerInterval = setInterval(() => {
    state.timerTimeLeft--;
    updateTimerDisplay();

    if (state.timerTimeLeft <= 0) {
      handleTimerCompletion();
    }
  }, 1000);
}

function pauseTimer() {
  state.timerIsRunning = false;
  document.querySelector('.focus-main-panel').classList.remove('focus-active');
  document.getElementById('play-icon').style.display = 'block';
  document.getElementById('pause-icon').style.display = 'none';
  clearInterval(state.timerInterval);
}

function resetTimer() {
  pauseTimer();
  state.timerState = 'focus';
  const durationSelect = document.getElementById('focus-duration-select');
  const val = durationSelect ? parseInt(durationSelect.value, 10) : 25;
  state.timerTimeLeft = val * 60;
  state.timerTotalTime = val * 60;
  document.getElementById('timer-state-label').textContent = 'Focus Block';
  updateTimerDisplay();
}

function updateTimerDisplay() {
  const minutes = Math.floor(state.timerTimeLeft / 60);
  const seconds = state.timerTimeLeft % 60;
  
  document.getElementById('timer-time-display').textContent = 
    `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  
  // Progress Ring offset logic
  const circleProgress = document.getElementById('timer-circle-progress');
  const perimeter = 2 * Math.PI * 130; // 816.8
  const offset = perimeter * (1 - state.timerTimeLeft / state.timerTotalTime);
  circleProgress.style.strokeDashoffset = offset;
}

function handleTimerCompletion() {
  pauseTimer();
  
  // Play simulated buzzer tone
  playCompletionBeep();

  if (state.timerState === 'focus') {
    // 1. Increment general metrics
    state.completedPomodoros++;
    
    const durationSelect = document.getElementById('focus-duration-select');
    const val = durationSelect ? parseInt(durationSelect.value, 10) : 25;
    state.totalFocusedMinutes += val;
    
    // 2. Increment active task metrics
    if (state.activeTaskId) {
      const activeTask = state.tasks.find(t => t.id === state.activeTaskId);
      if (activeTask) {
        activeTask.completed++;
      }
    }
    
    // 3. Increment weekday analytics
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const currentDay = days[new Date().getDay()];
    state.weeklyStats[currentDay] = (state.weeklyStats[currentDay] || 0) + 1;
    
    saveData();
    renderTasks();
    updateAnalytics();
    
    // Switch to short break
    state.timerState = 'break';
    state.timerTimeLeft = 5 * 60;
    state.timerTotalTime = 5 * 60;
    document.getElementById('timer-state-label').textContent = 'Short Break';
    alert('Congratulations! Focus block complete. Time for a short break.');
  } else {
    // Switch to focus block
    state.timerState = 'focus';
    const durationSelect = document.getElementById('focus-duration-select');
    const val = durationSelect ? parseInt(durationSelect.value, 10) : 25;
    state.timerTimeLeft = val * 60;
    state.timerTotalTime = val * 60;
    document.getElementById('timer-state-label').textContent = 'Focus Block';
    alert('Break over! Let\'s lock back in.');
  }
  
  updateTimerDisplay();
  startTimer();
}

// Play notification sound via Web Audio API
function playCompletionBeep() {
  initAudio();
  if (!state.audioCtx) return;
  
  const osc = state.audioCtx.createOscillator();
  const gain = state.audioCtx.createGain();
  
  osc.connect(gain);
  gain.connect(state.audioCtx.destination);
  
  osc.type = 'sine';
  osc.frequency.setValueAtTime(523.25, state.audioCtx.currentTime); // C5
  osc.frequency.setValueAtTime(659.25, state.audioCtx.currentTime + 0.15); // E5
  osc.frequency.setValueAtTime(783.99, state.audioCtx.currentTime + 0.3); // G5
  osc.frequency.setValueAtTime(1046.50, state.audioCtx.currentTime + 0.45); // C6
  
  gain.gain.setValueAtTime(0, state.audioCtx.currentTime);
  gain.gain.linearRampToValueAtTime(0.2, state.audioCtx.currentTime + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.001, state.audioCtx.currentTime + 0.8);
  
  osc.start(state.audioCtx.currentTime);
  osc.stop(state.audioCtx.currentTime + 0.8);
}

// ----------------------------------------------------
// Ambient Sound Synthesizer (Web Audio API)
// ----------------------------------------------------
function initAudio() {
  if (!state.audioCtx) {
    state.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
}

function toggleAmbient(trackName) {
  initAudio();
  const track = state.synthTracks[trackName];
  const element = document.getElementById(`track-${trackName}`);

  if (track.playing) {
    // Stop playing
    stopSynthesizer(trackName);
    element.classList.remove('playing');
  } else {
    // Start playing
    startSynthesizer(trackName);
    element.classList.add('playing');
  }
}

function startSynthesizer(trackName) {
  const track = state.synthTracks[trackName];
  if (track.playing) return;
  
  track.playing = true;
  track.gainNode = state.audioCtx.createGain();
  track.gainNode.gain.setValueAtTime(track.volume, state.audioCtx.currentTime);
  track.gainNode.connect(state.audioCtx.destination);

  if (trackName === 'rain') {
    // Rain Synth: Lowpass-filtered White Noise + slow LFO gain modulation
    const noiseBuffer = createNoiseBuffer();
    const sourceNode = state.audioCtx.createBufferSource();
    sourceNode.buffer = noiseBuffer;
    sourceNode.loop = true;

    const filter = state.audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(450, state.audioCtx.currentTime);
    
    // Connect nodes
    sourceNode.connect(filter);
    filter.connect(track.gainNode);
    sourceNode.start(0);
    track.node = sourceNode;
    
  } else if (trackName === 'cafe') {
    // Cafe Synth: Combined humming noise + irregular micro-oscillator "clicks"
    const noiseBuffer = createNoiseBuffer();
    const noiseSource = state.audioCtx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    // Filter to simulate wall/muffled hums
    const humFilter = state.audioCtx.createBiquadFilter();
    humFilter.type = 'bandpass';
    humFilter.frequency.setValueAtTime(250, state.audioCtx.currentTime);
    humFilter.Q.setValueAtTime(1.0, state.audioCtx.currentTime);

    noiseSource.connect(humFilter);
    humFilter.connect(track.gainNode);
    noiseSource.start(0);

    // Random plate/chatter clicks generator
    const clickInterval = setInterval(() => {
      if (!track.playing) {
        clearInterval(clickInterval);
        return;
      }
      playCafeClink(track.gainNode);
    }, 1800);

    track.node = {
      stop: () => {
        noiseSource.stop();
        clearInterval(clickInterval);
      }
    };
    
  } else if (trackName === 'synth') {
    // Synthwave pad: Arpeggiated minor chord with rich filter sweeping
    let step = 0;
    const notes = [110.00, 130.81, 146.83, 164.81]; // A2, C3, D3, E3 minor chords
    
    const arpeggiator = setInterval(() => {
      if (!track.playing) {
        clearInterval(arpeggiator);
        return;
      }
      playLofiChord(notes[step % notes.length], track.gainNode);
      step++;
    }, 2000);

    track.node = {
      stop: () => {
        clearInterval(arpeggiator);
      }
    };
  } else if (trackName === 'campfire') {
    // Campfire Synth: Warm low rumble (lowpass noise) + random wood spark crackles
    const noiseBuffer = createNoiseBuffer();
    const rumbleSource = state.audioCtx.createBufferSource();
    rumbleSource.buffer = noiseBuffer;
    rumbleSource.loop = true;

    const lowpass = state.audioCtx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(150, state.audioCtx.currentTime);

    rumbleSource.connect(lowpass);
    lowpass.connect(track.gainNode);
    rumbleSource.start(0);

    const crackleInterval = setInterval(() => {
      if (!track.playing) {
        clearInterval(crackleInterval);
        return;
      }
      if (Math.random() > 0.45) {
        playFireCrackle(track.gainNode);
      }
    }, 180);

    track.node = {
      stop: () => {
        rumbleSource.stop();
        clearInterval(crackleInterval);
      }
    };
  } else if (trackName === 'binaural') {
    // Binaural Beats: 150Hz Left, 154Hz Right for a 4Hz focus wave
    const oscL = state.audioCtx.createOscillator();
    const oscR = state.audioCtx.createOscillator();
    const merger = state.audioCtx.createChannelMerger(2);

    oscL.type = 'sine';
    oscL.frequency.setValueAtTime(150, state.audioCtx.currentTime);

    oscR.type = 'sine';
    oscR.frequency.setValueAtTime(154, state.audioCtx.currentTime);

    oscL.connect(merger, 0, 0);
    oscR.connect(merger, 0, 1);
    merger.connect(track.gainNode);

    oscL.start(0);
    oscR.start(0);

    track.node = {
      stop: () => {
        oscL.stop();
        oscR.stop();
      }
    };
  }
}

function stopSynthesizer(trackName) {
  const track = state.synthTracks[trackName];
  if (!track.playing) return;
  
  track.playing = false;
  if (track.node) {
    try {
      track.node.stop();
    } catch(e) {}
    track.node = null;
  }
  if (track.gainNode) {
    track.gainNode.disconnect();
    track.gainNode = null;
  }
}

function adjustVolume(trackName, val) {
  const track = state.synthTracks[trackName];
  track.volume = parseFloat(val);
  if (track.gainNode) {
    track.gainNode.gain.setValueAtTime(track.volume, state.audioCtx.currentTime);
  }
}

// Generate White Noise Buffer
function createNoiseBuffer() {
  const bufferSize = 2 * state.audioCtx.sampleRate;
  const buffer = state.audioCtx.createBuffer(1, bufferSize, state.audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

// Individual Cafe plate clink simulator
function playCafeClink(outputNode) {
  if (!state.audioCtx) return;
  const osc = state.audioCtx.createOscillator();
  const gain = state.audioCtx.createGain();
  
  osc.connect(gain);
  gain.connect(outputNode);
  
  osc.type = 'triangle';
  // Random high-mid pitch click
  osc.frequency.setValueAtTime(800 + Math.random() * 1500, state.audioCtx.currentTime);
  
  gain.gain.setValueAtTime(0, state.audioCtx.currentTime);
  gain.gain.linearRampToValueAtTime(0.06, state.audioCtx.currentTime + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, state.audioCtx.currentTime + 0.15);
  
  osc.start(state.audioCtx.currentTime);
  osc.stop(state.audioCtx.currentTime + 0.2);
}

// Lofi Synth Chords play
function playLofiChord(frequency, outputNode) {
  if (!state.audioCtx) return;
  const osc1 = state.audioCtx.createOscillator();
  const osc2 = state.audioCtx.createOscillator();
  const filter = state.audioCtx.createBiquadFilter();
  const gain = state.audioCtx.createGain();
  
  osc1.connect(filter);
  osc2.connect(filter);
  filter.connect(gain);
  gain.connect(outputNode);
  
  osc1.type = 'triangle';
  osc1.frequency.setValueAtTime(frequency, state.audioCtx.currentTime);
  
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(frequency * 1.5, state.audioCtx.currentTime); // Perfect fifth fifth
  
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(100, state.audioCtx.currentTime);
  filter.frequency.linearRampToValueAtTime(500, state.audioCtx.currentTime + 1.0);
  filter.frequency.exponentialRampToValueAtTime(100, state.audioCtx.currentTime + 2.0);

  gain.gain.setValueAtTime(0, state.audioCtx.currentTime);
  gain.gain.linearRampToValueAtTime(0.12, state.audioCtx.currentTime + 0.8);
  gain.gain.exponentialRampToValueAtTime(0.001, state.audioCtx.currentTime + 2.0);
  
  osc1.start(state.audioCtx.currentTime);
  osc2.start(state.audioCtx.currentTime);
  osc1.stop(state.audioCtx.currentTime + 2.0);
  osc2.stop(state.audioCtx.currentTime + 2.0);
}

// Wood fire crackling sound simulator
function playFireCrackle(outputNode) {
  if (!state.audioCtx) return;
  const osc = state.audioCtx.createOscillator();
  const gain = state.audioCtx.createGain();
  const filter = state.audioCtx.createBiquadFilter();
  
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(outputNode);
  
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(2000 + Math.random() * 5000, state.audioCtx.currentTime);
  
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(4000, state.audioCtx.currentTime);
  filter.Q.setValueAtTime(5.0, state.audioCtx.currentTime);

  gain.gain.setValueAtTime(0, state.audioCtx.currentTime);
  gain.gain.linearRampToValueAtTime(0.04 * Math.random(), state.audioCtx.currentTime + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.001, state.audioCtx.currentTime + 0.02 + Math.random() * 0.03);
  
  osc.start(state.audioCtx.currentTime);
  osc.stop(state.audioCtx.currentTime + 0.1);
}

// ----------------------------------------------------
// AI Schedule Priority Engine Simulator
// ----------------------------------------------------
function setupAIEngine() {
  const optimizeBtn = document.getElementById('ai-optimize-btn');
  optimizeBtn.addEventListener('click', runAIOptimizer);
}

function runAIOptimizer() {
  const loader = document.getElementById('ai-loader');
  const output = document.getElementById('timeline-output');
  const container = document.getElementById('timeline-items-container');
  const promptText = document.getElementById('ai-user-prompt').value.toLowerCase();
  
  // Show loader, hide output
  loader.classList.add('active');
  output.classList.remove('active');

  setTimeout(() => {
    loader.classList.remove('active');
    output.classList.add('active');
    
    // Heuristic: filter tasks by cognitive levels
    const highTasks = state.tasks.filter(t => t.energy === 'high');
    const medTasks = state.tasks.filter(t => t.energy === 'medium');
    const lowTasks = state.tasks.filter(t => t.energy === 'low');
    
    let orderedTasks = [];
    
    // Adjust schedule sequence based on fatigue/energy prompts
    if (promptText.includes('tired') || promptText.includes('fatigue') || promptText.includes('low energy')) {
      // Start with quick wins or routine to gain momentum
      orderedTasks = [...lowTasks, ...medTasks, ...highTasks];
    } else {
      // Default: complex high-focus tasks first
      orderedTasks = [...highTasks, ...medTasks, ...lowTasks];
    }

    if (orderedTasks.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; color: var(--text-dim); padding: 2rem;">
          No active tasks on your planner to optimize. Add some tasks first!
        </div>
      `;
      return;
    }

    // Build timeline elements
    container.innerHTML = '';
    let currentTime = new Date();
    currentTime.setMinutes(0); // Start on the hour

    orderedTasks.forEach((task, idx) => {
      const timeString = currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const durationMin = task.pomodoros * 25 + (task.pomodoros - 1) * 5; // adding 5m breaks
      
      const item = document.createElement('div');
      item.className = `timeline-item ${idx === 0 ? 'active' : ''}`;
      item.innerHTML = `
        <div class="timeline-time">${timeString}</div>
        <div class="timeline-content-card">
          <div>
            <span class="timeline-task-name">${task.title}</span>
            <p style="font-size: 0.75rem; color: var(--text-muted); margin-top: 4px;">
              Load: ${task.energy.toUpperCase()} | ${task.desc || 'No details'}
            </p>
          </div>
          <span class="timeline-task-duration">${task.pomodoros} blocks (~${durationMin} mins)</span>
        </div>
      `;
      
      container.appendChild(item);
      
      // Advance timeline by duration
      currentTime.setMinutes(currentTime.getMinutes() + durationMin + 15); // Add a 15m break buffer between tasks
    });
  }, 1600);
}

// ----------------------------------------------------
// Analytics & Dashboard Charts
// ----------------------------------------------------
function updateAnalytics() {
  document.getElementById('stat-total-time').textContent = `${state.totalFocusedMinutes}m`;
  document.getElementById('stat-blocks').textContent = state.completedPomodoros;
  
  // Calculate High-focus Deep focus completion ratio
  const completedHigh = state.tasks
    .filter(t => t.energy === 'high')
    .reduce((sum, t) => sum + t.completed, 0);
  
  const totalCompleted = state.tasks.reduce((sum, t) => sum + t.completed, 0);
  
  const ratio = totalCompleted > 0 ? Math.round((completedHigh / totalCompleted) * 100) : 0;
  document.getElementById('stat-ratio').textContent = `${ratio}%`;

  // Render weekly SVG bar chart
  const weekDays = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
  
  // Find max value to scale chart appropriately
  const maxBlocks = Math.max(...Object.values(state.weeklyStats), 4); // default base cap of 4 blocks

  weekDays.forEach(day => {
    const valKey = day.charAt(0).toUpperCase() + day.slice(1);
    const count = state.weeklyStats[valKey] || 0;
    
    // Set labels
    document.getElementById(`val-${day}`).textContent = count;
    
    // Set bar height
    const pct = Math.min((count / maxBlocks) * 80 + 5, 95); // Scale between 5% and 95%
    document.getElementById(`bar-${day}`).style.height = `${pct}%`;
  });
}
