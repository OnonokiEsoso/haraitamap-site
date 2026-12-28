(() => {
  const form = document.getElementById('filters');
  const route = form.querySelector('#route');
  const query = form.querySelector('#query');
  const cards = [...document.querySelectorAll('.line-card')];
  const normalize = text => text.normalize('NFKC').toLowerCase()
    .replace(/[\s　]/g,'').replace(/駅$/,'')
    .replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0)-96))
    .replace(/[ゖゕ]/g,'が');
  const search = new URLSearchParams(location.search);
  const initial = search.get('line');
  if (cards.some(c => c.id === initial)) route.value = initial;
  if (['in','out'].includes(search.get('gate'))) form.elements.gate.value = search.get('gate');
  const items = [...document.querySelectorAll('.line-stations a')].map(link => ({
    link, name: normalize(link.querySelector('strong').firstChild.textContent),
    reading: normalize(link.dataset.reading)
  }));

  function update() {
    const term = normalize(query.value), gate = form.elements.gate.value;
    const shown = new Set();
    for (const {link,name,reading} of items) {
      link.hidden = (gate !== 'all' && !link.dataset.gates.includes(gate)) ||
        !(name.includes(term) || reading.includes(term));
    }
    for (const card of cards) {
      const visible = card.querySelectorAll('.line-stations a:not([hidden])');
      card.hidden = (route.value && route.value !== card.id) || !visible.length;
      if (card.hidden) continue;
      visible.forEach(link => shown.add(link.href));
      card.querySelector('h2 small').textContent = visible.length + '駅';
      for (const part of card.querySelectorAll('.line-part')) {
        part.hidden = !part.querySelector('a:not([hidden])');
        const jump = card.querySelector('.jump a[href="#'+part.id+'"]');
        if (jump) jump.hidden = part.hidden;
      }
      const jumps = card.querySelector('.jump');
      if (jumps) jumps.hidden = jumps.querySelectorAll('a:not([hidden])').length < 2;
    }
    document.getElementById('matches').textContent = shown.size + '駅のトイレ案内';
    document.getElementById('empty').hidden = shown.size > 0;
  }
  form.addEventListener('submit', event => { event.preventDefault(); query.blur(); });
  function apply() {
    update();
    const url = new URL(location.href);
    url.hash = '';
    for (const [key,value] of [['line', route.value], ['gate', form.elements.gate.value]]) {
      if (value && value !== 'all') url.searchParams.set(key,value);
      else url.searchParams.delete(key);
    }
    if (location.protocol.startsWith('http') && url.href !== location.href) history.replaceState(null, '', url);
  }
  form.addEventListener('input', apply);
  form.addEventListener('reset', event => {
    event.preventDefault();
    route.value = '';
    query.value = '';
    form.elements.gate.value = 'all';
    apply();
  });
  window.addEventListener('pageshow', update);
  form.hidden = false;
  update();
})();