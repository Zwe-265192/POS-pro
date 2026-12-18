// ===== Data =====
let products = JSON.parse(localStorage.getItem("pos_products") || "[]");
let cart = [];
let salesHistory = JSON.parse(localStorage.getItem("pos_sales") || "[]");
let editingProductIndex = -1;

// DOM Elements
const productGrid = document.getElementById("productGrid");
const searchProduct = document.getElementById("searchProduct");
const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");
const checkoutBtn = document.getElementById("checkoutBtn");
const clearCartBtn = document.getElementById("clearCartBtn");
const addProductBtn = document.getElementById("addProductBtn");
const productModal = document.getElementById("productModal");
const productForm = document.getElementById("productForm");
const cancelProductBtn = document.getElementById("cancelProductBtn");
const productModalTitle = document.getElementById("productModalTitle");
const checkoutModal = document.getElementById("checkoutModal");
const checkoutForm = document.getElementById("checkoutForm");
const paymentMethod = document.getElementById("paymentMethod");
const codFields = document.getElementById("codFields");
const finalTotal = document.getElementById("finalTotal");
const cancelCheckoutBtn = document.getElementById("cancelCheckoutBtn");
const receiptModal = document.getElementById("receiptModal");
const receiptContent = document.getElementById("receiptContent");
const printReceiptBtn = document.getElementById("printReceiptBtn");
const closeReceiptBtn = document.getElementById("closeReceiptBtn");
const historyList = document.getElementById("historyList");
const todaySales = document.getElementById("todaySales");
const totalProducts = document.getElementById("totalProducts");

// ===== Render Products =====
function renderProducts(filter = "") {
    productGrid.innerHTML = "";
    const filtered = products.filter(p => p.name.toLowerCase().includes(filter.toLowerCase()));

    if (filtered.length === 0) {
        productGrid.innerHTML = `<div class="empty-cart" style="grid-column:1/-1;">ပစ္စည်း မရှိသေးပါ။ "ပစ္စည်းအသစ်" ကို နှိပ်ပါ။</div>`;
        return;
    }

    filtered.forEach((p, idx) => {
        const originalIndex = products.indexOf(p);
        const div = document.createElement("div");
        div.className = "product-card" + (p.stock <= 0 ? " out-of-stock" : "");
        div.innerHTML = `
            <div class="product-name">${p.name}</div>
            <div class="product-price">${p.price} Ks</div>
            <div class="product-stock">Stock: ${p.stock}</div>
            <div class="product-actions">
                <button class="qty-btn" onclick="editProduct(${originalIndex}); event.stopPropagation();">✏️</button>
                <button class="remove-btn" onclick="deleteProduct(${originalIndex}); event.stopPropagation();">🗑️</button>
            </div>
        `;
        div.addEventListener("click", () => {
            if (p.stock > 0) addToCart(originalIndex);
        });
        productGrid.appendChild(div);
    });

    totalProducts.textContent = products.length;
}

// ===== Add to Cart =====
function addToCart(index) {
    const product = products[index];
    if (product.stock <= 0) return;

    const existing = cart.find(c => c.id === index);
    if (existing) {
        if (existing.qty < product.stock) {
            existing.qty++;
        } else {
            alert("Stock မလောက်တော့ပါ။");
            return;
        }
    } else {
        cart.push({ id: index, name: product.name, price: product.price, qty: 1 });
    }
    renderCart();
}

