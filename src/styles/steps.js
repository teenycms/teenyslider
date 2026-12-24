// Steps: numbered onboarding with Back and Next. Step names come from data-title.
// data-back and data-next on the slider change the button text.
add('steps', {
  fx: 1, hide: 1, nav: 'step',
  dress(b, slide, k) {
    const n = el('b'), t = el('span');
    n.textContent = k + 1;
    t.textContent = slide.dataset.title || '';
    if (t.textContent) b.removeAttribute('aria-label'); // named by its number and title
    b.append(n, t);
  },
  init(s) {
    if (!s.prevBtn) return;
    const foot = el('div', 'ts__foot');
    [[s.prevBtn, s.root.dataset.back || 'Back'], [s.nextBtn, s.root.dataset.next || 'Next']].forEach(([b, text]) => {
      b.className = 'ts__go';
      b.textContent = text;
      b.removeAttribute('aria-label');
    });
    foot.append(s.prevBtn, s.nextBtn);
    s.root.append(foot);
  }
});
