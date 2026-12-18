'use strict';

/*
  ShopProject · КР №3.
  Один небольшой скрипт для всех страниц:
  доступное мобильное меню, модальная заявка, формы и фильтр каталога.
  Вся разметка и стили работают и без JavaScript: скрипт лишь улучшает сценарии.
*/

/* ---------- Доступное мобильное меню ---------- */
function initNavigation() {
  const header = document.querySelector('[data-header]');
  const toggle = document.querySelector('[data-nav-toggle]');
  const navigation = document.querySelector('[data-nav]');

  if (!header || !toggle || !navigation) {
    return;
  }

  // Только после загрузки скрипта меню сворачивается в кнопку-гамбургер.
  header.classList.add('nav-enhanced');
  toggle.hidden = false;

  const desktopQuery = window.matchMedia('(min-width: 900px)');
  const isOpen = () => header.classList.contains('is-nav-open');

  const setOpen = (open, returnFocus = false) => {
    header.classList.toggle('is-nav-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');

    if (!open && returnFocus) {
      toggle.focus();
    }
  };

  toggle.addEventListener('click', () => {
    setOpen(!isOpen());
  });

  navigation.addEventListener('click', (event) => {
    if (event.target.closest('a') && !desktopQuery.matches) {
      setOpen(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) {
      setOpen(false, true);
    }
  });

  document.addEventListener('click', (event) => {
    if (isOpen() && !header.contains(event.target)) {
      setOpen(false);
    }
  });

  const syncWithViewport = () => {
    if (desktopQuery.matches && isOpen()) {
      setOpen(false);
    }
  };

  if (typeof desktopQuery.addEventListener === 'function') {
    desktopQuery.addEventListener('change', syncWithViewport);
  } else {
    desktopQuery.addListener(syncWithViewport);
  }
}

/* ---------- Общая проверка форм ---------- */
function clearValidationState(form) {
  form.querySelectorAll('[aria-invalid]').forEach((field) => {
    field.removeAttribute('aria-invalid');
  });
}

function setupFormValidation(form, successMessage, onSuccess) {
  if (!form) {
    return;
  }

  const handleEdit = (event) => {
    const field = event.target;

    // Если пользователь уже исправил поле, красная подсветка исчезает сразу.
    if (field.willValidate && field.checkValidity()) {
      field.removeAttribute('aria-invalid');
    }

    // Новое действие пользователя начинает новую заявку.
    if (successMessage && !successMessage.hidden) {
      successMessage.hidden = true;
    }
  };

  form.addEventListener('input', handleEdit);
  form.addEventListener('change', handleEdit);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearValidationState(form);

    if (!form.checkValidity()) {
      Array.from(form.elements).forEach((field) => {
        if (field.willValidate && !field.checkValidity()) {
          field.setAttribute('aria-invalid', 'true');
        }
      });

      form.reportValidity();
      return;
    }

    if (successMessage) {
      successMessage.hidden = false;
    }

    form.reset();
    clearValidationState(form);

    if (typeof onSuccess === 'function') {
      onSuccess();
    }
  });
}

/* ---------- Заявка в модальном окне на главной и на странице order.html ---------- */
function initOrderForm() {
  const form = document.getElementById('order-form');

  if (!form) {
    return;
  }

  const dialog = document.getElementById('order-dialog');
  const closeButton = document.getElementById('close-order-dialog');
  const successMessage = document.getElementById('success-message');
  const selectedProduct = document.getElementById('selected-product');
  const selectedProductTitle = document.getElementById('selected-product-title');

  const setSelectedProduct = (productName) => {
    if (selectedProduct) {
      selectedProduct.value = productName;
    }

    if (selectedProductTitle) {
      selectedProductTitle.textContent = productName || 'не выбран';
    }
  };

  // На странице order.html товар может прийти из каталога или карточки товара.
  if (selectedProduct && dialog === null) {
    const requestedProduct = new URLSearchParams(window.location.search).get('product');

    if (requestedProduct && requestedProduct.length <= 80) {
      setSelectedProduct(requestedProduct);
    }
  }

  if (dialog) {
    const orderButtons = document.querySelectorAll('.product-card__button[data-product]');

    orderButtons.forEach((button) => {
      button.addEventListener('click', () => {
        setSelectedProduct(button.dataset.product);

        if (successMessage) {
          successMessage.hidden = true;
        }

        clearValidationState(form);
        dialog.showModal();
      });
    });

    if (closeButton) {
      closeButton.addEventListener('click', () => {
        dialog.close();
      });
    }

    // Клик по затемнённой области вокруг окна закрывает его.
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) {
        dialog.close();
      }
    });

    // После закрытия любым способом (кнопка, Esc, фон) убираем старые ошибки.
    dialog.addEventListener('close', () => {
      clearValidationState(form);
    });
  }

  setupFormValidation(form, successMessage, () => {
    setSelectedProduct('');
    if (dialog) {
      dialog.close();
    }
  });
}

