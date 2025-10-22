// Utilities
const el = id => document.getElementById(id);
const tzSelect = el('tzSelect'),
      timeDisplay = el('timeDisplay'),
      ampmEl = el('ampm'),
      dateDisplay = el('dateDisplay');
const toggle24Btn = el('toggle24'),
      themeBtn = el('themeBtn');

// Timezones
const timezones = [
  {label: 'Local', value: 'local'},
  {label: 'UTC', value: 'UTC'},
  {label: 'New York (America/New_York)', value: 'America/New_York'},
  {label: 'London (Europe/London)', value: 'Europe/London'},
  {label: 'Mumbai (Asia/Kolkata)', value: 'Asia/Kolkata'},
  {label: 'Tokyo (Asia/Tokyo)', value: 'Asia/Tokyo'},
  {label: 'Sydney (Australia/Sydney)', value: 'Australia/Sydney'}
];

// Populate dropdown
timezones.forEach(t => {
  const o = document.createElement('option');
  o.value = t.value;
  o.textContent = t.label;
  tzSelect.appendChild(o);
});

// State
let use24 = false;
let theme = localStorage.getItem('df_theme') || 'light';
let selectedTZ = localStorage.getItem('df_tz') || 'local';

// Theme
function applyTheme() {
  if(theme === 'dark'){
    document.documentElement.setAttribute('data-theme','dark');
    themeBtn.textContent = 'Light';
  } else {
    document.documentElement.removeAttribute('data-theme');
    themeBtn.textContent = 'Dark';
  }
  localStorage.setItem('df_theme', theme);
}
applyTheme();

// Helpers
function pad(n){ return n.toString().padStart(2,'0'); }
function formatDateParts(date, locale='en-US', tz) {
  const opts = { weekday:'long', year:'numeric', month:'long', day:'numeric', timeZone: tz || undefined };
  return new Intl.DateTimeFormat(locale, opts).format(date);
}
function getTimeParts(tz) {
  const now = new Date();
  if(!tz || tz === 'local') return {d: now};
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    hour12: false,
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    year:'numeric', month:'numeric', day:'numeric'
  });
  const parts = fmt.formatToParts(new Date()).reduce((acc,p)=>{ acc[p.type]=p.value; return acc; }, {});
  const iso = `${parts.year}-${parts.month.padStart(2,'0')}-${parts.day.padStart(2,'0')}T${parts.hour}:${parts.minute}:${parts.second}`;
  return {d: new Date(iso)};
}

// Render
function render(){
  const tz = selectedTZ === 'local' ? null : selectedTZ;
  const {d} = getTimeParts(tz);
  let hours = d.getHours();
  let minutes = d.getMinutes();
  let seconds = d.getSeconds();

  if(!use24){
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    ampmEl.style.display = 'block';
    ampmEl.textContent = ampm;
  } else {
    ampmEl.style.display = 'none';
  }

  timeDisplay.textContent = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  dateDisplay.textContent = formatDateParts(d, 'en-US', tz);
}

// Interval
let tickInterval = null;
function startTicker(){
  if(tickInterval) clearInterval(tickInterval);
  render();
  tickInterval = setInterval(render, 250);
}

// Controls
toggle24Btn.addEventListener('click', () => {
  use24 = !use24;
  toggle24Btn.textContent = use24 ? '12-hour' : '24-hour';
  localStorage.setItem('df_24', use24);
  startTicker();
});

themeBtn.addEventListener('click', () => {
  theme = (theme === 'dark') ? 'light' : 'dark';
  applyTheme();
});

tzSelect.addEventListener('change', e => {
  selectedTZ = e.target.value;
  localStorage.setItem('df_tz', selectedTZ);
  startTicker();
});

// Init
(function init(){
  use24 = localStorage.getItem('df_24') === 'true';
  toggle24Btn.textContent = use24 ? '12-hour' : '24-hour';
  if(!timezones.some(t=>t.value === selectedTZ)) selectedTZ = 'local';
  tzSelect.value = selectedTZ;
  startTicker();
})();
