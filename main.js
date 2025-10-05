let products = [];
let editId = null;

const form = document.querySelector('#productForm');
const nameInput = document.querySelector('#productName');
const imageInput = document.querySelector('#productImage');
const priceInput = document.querySelector('#productPrice');
const stockInput = document.querySelector('#productStock');
const discountCheck = document.querySelector('#hasDiscount');
const discountBox = document.querySelector('#discountGroup');
const discountInput = document.querySelector('#discountPercent');
const addBtn = document.querySelector('#submitBtn');
const cancelBtn = document.querySelector('#cancelBtn');
const list = document.querySelector('#productsList');

document.addEventListener('DOMContentLoaded', () => {
  getFromStorage();
  renderList();
});

discountCheck.addEventListener('change', () => {
  discountBox.style.display = discountCheck.checked ? 'block' : 'none';
});

form.addEventListener('submit', e => {
  e.preventDefault();

  const product = {
    id: editId || Date.now(),
    name: nameInput.value.trim(),
    image: imageInput.value.trim() || 'https://via.placeholder.com/100x100?text=No+Image',
    price: parseFloat(priceInput.value),
    stock: parseInt(stockInput.value),
    hasDiscount: discountCheck.checked,
    discountPercent: discountCheck.checked ? parseInt(discountInput.value) || 0 : 0
  };

  if (editId) {
    const index = products.findIndex(item => item.id === editId);
    products[index] = product;
    editId = null;
    addBtn.textContent = "Mahsulot Qo'shish";
    cancelBtn.style.display = "none";
  } else {
    products.push(product);
  }

  saveToStorage();
  renderList();
  form.reset();
  discountBox.style.display = 'none';
});

cancelBtn.addEventListener('click', () => {
  editId = null;
  form.reset();
  discountBox.style.display = 'none';
  addBtn.textContent = "Mahsulot Qo'shish";
  cancelBtn.style.display = 'none';
});

function renderList() {
  if (products.length === 0) {
    list.innerHTML = `
      <tr>
        <td colspan="6" style="text-align:center; color:gray;">Hozircha mahsulot yo‘q</td>
      </tr>`;
    return;
  }

  list.innerHTML = products.map(p => {
    const newPrice = p.hasDiscount
      ? (p.price * (1 - p.discountPercent / 100)).toFixed(2)
      : p.price.toFixed(2);

    return `
      <tr>
        <td><img src="${p.image}" alt="${p.name}" width="60" height="60" style="object-fit:cover;border-radius:6px;"></td>
        <td>${p.name}</td>
        <td>
          ${p.hasDiscount
            ? `<s style="color:#999;">$${p.price.toFixed(2)}</s> <b>$${newPrice}</b>`
            : `$${p.price.toFixed(2)}`
          }
        </td>
        <td>${p.stock} dona</td>
        <td>${p.hasDiscount ? `-${p.discountPercent}%` : 'Yo‘q'}</td>
        <td>
          <button class="btn-edit" onclick="editProduct(${p.id})">✏️</button>
          <button class="btn-delete" onclick="deleteProduct(${p.id})">🗑️</button>
        </td>
      </tr>
    `;
  }).join('');
}

function editProduct(id) {
  const item = products.find(p => p.id === id);
  if (!item) return;

  nameInput.value = item.name;
  imageInput.value = item.image;
  priceInput.value = item.price;
  stockInput.value = item.stock;
  discountCheck.checked = item.hasDiscount;
  discountInput.value = item.discountPercent;
  discountBox.style.display = item.hasDiscount ? 'block' : 'none';

  editId = id;
  addBtn.textContent = "Saqlash";
  cancelBtn.style.display = "inline-block";

  form.scrollIntoView({ behavior: 'smooth' });
}

function deleteProduct(id) {
  if (!confirm("Bu mahsulotni o‘chirishni xohlaysizmi?")) return;
  products = products.filter(p => p.id !== id);
  saveToStorage();
  renderList();
}

function saveToStorage() {
  localStorage.setItem('products', JSON.stringify(products));
}

function getFromStorage() {
  const saved = localStorage.getItem('products');
  if (saved) products = JSON.parse(saved);
}
