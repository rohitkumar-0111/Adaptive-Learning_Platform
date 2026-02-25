document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const toggleLinks = document.querySelectorAll('.toggle-auth');

    if (toggleLinks.length > 0) {
        toggleLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const target = e.target.getAttribute('data-target');
                if (target === 'signup') {
                    loginForm.style.display = 'none';
                    signupForm.style.display = 'block';
                    signupForm.style.animation = 'fadeSlideUp 0.3s ease forwards';
                } else {
                    signupForm.style.display = 'none';
                    loginForm.style.display = 'block';
                    loginForm.style.animation = 'fadeSlideUp 0.3s ease forwards';
                }
            });
        });
    }

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = loginForm.querySelector('input[type="email"]').value;
            const password = loginForm.querySelector('input[type="password"]').value;

            try {
                const response = await fetch('/api/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });
                const data = await response.json();

                if (data.success) {
                    showToast(data.message, 'success');
                    setTimeout(() => window.location.href = '/dashboard', 1000);
                } else {
                    showToast(data.message, 'error');
                }
            } catch (error) {
                showToast('An error occurred. Please try again.', 'error');
            }
        });
    }

    if (signupForm) {
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = signupForm.querySelector('input[type="text"]').value;
            const email = signupForm.querySelector('input[type="email"]').value;
            const password = signupForm.querySelector('input[type="password"]').value;

            try {
                const response = await fetch('/api/signup', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, email, password })
                });
                const data = await response.json();

                if (data.success) {
                    showToast(`Success! Your Student ID is ${data.student_id}`, 'success');

                    // Show generated ID physically
                    const authBox = document.querySelector('.glass-card');
                    authBox.innerHTML = `
                        <h2>Welcome, ${name}!</h2>
                        <p class="text-muted" style="margin-top: 1rem;">Your unique Student ID has been generated:</p>
                        <div class="badge" style="font-size: 1.5rem; margin: 1.5rem 0; padding: 1rem; color: var(--accent); background: rgba(0,245,160,0.1); border: 1px solid var(--accent); box-shadow: var(--shadow-accent); text-align: center;">
                            ${data.student_id}
                        </div>
                        <p>Redirecting to dashboard...</p>
                    `;

                    setTimeout(() => window.location.href = '/dashboard', 3000);
                } else {
                    showToast(data.message, 'error');
                }
            } catch (error) {
                showToast('An error occurred. Please try again.', 'error');
            }
        });
    }
});
