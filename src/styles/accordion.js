// Accordion: panels open on hover, click or tap.
add('accordion', {
  fx: 1, side: 1, arrows: 0,
  init: s => s.track.addEventListener('pointerover', e => e.pointerType === 'mouse' && s.pick(e))
});
