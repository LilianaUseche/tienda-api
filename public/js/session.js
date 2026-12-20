
const token = localStorage.getItem('token');

if (!token) {
    window.location.replace('/login.html');
} else {
    comprobarSesion();
}

async function comprobarSesion() {
    try {
        const response = await fetch('/api/users/me', {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error('Sesión no válida');
        }

        const usuario = data.user;
            if (usuario) {
                document.body.dataset.role = usuario.role;

                document.getElementById('user-name').textContent = usuario.name;
                document.getElementById('user-role').textContent =
                    usuario.role === 'admin' ? 'Administrador' : 'Usuario';

                if (usuario.role !== 'admin') {
                    document.querySelectorAll(
                        '[data-section="users"], #new-product'
                    ).forEach(elemento => elemento.classList.add('hidden'));
                }
            }

    } catch (error) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.replace('/login.html');
    }
}

document.getElementById('logout-button').addEventListener('click', () => {
    if (!confirm('¿Deseas cerrar tu sesión?')) return;

    localStorage.removeItem('token');
    localStorage.removeItem('user');

    window.location.replace('/login.html');
});
