import { firebaseConfig, claudeConfig, appConfig, themes } from './config.js';
import { initializeFirebase, getSharedFeatures } from './firebase-setup.js';
import { initializeClaudeAPI } from './claude-api.js';
import { proposeDateNight as submitDateProposal, respondToDateProposal, watchDateProposals, getDateProposals } from './firebase-setup.js';

let currentApp = null;
let currentUser = null;
let messageCount = 0;
let lastMessageReset = new Date().toDateString();
let currentTheme = null;
let dateProposalsListener = null;

// Initialize app
async function initializeApp() {
  try {
    // Initialize Firebase
    const db = await initializeFirebase(firebaseConfig);
    console.log('Firebase initialized');

    // Initialize Claude API
    initializeClaudeAPI(claudeConfig);
    
    // Check URL params for direct app selection
    const params = new URLSearchParams(window.location.search);
    if (params.has('app')) {
      const app = params.get('app');
      selectApp(app);
    }
  } catch (error) {
    console.error('Initialization error:', error);
  }
}

// Global function for button clicks
window.selectApp = function(appType) {
  currentApp = appType;
  currentUser = appType === 'dad' ? 'Dad' : 'Mom';
  
  const welcomeScreen = document.getElementById('welcomeScreen');
  const appContainer = document.getElementById('appContainer');
  
  welcomeScreen.classList.add('hidden');
  appContainer.classList.remove('hidden');
  
  // Set theme
  setTheme(appType, 0);
  
  // Load the appropriate app
  if (appType === 'dad') {
    loadDadApp();
  } else {
    loadMomApp();
  }
};

function setTheme(appType, themeIndex) {
  currentTheme = appType === 'dad' 
    ? themes.dad.themes[themeIndex] 
    : themes.mom.themes[themeIndex];
  
  document.documentElement.style.setProperty('--primary', currentTheme.primary);
  document.documentElement.style.setProperty('--secondary', currentTheme.secondary);
  document.documentElement.style.setProperty('--accent', currentTheme.accent);
  document.documentElement.style.setProperty('--background', currentTheme.background);
}

