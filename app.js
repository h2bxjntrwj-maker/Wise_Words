
const formatEl = document.getElementById('format');
const qtyEl = document.getElementById('qty');
const totalEl = document.getElementById('totalPrice');
const addBtn = document.getElementById('addToCart');
const cart = document.getElementById('cart');
const openCart = document.getElementById('openCart');
const closeCart = document.getElementById('closeCart');
const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const cartCount = document.getElementById('cartCount');
const backdrop = document.getElementById('backdrop');
const goCheckout = document.getElementById('goCheckout');
const openCheckoutLink = document.getElementById('openCheckout');
const checkoutModal = document.getElementById('checkoutModal');
const closeCheckout = document.getElementById('closeCheckout');
const checkoutForm = document.getElementById('checkoutForm');
const orderResult = document.getElementById('orderResult');
const yearEl = document.getElementById('year');

yearEl.textContent = new Date().getFullYear();

function priceForSelected(){
  const price = parseFloat(formatEl.selectedOptions[0].dataset.price);
  const qty = Math.max(1, parseInt(qtyEl.value || '1', 10));
  return (price * qty);
}
function redrawTotal(){
  totalEl.textContent = priceForSelected().toFixed(2) + " лв.";
}
formatEl.addEventListener('change', redrawTotal);
qtyEl.addEventListener('input', redrawTotal);
redrawTotal();

const cartState = {
  items: [],
  get total(){
    return this.items.reduce((s,i)=> s + i.price * i.qty, 0);
  },
  get count(){
    return this.items.reduce((s,i)=> s + i.qty, 0);
  }
};

function renderCart(){
  cartItems.innerHTML = '';
  if(cartState.items.length === 0){
    cartItems.innerHTML = '<p class="micro">Количката е празна.</p>';
  }
  cartState.items.forEach((it, idx)=>{
    const el = document.createElement('div');
    el.className = 'cart-item';
    el.innerHTML = `
      <div>
        <strong>${it.title}</strong>
        <div class="micro">${it.formatLabel}</div>
      </div>
      <div>x${it.qty}</div>
      <div>
        ${(it.qty*it.price).toFixed(2)} лв.
        <button class="remove" aria-label="Премахни">Премахни</button>
      </div>`;
    el.querySelector('.remove').addEventListener('click', ()=>{
      cartState.items.splice(idx,1);
      renderCart();
    });
    cartItems.appendChild(el);
  });
  cartTotal.textContent = cartState.total.toFixed(2) + " лв.";
  cartCount.textContent = cartState.count;
}

addBtn.addEventListener('click', ()=>{
  const price = parseFloat(formatEl.selectedOptions[0].dataset.price);
  const format = formatEl.value;
  const formatLabel = formatEl.selectedOptions[0].textContent;
  const qty = Math.max(1, parseInt(qtyEl.value||'1',10));

  const existing = cartState.items.find(i => i.format === format);
  if(existing){ existing.qty += qty; }
  else{
    cartState.items.push({
      title: "Мъдри думи",
      format,
      formatLabel,
      qty,
      price
    });
  }
  renderCart();
  openCartPanel();
});

function openCartPanel(){
  cart.classList.add('open');
  backdrop.hidden = false;
}
function closeCartPanel(){
  cart.classList.remove('open');
  backdrop.hidden = true;
}
openCart.addEventListener('click', openCartPanel);
closeCart.addEventListener('click', closeCartPanel);
backdrop.addEventListener('click', ()=>{
  closeCartPanel();
  closeCheckoutModal();
});

goCheckout.addEventListener('click', ()=>{
  if(cartState.items.length === 0){
    alert("Добавете поне един артикул.");
    return;
  }
  closeCartPanel();
  openCheckoutModal();
});
openCheckoutLink.addEventListener('click', (e)=>{
  e.preventDefault();
  openCheckoutModal();
});

function openCheckoutModal(){
  checkoutModal.hidden = false;
  backdrop.hidden = false;
  orderResult.hidden = true;
}
function closeCheckoutModal(){
  checkoutModal.hidden = true;
  backdrop.hidden = true;
}
closeCheckout.addEventListener('click', closeCheckoutModal);

checkoutForm.addEventListener('submit', (e)=>{
  e.preventDefault();
  const fd = new FormData(checkoutForm);
  const name = fd.get('name')?.trim();
  const email = fd.get('email')?.trim();
  const address = fd.get('address')?.trim();
  const city = fd.get('city')?.trim();
  const postcode = fd.get('postcode')?.trim();
  const payment = fd.get('payment');
  const agree = document.getElementById('agree').checked;

  if(!name || !email || !address || !city || !postcode || !payment || !agree){
    alert("Моля, попълнете всички полета и се съгласете с условията.");
    return;
  }
  const emailOK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const pcOK = /^\d{4}$/.test(postcode);
  if(!emailOK){ alert("Невалиден имейл."); return; }
  if(!pcOK){ alert("Невалиден пощенски код (4 цифри)."); return; }

  // Симулиране на „успешно“ плащане
  const orderId = 'MD-' + Math.random().toString(36).slice(2,8).toUpperCase();
  const summary = cartState.items.map(i => `• ${i.title} — ${i.formatLabel} × ${i.qty} = ${(i.qty*i.price).toFixed(2)} лв.`).join('<br>');
  const total = cartState.total.toFixed(2) + " лв.";

  orderResult.innerHTML = `
    <h4>Благодарим за поръчката!</h4>
    <p>Номер на поръчка: <strong>${orderId}</strong></p>
    <p><strong>Обобщение:</strong><br>${summary}</p>
    <p><strong>Общо:</strong> ${total}</p>
    <p class="micro">Това е демонстрация — не е извършено реално плащане.</p>
  `;
  orderResult.hidden = false;
  checkoutForm.reset();
  cartState.items = [];
  renderCart();
});

// Инициализация
renderCart();