// ===== Render Cart =====
function renderCart() {
    cartItems.innerHTML = "";
    if (cart.length === 0) {
        cartItems.innerHTML = `<div class="empty-cart">ဈေးခြင်းတောင်း ဗလာဖြစ်နေပါသည်။</div>`;
        cartCount.textContent = 0;
        cartTotal.textContent = "0 Ks";
        checkoutBtn.disabled = true;
        return;
    }

    let total = 0;
    let count = 0;

    cart.forEach((item, idx) => {
        total += item.price * item.qty;
        count += item.qty;
        const div = document.createElement("div");
        div.className = "cart-item";
        div.innerHTML = `
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">${item.price} Ks</div>
            </div>
            <div class="cart-item-controls">
                <button class="qty-btn" onclick="decreaseQty(${idx})">−</button>
                <span class="qty-value">${item.qty}</span>
                <button class="qty-btn" onclick="increaseQty(${idx})">+</button>
                <button class="remove-btn" onclick="removeFromCart(${idx})">✕</button>
            </div>
        `;
        cartItems.appendChild(div);
    });

    cartCount.textContent = count;
    cartTotal.textContent = total.toLocaleString() + " Ks";
    checkoutBtn.disabled = false;
}

function increaseQty(idx) {
    const item = cart[idx];
    const product = products[item.id];
    if (item.qty < product.stock) {
        item.qty++;
        renderCart();
    } else {
        alert("Stock မလောက်တော့ပါ။");
    }
}

function decreaseQty(idx) {
    if (cart[idx].qty > 1) {
        cart[idx].qty--;
        renderCart();
    } else {
        removeFromCart(idx);
    }
}

function removeFromCart(idx) {
    cart.splice(idx, 1);
    renderCart();
}

clearCartBtn.addEventListener("click", () => {
    if (cart.length === 0) return;
    if (confirm("ဈေးခြင်းတောင်းကို ရှင်းမှာသေချာလား?")) {
        cart = [];
        renderCart();
    }
});

// ===== Product Management =====
addProductBtn.addEventListener("click", () => {
    editingProductIndex = -1;
    productModalTitle.textContent = "ပစ္စည်းအသစ်ထည့်";
    productForm.reset();
    productModal.classList.add("active");
});

window.editProduct = function(index) {
    editingProductIndex = index;
    const p = products[index];
    productModalTitle.textContent = "ပစ္စည်းပြင်ဆင်";
    document.getElementById("p_name").value = p.name;
    document.getElementById("p_price").value = p.price;
    document.getElementById("p_stock").value = p.stock;
    document.getElementById("p_category").value = p.category || "";
    productModal.classList.add("active");
};

window.deleteProduct = function(index) {
    if (confirm("ဒီပစ္စည်းကို ဖျက်မှာသေချာလား?")) {
        products.splice(index, 1);
        saveProducts();
        renderProducts();
    }
};

productForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const newProduct = {
        name: document.getElementById("p_name").value.trim(),
        price: parseFloat(document.getElementById("p_price").value),
        stock: parseInt(document.getElementById("p_stock").value),
        category: document.getElementById("p_category").value.trim()
    };

    if (editingProductIndex === -1) {
        products.push(newProduct);
    } else {
        products[editingProductIndex] = newProduct;
    }
    saveProducts();
    renderProducts();
    productModal.classList.remove("active");
});

cancelProductBtn.addEventListener("click", () => productModal.classList.remove("active"));

function saveProducts() {
    localStorage.setItem("pos_products", JSON.stringify(products));
}

// ===== Search =====
searchProduct.addEventListener("input", () => {
    renderProducts(searchProduct.value);
});

// ===== Checkout =====
checkoutBtn.addEventListener("click", () => {
    let total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    finalTotal.textContent = total.toLocaleString() + " Ks";
    paymentMethod.value = "Cash";
    codFields.style.display = "none";
    checkoutModal.classList.add("active");
});

paymentMethod.addEventListener("change", () => {
    codFields.style.display = paymentMethod.value === "COD" ? "block" : "none";
    updateFinalTotal();
});

document.getElementById("c_delivery").addEventListener("input", updateFinalTotal);

function updateFinalTotal() {
    let total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    if (paymentMethod.value === "COD") {
        total += parseFloat(document.getElementById("c_delivery").value || 0);
    }
    finalTotal.textContent = total.toLocaleString() + " Ks";
}

