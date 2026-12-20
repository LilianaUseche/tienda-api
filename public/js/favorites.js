
const favoritesTable = document.getElementById('favorites-table');
const favoritesMessage = document.getElementById('favorites-message');

async function cargarFavoritos() {
    const token = localStorage.getItem('token');

    if (!token) {
        favoritesMessage.textContent = 'Inicia sesión para consultar tus favoritos.';
        favoritesTable.innerHTML = '';
        return;
    }

    try {
        const response = await fetch('/api/users/me/favorites', {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'No se pudieron consultar los favoritos.');
        }

        const favoritos = data.favorites || [];

        if (favoritos.length === 0) {
            favoritesTable.innerHTML = `
                <tr><td colspan="6">Todavía no tienes productos favoritos.</td></tr>
            `;
            favoritesMessage.textContent = 'Tu lista está vacía.';
            return;
        }

        favoritesTable.innerHTML = favoritos.map(producto => `
            <tr>
                <td>
                    ${producto.image?.url
                        ? `<img class="product-image" src="${producto.image.url}" alt="">`
                        : '<div class="no-image">E</div>'}
                </td>
                <td>${producto.reference}</td>
                <td>${producto.name}</td>
                <td>${producto.category}</td>
                <td>${Number(producto.price).toFixed(2)} €</td>
                <td>
                    <button class="btn-delete" data-remove-favorite="${producto._id}">
                        Quitar
                    </button>
                </td>
            </tr>
        `).join('');

        favoritesMessage.textContent = `Tienes ${favoritos.length} productos favoritos.`;

    } catch (error) {
        favoritesMessage.textContent = error.message;
    }
}

favoritesTable.addEventListener('click', async event => {
    const productId = event.target.dataset.removeFavorite;
    if (!productId) return;

    if (!confirm('¿Quieres quitar este producto de favoritos?')) return;

    try {
        const response = await fetch(`/api/users/me/favorites/${productId}`, {
            method: 'DELETE',
            headers: {
                Authorization: `Bearer ${localStorage.getItem('token')}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'No se pudo quitar el favorito.');
        }

        favoritesMessage.textContent = 'Producto quitado de favoritos.';
        await cargarFavoritos();

    } catch (error) {
        favoritesMessage.textContent = error.message;
    }
});

document.getElementById('refresh-favorites').addEventListener('click', cargarFavoritos);

cargarFavoritos();