function loadDadApp() {
  const container = document.getElementById('appContainer');
  container.innerHTML = `
    <div class="app-wrapper dad-app">
      <header class="app-header">
        <div class="header-top">
          <h1 class="app-title">🌿 The Garden</h1>
          <button class="btn-settings" onclick="openSettings('dad')" title="Settings & Themes">⚙️</button>
        </div>
        <nav class="app-nav">
          <button class="nav-btn active" data-tab="journal" onclick="switchTab('dad', 'journal')">📔 Journal</button>
          <button class="nav-btn" data-tab="lunar" onclick="switchTab('dad', 'lunar')">🌙 Lunar</button>
          <button class="nav-btn" data-tab="soil" onclick="switchTab('dad', 'soil')">🪨 Soil</button>
          <button class="nav-btn" data-tab="dates" onclick="switchTab('dad', 'dates')">❤️ Dates</button>
          <button class="nav-btn" data-tab="shared" onclick="switchTab('dad', 'shared')">📬 Shared</button>
        </nav>
      </header>

      <main class="app-main">
        <section id="journal-tab" class="tab-content active">
          <div class="journal-container">
            <h2>Daily Journal</h2>
            <div class="message-counter">
              <span id="msgCount">0</span> / 3 messages today
              <span class="reset-info">Resets at midnight</span>
            </div>
            <textarea id="journalInput" class="journal-input" placeholder="What's on your mind? Take your time..."></textarea>
            <div class="image-upload">
              <button class="btn-upload" onclick="triggerPhotoInput('dad')">📷 Add Photo</button>
              <input type="file" id="photoInput" accept="image/*" style="display:none;" onchange="handlePhotoUpload('dad')">
            </div>
            <button class="btn-primary" onclick="sendMessage('dad')">Send to Mom ❤️</button>
            <div id="messages-list" class="messages-list"></div>
          </div>
        </section>

        <section id="lunar-tab" class="tab-content">
          <div class="lunar-tracker">
            <h2>Lunar & Solar Cycles</h2>
            <div class="cycle-info" id="cycleInfo">Loading cycle data...</div>
            <div class="planting-guide">
              <h3>Planting Guide</h3>
              <p id="plantingTip">Check lunar phases for optimal planting times</p>
            </div>
            <button class="btn-secondary" onclick="askAI('dad', 'lunar')">Ask AI about cycles</button>
          </div>
        </section>

        <section id="soil-tab" class="tab-content">
          <div class="soil-companion">
            <h2>Soil & Composting</h2>
            <div class="soil-input">
              <textarea id="soilQuestion" placeholder="Ask about soil, composting, or gardening..."></textarea>
              <button class="btn-primary" onclick="askAI('dad', 'soil')">🤖 Ask Claude</button>
            </div>
            <div id="ai-response" class="ai-response"></div>
            <div class="quick-tips">
              <h3>Quick Tips</h3>
              <ul id="tipsList">
                <li>Composting improves soil structure</li>
                <li>Test soil pH before planting</li>
                <li>Mulch retains moisture</li>
              </ul>
            </div>
          </div>
        </section>

        <section id="dates-tab" class="tab-content">
          <div class="date-proposals">
            <h2>Date Night Ideas</h2>
            <div class="propose-date">
              <h3>Propose a Night</h3>
              <input type="text" id="dateIdea" placeholder="Date idea..." class="input-field">
              <input type="text" id="dateVenue" placeholder="Venue..." class="input-field">
              <input type="text" id="dateAttire" placeholder="Attire..." class="input-field">
              <input type="datetime-local" id="dateTime" class="input-field">
              <textarea id="dateDescription" placeholder="Details about this date..."></textarea>
              <button class="btn-primary" onclick="proposeDateNight('dad')">Propose Date Night 💕</button>
            </div>

            <div class="proposals-received">
              <h3>💌 Proposals From Mom</h3>
              <div id="received-proposals" class="proposals-list"></div>
            </div>

            <div class="proposals-calendar">
              <h3>📅 Date Calendar</h3>
              <div id="dates-calendar" class="calendar-view"></div>
            </div>
          </div>
        </section>

        <section id="shared-tab" class="tab-content">
          <div class="shared-features">
            <h2>Shared Space</h2>
            
            <div class="feature-box happiness-list">
              <h3>💝 Happiness List</h3>
              <textarea id="happinessList" placeholder="Things that make me happy..."></textarea>
              <button class="btn-secondary" onclick="saveHappinessList('dad')">Save List</button>
              <div class="peek-section">
                <button class="btn-secondary" onclick="peekHappinessList('mom')">👀 Peek at Mom's</button>
              </div>
            </div>

            <div class="feature-box postbox">
              <h3>📬 PostBox</h3>
              <div id="postbox-messages" class="postbox-list"></div>
            </div>

            <div class="feature-box bell">
              <h3>🔔 Need Help?</h3>
              <button class="btn-alert" onclick="ringBell('dad')">Ring Bell for Mom</button>
              <div id="bell-status" class="bell-status"></div>
            </div>
          </div>
        </section>
      </main>

      <div id="settings-modal" class="modal hidden">
        <div class="modal-content">
          <button class="btn-close" onclick="closeSettings()">✕</button>
          <h2>Settings</h2>
          <div class="settings-group">
            <h3>Theme</h3>
            <div class="theme-options">
              ${themes.dad.themes.map((t, i) => `
                <button class="theme-btn" onclick="changeTheme('dad', ${i})" title="${t.name}">
                  ${t.name}
                </button>
              `).join('')}
            </div>
          </div>
          <div class="settings-group">
            <button class="btn-danger" onclick="logoutApp()">Logout</button>
          </div>
        </div>
      </div>

      <div class="guided-gesture" id="guidedGesture">
        <div class="gesture-content">
          <div class="gesture-step">
            <span class="gesture-number">1</span>
            <p>Start here with your daily thoughts</p>
          </div>
        </div>
      </div>
    </div>
  `;
  loadMessages('dad');
  updateMessageCounter('dad');
  loadLunarData();
}

