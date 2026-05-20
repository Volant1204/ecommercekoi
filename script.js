// Data produk default (akan diambil dari localStorage)
let products = [];
let cart = [];
let currentUser = null;
let currentPage = 'home';
let currentFilter = 'all';
let currentSearch = '';
let currentSort = 'default';

// Load data dari localStorage
function loadData() {
    const storedProducts = localStorage.getItem('koi_products');
    if (storedProducts) {
        products = JSON.parse(storedProducts);
    } else {
        // Data default
        products = [
            { id: 1, name: "Koi Kohaku", desc: "Merah & putih solid premium", price: 850000, image: "https://placehold.co/400x300/2c9f6b/white?text=Kohaku", badge: "Best Seller", category: "kohaku" },
            { id: 2, name: "Koi Sanke", desc: "Perpaduan putih, merah, hitam", price: 950000, image: "https://placehold.co/400x300/ff8c42/white?text=Sanke", badge: "Premium", category: "sanke" },
            { id: 3, name: "Koi Showa", desc: "Hitam pekat dengan aksen merah", price: 1250000, image: "https://placehold.co/400x300/3b2f2f/white?text=Showa", badge: "Limited", category: "showa" },
            { id: 4, name: "Koi Tancho", desc: "Lingkaran merah di kepala", price: 1750000, image: "https://placehold.co/400x300/ec5e2a/white?text=Tancho", badge: "Langka", category: "tancho" },
            { id: 5, name: "Koi Ogon", desc: "Metalik keemasan berkilau", price: 720000, image: "https://placehold.co/400x300/e2b13b/white?text=Ogon", badge: "Favorite", category: "ogon" },
            { id: 6, name: "Koi Matsuba", desc: "Pola sisik pinus", price: 990000, image: "https://placehold.co/400x300/528a6d/white?text=Matsuba", badge: "New", category: "matsuba" }
        ];
        saveProducts();
    }
    
    const storedCart = localStorage.getItem('koi_cart');
    if (storedCart) cart = JSON.parse(storedCart);
    
    const storedUser = localStorage.getItem('koi_current_user');
    if (storedUser) currentUser = JSON.parse(storedUser);
}

function saveProducts() {
    localStorage.setItem('koi_products', JSON.stringify(products));
    updateStatProducts();
}

function updateStatProducts() {
    const statElem = document.getElementById('statProducts');
    if (statElem) statElem.innerText = products.length * 100;
}

function showToast(msg, isError = false) {
    const toast = document.getElementById('toastMessage');
    toast.textContent = msg;
    toast.style.backgroundColor = isError ? '#b91c1c' : '#1e293b';
    toast.style.opacity = '1';
    setTimeout(() => toast.style.opacity = '0', 2500);
}

function updateCartUI() {
    const total = cart.reduce((s, i) => s + i.quantity, 0);
    document.getElementById('cartCount').innerText = total;
    localStorage.setItem('koi_cart', JSON.stringify(cart));
}

function updateAccountUI() {
    if (currentUser) {
        document.getElementById('displayName').innerText = currentUser.name.split(' ')[0];
        document.getElementById('displayStatus').innerText = currentUser.email;
        document.getElementById('avatarIcon').innerHTML = '<i class="fas fa-user-check"></i>';
    } else {
        document.getElementById('displayName').innerText = "Tamubelas";
        document.getElementById('displayStatus').innerText = "Belum login";
        document.getElementById('avatarIcon').innerHTML = '<i class="fas fa-user"></i>';
    }
}

function addToCart(productId) {
    if (!currentUser) {
        showToast("Login dulu untuk menambah ke keranjang", true);
        openAuthModal();
        return;
    }
    const existing = cart.find(i => i.id === productId);
    if (existing) existing.quantity++;
    else cart.push({ id: productId, quantity: 1 });
    updateCartUI();
    showToast("✅ Produk ditambahkan ke keranjang!");
}

function renderProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
        <div class="product-img" style="background-image: url('${product.image}'); background-size: cover; background-position: center;">
            <div class="product-badge">${product.badge}</div>
        </div>
        <div class="product-info">
            <div class="product-title">${product.name}</div>
            <div class="product-desc">${product.desc}</div>
            <div class="price">Rp ${product.price.toLocaleString('id-ID')}</div>
            <button class="add-to-cart" data-id="${product.id}"><i class="fas fa-cart-plus"></i> Tambah ke Keranjang</button>
        </div>
    `;
    card.querySelector('.add-to-cart').onclick = () => addToCart(product.id);
    return card;
}

function renderHomeProducts() {
    const grid = document.getElementById('productGrid');
    if (!grid) return;
    grid.innerHTML = '';
    products.slice(0, 6).forEach(p => grid.appendChild(renderProductCard(p)));
}

function renderCategories() {
    const grid = document.getElementById('categoriesGrid');
    if (!grid) return;
    const cats = ['all', 'kohaku', 'sanke', 'showa', 'tancho'];
    const catNames = { all: 'Semua', kohaku: 'Kohaku', sanke: 'Sanke', showa: 'Showa', tancho: 'Tancho' };
    grid.innerHTML = '';
    cats.forEach(cat => {
        const card = document.createElement('div');
        card.className = 'category-card';
        card.innerHTML = `<div class="category-icon"><i class="fas fa-fish"></i></div><h4>${catNames[cat]}</h4><p>Koi ${catNames[cat]}</p>`;
        card.onclick = () => {
            currentFilter = cat;
            showPage('collection');
            setTimeout(() => {
                document.querySelectorAll('.filter-btn').forEach(btn => {
                    if (btn.getAttribute('data-filter') === cat) btn.classList.add('active');
                    else btn.classList.remove('active');
                });
                renderCollection();
            }, 100);
        };
        grid.appendChild(card);
    });
}

function getFilteredProducts() {
    let filtered = [...products];
    if (currentFilter !== 'all') filtered = filtered.filter(p => p.category === currentFilter);
    if (currentSearch) {
        const s = currentSearch.toLowerCase();
        filtered = filtered.filter(p => p.name.toLowerCase().includes(s) || p.desc.toLowerCase().includes(s));
    }
    if (currentSort === 'price-asc') filtered.sort((a,b) => a.price - b.price);
    else if (currentSort === 'price-desc') filtered.sort((a,b) => b.price - a.price);
    else if (currentSort === 'name-asc') filtered.sort((a,b) => a.name.localeCompare(b.name));
    return filtered;
}

function renderCollection() {
    const grid = document.getElementById('collectionGrid');
    const countSpan = document.getElementById('productCount');
    if (!grid) return;
    const filtered = getFilteredProducts();
    if (countSpan) countSpan.innerText = filtered.length;
    grid.innerHTML = '';
    if (filtered.length === 0) {
        grid.innerHTML = '<div class="empty-state"><i class="fas fa-fish"></i><h3>Tidak ada produk</h3></div>';
        return;
    }
    filtered.forEach(p => grid.appendChild(renderProductCard(p)));
}

function showPage(page) {
    currentPage = page;
    document.getElementById('homePage').style.display = page === 'home' ? 'block' : 'none';
    document.getElementById('collectionPage').style.display = page === 'collection' ? 'block' : 'none';
    document.querySelectorAll('.nav-link').forEach(link => {
        if (link.getAttribute('data-page') === page) link.classList.add('active');
        else link.classList.remove('active');
    });
    if (page === 'collection') renderCollection();
}

// Modal Auth
function openAuthModal() {
    document.getElementById('authModal').classList.add('active');
    document.getElementById('loginForm').style.display = 'block';
    document.getElementById('registerForm').style.display = 'none';
    document.getElementById('modalTitle').innerText = 'Masuk Akun';
}

function closeModal() {
    document.getElementById('authModal').classList.remove('active');
}

function handleLogin() {
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value.trim();
    if (!email || !password) return showToast("Isi semua field", true);
    const users = JSON.parse(localStorage.getItem('koi_users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
        currentUser = { name: user.name, email: user.email };
        localStorage.setItem('koi_current_user', JSON.stringify(currentUser));
        updateAccountUI();
        closeModal();
        showToast(`Selamat datang, ${user.name}!`);
    } else {
        showToast("Email atau password salah", true);
    }
}

function handleRegister() {
    const name = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value.trim();
    if (!name || !email || !password) return showToast("Isi semua field", true);
    if (password.length < 4) return showToast("Password minimal 4 karakter", true);
    const users = JSON.parse(localStorage.getItem('koi_users') || '[]');
    if (users.find(u => u.email === email)) return showToast("Email sudah terdaftar", true);
    users.push({ name, email, password });
    localStorage.setItem('koi_users', JSON.stringify(users));
    currentUser = { name, email };
    localStorage.setItem('koi_current_user', JSON.stringify(currentUser));
    updateAccountUI();
    closeModal();
    showToast(`Selamat datang ${name}!`);
    cart = [];
    updateCartUI();
}

// Event Listeners
document.getElementById('loginModalBtn')?.addEventListener('click', openAuthModal);
document.getElementById('closeModalBtn')?.addEventListener('click', closeModal);
document.getElementById('submitLoginBtn')?.addEventListener('click', handleLogin);
document.getElementById('submitRegisterBtn')?.addEventListener('click', handleRegister);
document.getElementById('toRegisterBtn')?.addEventListener('click', () => {
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('registerForm').style.display = 'block';
    document.getElementById('modalTitle').innerText = 'Daftar Akun';
});
document.getElementById('toLoginBtn')?.addEventListener('click', () => {
    document.getElementById('registerForm').style.display = 'none';
    document.getElementById('loginForm').style.display = 'block';
    document.getElementById('modalTitle').innerText = 'Masuk Akun';
});
document.getElementById('accountWidget')?.addEventListener('click', () => {
    if (currentUser) {
        if (confirm(`Logout ${currentUser.name}?`)) {
            currentUser = null;
            localStorage.removeItem('koi_current_user');
            updateAccountUI();
            cart = [];
            updateCartUI();
            showToast("Logout berhasil!");
        }
    } else openAuthModal();
});
document.getElementById('exploreBtn')?.addEventListener('click', () => showPage('collection'));
document.getElementById('cartIconBtn')?.addEventListener('click', () => {
    if (!currentUser) openAuthModal();
    else showToast(`Keranjang: ${cart.reduce((s,i)=>s+i.quantity,0)} item`);
});
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        showPage(link.getAttribute('data-page'));
    });
});
document.getElementById('searchInput')?.addEventListener('input', (e) => {
    currentSearch = e.target.value;
    renderCollection();
});
document.getElementById('sortSelect')?.addEventListener('change', (e) => {
    currentSort = e.target.value;
    renderCollection();
});

// Initialize
loadData();
renderHomeProducts();
renderCategories();
updateCartUI();
updateAccountUI();
showPage('home');