/* ---------- Форма обратной связи на странице контактов ---------- */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const successMessage = document.getElementById('contact-success');

  if (form) {
    setupFormValidation(form, successMessage);
  }
}

/* ---------- Каталог: фильтр по категориям, сортировка и мобильная панель ---------- */
function initCatalog() {
  const grid = document.getElementById('catalog-grid');

  if (!grid) {
    return;
  }

  const form = document.getElementById('catalog-filters');
  const cards = Array.from(grid.querySelectorAll('.product-card'));
  const sortSelect = document.getElementById('catalog-sort');
  const countLabel = document.getElementById('catalog-count');
  const resultsTitle = document.getElementById('catalog-results-title');
  const emptyMessage = document.getElementById('catalog-empty');
  const filtersToggle = document.querySelector('[data-filters-toggle]');
  const mobileQuery = window.matchMedia('(max-width: 899px)');

  const categoryNames = {
    all: 'Все товары',
    audio: 'Аудио',
    work: 'Рабочее место',
    light: 'Освещение',
  };

  const getProductsLabel = (count) => {
    const lastTwo = count % 100;
    const lastOne = count % 10;

    if (lastOne === 1 && lastTwo !== 11) {
      return `Показан ${count} товар`;
    }

    if (lastOne >= 2 && lastOne <= 4 && !(lastTwo >= 12 && lastTwo <= 14)) {
      return `Показано ${count} товара`;
    }

    return `Показано ${count} товаров`;
  };

  const applyCatalogState = () => {
    const selectedCategory = form.querySelector('input[name="category"]:checked');
    const category = selectedCategory ? selectedCategory.value : 'all';
    const sortMode = sortSelect ? sortSelect.value : 'popular';

    const sortedCards = [...cards].sort((first, second) => {
      if (sortMode === 'price-asc') {
        return Number(first.dataset.price) - Number(second.dataset.price);
      }

      if (sortMode === 'price-desc') {
        return Number(second.dataset.price) - Number(first.dataset.price);
      }

      return Number(first.dataset.popularity) - Number(second.dataset.popularity);
    });

    sortedCards.forEach((card) => grid.appendChild(card));

    let visibleCount = 0;

    cards.forEach((card) => {
      const matches = category === 'all' || card.dataset.category === category;
      card.hidden = !matches;

      if (matches) {
        visibleCount += 1;
      }
    });

    if (countLabel) {
      countLabel.textContent = getProductsLabel(visibleCount);
    }

    if (resultsTitle) {
      resultsTitle.textContent = categoryNames[category] || 'Товары';
    }

    if (emptyMessage) {
      emptyMessage.hidden = visibleCount !== 0;
    }
  };

  form.addEventListener('change', (event) => {
    if (event.target.name === 'category' || event.target === sortSelect) {
      applyCatalogState();
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
  });

  // Сначала родное действие reset возвращает значения, затем обновляем сетку.
  form.addEventListener('reset', () => {
    window.setTimeout(applyCatalogState, 0);
  });

  // Кнопка «Фильтры и сортировка» нужна только на узких экранах.
  if (filtersToggle) {
    filtersToggle.hidden = false;

    const setFiltersOpen = (open) => {
      form.hidden = !open;
      filtersToggle.setAttribute('aria-expanded', String(open));
    };

    setFiltersOpen(!mobileQuery.matches);

    filtersToggle.addEventListener('click', () => {
      setFiltersOpen(form.hidden);
    });

    const syncPanelWithViewport = () => {
      setFiltersOpen(!mobileQuery.matches);
    };

    if (typeof mobileQuery.addEventListener === 'function') {
      mobileQuery.addEventListener('change', syncPanelWithViewport);
    } else {
      mobileQuery.addListener(syncPanelWithViewport);
    }
  }

  applyCatalogState();
}

initNavigation();
initOrderForm();
initContactForm();
initCatalog();
