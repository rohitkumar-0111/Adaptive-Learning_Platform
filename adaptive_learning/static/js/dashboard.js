document.addEventListener('DOMContentLoaded', () => {
    // Top bar Date/Time
    const timeDisplay = document.getElementById('current-time');
    if (timeDisplay) {
        setInterval(() => {
            const now = new Date();
            timeDisplay.textContent = now.toLocaleDateString('en-US', {
                weekday: 'short', month: 'short', day: 'numeric',
                hour: '2-digit', minute: '2-digit'
            });
        }, 1000);
    }

    // Number Counter Animation
    const stats = document.querySelectorAll('.stat-number');
    stats.forEach(stat => {
        const endValue = parseInt(stat.getAttribute('data-value'));
        if (!isNaN(endValue)) {
            animateValue(stat, 0, endValue, 1500);
        }
    });

    // XP Bar Shimmer/Fill Animation
    const xpFill = document.querySelector('.xp-fill');
    if (xpFill) {
        const percent = xpFill.getAttribute('data-percent');
        setTimeout(() => {
            xpFill.style.width = percent + '%';
        }, 300);
    }
});
