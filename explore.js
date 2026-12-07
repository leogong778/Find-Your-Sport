// A numeric photo is a tile in the gallery. H tiles use the wider home scenes.
const profiles = {
  'Walking': [0, 'walking paths and parks', 'Comfortable shoes', 'Free on public paths', 'A short change of scenery with room for a conversation or a quiet break.'],
  'Mobility': [1, 'community recreation centers', 'A clear space to move', 'Free at home', 'A short reset between long stretches of sitting.'],
  'Power Walking': [2, 'walking tracks', 'Walking shoes', 'Free on public paths', 'Pick up the pace on a loop you can finish before your next commitment.'],
  'Running': [3, 'public running tracks', 'Running shoes', 'Free on public routes', 'Short stretches of running with walking breaks between them.'],
  'Calisthenics': [4, 'outdoor fitness parks', 'Clear floor space and a sturdy chair', 'Free at home', 'A mix of simple strength and movement exercises you can do in a small space.'],
  'Yoga': [5, 'beginner yoga classes', 'A mat or other comfortable surface', 'Free videos or paid classes', 'Follow a teacher through a slow sequence of poses.'],
  'Dance': [6, 'beginner dance classes', 'Shoes suited to the floor and space to move', 'Free videos or paid classes', 'Pick a song you like and learn one short combination.'],
  'Basketball': ['H0', 'basketball courts', 'Basketball, hoop and court shoes', 'Public courts may be free', 'Join a casual game with other players and agree on teams before you start.'],
  'Basketball Shooting': [7, 'basketball courts', 'Basketball and hoop', 'Public courts may be free', 'Practice shooting without needing to organize a full game.'],
  'Volleyball': [8, 'volleyball courts', 'Volleyball and a net', 'Court fees vary', 'A group game where each player can help keep the rally going.'],
  'Table Tennis': [9, 'table tennis clubs', 'Table, paddles and a ball', 'Table hire may apply', 'A quick indoor game for two or more people with short breaks between points.'],
  'Badminton': [10, 'badminton courts', 'Rackets, shuttlecock and a net', 'Court fees vary', 'Play singles or doubles, or see how long you can keep a rally going together.'],
  'Pickleball': [11, 'pickleball courts', 'Paddles, pickleball and a court', 'Court or rental fees may apply', 'A paddle game on a compact court with room for singles or doubles.'],
  'Swimming': ['H3', 'public swimming pools lap swim', 'Swimsuit and goggles', 'Pool admission may apply', 'Set your own rhythm in the water. This session assumes you can already swim independently.'],
  'Ice Skating': [12, 'ice skating rinks', 'Skates, helmet and gloves', 'Admission and skate rental may apply', 'A first session on the ice with time to practice balance and stopping.'],
  'Indoor Climbing': [13, 'indoor climbing gyms', 'Climbing shoes and gym-provided safety equipment', 'Gym entry, instruction and rentals may apply', 'Try beginner routes with an instructor who can introduce the gym and equipment.'],
  'Cycling': ['H1', 'bike paths', 'Bike and helmet', 'Free on public paths with your own bike', 'A relaxed ride to explore a familiar neighborhood or a new path.'],
  'Hiking': ['H2', 'hiking trailheads', 'Trail shoes, water, food and a route map', 'Parking or park entry may apply', 'Set aside a day to explore a marked trail with time for rest stops.'],
  'Downhill Mountain Biking': [14, 'downhill mountain bike parks', 'Mountain bike, full-face helmet and protective pads', 'Park access, lessons and rental fees may apply', 'Ride downhill on a marked mountain bike trail suited to your abilities.'],
  'Ski': [15, 'ski resorts beginner ski lessons', 'Skis, boots, helmet and warm layers', 'Budget for a lesson, lift access and rentals', 'Spend a day learning how to move on snow with a beginner lesson and breaks.'],
};
for (const activity of activities) {
  const [photo, venue, equipment, price, description] = profiles[activity.name];
  Object.assign(activity, { photo, venue, equipment, price, description });
}

function activityImage(activity) {
  const frame = document.createElement('span');
  frame.className = 'artwork';
  frame.setAttribute('aria-hidden', 'true');
  const image = document.createElement('span');
  const wide = typeof activity.photo === 'string';
  const tile = wide ? Number(activity.photo.slice(1)) : activity.photo;
  const columns = wide ? 2 : 4;
  image.className = wide ? 'wide-tile' : 'square-tile';
  image.style.backgroundPosition = (tile % columns) * 100 / (columns - 1) + '% ' +
    Math.floor(tile / columns) * 100 / (columns - 1) + '%';
  frame.append(image);
  return frame;
}

function durationLabel(minutes) {
  if (minutes < 60) return minutes + ' min';
  return minutes === 60 ? '1 hour' : minutes / 60 + ' hours';
}

