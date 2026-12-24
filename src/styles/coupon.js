// Coupon: a ticket with a stub to tear off. The code comes from data-code on the slide.
// data-show, data-copy and data-copied on the slider change the button text.
add('coupon', {
  foot: 1, perView: '1 760:2',
  init(s) {
    const d = s.root.dataset;
    s.slides.forEach(x => {
      if (!x.dataset.code) return;
      const stub = el('div', 'ts__stub'), code = el('b'), copy = button('ts__copy'), tear = button('ts__tear');
      code.textContent = x.dataset.code;
      copy.textContent = d.copy || 'Copy code';
      tear.textContent = d.show || 'Show the code';
      code.hidden = copy.hidden = true;
      tear.onclick = () => {
        code.hidden = copy.hidden = false;
        tear.disabled = true;
        tear.classList.add('is-torn');
        copy.focus({ preventScroll: true });
      };
      copy.onclick = async () => {
        try {
          await navigator.clipboard.writeText(x.dataset.code);
          copy.textContent = d.copied || 'Copied';
          setTimeout(() => (copy.textContent = d.copy || 'Copy code'), 1800);
        } catch {
          getSelection().selectAllChildren(code); // no access to the clipboard: select it, ready to copy
        }
      };
      copy.setAttribute('aria-live', 'polite');
      stub.append(code, copy, tear);
      x.append(stub);
    });
  }
});
