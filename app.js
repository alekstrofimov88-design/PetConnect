const listings = {
  bruno: {
    title: 'Выгул Бруно',
    district: 'Петроградский район',
    description: 'Бруно нужен вечерний выгул примерно на 40 минут. Он дружелюбный и гуляет на поводке.',
    reward: '100 PetPoints за выгул',
    photo: 'assets/bruno.webp',
  },
  motya: {
    title: 'Передержка для Моти',
    district: 'Васильевский остров',
    description: 'Для Моти ищут спокойный дом на выходные. Корм, лоток и привычный плед передаст хозяйка.',
    reward: 'Условия передержки можно обсудить с владельцем.',
    photo: 'assets/motya.webp',
  },
  garden: {
    title: 'Прогулка в Таврическом саду',
    district: 'Центральный район',
    description: 'Совместная прогулка для хозяев с собаками. Встреча у входа со стороны Кирочной улицы.',
    reward: 'Участие бесплатное.',
    photo: 'assets/garden.webp',
  },
};

const cards = [...document.querySelectorAll('.listing')];
const filters = [...document.querySelectorAll('[data-filter]')];
const status = document.querySelector('#filter-status');
const dialog = document.querySelector('#site-dialog');
const title = document.querySelector('#dialog-title');
const content = document.querySelector('#dialog-content');
const offerTemplate = document.querySelector('#offer-template');
const draftKey = 'petconnect.offerDraft';

function filterListings(category) {
  for (const card of cards) {
    card.hidden = category !== 'all' && card.dataset.category !== category;
  }
  for (const filter of filters) {
    filter.setAttribute('aria-pressed', String(filter.dataset.filter === category));
  }
  status.textContent = `Показано объявлений: ${cards.filter((card) => !card.hidden).length}`;
}

for (const filter of filters) {
  filter.addEventListener('click', () => filterListings(filter.dataset.filter));
}
for (const link of document.querySelectorAll('[data-filter-link]')) {
  link.addEventListener('click', () => filterListings(link.dataset.filterLink));
}

function paragraph(text, className = '') {
  const element = document.createElement('p');
  element.textContent = text;
  element.className = className;
  return element;
}

function openDialog(heading, ...children) {
  title.textContent = heading;
  content.replaceChildren(...children);
  if (!dialog.open) dialog.showModal();
}

function openOffer() {
  const fragment = offerTemplate.content.cloneNode(true);
  const form = fragment.querySelector('form');
  const message = form.querySelector('[role="status"]');

  try {
    const draft = JSON.parse(localStorage.getItem(draftKey));
    for (const name of ['service', 'district', 'details']) {
      if (typeof draft?.[name] === 'string') form.elements.namedItem(name).value = draft[name];
    }
  } catch {
    // The form is still usable when storage is disabled or the saved draft is invalid.
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const draft = Object.fromEntries(new FormData(form));
    try {
      localStorage.setItem(draftKey, JSON.stringify(draft));
      message.textContent = 'Черновик сохранён в этом браузере.';
    } catch {
      message.textContent = 'Браузер заблокировал сохранение черновика.';
    }
  });
  openDialog('Предложить помощь', fragment);
}

document.querySelector('[data-open="offer"]').addEventListener('click', () => openOffer());
document.querySelector('[data-open="login"]').addEventListener('click', () => {
  openDialog('Вход в PetConnect', paragraph('Вход и регистрация появятся после подключения личных кабинетов.'));
});

for (const trigger of document.querySelectorAll('[data-listing]')) {
  trigger.addEventListener('click', () => {
    const listing = listings[trigger.dataset.listing];
    const image = document.createElement('img');
    image.className = 'dialog-listing-photo';
    image.src = listing.photo;
    image.alt = '';
    openDialog(
      listing.title,
      image,
      paragraph(listing.district, 'dialog-location'),
      paragraph(listing.description),
      paragraph(listing.reward),
      paragraph('Пример объявления.', 'dialog-note'),
    );
  });
}
