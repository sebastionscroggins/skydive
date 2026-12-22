// Restaurant-local time, whatever time zone the visitor is in.
const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit',
  weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
}).formatToParts(new Date()).map(p => [p.type, p.value]));
const today = `${parts.year}-${parts.month}-${parts.day}`;
const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
const hour = +parts.hour + parts.minute / 60;

// Holiday notices disappear after their date.
const notices = document.querySelector('.notices');
notices.querySelectorAll('[data-until]').forEach(n => { if (today > n.dataset.until) n.remove(); });
if (!notices.children.length) notices.remove();

// Open now? [opens, closes] per weekday, Sunday first. Keep in step with the hours table.
const HOURS = [[12, 23], [16, 23], [16, 23], [12, 23], [12, 23], [12, 24], [12, 24]];
const HOLIDAYS = ['01-01', '12-24', '12-25', '12-31'];
const label = h => h === 12 ? 'noon' : h === 24 ? 'midnight' : `${h - 12}pm`;
const status = document.getElementById('status');
const [opens, closes] = HOURS[day];
status.textContent = HOLIDAYS.includes(today.slice(5)) ? 'Holiday hours may differ today.'
  : hour < opens ? `Opens today at ${label(opens)}`
  : hour < closes ? `Open now until ${label(closes)}`
  : `Closed for the night. Opens tomorrow at ${label(HOURS[(day + 1) % 7][0])}`;
if (HOLIDAYS.includes(today.slice(5))) {
  const call = document.createElement('a');
  call.href = 'tel:+16092680600';
  call.textContent = 'Call (609) 268-0600';
  status.append(' ', call);
}
status.hidden = false;
document.querySelectorAll('.hours tr').forEach(r =>
  r.classList.toggle('today', r.dataset.days.split(' ').includes(String(day))));

// Pick a side plate to bring it to the center of the table.
const img = document.getElementById('plate-img');
const sides = [...document.querySelectorAll('.side-plates button')];
sides.forEach(b => b.addEventListener('click', () => {
  sides.forEach(s => s.setAttribute('aria-pressed', s === b));
  img.src = b.querySelector('img').src;
  img.alt = b.dataset.name;
  document.getElementById('plate-name').textContent = b.dataset.name;
  document.getElementById('plate-price').textContent = b.dataset.price;
  const plate = img.parentElement;
  plate.classList.remove('swap');
  void plate.offsetWidth;
  plate.classList.add('swap');
}));

// Menu tabs. Without JavaScript every menu simply shows.
const tabs = [...document.querySelectorAll('[role=tab]')];
function select(tab, focus) {
  tabs.forEach(t => {
    const on = t === tab;
    t.setAttribute('aria-selected', on);
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
  });
  if (focus) tab.focus();
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => select(t));
  t.addEventListener('keydown', e => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (step) { e.preventDefault(); select(tabs[(i + step + tabs.length) % tabs.length], true); }
  });
});
select(tabs[0]);
document.querySelectorAll('[data-tab]').forEach(a =>
  a.addEventListener('click', () => select(document.getElementById(a.dataset.tab))));
