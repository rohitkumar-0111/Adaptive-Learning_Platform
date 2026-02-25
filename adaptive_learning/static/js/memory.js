const emojis = ['🚀', '🚀', '🌟', '🌟', '🔮', '🔮', '🎮', '🎮', '💡', '💡', '🎨', '🎨', '🔥', '🔥', '💎', '💎'];
let cards = [];
let flippedCards = [];
let matchedPairs = 0;
let moves = 0;
let timer = 0;
let timerInterval;
let isPlaying = false;

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function initMemoryGame() {
    const grid = document.getElementById('memory-grid');
    if (!grid) return;

    grid.innerHTML = '';
    cards = shuffle([...emojis]);
    flippedCards = [];
    matchedPairs = 0;
    moves = 0;
    updateStats();
    document.getElementById('game-over-modal').classList.remove('active');

    cards.forEach((emoji, index) => {
        const card = document.createElement('div');
        card.className = 'memory-card glass-card';
        card.dataset.index = index;
        card.dataset.emoji = emoji;
        card.innerHTML = `
            <div class="card-inner">
                <div class="card-front"></div>
                <div class="card-back">${emoji}</div>
            </div>
        `;
        card.addEventListener('click', flipCard);
        grid.appendChild(card);
    });

    document.getElementById('start-btn').textContent = 'Restart Game';

    if (timerInterval) clearInterval(timerInterval);
    timer = 0;
    isPlaying = true;
    timerInterval = setInterval(() => {
        timer++;
        updateStats();
    }, 1000);
}

function flipCard() {
    if (!isPlaying) return;
    if (flippedCards.length >= 2) return;
    if (this.classList.contains('flipped') || this.classList.contains('matched')) return;

    this.classList.add('flipped');
    flippedCards.push(this);

    if (flippedCards.length === 2) {
        moves++;
        updateStats();
        checkMatch();
    }
}

function checkMatch() {
    const [card1, card2] = flippedCards;
    const match = card1.dataset.emoji === card2.dataset.emoji;

    if (match) {
        card1.classList.add('matched');
        card2.classList.add('matched');
        matchedPairs++;
        flippedCards = [];

        if (matchedPairs === emojis.length / 2) {
            endGame();
        }
    } else {
        setTimeout(() => {
            card1.classList.remove('flipped');
            card2.classList.remove('flipped');
            flippedCards = [];
        }, 1000);
    }
}

function updateStats() {
    document.getElementById('moves').textContent = moves;
    const minutes = Math.floor(timer / 60).toString().padStart(2, '0');
    const seconds = (timer % 60).toString().padStart(2, '0');
    document.getElementById('timer').textContent = `${minutes}:${seconds}`;
}

function endGame() {
    isPlaying = false;
    clearInterval(timerInterval);

    // Calculate Score (Max 100 points, minus 2 for each extra move, minus 1 for each second over 30)
    let extraMoves = Math.max(0, moves - (emojis.length / 2));
    let extraTime = Math.max(0, timer - 30);
    let score = Math.max(10, 100 - (extraMoves * 2) - extraTime);
    let xp = Math.floor(score / 2); // 5 to 50 XP

    saveGameProgress('memory_match', xp, score);

    setTimeout(() => {
        const modal = document.getElementById('game-over-modal');
        document.getElementById('final-score').textContent = score;
        document.getElementById('xp-earned').textContent = `+${xp} XP`;
        modal.classList.add('active');
    }, 500);
}

document.addEventListener('DOMContentLoaded', () => {
    const startBtn = document.getElementById('start-btn');
    if (startBtn) {
        startBtn.addEventListener('click', initMemoryGame);
    }

    const restartBtn = document.getElementById('restart-btn');
    if (restartBtn) {
        restartBtn.addEventListener('click', initMemoryGame);
    }
});
