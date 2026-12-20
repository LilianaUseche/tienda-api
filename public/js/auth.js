
const LOGIN_API = '/api/auth/login';

const loginForm = document.getElementById('login-form');

if (loginForm) {
    loginForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const message = document.getElementById('login-message');

        message.textContent = 'Comprobando acceso...';

        try {
            const response = await fetch(LOGIN_API, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Credenciales incorrectas');
            }

            const token = data.token || data.data?.token;

            if (!token) {
                throw new Error('La respuesta del servidor no contiene el token JWT.');
            }

            localStorage.setItem('token', token);

            if (data.user) {
                localStorage.setItem('user', JSON.stringify(data.user));
            } else if (data.data?.user) {
                localStorage.setItem('user', JSON.stringify(data.data.user));
            }

            message.textContent = 'Acceso correcto. Entrando...';

            window.location.href = '/';

        } catch (error) {
            message.textContent = error.message;
        }
    });
}
