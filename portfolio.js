const get = selector => document.querySelector(selector);
const menu = get('#menu');
const nav = get('#nav');
const modal = get('#case');
const cases = [...document.querySelectorAll('template[id]')].map(item=>item.id);
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.onclick = () => setMenu(!nav.classList.contains('open'));
document.addEventListener('click', e => { if (!menu.contains(e.target)) setMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

const sections = [...nav.querySelectorAll('a')];
function highlight() {
  const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
  const active = bottom ? sections.at(-1) : sections.filter(a =>
    get(a.hash).getBoundingClientRect().top < innerHeight * .3).at(-1);
  sections.forEach(a => a === active ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'));
}
window.addEventListener('scroll',highlight,{passive:true});
highlight();

// WACC summary from the FY24–FY26 Excel model. Display values are percentages.
const wacc = [
  ['Oberoi Realty',12.74,12.87,12.73],
  ['DLF',14.34,14.65,14.50],
  ['Lodha Developers',15.24,15.76,14.72],
  ['Godrej Properties',14.02,14.01,12.07],
  ['Keystone Realtors',10.83,11.08,10.55]
];
function showModel() {
  const area = get('#model-data');
  area.innerHTML = '<fieldset><legend>Compare estimated WACC</legend><div class="years"></div></fieldset><div class="bars" aria-live="polite"></div><p>Oberoi Realty stayed close to 12.8% across all three years. Godrej Properties showed the largest change, falling nearly two percentage points between FY24 and FY26.</p>';
  const years = ['FY24','FY25','FY26'];
  function draw(year) {
    const bars = get('.bars');
    bars.replaceChildren();
    [...get('.years').children].forEach((el,i) => el.setAttribute('aria-pressed',String(year === i)));
    wacc.forEach(row => {
      const value = row[year+1];
      const bar = document.createElement('div');
      const line = document.createElement('span');
      line.style.width = value/18*100 + '%';
      bar.append(row[0],Object.assign(document.createElement('b'),{textContent:value.toFixed(2) + '%'}),line);
      bars.append(bar);
    });
  }
  years.forEach((year,i) => {
    const button = document.createElement('button');
    button.textContent = year;
    button.onclick = () => draw(i);
    get('.years').append(button);
  });
  draw(2);

}

const copy = get('.copy');
function route() {
  const key = location.hash.slice(1);
  if (!cases.includes(key)) {
    if (modal.open) modal.close();
    return;
  }
  get('article').replaceChildren(document.getElementById(key).content.cloneNode(true));
  if (key === 'realty') showModel();
  copy.textContent = 'Copy project link';
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
document.querySelectorAll('.project').forEach(link => link.onclick = e => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  history.pushState({project:true},'',link.hash);
  route();
});
modal.addEventListener('close',() => {
  if (!cases.includes(location.hash.slice(1))) return;
  if (history.state?.project) history.back();
  else {
    history.replaceState(null,'','#projects');
    get('#projects').scrollIntoView();
  }
});
modal.onclick = e => { if (e.target === modal) modal.close(); };
copy.onclick = async () => {
  try {
    await navigator.clipboard.writeText(location.href);
    copy.textContent = 'Project link copied';
  } catch { copy.textContent = location.href; }
};
window.addEventListener('hashchange',route);
route();