function loadMomApp() {
  const container = document.getElementById('appContainer');
  container.innerHTML = `
    <div class="app-wrapper mom-app">
      <header class="app-header">
        <div class="header-top">
          <h1 class="app-title">✨ The Studio</h1>
          <button class="btn-settings" onclick="openSettings('mom')" title="Settings & Themes">⚙️</button>
        </div>
        <nav class="app-nav">
          <button class="nav-btn active" data-tab="journal" onclick="switchTab('mom', 'journal')">📔 Journal</button>
          <button class="nav-btn" data-tab="assistant" onclick="switchTab('mom', 'assistant')">🤖 PA</button>
          <button class="nav-btn" data-tab="wellness" onclick="switchTab('mom', 'wellness')">💆 Wellness</button>
          <button class="nav-btn" data-tab="dates" onclick="switchTab('mom', 'dates')">❤️ Dates</button>
          <button class="nav-btn" data-tab="shared" onclick="switchTab('mom', 'shared')">📬 Shared</button>
        </nav>
      </header>

      <main class="app-main">
        <section id="journal-tab" class="tab-content active">
          <div class="journal-container">
            <h2>Daily Reflections</h2>
            <div class="message-counter">
              <span id="msgCount">0</span> / 3 messages today
              <span class="reset-info">Resets at midnight</span>
            </div>
            <textarea id="journalInput" class="journal-input" placeholder="Reflect on your day..."></textarea>
            <div class="image-upload">
              <button class="btn-upload" onclick="triggerPhotoInput('mom')">📷 Add Photo</button>
              <input type="file" id="photoInput" accept="image/*" style="display:none;" onchange="handlePhotoUpload('mom')">
            </div>
            <button class="btn-primary" onclick="sendMessage('mom')">Send to Dad ❤️</button>
            <div id="messages-list" class="messages-list"></div>
          </div>
        </section>

        <section id="assistant-tab" class="tab-content">
          <div class="pa-assistant">
            <h2>Personal Assistant</h2>
            <div class="assistant-input">
              <textarea id="assistantQuery" placeholder="Ask me anything about your day, schedule, or tasks..."></textarea>
              <button class="btn-primary" onclick="askAI('mom', 'assistant')">🤖 Ask Claude</button>
            </div>
            <div id="ai-response" class="ai-response"></div>
            <div class="quick-prompts">
              <h3>Quick Help</h3>
              <button class="btn-secondary" onclick="quickAI('mom', 'email')">📧 Email Ideas</button>
              <button class="btn-secondary" onclick="quickAI('mom', 'schedule')">📅 Schedule Tips</button>
              <button class="btn-secondary" onclick="quickAI('mom', 'stress')">🧘 Stress Relief</button>
            </div>
          </div>
        </section>

        <section id="wellness-tab" class="tab-content">
          <div class="wellness-center">
            <h2>Wellness Reminders</h2>
            <button class="btn-alert" onclick="sendReminder('stretch')">Stretch Break ↗️</button>
            <button class="btn-alert" onclick="sendReminder('hydrate')">Hydrate 💧</button>
            <button class="btn-alert" onclick="sendReminder('breathe')">Breathe 🫁</button>
            <div class="motivational-quote">
              <p id="dailyQuote">Loading inspiration...</p>
              <button class="btn-secondary" onclick="getNewQuote()">New Quote ✨</button>
            </div>
          </div>
        </section>

        <section id="dates-tab" class="tab-content">
          <div class="date-proposals">
            <h2>Date Night Ideas</h2>
            <div class="propose-date">
              <h3>Propose a Night</h3>
              <input type="text" id="dateIdea" placeholder="Date idea..." class="input-field">
              <input type="text" id="dateVenue" placeholder="Venue..." class="input-field">
              <input type="text" id="dateAttire" placeholder="Attire..." class="input-field">
              <input type="datetime-local" id="dateTime" class="input-field">
              <textarea id="dateDescription" placeholder="Details about this date..."></textarea>
              <button class="btn-primary" onclick="proposeDateNight('mom')">Propose Date Night 💕</button>
            </div>

            <div class="proposals-received">
              <h3>💌 Proposals From Dad</h3>
              <div id="received-proposals" class="proposals-list"></div>
            </div>

            <div class="proposals-calendar">
              <h3>📅 Date Calendar</h3>
              <div id="dates-calendar" class="calendar-view"></div>
            </div>
          </div>
        </section>

        <section id="shared-tab" class="tab-content">
          <div class="shared-features">
            <h2>Shared Space</h2>
            
            <div class="feature-box happiness-list">
              <h3>💝 Happiness List</h3>
              <textarea id="happinessList" placeholder="Things that make me happy..."></textarea>
              <button class="btn-secondary" onclick="saveHappinessList('mom')">Save List</button>
              <div class="peek-section">
                <button class="btn-secondary" onclick="peekHappinessList('dad')">👀 Peek at Dad's</button>
              </div>
            </div>

            <div class="feature-box postbox">
              <h3>📬 PostBox</h3>
              <div id="postbox-messages" class="postbox-list"></div>
            </div>

            <div class="feature-box bell">
              <h3>🔔 Need Help?</h3>
              <button class="btn-alert" onclick="ringBell('mom')">Ring Bell for Dad</button>
              <div id="bell-status" class="bell-status"></div>
            </div>
          </div>
        </section>
      </main>

      <div id="settings-modal" class="modal hidden">
        <div class="modal-content">
          <button class="btn-close" onclick="closeSettings()">✕</button>
          <h2>Settings</h2>
          <div class="settings-group">
            <h3>Theme</h3>
            <div class="theme-options">
              ${themes.mom.themes.map((t, i) => `
                <button class="theme-btn" onclick="changeTheme('mom', ${i})" title="${t.name}">
                  ${t.name}
                </button>
              `).join('')}
            </div>
          </div>
          <div class="settings-group">
            <button class="btn-danger" onclick="logoutApp()">Logout</button>
          </div>
        </div>
      </div>

      <div class="guided-gesture" id="guidedGesture">
        <div class="gesture-content">
          <div class="gesture-step">
            <span class="gesture-number">1</span>
            <p>Capture your thoughts here</p>
          </div>
        </div>
      </div>
    </div>
  `;
  loadMessages('mom');
  updateMessageCounter('mom');
  getNewQuote();
}

