// let data = document.querySelector('.product.all');
// let card = JSON.parse(localStorage.getItem('cart')) || []

//  function div(a){
//     return`
//      <div class="pro">
//         <div class="pro-card">
//           <img src="${a.image}" class="pro-img" />
//           <p class="pro-title">${a.title}</p>
//           <span class="pro-price">${a.text}</span>
//           <span class="pro-gramm">${a.textP}</span>
//           <button class="pro-btn">В корзину</button>
//          <button class="heart-two"><img src="./img/heart (2).png"/></button>
//         </div>
//       </div>
//     `
//  }

//  function div1(all){
//     let items = [ ];
//     all.map((a)=>{
//         items.push(div(a))
//     })
//     data.innerHTML = items.join('');
//  }
//  div1(data1)

let dataContainer = document.querySelector('.product.all'); // находим контейнер для товаров
let cartModal = document.querySelector('.cart-modal'); // находим модальное окно
let cartContent = document.querySelector('.cart-content'); // находим контент модального окна
let closeCart = document.getElementById('closeCart'); // находим кнопку закрытия
let cartItems = document.getElementById('cartItems'); // находим список товаров
let cartTotal = document.getElementById('cartTotal'); // находим общую сумму
let cartBtn = document.getElementById('cartBtn'); // находим кнопку корзины
let favBtn = document.querySelector('.heart'); // находим кнопку избранного

let cartBadge = document.createElement('span'); // создаём <span> для бейджа
cartBadge.className = 'cart-badge'; // даём этому спану CSS-класс 'cart-badge'
cartBtn.parentElement.appendChild(cartBadge); // добавляем спан в родителя кнопки

let favBadge = document.createElement('span'); // создаём <span> для бейджа избранного
favBadge.className = 'fav-badge'; // даём класс 'fav-badge'
favBtn.parentElement.appendChild(favBadge); // добавляем бейдж рядом с кнопкой избранного

// Модальное окно для избранного 
let favModal = document.createElement('div'); // создаём контейнер модального окна
favModal.className = 'fav-modal'; // назначаем класс
favModal.innerHTML = `
  <div class="fav-content">
    <span class="close-fav" id="closeFav">&times;</span>
    <h2>Избранное</h2>
    <ul id="favItems"></ul>
  </div>
`;
document.body.appendChild(favModal); // добавляем это модальное окно в конец <body>

let favItems = document.getElementById('favItems'); // находим созданный внутри favModal <ul>
let closeFav = document.getElementById('closeFav'); // находим кнопку закрытия избранного

let cart = JSON.parse(localStorage.getItem('cart')) || []; // загружаем данные корзины из localStorage
let favorites = JSON.parse(localStorage.getItem('favorites')) || []; // загружаем избранное из localStorage

// Создание карточки товара
function createCard(item) { // функция, которая по объекту item возвращает HTML-карточку товара
  const isFav = favorites.find(f => f.title === item.title); // проверяем, есть ли товар в избранном
  const heartIcon = isFav ? './img/heart.png' : './img/heart (2).png'; // выбираем иконку сердечка в зависимости от статуса
  return `
    <div class="pro">
      <div class="pro-card">
        <img src="${item.image}" class="pro-img" />
        <p class="pro-title">${item.title}</p>
        <span class="pro-price">${item.text}</span>
        <span class="pro-gramm">${item.textP}</span>
        <button class="pro-btn">В корзину</button>
        <button class="heart-two">избранное</button>
      </div>
    </div>
  `;
}

// Рендер товаров
function renderProducts(products) { // функция, которая отображает массив products в DOM
  dataContainer.innerHTML = products.map(createCard).join(''); // превращаем каждый объект в HTML через createCard и вставляем в контейнер

  const addButtons = document.querySelectorAll('.pro-btn'); // находим все кнопки "В корзину"
  const heartButtons = document.querySelectorAll('.heart-two'); // находим все кнопки "избранное"

  addButtons.forEach((btn, index) => { // для каждой кнопки "В корзину"
    btn.addEventListener('click', () => addToCart(products[index])); // вешаем обработчик, который вызывает addToCart с соответствующим товаром по индексу
  });

  heartButtons.forEach((btn, index) => { // для каждой кнопки "избранное"
    btn.addEventListener('click', () => toggleFavorite(products[index])); // вешаем обработчик, который вызывает toggleFavorite с соответствующим товаром по индексу
  });
}

// Добавление в корзину
function addToCart(product) { // функция для добавления товара в корзину
  const exists = cart.find(item => item.title === product.title); // проверяем, есть ли уже такой товар в массиве cart (по title)
  if (!exists) {
    cart.push(product); // добавляем товар в массив cart
    localStorage.setItem('cart', JSON.stringify(cart)); // сохраняем обновлённую корзину в localStorage
  }
  showCartItems(); // обновляем отображение корзины (список внутри модального окна)
  updateBadges(); // обновляем бейджи с количеством
  cartModal.classList.add('show'); // показываем модальное окно
  cartContent.classList.add('show'); // показываем содержание корзины
}

