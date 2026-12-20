
const usersTable = document.getElementById('users-table');
const usersMessage = document.getElementById('users-message');


async function leerRespuesta(response) {
    const texto = await response.text();

    try {
        return texto ? JSON.parse(texto) : {};
    } catch {
        throw new Error(
            `El servidor respondió con una página HTML en lugar de JSON. Código HTTP: ${response.status}. Revisa la ruta solicitada.`
        );
    }
}


async function cargarUsuarios() {
    const token = localStorage.getItem('token');

    if (!token) {
        usersMessage.textContent = 'Debes iniciar sesión.';
        return;
    }

    try {
        const response = await fetch('/api/users', {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await leerRespuesta(response);

        if (!response.ok) {
            throw new Error(data.message || 'No se pudieron consultar los usuarios.');
        }

        const usuarios = data.users || [];

        usersTable.innerHTML = usuarios.map(user => `
            <tr>
                <td>
                    ${user.image?.url
                        ? `<img class="product-image" src="${user.image.url}" alt="">`
                        : '<div class="no-image">U</div>'}
                </td>
                <td>${user.name}</td>
                <td>${user.email}</td>
                <td>
                    <select class="role-select" data-role-id="${user._id}">
                        <option value="user" ${user.role === 'user' ? 'selected' : ''}>Usuario</option>
                        <option value="admin" ${user.role === 'admin' ? 'selected' : ''}>Administrador</option>
                    </select>
                </td>
                <td>${user.createdAt ? new Date(user.createdAt).toLocaleDateString('es-ES') : '—'}</td>
                <td>
                    <button class="btn-delete" data-user-delete="${user._id}">
                        Eliminar
                    </button>
                </td>
            </tr>
        `).join('');

        if (usuarios.length === 0) {
            usersTable.innerHTML = '<tr><td colspan="6">No hay usuarios registrados.</td></tr>';
        }

        usersMessage.textContent = `Usuarios encontrados: ${usuarios.length}`;

    } catch (error) {
        usersMessage.textContent = error.message;
    }
}

usersTable.addEventListener('change', async event => {
    const id = event.target.dataset.roleId;
    if (!id) return;

    const token = localStorage.getItem('token');
    const nuevoRol = event.target.value;

    if (!confirm(`¿Deseas cambiar el rol de este usuario a ${nuevoRol}?`)) {
        await cargarUsuarios();
        return;
    }

    try {
        const response = await fetch(`/api/users/${id}/role`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ role: nuevoRol })
        });

        const data = await leerRespuesta(response);

        if (!response.ok) {
            throw new Error(data.message || 'No se pudo cambiar el rol.');
        }

        usersMessage.textContent = 'Rol actualizado correctamente.';
        await cargarUsuarios();

    } catch (error) {
        usersMessage.textContent = error.message;
        await cargarUsuarios();
    }
});

usersTable.addEventListener('click', async event => {
    const id = event.target.dataset.userDelete;
    if (!id) return;

    if (!confirm('¿Seguro que deseas eliminar este usuario?')) return;

    try {
        const response = await fetch(`/api/users/${id}`, {
            method: 'DELETE',
            headers: {
                Authorization: `Bearer ${localStorage.getItem('token')}`
            }
        });

        const data = await leerRespuesta(response);

        if (!response.ok) {
            throw new Error(data.message || 'No se pudo eliminar el usuario.');
        }

        usersMessage.textContent = data.message || 'Usuario eliminado correctamente.';
        await cargarUsuarios();

    } catch (error) {
        usersMessage.textContent = error.message;
    }
});

document.getElementById('refresh-users').addEventListener('click', cargarUsuarios);

cargarUsuarios();
