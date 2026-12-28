document.documentElement.classList.add('js');
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));
const box = document.querySelector('dialog');
document.querySelectorAll('.shot').forEach(b => b.onclick = () => {
  box.querySelector('img').src = b.querySelector('img').src;
  box.querySelector('p').textContent = b.dataset.title;
  box.showModal();
});
box.querySelector('button').onclick = () => box.close();
document.querySelector('#contact form').onsubmit = e => {
  e.preventDefault();   // connect your email or form service here
  e.target.querySelector('[role=status]').textContent = 'Demo form: your enquiry has not been sent yet.';
};

const panels = document.querySelectorAll('.panel');
panels.forEach(p => p.onclick = p.onmouseenter = () => panels.forEach(q => q.classList.toggle('on', q === p)));
const tabs = document.querySelectorAll('.tabs button');
tabs.forEach(t => t.onclick = () => {
  tabs.forEach(b => b.classList.toggle('on', b === t));
  document.querySelectorAll('.shot').forEach(s => s.hidden = t.textContent !== 'All' && s.dataset.cat !== t.textContent);
});