// Удаление из корзины 
function removeFromCart(index) {
  cart.splice(index, 1); // удаляем товар по индексу
  localStorage.setItem('cart', JSON.stringify(cart)); // сохраняем обновлённую корзину в localStorage
  showCartItems(); // обновляем отображение корзины
  updateBadges(); // обновляем бейджи
}

// Отображение корзины 
function showCartItems() {
  if (cart.length === 0) {
    cartItems.innerHTML = '<p>Корзина пуста</p>'; // показываем сообщение "Корзина пуста"
    cartTotal.textContent = 'Итого: 0 сом'; // сбрасываем сумму
    return;
  }

  cartItems.innerHTML = cart.map((item, index) => `
    <li>
      <div class="cart-item-info">
        <img src="${item.image}" class="cart-img" />
        <div>
          <span>${item.title}</span><br>
          <small>${item.text}</small>
        </div>
      </div>
      <button class="remove-btn" data-index="${index}">×</button>
    </li>
  `).join('');

  let total = cart.reduce((sum, item) => { // считаем общую сумму
    let price = parseInt(item.text); // пытаемся взять число из item.text
    return sum + (isNaN(price) ? 0 : price); // если parseInt дал NaN — добавляем 0, иначе добавляем цену
  }, 0);
  cartTotal.textContent = `Итого: ${total} сом`; // записываем итоговую сумму

  document.querySelectorAll('.remove-btn').forEach(btn => { // находим все кнопки удаления
    btn.addEventListener('click', e => { // вешаем обработчик
      const index = e.target.dataset.index; // берём индекс из data-index
      removeFromCart(index); // вызываем removeFromCart с этим индексом
    });
  });
}

// Добавление / удаление из избранного 
function toggleFavorite(product) {
  const index = favorites.findIndex(item => item.title === product.title); // ищем индекс товара в массиве favorites
  if (index === -1) {
    favorites.push(product); // добавляем в избранное
  } else {
    favorites.splice(index, 1); // удаляем из массива favorites
  }
  localStorage.setItem('favorites', JSON.stringify(favorites)); // сохраняем избранное в localStorage
  renderProducts(data1); // повторно рендерим продукты (чтобы обновились кнопки/вид карточек)
  updateBadges(); // обновляем бейджи
}

// Показ избранного 
function showFavorites() {
  if (favorites.length === 0) {
    favItems.innerHTML = '<p>Избранное пусто</p>';
    return;
  }

  favItems.innerHTML = favorites.map(item => ` 
    <li>
      <img src="${item.image}" class="cart-img" />
      <span>${item.title}</span>
      <button class="remove-fav-btn" data-title="${item.title}">×</button>
    </li>
  `).join('');

  document.querySelectorAll('.remove-fav-btn').forEach(btn => { // находим все кнопки удаления
    btn.addEventListener('click', e => { // вешаем обработчик
      const title = e.target.dataset.title; // берём title из data-title
      favorites = favorites.filter(item => item.title !== title); // удаляем из массива favorites
      localStorage.setItem('favorites', JSON.stringify(favorites)); // сохраняем избранное в localStorage
      showFavorites(); // повторно рендерим избранное
      renderProducts(data1); // повторно рендерим продукты
      updateBadges(); // обновляем бейджи
    });
  });
}

// Обновление уведомлений 
function updateBadges() {
  cartBadge.textContent = cart.length > 0 ? cart.length : '';
  favBadge.textContent = favorites.length > 0 ? favorites.length : '';
}

// Открытие корзины 
cartBtn.addEventListener('click', () => {
  cartModal.classList.add('show');
  cartContent.classList.add('show');
  showCartItems();
});

// Закрытие корзины 
closeCart.addEventListener('click', () => {
  cartModal.classList.remove('show');
  cartContent.classList.remove('show');
});

// Открытие избранного
favBtn.addEventListener('click', () => {
  favModal.classList.add('show');
  showFavorites();
});

// Закрытие избранного
closeFav.addEventListener('click', () => {
  favModal.classList.remove('show');
});

// Клик вне 
window.addEventListener('click', (e) => {
  if (e.target === cartModal) cartModal.classList.remove('show'); // закрыть корзину
  if (e.target === favModal) favModal.classList.remove('show'); // закрыть избранное
});

// Запуск 
renderProducts(data1);
updateBadges();

// Каталог
let catalogToggle = document.getElementById('catalogToggle'); // находим кнопку
let catalogMenu = document.getElementById('catalogMenu'); // находим меню

// Переключение видимости меню
catalogToggle.addEventListener('click', () => {
  catalogMenu.classList.toggle('show');
});

// Обработчик клика по категориям
catalogMenu.querySelectorAll('li').forEach(li => { // находим все пункты меню
  li.addEventListener('click', () => { // вешаем обработчик
    let category = li.dataset.category; // берём category из data-category

    if (category === 'Все') { 
      renderProducts(data1);
    } else {
      let filtered = data1.filter(item => item.category === category); // фильтруем данные
      renderProducts(filtered); 
    }

    catalogMenu.classList.remove('show'); // закрыть меню
  });
});





