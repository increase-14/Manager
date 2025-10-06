let products = [];
let editId = null;
let cart = [];

const form = document.querySelector("#productForm");
const nameInput = document.querySelector("#name");
const imageInput = document.querySelector("#image");
const priceInput = document.querySelector("#price");
const stockInput = document.querySelector("#stock");
const hasDiscount = document.querySelector("#hasDiscount");
const discountBox = document.querySelector("#discountBox");
const discountInput = document.querySelector("#discount");
const addBtn = document.querySelector("#addBtn");
const cancelBtn = document.querySelector("#cancelBtn");
const list = document.querySelector("#list");

document.addEventListener("DOMContentLoaded", () => {
  loadData();
  renderProducts();
  renderCart();
});

hasDiscount.addEventListener("change", () => {
  discountBox.style.display = hasDiscount.checked ? "block" : "none";
});

form.addEventListener("submit", e => {
  e.preventDefault();

  const product = {
    id: editId || Date.now(),
    name: nameInput.value.trim(),
    image: imageInput.value.trim() || "https://via.placeholder.com/80",
    price: parseFloat(priceInput.value),
    stock: parseInt(stockInput.value),
    discount: hasDiscount.checked ? parseInt(discountInput.value) || 0 : 0
  };

  if (editId) {
    const i = products.findIndex(p => p.id === editId);
    products[i] = product;
    editId = null;
    addBtn.textContent = "Qo‘shish";
    cancelBtn.style.display = "none";
  } else {
    products.push(product);
  }

  saveData();
  renderProducts();
  form.reset();
  discountBox.style.display = "none";
});

cancelBtn.addEventListener("click", () => {
  form.reset();
  editId = null;
  discountBox.style.display = "none";
  addBtn.textContent = "Qo‘shish";
  cancelBtn.style.display = "none";
});

function renderProducts() {
  if (products.length === 0) {
    list.innerHTML = `<tr><td colspan="6" style="color:gray;">Mahsulot yo‘q</td></tr>`;
    return;
  }

  list.innerHTML = products.map(p => {
    const finalPrice = p.discount ? (p.price * (1 - p.discount / 100)).toFixed(2) : p.price.toFixed(2);
    return `
      <tr>
        <td><img src="${p.image}" width="60" height="60"></td>
        <td>${p.name}</td>
        <td>${p.discount ? `<s>$${p.price}</s> $${finalPrice}` : `$${p.price}`}</td>
        <td>${p.stock}</td>
        <td>${p.discount ? `-${p.discount}%` : "Yo‘q"}</td>
        <td>
          <button onclick="editProduct(${p.id})">renayme</button>
          <button onclick="deleteProduct(${p.id})">Delete</button>
          <button onclick="buyProduct(${p.id})">Buy</button>
        </td>
      </tr>
    `;
  }).join("");
}

function editProduct(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;

  nameInput.value = p.name;
  imageInput.value = p.image;
  priceInput.value = p.price;
  stockInput.value = p.stock;
  hasDiscount.checked = p.discount > 0;
  discountInput.value = p.discount;
  discountBox.style.display = hasDiscount.checked ? "block" : "none";

  editId = id;
  addBtn.textContent = "Saqlash";
  cancelBtn.style.display = "inline-block";
}

function deleteProduct(id) {
  if (!confirm("O‘chirishni xohlaysizmi?")) return;
  products = products.filter(p => p.id !== id);
  saveData();
  renderProducts();
}

function buyProduct(id) {
  const item = products.find(p => p.id === id);
  if (!item || item.stock <= 0) return alert("Mahsulot tugagan!");

  const found = cart.find(c => c.id === id);
  if (found) found.qty++;
  else cart.push({ ...item, qty: 1 });

  item.stock--;
  renderProducts();
  renderCart();
  saveData();
}

function renderCart() {
  const ul = document.querySelector("#cartList");
  const totalText = document.querySelector("#cartTotal");

  if (cart.length === 0) {
    ul.innerHTML = `<li style="color:gray;">Savat bo‘sh</li>`;
    totalText.textContent = "Jami: $0";
    return;
  }

  let total = 0;
  ul.innerHTML = cart.map(c => {
    const price = c.discount ? c.price * (1 - c.discount / 100) : c.price;
    total += price * c.qty;
    return `<li>${c.name} (${c.qty} dona) - $${price.toFixed(2)}</li>`;
  }).join("");

  totalText.textContent = `Jami: $${total.toFixed(2)}`;
}

function saveData() {
  localStorage.setItem("products", JSON.stringify(products));
}

function loadData() {
  const saved = localStorage.getItem("products");
  if (saved) products = JSON.parse(saved);
}
