const wordsByLevel = {
    1: ['CAT', 'DOG', 'SUN', 'HAT', 'RUN'],
    2: ['BIRD', 'FISH', 'JUMP', 'STAR', 'MOON'],
    3: ['APPLE', 'WATER', 'HOUSE', 'TRAIN', 'SMILE'],
    4: ['PLANET', 'GUITAR', 'ROCKET', 'FOREST', 'CASTLE'],
    5: ['PENGUIN', 'UMBRELLA', 'KEYBOARD', 'UNIVERSE', 'DINOSAUR']
};

let currentLevel = 1;
let currentWord = '';
let scrambledWord = '';
let score = 0;

function shuffleWord(word) {
    let arr = word.split('');
    // Fisher-Yates shuffle
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    // Ensure it's actually scrambled
    if (arr.join('') === word && word.length > 1) {
        return shuffleWord(word);
    }
    return arr.join('');
}

function initScramble() {
    score = 0;
    currentLevel = 1;
    document.getElementById('score-display').textContent = score;
    document.getElementById('level-display').textContent = currentLevel;
    document.getElementById('game-over-modal').classList.remove('active');

    document.getElementById('start-screen').style.display = 'none';
    document.getElementById('game-screen').style.display = 'block';

    nextWord();
}

function nextWord() {
    const words = wordsByLevel[currentLevel];
    currentWord = words[Math.floor(Math.random() * words.length)];
    scrambledWord = shuffleWord(currentWord);

    const tileContainer = document.getElementById('scramble-tiles');
    tileContainer.innerHTML = '';

    scrambledWord.split('').forEach(letter => {
        const tile = document.createElement('div');
        tile.className = 'scramble-tile glass-card';
        tile.style.padding = '1.5rem';
        tile.style.fontSize = '2rem';
        tile.style.fontWeight = 'bold';
        tile.style.margin = '0.5rem';
        tile.style.textShadow = '0 0 10px rgba(255,255,255,0.5)';
        tile.textContent = letter;
        tileContainer.appendChild(tile);
    });

    document.getElementById('guess-input').value = '';
    document.getElementById('guess-input').focus();

    // Update display
    document.getElementById('level-display').textContent = currentLevel;
}

function checkGuess() {
    const guess = document.getElementById('guess-input').value.toUpperCase().trim();
    if (guess === currentWord) {
        score += currentLevel * 10;
        document.getElementById('score-display').textContent = score;

        // Success animation
        document.getElementById('scramble-tiles').style.transform = 'scale(1.1)';
        document.getElementById('scramble-tiles').style.transition = 'transform 0.3s ease';
        setTimeout(() => {
            document.getElementById('scramble-tiles').style.transform = 'scale(1)';
        }, 300);

        // Level up check
        if (score > currentLevel * 50 && currentLevel < 5) {
            currentLevel++;
            showToast(`Level Up! Welcome to Level ${currentLevel}`, 'success');
        } else if (score >= 250) {
            endScramble();
            return;
        }

        setTimeout(nextWord, 500);
    } else {
        document.getElementById('guess-input').style.animation = 'shake 0.5s both';
        setTimeout(() => {
            document.getElementById('guess-input').style.animation = '';
        }, 500);
    }
}

async function useHint() {
    // Costs 5 XP, subtract on backend, reveal first letter
    try {
        const currentXPElement = document.querySelector('.xp-pill span:last-child');
        if (currentXPElement && parseInt(currentXPElement.textContent) < 5) {
            showToast('Not enough XP for a hint!', 'error');
            return;
        }

        const response = await fetch('/api/save-progress', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ game_id: 'word_scramble', xp: -5 })
        });
        const data = await response.json();

        if (data.success) {
            document.getElementById('guess-input').value = currentWord.charAt(0);
            showToast('Hint used! -5 XP', 'error');

            // Update UI XP
            const xpElements = document.querySelectorAll('.xp-pill span:last-child');
            xpElements.forEach(el => el.textContent = data.xp);
        }
    } catch (error) {
        console.error("Error using hint", error);
    }
}

function endScramble() {
    let xpEarned = score; // 1 XP per point
    saveGameProgress('word_scramble', xpEarned, score, currentLevel);

    document.getElementById('game-screen').style.display = 'none';

    const modal = document.getElementById('game-over-modal');
    document.getElementById('final-score').textContent = score;
    document.getElementById('xp-earned').textContent = `+${xpEarned} XP`;
    modal.classList.add('active');
}

document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('guess-input');
    if (input) {
        input.addEventListener('keyup', (e) => {
            if (e.key === 'Enter') checkGuess();
        });
    }

    const startBtn = document.getElementById('start-btn');
    if (startBtn) startBtn.addEventListener('click', initScramble);

    const submitBtn = document.getElementById('submit-btn');
    if (submitBtn) submitBtn.addEventListener('click', checkGuess);

    const hintBtn = document.getElementById('hint-btn');
    if (hintBtn) hintBtn.addEventListener('click', useHint);

    const restartBtn = document.getElementById('restart-btn');
    if (restartBtn) restartBtn.addEventListener('click', () => {
        initScramble();
    });
});
