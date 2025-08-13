const PRODUCTS = [
  { id: 1, title: "Product 1", price: 50.00, img: "assets/photo-1.jpg" },
  { id: 2, title: "Product 2", price: 60.00, img: "assets/photo-2.jpg" },
  { id: 3, title: "Product 3", price: 70.00, img: "assets/photo-3.jpg" },
  { id: 4, title: "Product 4", price: 80.00, img: "assets/photo-4.jpg" },
  { id: 5, title: "Product 5", price: 90.00, img: "assets/photo-5.jpg" },
  { id: 6, title: "Product 6", price: 100.00, img: "assets/photo-6.jpg" }
];

const state = { selected: {} };

const productsEl = document.getElementById("products");
const selectedListEl = document.getElementById("selected-list");
const progressEl = document.getElementById("progress");
const progressTextEl = document.getElementById("progress-text");
const discountEl = document.getElementById("discount-amount");
const subtotalEl = document.getElementById("subtotal-amount");
const ctaBtn = document.getElementById("cta");

function fmt(v) { return "$" + v.toFixed(1); }
console.log("state",state)
function renderProducts() {
  productsEl.innerHTML = "";
  PRODUCTS.forEach(p => {
    const card = document.createElement("div");
    card.className = "card";
    const isSelected = !!state.selected[p.id];
    card.innerHTML = `
      <img src="${p.img}" alt="${p.title}" />
      <div class="text-box">
        <div class="title">${p.title}</div>
        <div class="price">${fmt(p.price)}</div>
      </div>
      
        <div class="card-flexbox btn-toggle ${isSelected ? 'selected' : ''}" data-id="${p.id}">
        ${isSelected ? "Added to Bundle" : "Add to Bundle"}
        ${isSelected ? `<img class="svg-image" src="assets/Check.svg" alt="Check" />` : `<img class="svg-image" src="assets/Plus.svg" alt="Plus" />`}
        </div>
        
      
    `;
    productsEl.appendChild(card);
  });

  document.querySelectorAll(".btn-toggle").forEach(btn => {
    btn.addEventListener("click", toggleProduct);
  });
}


function toggleProduct(e) {
  const id = Number(e.target.dataset.id);
  const product = PRODUCTS.find(p => p.id === id);
  
  if (state.selected[id]) {
    delete state.selected[id];
  }
   else {
    state.selected[id] = { product, qty: 1 };
  }
  console.log("state",state)
  refreshAll();
  console.log("state",state)
  // Trigger stretch animation on button
  e.target.classList.add("stretch");
  setTimeout(() => e.target.classList.remove("stretch"), 300);
}


function renderSelectedList() {
  selectedListEl.innerHTML = "";

  const selectedItems = Object.values(state.selected);

  selectedItems.forEach(entry => {
    const div = document.createElement("div");
    div.className = "selected-item";
    div.innerHTML = `
      <img src="${entry.product.img}" alt="${entry.product.title}" />
      <div>
        <div class="title">${entry.product.title}</div>
        <div class="price">${fmt(entry.product.price)}</div>
        <div class="qty-controls">
          <button class="btn-minus" data-id="${entry.product.id}">−</button>
          <span>${entry.qty}</span>
          <button class="btn-plus" data-id="${entry.product.id}">+</button>
        </div>
      </div>
      <img data-id="${entry.product.id}" class="svg-image-delete" src="assets/Delete.svg" alt="Delete" />
    `;
    selectedListEl.appendChild(div);
  });

  const remainingSlots = 3 - selectedItems.length;
  for (let i = 0; i < remainingSlots; i++) {
    const skeleton = document.createElement("div");
    skeleton.className = "selected-item skeleton";
    skeleton.innerHTML = `
      <div class="skeleton-img"></div>
      <div class="skeleton-text"></div>
    `;
    selectedListEl.appendChild(skeleton);
  }

  document.querySelectorAll(".svg-image-delete").forEach(btn => {
    btn.addEventListener("click", e => {
      const id = Number(e.target.dataset.id);
      delete state.selected[id];
      refreshAll();
    });
  });

  document.querySelectorAll(".btn-plus").forEach(btn => {
    btn.addEventListener("click", e => {
      const id = Number(e.target.dataset.id);
      state.selected[id].qty++;
      recalc();
      refreshAll();
    });
  });

  document.querySelectorAll(".btn-minus").forEach(btn => {
    btn.addEventListener("click", e => {
      const id = Number(e.target.dataset.id);
      if (state.selected[id].qty > 1) {
        state.selected[id].qty--;
      } else {
        delete state.selected[id];
      }
      refreshAll();
    });
  });
}


function recalc() {
  let totalItems = Object.values(state.selected).reduce((sum, s) => sum + s.qty, 0);
  let rawSum = Object.values(state.selected).reduce((sum, s) => sum + s.product.price * s.qty, 0);
  let discount = totalItems >= 3 ? rawSum * 0.3 : 0;
  let subtotal = rawSum - discount;

  progressEl.style.width = `${Math.min(100, (totalItems / 3) * 100)}%`;
  discountEl.textContent = discount > 0 ? "- " + fmt(discount) : "—$0.00";
  subtotalEl.textContent = fmt(subtotal);
  console.log("qyt1",totalItems)
  ctaBtn.disabled = totalItems < 3;
}

function refreshAll() {
  renderProducts();
  renderSelectedList();
  recalc();
}

ctaBtn.addEventListener("click", () => {
  ctaBtn.innerHTML="Added to Cart"
  console.log("Bundle:", state.selected);
  alert("you don’t need to connect to cart or checkout");
});

renderProducts();
refreshAll();
