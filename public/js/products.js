
const productForm = document.getElementById('product-form');
const productMessage = document.getElementById('products-message');
const productTable = document.getElementById('products-table');

const getToken = () => localStorage.getItem('token');

function mostrarMensaje(texto) {
    productMessage.textContent = texto;
}

function abrirFormulario(producto = null) {
    productForm.classList.remove('hidden');

    productForm.reset();

    document.getElementById('product-id').value = producto?._id || '';
    document.getElementById('form-title').textContent =
        producto ? 'Modificar producto' : 'Nuevo producto';

    if (producto) {
        ['reference', 'name', 'description', 'price',
         'category', 'material', 'color', 'stock'].forEach(campo => {
            document.getElementById(campo).value = producto[campo] ?? '';
        });
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.getElementById('new-product').addEventListener('click', () => {
    abrirFormulario();
});

document.getElementById('cancel-product').addEventListener('click', () => {
    productForm.classList.add('hidden');
});

async function cargarProductos() {
    try {
        const response = await fetch('/api/products');
        const data = await response.json();

        if (!response.ok) throw new Error('No se pudieron cargar los productos');

        const productos = data.products || [];

        productTable.innerHTML = productos.map(p => `
            <tr>
                <td>
                    ${p.image?.url
                        ? `<img class="product-image" src="${p.image.url}" alt="">`
                        : '<div class="no-image">E</div>'}
                </td>
                <td>${p.reference}</td>
                <td>${p.name}</td>
                <td>${p.category}</td>
                <td>${Number(p.price).toFixed(2)} €</td>
                <td>${p.stock}</td>
                <td>
                    <button class="btn-edit" data-edit="${p._id}">Editar</button>
                    <button class="btn-delete" data-delete="${p._id}">Eliminar</button>
                    <button class="btn-favorite" data-favorite="${p._id}">♡ Favorito</button>
                </td>
            </tr>
        `).join('');

        const dashboardTable = document.getElementById('dashboard-products');
        if (dashboardTable) {
            dashboardTable.innerHTML = productos.slice(0, 5).map(p => `
                <tr>
                    <td>${p.image?.url
                        ? `<img class="product-image" src="${p.image.url}" alt="">`
                        : '<div class="no-image">E</div>'}</td>
                    <td>${p.reference}</td>
                    <td>${p.name}</td>
                    <td>${p.category}</td>
                    <td>${Number(p.price).toFixed(2)} €</td>
                    <td>${p.stock}</td>
                </tr>
            `).join('');
        }

        const total = document.getElementById('total-products');
        if (total) total.textContent = data.total ?? productos.length;

    } catch (error) {
        mostrarMensaje(error.message);
    }
}

productForm.addEventListener('submit', async event => {
    event.preventDefault();

    const token = getToken();

    if (!token) {
        mostrarMensaje('Debes iniciar sesión como administrador.');
        return;
    }

    const id = document.getElementById('product-id').value;
    const formData = new FormData();

    ['reference', 'name', 'description', 'price',
     'category', 'material', 'color', 'stock'].forEach(campo => {
        formData.append(campo, document.getElementById(campo).value);
    });

    const image = document.getElementById('image').files[0];

    if (image) formData.append('image', image);

    try {
        const response = await fetch(
            id ? `/api/products/${id}` : '/api/products',
            {
                method: id ? 'PUT' : 'POST',
                headers: {
                    Authorization: `Bearer ${token}`
                },
                body: formData
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'No se pudo guardar el producto');
        }

        mostrarMensaje(data.message || 'Producto guardado correctamente.');
        productForm.classList.add('hidden');
        await cargarProductos();

    } catch (error) {
        mostrarMensaje(error.message);
    }
});

productTable.addEventListener('click', async event => {
    const editId = event.target.dataset.edit;
    const deleteId = event.target.dataset.delete;

    if (editId) {
        try {
            const response = await fetch(`/api/products/${editId}`);
            const data = await response.json();
            if (!response.ok) throw new Error('No se pudo consultar el producto');
            abrirFormulario(data.product);
        } catch (error) {
            mostrarMensaje(error.message);
        }
    }

    if (deleteId) {
        if (!confirm('¿Seguro que deseas eliminar este producto?')) return;

        try {
            const response = await fetch(`/api/products/${deleteId}`, {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${getToken()}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'No se pudo eliminar');
            }

            mostrarMensaje(data.message || 'Producto eliminado correctamente.');
            await cargarProductos();

        } catch (error) {
            mostrarMensaje(error.message);
        }
    }
});

productTable.addEventListener('click', async event => {
    const productId = event.target.dataset.favorite;
    if (!productId) return;

    const token = localStorage.getItem('token');

    if (!token) {
        alert('Debes iniciar sesión para guardar favoritos.');
        return;
    }

    try {
        const response = await fetch(`/api/users/me/favorites/${productId}`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'No se pudo añadir a favoritos.');
        }

        alert(data.message || 'Producto añadido a favoritos.');

    } catch (error) {
        alert(error.message);
    }
});

cargarProductos();