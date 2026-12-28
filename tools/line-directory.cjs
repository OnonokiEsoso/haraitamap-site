// Run node tools/line-directory.cjs after updating station pages or route order.
const fs = require('node:fs');
const path = require('node:path');
process.chdir(path.join(__dirname, '..'));
const read = file => fs.readFileSync(file, 'utf8');
const load = file => JSON.parse(read(file).split(' = ')[1].trim().replace(/;$/, ''));
const stations = load('stations-data.js').filter(s => s.link);
const { lines } = load('station-route-data.js');
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const byName = new Map(stations.map(s => [s.name, s]));
const seen = new Set();

function stationLink(name) {
  const station = byName.get(name);
  if (!station) throw Error(name);
  seen.add(name);
  const html = read(station.link);
  const inside = /data-ticket-gate="inside"|class="spot-head"><span class="in"/.test(html);
  const outside = /data-ticket-gate="outside"|class="spot-head"><span class="out"/.test(html);
  if (!inside && !outside) throw Error('No gate: ' + name);
  const note = name === '偕楽園駅' ? '臨時駅' : station.location.includes('利用可否は要確認') ? '要確認' : '';
  const label = (inside ? '<small>改札内</small>' : '') + (outside ? '<small class="outside">改札外</small>' : '');
  return '          <a href="' + station.link + '" data-reading="' + escape(station.reading) +
    '" data-gates="' + (inside ? 'in' : '') + (outside ? 'out' : '') + '"><strong>' +
    escape(name) + (note ? '<em>' + note + '</em>' : '') + '</strong><span>' + label + '</span></a>';
}

const options = [], sections = [];
for (const [name, order] of Object.entries(lines)) {
  const id = name === '北総線' ? 'hokuso' : stations.flatMap(s =>
    s.lines.map((label, i) => label === name ? s.lineIds[i] : null)).find(Boolean);
  if (!id) throw Error('Unknown line: ' + name);
  const names = [...new Set([...order, ...stations.filter(s => s.lineIds.includes(id)).map(s => s.name)])];
  const starts = id === 'joban' ? ['品川駅','取手駅','水戸駅','いわき駅','原ノ町駅'].map(n=>names.indexOf(n)) : [0];
  if (starts.includes(-1)) throw Error('Check Joban sections');
  const groups = starts.map((start,i)=>names.slice(start, starts[i+1]));
  const label = id === 'hokuso' ? '北総線（成田スカイアクセス線）' : name;
  options.push('          <option value="'+id+'">'+label+'（'+names.length+'駅）</option>');
  const parts = groups.map((group,i)=>{
    const title = groups.length > 1 ? '<h3>'+group[0]+' 〜 '+group.at(-1)+'</h3>' : '';
    return '        <div class="line-part" id="'+id+'-'+i+'">'+title+'\n          <div class="line-stations">\n'+
      group.map(stationLink).join('\n')+'\n          </div>\n        </div>';
  });
  const jumps = groups.length > 1 ? '        <nav aria-label="常磐線の区間" class="jump">'+groups.map((g,i)=>
    '<a href="#'+id+'-'+i+'">'+g[0].slice(0,-1)+'〜'+g.at(-1).slice(0,-1)+'</a>').join('')+'</nav>\n' : '';
  sections.push('      <section class="line-card" data-line-id="'+id+'" id="'+id+'">\n'+
    '        <h2>'+label+'<small>'+names.length+'駅</small></h2>\n'+jumps+parts.join('\n')+
    '\n        <a class="back" href="#line-list">絞り込みに戻る ↑</a>\n      </section>');
}
if (seen.size !== stations.length) throw Error('Missing station');
const original = read('lines.html');
function replaceBlock(html, key, content) {
  const start = '<!-- '+key+' -->', end = '<!-- /'+key+' -->';
  if (!html.includes(start) || !html.includes(end)) throw Error(key);
  return html.slice(0,html.indexOf(start)+start.length)+'\n'+content.join('\n')+'\n      '+html.slice(html.indexOf(end));
}
const updated = replaceBlock(replaceBlock(original,'routes',options),'directory',sections);
fs.writeFileSync('lines.html', updated.replace(/\r?\n/g,'\r\n'));
console.log(seen.size, 'stations in', sections.length, 'lines');