cancelCheckoutBtn.addEventListener("click", () => checkoutModal.classList.remove("active"));

checkoutForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const method = paymentMethod.value;
    let total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    const order = {
        date: new Date().toLocaleString("en-GB"),
        items: cart.map(c => ({ ...c })),
        total: total,
        method: method,
        customer: null
    };

    if (method === "COD") {
        const delivery = parseFloat(document.getElementById("c_delivery").value || 0);
        total += delivery;
        order.total = total;
        order.customer = {
            name: document.getElementById("c_name").value.trim(),
            phone: document.getElementById("c_phone").value.trim(),
            address: document.getElementById("c_address").value.trim(),
            delivery: delivery
        };
    }

    // Deduct Stock
    cart.forEach(item => {
        products[item.id].stock -= item.qty;
    });
    saveProducts();

    // Save Sales History
    salesHistory.push(order);
    localStorage.setItem("pos_sales", JSON.stringify(salesHistory));

    // Show Receipt
    showReceipt(order);
    checkoutModal.classList.remove("active");
});

function showReceipt(order) {
    let html = `<div class="receipt">
        <h3>ZMH POS</h3>
        <div style="text-align:center;font-size:11px;">${order.date}</div>
        <div class="divider-line"></div>`;
    order.items.forEach(item => {
        html += `<div class="item-row"><span>${item.name} x${item.qty}</span><span>${item.price * item.qty} Ks</span></div>`;
    });
    html += `<div class="divider-line"></div>`;
    if (order.customer) {
        html += `<div style="font-size:11px;margin-bottom:5px;">
            <strong>Customer:</strong> ${order.customer.name}<br>
            <strong>Phone:</strong> ${order.customer.phone}<br>
            <strong>Address:</strong> ${order.customer.address}<br>
            <strong>Delivery:</strong> ${order.customer.delivery} Ks
        </div><div class="divider-line"></div>`;
    }
    html += `<div class="item-row total-row"><span>Total</span><span>${order.total} Ks</span></div>`;
    html += `<div style="font-size:11px;margin-top:5px;"><strong>Payment:</strong> ${order.method}</div>`;
    html += `<div class="footer-msg">Thank you for shopping!<br>ZMH Graphic Design Studio</div></div>`;
    receiptContent.innerHTML = html;
    receiptModal.classList.add("active");
}

printReceiptBtn.addEventListener("click", () => {
    const printWindow = window.open("", "", "width=400,height=600");
    printWindow.document.write(receiptContent.innerHTML);
    printWindow.document.close();
    printWindow.print();
});

closeReceiptBtn.addEventListener("click", () => {
    receiptModal.classList.remove("active");
    cart = [];
    renderCart();
    renderHistory();
    renderProducts();
});

// ===== Sales History =====
function renderHistory() {
    historyList.innerHTML = "";
    if (salesHistory.length === 0) {
        historyList.innerHTML = `<div class="empty-cart">ရောင်းအားမှတ်တမ်း မရှိသေးပါ။</div>`;
        todaySales.textContent = "0 Ks";
        return;
    }

    let todayTotal = 0;
    const todayStr = new Date().toLocaleDateString("en-GB");

    salesHistory.slice().reverse().forEach(order => {
        if (order.date.startsWith(todayStr)) todayTotal += order.total;
        const div = document.createElement("div");
        div.className = "history-item";
        div.innerHTML = `
            <div class="history-info">
                <div>${order.items.map(i => `${i.name} x${i.qty}`).join(", ")}</div>
                <div class="history-date">${order.date}</div>
            </div>
            <div>
                <span class="history-total">${order.total} Ks</span>
                <span class="history-method ${order.method === "COD" ? "method-cod" : "method-cash"}">${order.method}</span>
            </div>
        `;
        historyList.appendChild(div);
    });

    todaySales.textContent = todayTotal.toLocaleString() + " Ks";
}

// ===== Initial Load =====
renderProducts();
renderCart();
renderHistory();
