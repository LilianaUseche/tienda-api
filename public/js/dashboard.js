
const API_URL = 'http://localhost:3000/api';

async function comprobarAPI() {
    try {
        const response = await fetch(`${API_URL}/health`);
        const data = await response.json();

        document.getElementById('api-status').textContent =
            data.status === 'OK' ? 'Activo' : 'Error';

    } catch (error) {
        document.getElementById('api-status').textContent = 'Sin conexión';
    }
}

async function cargarProductos() {
    const tabla = document.getElementById('products-table');
    const tablaDashboard = document.getElementById('dashboard-products');

    try {
        const response = await fetch(`${API_URL}/products`);
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error('No se pudieron cargar los productos');
        }

        const productos = data.products || [];

        document.getElementById('total-products').textContent = data.total;

        tabla.innerHTML = '';
        tablaDashboard.innerHTML = '';

        if (productos.length === 0) {
            tabla.innerHTML = `
                <tr>
                    <td colspan="6">No hay productos registrados.</td>
                </tr>`;
            return;
        }

        productos.forEach(producto => {
            const imagen = producto.image?.url
                ? `<img class="product-image" src="${producto.image.url}" alt="${producto.name}">`
                : `<div class="no-image">E</div>`;

            const fila = `
                <tr>
                    <td>${imagen}</td>
                    <td>${producto.reference}</td>
                    <td>${producto.name}</td>
                    <td>${producto.category}</td>
                    <td>${Number(producto.price).toFixed(2)} €</td>
                    <td>${producto.stock}</td>
                </tr>`;

            tabla.innerHTML += fila;
            tablaDashboard.innerHTML += fila;
        });

    } catch (error) {
        tabla.innerHTML = `
            <tr><td colspan="6">${error.message}</td></tr>`;
        console.error(error);
    }
}

function cambiarSeccion(seccion) {
    document.querySelectorAll('.content-section').forEach(elemento => {
        elemento.classList.add('hidden');
    });

    document.getElementById(`${seccion}-section`).classList.remove('hidden');

    document.querySelectorAll('.menu-link').forEach(enlace => {
        enlace.classList.toggle(
            'active',
            enlace.dataset.section === seccion
        );
    });

    const titulos = {
        dashboard: 'Dashboard',
        products: 'Productos',
        users: 'Usuarios',
        favorites: 'Favoritos'
    };

    document.getElementById('page-title').textContent = titulos[seccion];
}

document.querySelectorAll('[data-section]').forEach(elemento => {
    elemento.addEventListener('click', event => {
        event.preventDefault();
        cambiarSeccion(elemento.dataset.section);
    });
});

document.getElementById('refresh-products').addEventListener('click', cargarProductos);

comprobarAPI();
cargarProductos();
