'use strict';

// Получаем модальное окно по id.
const orderDialog = document.getElementById('order-dialog');

// Получаем все кнопки заказа в карточках товаров.
const orderButtons = document.querySelectorAll('.product-card__button');

// Получаем кнопку закрытия модального окна.
const closeDialogButton = document.getElementById('close-order-dialog');

// Получаем скрытое поле, в которое будет записан выбранный товар.
const selectedProductInput = document.getElementById('selected-product');

// Получаем подпись, которая показывает выбранный товар в форме.
const selectedProductTitle = document.getElementById('selected-product-title');

// Получаем форму заявки и сообщение об успешной отправке.
const orderForm = document.getElementById('order-form');
const successMessage = document.getElementById('success-message');

// Перебираем все кнопки «Заказать».
orderButtons.forEach((button) => {
  button.addEventListener('click', () => {
    // Получаем название товара из data-атрибута.
    const productName = button.dataset.product;

    // Записываем название товара в скрытое поле формы
    // и показываем его пользователю в заголовке формы.
    selectedProductInput.value = productName;
    selectedProductTitle.textContent = productName;

    // Предыдущее уведомление не должно мешать новой заявке.
    successMessage.hidden = true;

    // Открываем модальное окно.
    orderDialog.showModal();
  });
});

// Закрываем модальное окно по кнопке «Закрыть».
closeDialogButton.addEventListener('click', () => {
  orderDialog.close();
});

// Закрываем модальное окно по клику на затемнённую область вокруг него.
orderDialog.addEventListener('click', (event) => {
  if (event.target === orderDialog) {
    orderDialog.close();
  }
});

// Снимаем красную подсветку с поля, как только пользователь исправил его.
['input', 'change'].forEach((eventName) => {
  orderForm.addEventListener(eventName, (event) => {
    const field = event.target;

    if (field.willValidate && field.checkValidity()) {
      field.removeAttribute('aria-invalid');
    }
  });
});

// При закрытии окна убираем оставшиеся отметки об ошибках:
// новая заявка должна начинаться с чистого вида формы.
orderDialog.addEventListener('close', () => {
  orderForm.querySelectorAll('[aria-invalid]').forEach((field) => {
    field.removeAttribute('aria-invalid');
  });
});

// Обрабатываем отправку формы.
orderForm.addEventListener('submit', (event) => {
  // Отменяем стандартную отправку формы,
  // потому что backend пока не подключён.
  event.preventDefault();

  // Сбрасываем предыдущие признаки ошибок.
  const formElements = Array.from(orderForm.elements);

  formElements.forEach((element) => {
    if (element.willValidate) {
      element.removeAttribute('aria-invalid');
    }
  });

  // Проверяем встроенные HTML-ограничения формы.
  if (!orderForm.checkValidity()) {
    formElements.forEach((element) => {
      if (element.willValidate && !element.checkValidity()) {
        element.setAttribute('aria-invalid', 'true');
      }
    });

    // Показываем стандартные сообщения браузера.
    orderForm.reportValidity();
    return;
  }

  // Показываем сообщение об успешной отправке.
  successMessage.hidden = false;

  // Очищаем форму и возвращаем подпись товара в исходное состояние.
  orderForm.reset();
  selectedProductInput.value = '';
  selectedProductTitle.textContent = 'не выбран';

  // Закрываем модальное окно.
  orderDialog.close();
});
