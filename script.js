(function () {
  var cards = [].slice.call(document.querySelectorAll('.card'));
  var filters = [].slice.call(document.querySelectorAll('.filters button'));
  var grid = document.getElementById('grid');
  var count = document.getElementById('count');
  var dockCount = document.getElementById('dock-count');
  var cartBtn = document.getElementById('cart');
  var cartDialog = document.getElementById('cart-dialog');
  var cartItems = document.getElementById('cart-items');
  var cartEmpty = document.getElementById('cart-empty');
  var cartTotal = document.getElementById('cart-total');
  var subtotal = document.getElementById('subtotal');
  var checkoutForm = document.getElementById('checkout-form');
  var pickupStore = document.getElementById('pickup-store');
  var confirmation = document.getElementById('checkout-confirmation');
  var toast = document.getElementById('toast');
  var cart = Object.create(null);
  var timer;
  var formatCurrency = new Intl.NumberFormat('en-UG', {
    style: 'currency',
    currency: 'UGX',
    currencyDisplay: 'code',
    maximumFractionDigits: 0
  });

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(function () { toast.classList.remove('show'); }, 1800);
  }

  function createQuantityButton(label, action, name, text) {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'quantity-button';
    button.dataset.action = action;
    button.dataset.name = name;
    button.setAttribute('aria-label', label);
    button.textContent = text;
    return button;
  }

  function updateCart() {
    var names = Object.keys(cart);
    var totalCount = 0;
    var totalPrice = 0;
    cartItems.textContent = '';

    names.forEach(function (name) {
      var product = cart[name];
      totalCount += product.quantity;
      totalPrice += product.price * product.quantity;

      var item = document.createElement('li');
      item.className = 'cart-item';

      var details = document.createElement('div');
      details.className = 'cart-item-details';
      var title = document.createElement('strong');
      title.textContent = name;
      var price = document.createElement('span');
      price.textContent = formatCurrency.format(product.price) + ' each';
      details.appendChild(title);
      details.appendChild(price);

      var controls = document.createElement('div');
      controls.className = 'quantity-controls';
      controls.appendChild(createQuantityButton('Remove one ' + name, 'decrease', name, '−'));
      var quantity = document.createElement('span');
      quantity.textContent = product.quantity;
      quantity.setAttribute('aria-label', 'Quantity: ' + product.quantity);
      controls.appendChild(quantity);
      controls.appendChild(createQuantityButton('Add one ' + name, 'increase', name, '+'));

      item.appendChild(details);
      item.appendChild(controls);
      cartItems.appendChild(item);
    });

    count.textContent = totalCount;
    dockCount.textContent = totalCount;
    cartBtn.setAttribute('aria-label', 'Bag, ' + totalCount + (totalCount === 1 ? ' item' : ' items'));
    cartEmpty.hidden = totalCount > 0;
    cartTotal.hidden = totalCount === 0;
    checkoutForm.hidden = totalCount === 0;
    subtotal.textContent = formatCurrency.format(totalPrice);
    confirmation.hidden = true;
  }

  function openCart() {
    if (!cartDialog.open) cartDialog.showModal();
  }

  filters.forEach(function (button) {
    button.addEventListener('click', function () {
      var roast = button.dataset.roast;
      filters.forEach(function (filter) {
        filter.setAttribute('aria-pressed', String(filter === button));
      });
      cards.forEach(function (card) {
        card.hidden = !(roast === 'all' || card.dataset.roast === roast);
      });
    });
  });

  grid.addEventListener('click', function (event) {
    var button = event.target.closest('.add');
    if (!button) return;

    var card = button.closest('.card');
    var name = card.dataset.name;
    if (!cart[name]) cart[name] = { price: Number(card.dataset.price), quantity: 0 };
    cart[name].quantity++;
    updateCart();
    showToast(name + ' added to your bag');
  });

  cartItems.addEventListener('click', function (event) {
    var button = event.target.closest('button[data-action]');
    if (!button || !cart[button.dataset.name]) return;

    var product = cart[button.dataset.name];
    if (button.dataset.action === 'increase') {
      product.quantity++;
    } else {
      product.quantity--;
      if (product.quantity === 0) delete cart[button.dataset.name];
    }
    updateCart();
  });

  cartBtn.addEventListener('click', openCart);
  document.getElementById('dock-cart').addEventListener('click', openCart);
  document.getElementById('order-cta').addEventListener('click', openCart);
  document.getElementById('close-cart').addEventListener('click', function () {
    cartDialog.close();
  });
  document.getElementById('continue-shopping').addEventListener('click', function () {
    cartDialog.close();
  });
  cartDialog.addEventListener('click', function (event) {
    if (event.target === cartDialog) cartDialog.close();
  });

  checkoutForm.addEventListener('submit', function (event) {
    event.preventDefault();
    if (!Object.keys(cart).length || !pickupStore.value) return;

    var store = pickupStore.options[pickupStore.selectedIndex].textContent;
    confirmation.textContent = 'Demo complete: your bag is ready for pickup at ' + store +
      '. No payment was taken and no order was sent.';
    confirmation.hidden = false;
    checkoutForm.hidden = true;
  });

  updateCart();
})();
