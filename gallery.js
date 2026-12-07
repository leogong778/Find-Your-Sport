(() => {
  const cards = Array.from(document.querySelectorAll('.photo-card'));
  const dialog = document.querySelector('.photo-dialog');
  const image = dialog.querySelector('.photo-full');
  const title = dialog.querySelector('#photo-title');
  const credit = dialog.querySelector('.photo-credit');
  let selected = 0;

  function showPhoto(index) {
    selected = (index + cards.length) % cards.length;
    const card = cards[selected];
    const preview = card.querySelector('img');
    image.src = preview.src;
    title.textContent = card.querySelector('strong').textContent;
    credit.textContent = card.querySelector('.card-credit')?.textContent ?? '';
    credit.hidden = !credit.textContent;
  }

  for (const [index, card] of cards.entries()) {
    card.addEventListener('click', () => {
      showPhoto(index);
      dialog.showModal();
    });
  }
  dialog.querySelector('.photo-close').addEventListener('click', () => dialog.close());
  dialog.querySelectorAll('[data-photo-step]').forEach(button => {
    button.addEventListener('click', () => showPhoto(selected + Number(button.dataset.photoStep)));
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    showPhoto(selected + (event.key === 'ArrowLeft' ? -1 : 1));
  });
})();