function switchTab(app, tabName) {
  // Remove active from all tabs and buttons
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  
  // Add active to selected tab and button
  document.querySelector(`#${tabName}-tab`)?.classList.add('active');
  document.querySelector(`[data-tab="${tabName}"]`)?.classList.add('active');
  
  // Load proposals if switching to dates tab
  if (tabName === 'dates') {
    loadReceivedProposals(currentApp);
    // Load and render calendar
    getDateProposals(currentApp === 'dad' ? 'Mom' : 'Dad').then(proposals => {
      renderDateCalendar(proposals);
    });
  }
  
  // Reset guided gesture position
  resetGuidedGesture();
}

function resetGuidedGesture() {
  const gesture = document.getElementById('guidedGesture');
  if (gesture) {
    gesture.style.display = 'block';
    setTimeout(() => gesture.style.display = 'none', 3000);
  }
}

// Message sending with counter
function sendMessage(app) {
  const input = document.getElementById('journalInput');
  const message = input.value.trim();
  
  if (!message) {
    alert('Please write something first...');
    return;
  }
  
  if (messageCount >= appConfig.messagesPerDay) {
    alert('You\'ve sent your 3 messages for today. They reset at midnight. This helps you make each one count. 💫');
    return;
  }
  
  // Store message
  const messages = JSON.parse(localStorage.getItem(`${app}-messages`) || '[]');
  messages.unshift({
    id: Date.now(),
    text: message,
    timestamp: new Date().toISOString(),
    from: app
  });
  localStorage.setItem(`${app}-messages`, JSON.stringify(messages));
  
  messageCount++;
  input.value = '';
  loadMessages(app);
  updateMessageCounter(app);
  
  // Visual feedback
  const btn = event.target;
  btn.textContent = '✓ Sent!';
  setTimeout(() => btn.textContent = currentApp === 'dad' ? 'Send to Mom ❤️' : 'Send to Dad ❤️', 1500);
}

function loadMessages(app) {
  const messagesList = document.getElementById('messages-list');
  const messages = JSON.parse(localStorage.getItem(`${app}-messages`) || '[]');
  
  messagesList.innerHTML = messages.map(msg => `
    <div class="message-item">
      <div class="msg-timestamp">${new Date(msg.timestamp).toLocaleDateString()}</div>
      <div class="msg-text">${msg.text}</div>
    </div>
  `).join('');
}

function updateMessageCounter(app) {
  const counter = document.getElementById('msgCount');
  const today = new Date().toDateString();
  
  if (lastMessageReset !== today) {
    messageCount = 0;
    lastMessageReset = today;
  }
  
  if (counter) counter.textContent = messageCount;
}

