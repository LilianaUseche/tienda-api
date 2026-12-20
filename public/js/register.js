
const registerForm = document.getElementById('register-form');

registerForm.addEventListener('submit', async event => {
    event.preventDefault();

    const message = document.getElementById('register-message');
    const formData = new FormData();

    formData.append('name', document.getElementById('register-name').value.trim());
    formData.append('email', document.getElementById('register-email').value.trim());
    formData.append('password', document.getElementById('register-password').value);

    const image = document.getElementById('register-image').files[0];

    if (image) {
        formData.append('image', image);
    }

    message.textContent = 'Registrando usuario...';

    try {
        const response = await fetch('/api/auth/register', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'No se pudo registrar el usuario.');
        }

        message.textContent = '¡Usuario registrado correctamente! Ya puedes iniciar sesión.';

        registerForm.reset();

    } catch (error) {
        message.textContent = error.message;
    }
});
