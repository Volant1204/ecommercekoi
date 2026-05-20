let products = [];
let editingId = null;

// Load data
function loadProducts() {
    const stored = localStorage.getItem('koi_products');
    if (stored) products = JSON.parse(stored);
    else {
        products = [
            { id: 1, name: "Koi Kohaku", desc: "Merah & putih solid premium", price: 850000, image: "https://placehold.co/400x300/2c9f6b/white?text=Kohaku", badge: "Best Seller", category: "kohaku" },
            { id: 2, name: "Koi Sanke", desc: "Perpaduan putih, merah, hitam", price: 950000, image: "https://placehold.co/400x300/ff8c42/white?text=Sanke", badge: "Premium", category: "sanke" },
            { id: 3, name: "Koi Showa", desc: "Hitam pekat dengan aksen merah", price: 1250000, image: "https://placehold.co/400x300/3b2f2f/white?text=Showa", badge: "Limited", category: "showa" }
        ];
        saveProducts();
    }
    updateStats();
    renderProductsTable();
}

function saveProducts() {
    localStorage.setItem('koi_products', JSON.stringify(products));
    updateStats();
}

function updateStats() {
    document.getElementById('totalProducts').innerText = products.length;
    const totalValue = products.reduce((sum, p) => sum + p.price, 0);
    document.getElementById('totalValue').innerText = 'Rp ' + totalValue.toLocaleString('id-ID');
    const users = JSON.parse(localStorage.getItem('koi_users') || '[]');
    document.getElementById('totalUsers').innerText = users.length;
}

function renderProductsTable() {
    const search = document.getElementById('searchProduct')?.value.toLowerCase() || '';
    const category = document.getElementById('categoryFilter')?.value || 'all';
    const tbody = document.getElementById('productsTableBody');
    if (!tbody) return;
    
    let filtered = products.filter(p => {
        const matchSearch = p.name.toLowerCase().includes(search) || p.desc.toLowerCase().includes(search);
        const matchCat = category === 'all' || p.category === category;
        return matchSearch && matchCat;
    });
    
    tbody.innerHTML = '';
    filtered.forEach(p => {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td><img src="${p.image}" class="product-thumb" onerror="this.src='https://placehold.co/400x300/2c9f6b/white?text=No+Image'"></td>
            <td><strong>${p.name}</strong><br><small>${p.desc.substring(0, 50)}...</small></td>
            <td>${p.category.toUpperCase()}</td>
            <td>Rp ${p.price.toLocaleString('id-ID')}</td>
            <td class="action-buttons">
                <button class="edit-btn" onclick="editProduct(${p.id})"><i class="fas fa-edit"></i> Edit</button>
                <button class="delete-btn" onclick="deleteProduct(${p.id})"><i class="fas fa-trash"></i> Hapus</button>
            </td>
        `;
    });
}

function editProduct(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;
    editingId = id;
    document.getElementById('modalProductTitle').innerText = 'Edit Produk';
    document.getElementById('productId').value = product.id;
    document.getElementById('productName').value = product.name;
    document.getElementById('productDesc').value = product.desc;
    document.getElementById('productCategory').value = product.category;
    document.getElementById('productPrice').value = product.price;
    document.getElementById('productBadge').value = product.badge || '';
    document.getElementById('productImage').value = product.image;
    document.getElementById('productModal').classList.add('active');
}

function deleteProduct(id) {
    if (confirm('Yakin ingin menghapus produk ini?')) {
        products = products.filter(p => p.id !== id);
        saveProducts();
        renderProductsTable();
        showToast('Produk berhasil dihapus!');
        // Update customer page data
        if (window.opener) window.opener.location.reload();
    }
}

function showToast(msg) {
    const toast = document.getElementById('toastMessage') || (() => {
        const t = document.createElement('div');
        t.id = 'toastMessage';
        t.className = 'toast-msg';
        document.body.appendChild(t);
        return t;
    })();
    toast.textContent = msg;
    toast.style.opacity = '1';
    setTimeout(() => toast.style.opacity = '0', 2500);
}

// Tab Navigation
document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        const tab = item.getAttribute('data-tab');
        document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
        item.classList.add('active');
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
        document.getElementById(`${tab}Tab`).classList.add('active');
        document.getElementById('pageTitle').innerText = {
            dashboard: 'Dashboard', products: 'Kelola Produk', orders: 'Pesanan', users: 'Customer'
        }[tab];
        if (tab === 'products') renderProductsTable();
        if (tab === 'users') renderUsersList();
    });
});

function renderUsersList() {
    const users = JSON.parse(localStorage.getItem('koi_users') || '[]');
    const container = document.getElementById('usersList');
    if (!container) return;
    if (users.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-users"></i><p>Belum ada customer terdaftar</p></div>';
        return;
    }
    container.innerHTML = `
        <div class="products-table-container">
            <table class="products-table">
                <thead><tr><th>Nama</th><th>Email</th><th>Bergabung</th></tr></thead>
                <tbody>${users.map(u => `<tr><td><strong>${u.name}</strong></td><td>${u.email}</td><td>-</td></tr>`).join('')}</tbody>
            </table>
        </div>
    `;
}

// Product Form Submit
document.getElementById('productForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = editingId || Date.now();
    const newProduct = {
        id: id,
        name: document.getElementById('productName').value,
        desc: document.getElementById('productDesc').value,
        category: document.getElementById('productCategory').value,
        price: parseInt(document.getElementById('productPrice').value),
        badge: document.getElementById('productBadge').value || 'New',
        image: document.getElementById('productImage').value || 'https://placehold.co/400x300/2c9f6b/white?text=Koi'
    };
    
    if (editingId) {
        const index = products.findIndex(p => p.id === editingId);
        if (index !== -1) products[index] = newProduct;
    } else {
        products.push(newProduct);
    }
    
    saveProducts();
    renderProductsTable();
    document.getElementById('productModal').classList.remove('active');
    editingId = null;
    document.getElementById('productForm').reset();
    showToast(editingId ? 'Produk berhasil diupdate!' : 'Produk berhasil ditambahkan!');
    // Refresh customer page jika terbuka
    localStorage.setItem('koi_products_updated', Date.now().toString());
});

// Modal controls
document.getElementById('addProductBtn')?.addEventListener('click', () => {
    editingId = null;
    document.getElementById('modalProductTitle').innerText = 'Tambah Produk Baru';
    document.getElementById('productForm').reset();
    document.getElementById('productId').value = '';
    document.getElementById('productModal').classList.add('active');
});
document.getElementById('closeProductModal')?.addEventListener('click', () => {
    document.getElementById('productModal').classList.remove('active');
});
document.getElementById('searchProduct')?.addEventListener('input', () => renderProductsTable());
document.getElementById('categoryFilter')?.addEventListener('change', () => renderProductsTable());

// Initialize
loadProducts();