function mapURL(activity) {
  const url = new URL('https://www.google.com/maps/search/');
  url.searchParams.set('api', '1');
  url.searchParams.set('query', activity.venue + ' near me');
  return url.href;
}

const activityDialog = document.createElement('dialog');
activityDialog.className = 'activity-dialog';
activityDialog.setAttribute('aria-labelledby', 'activity-title');
activityDialog.innerHTML = `
  <div class="sheet">
    <div class="picture"></div>
    <button class="close glass" type="button" aria-label="Close activity" autofocus>×</button>
    <div class="sheet-copy">
      <h2 id="activity-title"></h2>
      <p class="description"></p>
      <dl class="facts"></dl>
      <h3>How to start</h3>
      <p class="tip"></p>
      <div class="sheet-actions">
        <a class="glass map" target="_blank" rel="noopener noreferrer">Find Near Me</a>
        <button class="glass reroll" type="button">Try another</button>
      </div>
      <small>Opens a search in Google Maps.</small>
    </div>
  </div>`;
document.body.append(activityDialog);
const inDialog = selector => activityDialog.querySelector(selector);
inDialog('.close').addEventListener('click', () => activityDialog.close());
activityDialog.addEventListener('click', event => {
  if (event.target === activityDialog) activityDialog.close();
});
let lastActivity;
function openActivity(activity, random = false) {
  lastActivity = activity.name;
  const setting = activity.settings.length === 2 ? 'Indoors or outdoors' : activity.settings[0] ? 'Outdoors' : 'Indoors';
  const group = activity.company.map(value => ['Solo', 'Pair', 'Group'][value]).join(' · ');
  inDialog('.picture').replaceChildren(activityImage(activity));
  inDialog('#activity-title').textContent = activity.name;
  inDialog('.description').textContent = activity.description;
  inDialog('.tip').textContent = activity.startTip;
  const facts = [
    ['Time', 'About ' + durationLabel(activity.minutes)], ['Setting', setting], ['Company', group],
    ['Experience', ['Swimming', 'Downhill Mountain Biking', 'Basketball'].includes(activity.name) ? 'Basic skills recommended' : 'Beginner friendly'],
    ['Bring', activity.equipment], ['Cost', activity.price],
  ];
  inDialog('.facts').replaceChildren(...facts.map(([label, value]) => {
    const row = document.createElement('div');
    const term = document.createElement('dt');
    const detail = document.createElement('dd');
    term.textContent = label;
    detail.textContent = value;
    row.append(term, detail);
    return row;
  }));
  inDialog('.map').href = mapURL(activity);
  inDialog('.reroll').hidden = !random;
  if (!activityDialog.open) activityDialog.showModal();
  activityDialog.scrollTop = 0;
  window.revealSitePanel?.(inDialog('.sheet'));
}
function surprise() {
  const pool = activities.filter(activity => activity.name !== lastActivity);
  openActivity(pool[Math.floor(Math.random() * pool.length)], true);
}
inDialog('.reroll').addEventListener('click', surprise);
document.querySelectorAll('[data-surprise]').forEach(button => button.addEventListener('click', surprise));

function buildLibrary(gallery) {
  const filters = document.querySelector('.filters');
  const search = document.querySelector('#search');
  const choices = {
    All: () => true,
    Indoor: item => item.settings.includes(0),
    Outdoor: item => item.settings.includes(1),
    'With others': item => !item.company.includes(0),
    Adventure: item => item.adventure === 2,
    'No gear': item => item.gear === 0,
  };
  const cards = activities.map(activity => {
    const button = document.createElement('button');
    button.className = 'sport-card';
    button.type = 'button';
    const label = document.createElement('strong');
    label.textContent = activity.name;
    button.append(activityImage(activity), label);
    button.addEventListener('click', () => openActivity(activity));
    gallery.append(button);
    return { activity, button };
  });
  let currentFilter = 'All';
  function update() {
    const term = search.value.trim().toLowerCase();
    let shown = 0;
    for (const {activity, button} of cards) {
      const matches = (activity.name + ' ' + activity.venue).toLowerCase().includes(term);
      button.hidden = !matches || !choices[currentFilter](activity);
      if (!button.hidden) shown++;
    }
    document.querySelector('#empty').hidden = shown !== 0;
    for (const button of filters.children) button.setAttribute('aria-pressed', String(button.textContent === currentFilter));
  }
  for (const choice of Object.keys(choices)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'glass';
    button.textContent = choice;
    button.addEventListener('click', () => {
      currentFilter = choice;
      if (choice === 'All') search.value = '';
      update();
    });
    filters.append(button);
  }
  search.addEventListener('input', update);
  update();
}
const gallery = document.querySelector('.gallery');
if (gallery) buildLibrary(gallery);