function triggerPhotoInput(app) {
  document.getElementById('photoInput').click();
}

function handlePhotoUpload(app) {
  const input = document.getElementById('photoInput');
  const file = input.files[0];
  
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const imageData = e.target.result;
      // Store or process image
      console.log('Photo uploaded:', file.name);
      alert('📷 Photo added! It will be shared with your message.');
    };
    reader.readAsDataURL(file);
  }
}

// Settings
function openSettings(app) {
  document.getElementById('settings-modal').classList.remove('hidden');
}

function closeSettings() {
  document.getElementById('settings-modal').classList.add('hidden');
}

function changeTheme(app, themeIndex) {
  setTheme(app, themeIndex);
  closeSettings();
}

function logoutApp() {
  currentApp = null;
  document.getElementById('welcomeScreen').classList.remove('hidden');
  document.getElementById('appContainer').classList.add('hidden');
  document.getElementById('appContainer').innerHTML = '';
  closeSettings();
}

// Utility functions (stubs for Firebase integration)
function askAI(app, topic) {
  const input = app === 'dad' && topic === 'soil' 
    ? document.getElementById('soilQuestion')
    : app === 'mom' 
    ? document.getElementById('assistantQuery')
    : null;
  
  if (input?.value) {
    console.log(`Asking Claude: ${input.value}`);
    // Will be fully integrated with Claude API
    alert('🤖 AI assistant coming - Claude will help here!');
  }
}

function quickAI(app, type) {
  console.log(`Quick AI prompt: ${type}`);
  alert(`Quick helper for ${type} - Claude integration coming!`);
}

function sendReminder(type) {
  alert(`⏰ ${type.toUpperCase()} REMINDER: Take a moment for yourself!`);
}

function getNewQuote() {
  const quotes = [
    'Every small step brings you closer to your goals.',
    'You are doing better than you think.',
    'This moment is an opportunity to choose peace.',
    'Your effort today is your tomorrow\'s strength.'
  ];
  const quote = quotes[Math.floor(Math.random() * quotes.length)];
  const el = document.getElementById('dailyQuote');
  if (el) el.textContent = quote;
}

function proposeDateNight(app) {
  const idea = document.getElementById('dateIdea').value;
  const venue = document.getElementById('dateVenue').value;
  const attire = document.getElementById('dateAttire').value;
  const dateTime = document.getElementById('dateTime').value;
  const description = document.getElementById('dateDescription').value;

  if (!idea || !venue || !dateTime) {
    alert('Please fill in at least: idea, venue, and date/time');
    return;
  }

  const proposal = {
    idea,
    venue,
    attire,
    dateTime,
    description
  };

  submitDateProposal(app, proposal).then(() => {
    // Clear form
    document.getElementById('dateIdea').value = '';
    document.getElementById('dateVenue').value = '';
    document.getElementById('dateAttire').value = '';
    document.getElementById('dateTime').value = '';
    document.getElementById('dateDescription').value = '';

    alert('💕 Date proposal sent! Waiting for their response...');
    loadReceivedProposals(app);
  });
}

function saveHappinessList(app) {
  const list = document.getElementById('happinessList').value;
  localStorage.setItem(`${app}-happiness-list`, list);
  alert('💝 Your happiness list saved!');
}

function peekHappinessList(app) {
  const partner = app === 'dad' ? 'mom' : 'dad';
  const list = localStorage.getItem(`${partner}-happiness-list`) || 'No list yet...';
  alert(`💝 ${partner === 'dad' ? 'Dad' : 'Mom'}'s Happiness List:\n\n${list}`);
}

function ringBell(app) {
  alert(`🔔 You\'ve rung the bell! A silent message is being sent.`);
  console.log(`${app} rang the bell at ${new Date().toLocaleTimeString()}`);
}

function loadLunarData() {
  const cycleInfo = document.getElementById('cycleInfo');
  if (cycleInfo) {
    cycleInfo.innerHTML = `
      <div class="cycle-display">
        <p>🌑 Current Moon Phase Data</p>
        <p style="font-size: 0.9rem; opacity: 0.8;">Lunar integration coming with full cycle tracking</p>
      </div>
    `;
  }
}

