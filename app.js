let prevTime = { hours: '', minutes: '', seconds: '' };
updateTime();


const gradients = [
  'gradient-1', 'gradient-2', 'gradient-3', 'gradient-4', 'gradient-5',
  'gradient-6', 'gradient-7', 'gradient-8', 'gradient-9', 'gradient-10'
];
const GRADIENT_KEY = 'qtasks_gradient_idx';

function setGradient(idx) {
  gradients.forEach(g => document.body.classList.remove(g));
  document.body.classList.add(gradients[idx]);
  localStorage.setItem(GRADIENT_KEY, idx);
}

function getSavedGradientIdx() {
  const idx = parseInt(localStorage.getItem(GRADIENT_KEY), 10);
  return isNaN(idx) ? Math.floor(Math.random() * gradients.length) : idx;
}

function cycleGradient() {
  let idx = getSavedGradientIdx();
  idx = (idx + 1) % gradients.length;
  setGradient(idx);
}


// Quote persistence logic
const quoteTextEl = document.getElementById('quoteText');
const LOCAL_KEY = 'qtasks_custom_quote';
const QUOTE_IDX_KEY = 'qtasks_quote_idx';

function setQuoteText(text) {
  quoteTextEl.textContent = text;
}

function loadQuote() {
  const saved = localStorage.getItem(LOCAL_KEY);
  if (saved && saved.trim()) {
    setQuoteText(saved);
  } else {
    // If a quote index is saved, use that
    const idx = parseInt(localStorage.getItem(QUOTE_IDX_KEY), 10);
    if (!isNaN(idx) && quotes[idx]) {
      setQuoteText(quotes[idx].text);
    } else {
      setQuoteText('click to change quote');
    }
  }
}


function enableQuoteEditing() {
  quoteTextEl.addEventListener('click', () => {
    if (quoteTextEl.classList.contains('editing')) return;
    const current = quoteTextEl.textContent === 'click to change quote' ? '' : quoteTextEl.textContent;
    quoteTextEl.contentEditable = 'true';
    quoteTextEl.classList.add('editing');
    quoteTextEl.textContent = current;
    quoteTextEl.focus();
  });

  quoteTextEl.addEventListener('blur', () => {
    quoteTextEl.contentEditable = 'false';
    quoteTextEl.classList.remove('editing');
    const value = quoteTextEl.textContent.trim();
    if (value) {
      localStorage.setItem(LOCAL_KEY, value);
      localStorage.removeItem(QUOTE_IDX_KEY);
      setQuoteText(value);
    } else {
      localStorage.removeItem(LOCAL_KEY);
      setQuoteText('click to change quote');
    }
  });

  quoteTextEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      if (e.shiftKey) {
        // Shift+Enter: insert newline
        e.preventDefault();
        document.execCommand('insertLineBreak');
      } else {
        // Enter: save quote
        e.preventDefault();
        quoteTextEl.blur();
      }
    }
  });
}

function cycleQuote() {
  // Only cycle if not editing
  if (quoteTextEl.classList.contains('editing')) return;
  let idx = parseInt(localStorage.getItem(QUOTE_IDX_KEY), 10);
  let newIdx = idx;
  while (isNaN(newIdx) || newIdx === idx) {
    newIdx = Math.floor(Math.random() * quotes.length);
  }
  localStorage.setItem(QUOTE_IDX_KEY, newIdx);
  localStorage.removeItem(LOCAL_KEY);
  setQuoteText(quotes[newIdx].text);
}

// Time and date widget




function animateSlideUp(partEl, value, type) {
  while (partEl.firstChild) partEl.removeChild(partEl.firstChild);
  const newSpan = document.createElement('span');
  newSpan.textContent = value;
  if (type === 'hours') newSpan.className = 'slide-up-hours';
  else if (type === 'minutes') newSpan.className = 'slide-up-minutes';
  else newSpan.className = 'slide-up-seconds';
  partEl.appendChild(newSpan);
  newSpan.addEventListener('animationend', () => {
    newSpan.classList.remove(newSpan.className);
  }, { once: true });
}


function updateTime() {
  const now = new Date();
  const hours = now.getHours().toString().padStart(2, '0');
  const minutes = now.getMinutes().toString().padStart(2, '0');
  const seconds = now.getSeconds().toString().padStart(2, '0');

  const hoursPart = document.getElementById('hours-part');
  const minutesPart = document.getElementById('minutes-part');
  const secondsPart = document.getElementById('seconds-part');

  if (hoursPart && prevTime.hours !== hours) {
    animateSlideUp(hoursPart, hours, 'hours');
  }
  if (minutesPart && prevTime.minutes !== minutes) {
    animateSlideUp(minutesPart, minutes, 'minutes');
  }
  if (secondsPart && prevTime.seconds !== seconds) {
    animateSlideUp(secondsPart, seconds, 'seconds');
  }

  prevTime = { hours, minutes, seconds };

  const options = { weekday: 'long', month: 'long', day: 'numeric' };
  const dateDisplay = document.getElementById('dateDisplay');
  const newDate = now.toLocaleDateString(undefined, options);
  if (dateDisplay.textContent !== newDate) {
    dateDisplay.textContent = newDate;
    // Optionally animate date change if you want
  }
}


setInterval(updateTime, 1000);

// Initial setup
setGradient(getSavedGradientIdx());
loadQuote();
enableQuoteEditing();
updateTime();

// Button event listeners
document.getElementById('cycleGradientBtn').addEventListener('click', cycleGradient);
document.getElementById('cycleQuoteBtn').addEventListener('click', cycleQuote);
