// Shared Utilities for all Games
async function saveGameProgress(gameId, xpEarned, score = 0, level = 0) {
    try {
        const response = await fetch('/api/save-progress', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                game_id: gameId,
                xp: xpEarned,
                score: score,
                level: level
            })
        });

        const data = await response.json();
        if (data.success) {
            // Update the UI with new XP
            const xpElements = document.querySelectorAll('.xp-pill span:last-child');
            xpElements.forEach(el => {
                const currentXP = parseInt(el.textContent);
                animateValue(el, currentXP, data.xp, 1000);
            });

            // Check for level up
            const levelElement = document.querySelector('.level-badge');
            if (levelElement && parseInt(levelElement.textContent) < data.level) {
                levelElement.textContent = data.level;
                showLevelUpAnimation(data.level);
            }

            showToast(`Earned +${xpEarned} XP!`, 'success');
        }
    } catch (error) {
        console.error('Failed to save progress:', error);
    }
}

function showLevelUpAnimation(newLevel) {
    const overlay = document.createElement('div');
    overlay.style.position = 'fixed';
    overlay.style.top = '0';
    overlay.style.left = '0';
    overlay.style.width = '100vw';
    overlay.style.height = '100vh';
    overlay.style.backgroundColor = 'rgba(10, 10, 15, 0.9)';
    overlay.style.zIndex = '10000';
    overlay.style.display = 'flex';
    overlay.style.flexDirection = 'column';
    overlay.style.justifyContent = 'center';
    overlay.style.alignItems = 'center';
    overlay.style.opacity = '0';
    overlay.style.transition = 'opacity 0.5s ease';

    overlay.innerHTML = `
        <h1 class="text-gradient" style="font-size: 4rem; transform: scale(0.5); transition: transform 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);">Level Up!</h1>
        <p style="font-size: 2rem; color: var(--accent); margin-top: 1rem;">You are now Level ${newLevel}</p>
        <button class="btn btn-primary" style="margin-top: 2rem;" onclick="this.parentElement.remove()">Awesome!</button>
    `;

    document.body.appendChild(overlay);

    setTimeout(() => {
        overlay.style.opacity = '1';
        overlay.querySelector('h1').style.transform = 'scale(1)';
    }, 50);
}

// 3D Tilt Effect on Game Cards
document.addEventListener('DOMContentLoaded', () => {
    const cards = document.querySelectorAll('.tilt-card');

    cards.forEach(card => {
        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = ((y - centerY) / centerY) * -10;
            const rotateY = ((x - centerX) / centerX) * 10;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.05, 1.05, 1.05)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
            card.style.transition = 'transform 0.5s ease';
        });

        card.addEventListener('mouseenter', () => {
            card.style.transition = 'none';
        });
    });
});