// Global window functions for onclick handlers
window.switchTab = switchTab;
window.openSettings = openSettings;
window.closeSettings = closeSettings;
window.changeTheme = changeTheme;
window.logoutApp = logoutApp;
window.sendMessage = sendMessage;
window.triggerPhotoInput = triggerPhotoInput;
window.handlePhotoUpload = handlePhotoUpload;
window.askAI = askAI;
window.quickAI = quickAI;
window.sendReminder = sendReminder;
window.getNewQuote = getNewQuote;
window.proposeDateNight = proposeDateNight;
window.saveHappinessList = saveHappinessList;
window.peekHappinessList = peekHappinessList;
window.ringBell = ringBell;

// Date proposal functions
async function loadReceivedProposals(app) {
  const proposals = await getDateProposals(app === 'dad' ? 'Mom' : 'Dad');
  const container = document.getElementById('received-proposals');
  
  if (!container) return;
  
  if (proposals.length === 0) {
    container.innerHTML = '<p style="text-align: center; color: #999; padding: 2rem;">No proposals yet...</p>';
    return;
  }

  container.innerHTML = proposals.map(p => `
    <div class="proposal-card" data-proposal-id="${p.id}">
      <div class="proposal-header">
        <span class="proposal-idea">${p.idea}</span>
        <span class="proposal-date">${new Date(p.dateTime).toLocaleDateString()}</span>
      </div>
      <div class="proposal-details">
        <p><strong>📍 Venue:</strong> ${p.venue}</p>
        <p><strong>👔 Attire:</strong> ${p.attire || 'Not specified'}</p>
        <p><strong>🕐 Time:</strong> ${new Date(p.dateTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
        <p><strong>📝 Details:</strong> ${p.description}</p>
      </div>
      <div class="proposal-status">
        ${p.status === 'confirmed' ? '<span class="badge confirmed">✓ Confirmed</span>' : '<span class="badge pending">⏳ Pending Response</span>'}
      </div>
      ${p.status !== 'confirmed' ? `
        <div class="proposal-actions">
          <button class="btn-secondary" onclick="respondToProposal('${p.id}', '${app}', 'accept')">✓ Accept</button>
          <button class="btn-secondary" onclick="respondToProposal('${p.id}', '${app}', 'postpone')">⏸ Postpone</button>
          <button class="btn-secondary" onclick="respondToProposal('${p.id}', '${app}', 'counter')">💭 Suggest Other</button>
        </div>
      ` : '<div class="proposal-actions"><p style="text-align: center; color: #4CAF50; font-weight: bold;">💕 Date Confirmed!</p></div>'}
    </div>
  `).join('');
}

async function respondToProposal(proposalId, app, action) {
  if (action === 'counter') {
    const counterIdea = prompt('What would you suggest instead?');
    if (!counterIdea) return;
    
    await respondToDateProposal(proposalId, {
      action: 'counter',
      counterProposal: counterIdea
    }, app === 'dad' ? 'Mom' : 'Dad');
    
    alert('💭 Counter-proposal sent!');
  } else {
    await respondToDateProposal(proposalId, { action }, app === 'dad' ? 'Mom' : 'Dad');
    alert(action === 'accept' ? '✓ Accepted! 💕' : '⏸ Postponed. You can respond later.');
  }
  
  loadReceivedProposals(app);
}

function renderDateCalendar(proposals) {
  const container = document.getElementById('dates-calendar');
  if (!container) return;

  const upcoming = proposals
    .filter(p => new Date(p.dateTime) > new Date())
    .sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));

  if (upcoming.length === 0) {
    container.innerHTML = '<p style="text-align: center; color: #999; padding: 2rem;">No upcoming dates 📅</p>';
    return;
  }

  container.innerHTML = upcoming.map(p => `
    <div class="calendar-event ${p.status}">
      <div class="event-date">${new Date(p.dateTime).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</div>
      <div class="event-info">
        <h4>${p.idea}</h4>
        <p>${new Date(p.dateTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
        <p style="font-size: 0.9rem; opacity: 0.8;">${p.venue}</p>
      </div>
      <div class="event-status">${p.status === 'confirmed' ? '✓' : '?'}</div>
    </div>
  `).join('');
}

// Expose date functions to global scope
window.loadReceivedProposals = loadReceivedProposals;
window.respondToProposal = respondToProposal;
window.renderDateCalendar = renderDateCalendar;

// Initialize on load
initializeApp();
