const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');

menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  nav.classList.toggle('open', !isOpen);
});

nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}));

document.querySelectorAll('.filter').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelector('.filter.active')?.classList.remove('active');
    button.classList.add('active');
    const filter = button.dataset.filter;
    document.querySelectorAll('.car-card').forEach((card) => {
      card.classList.toggle('is-hidden', filter !== 'all' && card.dataset.type !== filter);
    });
  });
});

const catalogFilter = document.querySelector('#catalog-filter');
if (catalogFilter) {
  const cards = [...document.querySelectorAll('.car-card')];
  const applyCatalogFilter = () => {
    const values = new FormData(catalogFilter);
    const minPrice = Number(values.get('minPrice')) || 0;
    const maxPrice = Number(values.get('maxPrice')) || Infinity;
    const minYear = Number(values.get('minYear')) || 0;
    const maxYear = Number(values.get('maxYear')) || Infinity;
    const maxMileage = Number(values.get('maxMileage')) || Infinity;
    const selectedMake = String(values.get('make') || '');
    const selectedModel = String(values.get('model') || '');
    const selectedTransmission = String(values.get('transmission') || '');
    const selectedFuel = String(values.get('fuel') || '');
    let visible = 0;
    cards.forEach((card) => {
      const match = Number(card.dataset.price) >= minPrice && Number(card.dataset.price) <= maxPrice
        && Number(card.dataset.year) >= minYear && Number(card.dataset.year) <= maxYear
        && Number(card.dataset.mileage) <= maxMileage
        && (!selectedMake || card.dataset.make === selectedMake)
        && (!selectedModel || card.dataset.model === selectedModel)
        && (!selectedTransmission || card.dataset.transmission === selectedTransmission)
        && (!selectedFuel || card.dataset.fuel === selectedFuel);
      card.classList.toggle('is-hidden', !match);
      if (match) visible += 1;
    });
    const count = catalogFilter.querySelector('.filter-count');
    count.textContent = visible ? `Показано автомобилей: ${visible}` : 'По этим параметрам автомобилей нет';
  };
  catalogFilter.addEventListener('submit', (event) => { event.preventDefault(); applyCatalogFilter(); });
  catalogFilter.addEventListener('reset', () => setTimeout(applyCatalogFilter, 0));
  catalogFilter.querySelectorAll('select').forEach((select) => select.addEventListener('change', applyCatalogFilter));
  catalogFilter.querySelectorAll('input[type="number"]').forEach((input) => input.addEventListener('input', applyCatalogFilter));
  document.querySelectorAll('.brand-tiles [data-brand]').forEach((tile) => tile.addEventListener('click', (event) => {
    event.preventDefault();
    catalogFilter.elements.make.value = tile.dataset.brand;
    catalogFilter.elements.model.value = '';
    applyCatalogFilter();
    document.querySelector('#cars').scrollIntoView({ behavior: 'smooth' });
  }));
}

const dialog = document.querySelector('.privacy-dialog');
if (dialog) {
  document.querySelectorAll('.privacy-open').forEach((button) => button.addEventListener('click', () => dialog.showModal()));
  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
}

document.querySelectorAll('.lead-form').forEach((form) => {
  const phone = form.querySelector('input[type="tel"]');
  phone.addEventListener('input', () => {
    let digits = phone.value.replace(/\D/g, '');
    if (digits.startsWith('8')) digits = `7${digits.slice(1)}`;
    else if (!digits.startsWith('7') && digits.length) digits = `7${digits}`;
    digits = digits.slice(0, 11);
    let formatted = digits;
    if (digits.length > 1) formatted = `+${digits[0]} (${digits.slice(1, 4)}${digits.length >= 4 ? ')' : ''}${digits.length > 4 ? ` ${digits.slice(4, 7)}` : ''}${digits.length > 7 ? `-${digits.slice(7, 9)}` : ''}${digits.length > 9 ? `-${digits.slice(9, 11)}` : ''}`;
    phone.value = formatted;
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const number = String(data.get('phone') || '').trim();
    if (number.replace(/\D/g, '').length !== 11) {
      phone.setCustomValidity('Введите номер телефона полностью.');
      phone.reportValidity();
      phone.setCustomValidity('');
      return;
    }
    const details = [...form.querySelectorAll('input:not([type="checkbox"]),select,textarea')]
      .filter((field) => field.value.trim())
      .map((field) => `${field.closest('label')?.childNodes[0]?.textContent.trim() || field.name}: ${field.value.trim()}`)
      .filter((line) => !line.startsWith('Номер телефона:') && !line.startsWith('Ваше имя:'));
    const subject = form.dataset.message || 'Обращение AutoLounge';
    const message = `Здравствуйте! ${subject}. ${details.join('. ')}. Имя: ${name}. Телефон: ${number}.`;
    const url = `https://wa.me/79287642044?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    form.querySelector('.form-result').textContent = 'Открылось сообщение WhatsApp — проверьте его и нажмите «Отправить».';
    form.reset();
  });
});

document.querySelectorAll('#year,.year').forEach((el) => { el.textContent = new Date().getFullYear(); });
