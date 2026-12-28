// Run node tools/station-links.cjs after editing stations-data.js or station-route-data.js.
// Static links remain available without scripts or geolocation.
const fs = require('node:fs');
const path = require('node:path');
process.chdir(path.join(__dirname, '..'));
const read = file => fs.readFileSync(file, 'utf8');
function data(file, key) {
  const source = read(file).split('window.' + key + ' = ')[1];
  return JSON.parse(source.trim().replace(/;$/, ''));
}
const stations = data('stations-data.js', 'HARAITA_STATIONS').filter(s => s.link);
const { scores, lines } = data('station-route-data.js', 'HARAITA_ROUTE_DATA');
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const uncertain = new Set(['偕楽園駅', '日立木駅', 'Jヴィレッジ駅']);
const valid = s => /^stations\/[a-z0-9-]+\.html$/.test(s.link) && fs.existsSync(s.link);
if (!stations.every(valid)) throw Error('Missing station page');

function distance(a, b) {
  const rad = Math.PI / 180;
  const sq = deg => Math.sin(deg * rad / 2) ** 2;
  const h = sq(a.lat - b.lat) + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * sq(a.lng - b.lng);
  return 12742 * Math.asin(Math.sqrt(h));
}

function tile(href, name, detail) {
  return `<a href="${href}"><strong>${escape(name)}</strong><small>${detail.split('　').map(part => '<b>' + escape(part) + '</b>').join(' ')}</small><span aria-hidden="true">→</span></a>`;
}
function group(heading, links) {
  return links.length ? `<div><h3>${heading}</h3>${links.join('')}</div>` : '';
}
function linksFor(current, html) {
  const routes = Object.entries(lines).filter(([, names]) => names.includes(current.name));
  const candidates = stations.filter(s => s !== current && !uncertain.has(s.name)).map(s => {
    const route = routes.find(([, names]) => names.includes(s.name))?.[0];
    const score = s.ratingPending ? 0 : scores[s.name.slice(0, -1)] || 0;
    const gate = ['改札内', '改札外'].filter(label => s.location.includes(label)).join('・');
    return { s, route, score, gate, km: distance(current, s) };
  }).sort((a, b) => a.km - b.km);
  // These are straight-line distances between station coordinates, not walking routes.
  const nearby = candidates.filter(c => c.km <= 12).slice(0, 2);
  const same = candidates.filter(c => c.route && c.km <= 30 && !nearby.includes(c));
  const picks = same.filter(c => c.score >= 3).sort((a,b) => b.score - a.score || a.km - b.km);
  const chosen = (picks.length ? picks : same.filter(c => c.gate)).slice(0, 2);
  const nearLinks = nearby.map(({s, gate, km}) =>
    tile(path.basename(s.link), s.name, ['直線 約' + km.toFixed(1) + 'km', gate || s.lines[0]].join('　')));
  const routeLinks = chosen.map(({s, route, score, gate, km}) =>
    tile(path.basename(s.link), s.name, [route, picks.length ? '★' + score + '/5' : gate, '直線 約' + km.toFixed(1) + 'km'].join('　')));
  const cards = [...html.matchAll(/class="card"[^>]*id="([\w-]+)"[^>]*>\s*<div class="card-body">\s*<h3>([^<]+)<\/h3>/g)];
  const local = nearLinks.length ? [] : cards.slice(0, 2).map(([, id, label]) => tile('#'+id, label, 'この駅の案内に戻る'));
  const groups = [
    group('近くの掲載駅', nearLinks),
    group('この駅で探す', local),
    group(picks.length ? '同じ路線のおすすめ' : '同じ路線のほかの駅', routeLinks)
  ].filter(Boolean);
  if (!groups.length) throw Error(current.name);
  const lineLink = current.lineIds.length === 1
    ? '<a href="../lines.html?line=' + current.lineIds[0] + '">' + escape(current.lines[0]) + 'の駅一覧 →</a>'
    : '<a href="../lines.html">路線別の駅一覧 →</a>';
  const note = picks.length ? '<p>★は当サイトの駅おすすめ度です。現在の空き状況はわかりません。</p>' : '';
  return `<nav class="station-next" aria-label="ほかのトイレを探す">
        <h2>ほかのトイレを探す</h2>
        <div class="station-next-grid">${groups.join('\n          ')}</div>
${note ? "        " + note + "\n" : ""}        <div class="station-next-actions">
          ${lineLink}
          <a href="../index.html#search-panel">駅名・現在地で探す →</a>
        </div>
      </nav>`;
}

const updates = new Map();
for (const station of stations) {
  const html = read(station.link);
  const eol = html.includes('\r\n') ? '\r\n' : '\n';
  let next = html.replace(/^[ \t]*<nav class="spot-links" aria-label="常磐線の近くの駅">.*?<\/nav>\r?\n/m, '')
    .replace(/[ \t]*<nav class="station-next"[\s\S]*?<\/nav>\s*<\/main>/, '</main>');
  if (!next.includes('../station-next.css')) {
    next = next.replace('</head>', '<link rel="stylesheet" href="../station-next.css" />' + eol + '</head>');
  }
  next = next.replace(/\s*<\/main>/, () => eol + '    ' + linksFor(station, next).replaceAll('\n', eol) + eol + '  </main>');
  if (!next.includes('class="station-next"')) throw Error(station.link);
  if (next !== html) updates.set(station.link, next);
}
for (const [file, html] of updates) fs.writeFileSync(file, html);
console.log('Station pages updated:', updates.size);
