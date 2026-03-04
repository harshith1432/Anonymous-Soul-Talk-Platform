document.addEventListener('DOMContentLoaded', () => {
    const registerForm = document.getElementById('registerForm');
    if (!registerForm) return;

    // Check if user is already logged in
    fetch('/auth/me')
        .then(res => {
            if (res.ok) {
                window.location.href = '/chat';
            }
        })
        .catch(err => console.error('Auth check error:', err));

    const loginForm = document.getElementById('loginForm');
    const tabSignup = document.getElementById('tabSignup');
    const tabLogin = document.getElementById('tabLogin');

    tabSignup.addEventListener('click', () => {
        tabSignup.classList.add('active');
        tabLogin.classList.remove('active');
        registerForm.classList.remove('hidden');
        loginForm.classList.add('hidden');
    });

    tabLogin.addEventListener('click', () => {
        tabLogin.classList.add('active');
        tabSignup.classList.remove('active');
        loginForm.classList.remove('hidden');
        registerForm.classList.add('hidden');
    });

    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const anonymous_name = document.getElementById('regUsername').value;
        const gender = document.getElementById('gender').value;
        const language = document.getElementById('language').value;
        const password = document.getElementById('regPassword').value;
        const btnText = document.getElementById('btnText');
        const btnLoader = document.getElementById('btnLoader');
        const joinBtn = document.getElementById('joinBtn');

        if (!anonymous_name || !gender || !language || !password) {
            alert('Please fill out all fields');
            return;
        }

        // Show loading state
        btnText.classList.add('hidden');
        btnLoader.classList.remove('hidden');
        joinBtn.disabled = true;

        try {
            const response = await fetch('/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ anonymous_name, gender, language, password })
            });

            const data = await response.json();

            if (response.ok) {
                // Save basic info purely for UI if needed, but session handles auth
                localStorage.setItem('soul_user', JSON.stringify(data.user));
                alert('Registered successfully!');
                window.location.href = '/chat';
            } else {
                alert(data.error || 'Registration failed');
                btnText.classList.remove('hidden');
                btnLoader.classList.add('hidden');
                joinBtn.disabled = false;
            }
        } catch (error) {
            console.error('Error:', error);
            alert('An error occurred. Please try again.');
            btnText.classList.remove('hidden');
            btnLoader.classList.add('hidden');
            joinBtn.disabled = false;
        }
    });

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const anonymous_name = document.getElementById('loginUsername').value;
        const password = document.getElementById('loginPassword').value;
        const btnText = document.getElementById('loginBtnText');
        const btnLoader = document.getElementById('loginBtnLoader');
        const loginBtn = document.getElementById('loginBtn');

        btnText.classList.add('hidden');
        btnLoader.classList.remove('hidden');
        loginBtn.disabled = true;

        try {
            const response = await fetch('/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ anonymous_name, password })
            });

            const data = await response.json();

            if (response.ok) {
                localStorage.setItem('soul_user', JSON.stringify(data.user));
                window.location.href = '/chat';
            } else {
                alert(data.error || 'Login failed');
                btnText.classList.remove('hidden');
                btnLoader.classList.add('hidden');
                loginBtn.disabled = false;
            }
        } catch (error) {
            console.error('Error:', error);
            alert('An error occurred. Please try again.');
            btnText.classList.remove('hidden');
            btnLoader.classList.add('hidden');
            loginBtn.disabled = false;
        }
    });
});
