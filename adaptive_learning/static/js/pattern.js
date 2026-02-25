const colors = ['red', 'blue', 'green', 'yellow'];
let sequence = [];
let playerSequence = [];
let level = 0;
let playing = false;

function playSound(color) {
    // Fallback simple audio synth
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    try {
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();

        const frequencies = { red: 329.6, blue: 261.6, green: 392, yellow: 440 }; // E4, C4, G4, A4
        osc.frequency.value = frequencies[color];
        osc.type = 'sine';

        osc.connect(gainNode);
        gainNode.connect(ctx.destination);

        osc.start();
        gainNode.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + 0.5);
        osc.stop(ctx.currentTime + 0.5);
    } catch (e) {
        console.log("Audio not supported or permitted yet.");
    }
}

function activatePad(color) {
    const pad = document.getElementById(`pad-${color}`);
    pad.classList.add('active');
    pad.style.opacity = '1';
    pad.style.transform = 'scale(1.05)';

    const colorValues = {
        red: '#ff4b4b',
        blue: '#00D4FF',
        green: '#00F5A0',
        yellow: '#ffdc00'
    };

    pad.style.boxShadow = `0 0 50px ${colorValues[color]}`;
    playSound(color);

    setTimeout(() => {
        pad.classList.remove('active');
        pad.style.boxShadow = 'none';
        pad.style.opacity = '0.7';
        pad.style.transform = 'scale(1)';
    }, 400);
}

function startPatternGame() {
    sequence = [];
    playerSequence = [];
    level = 0;
    playing = true;
    document.getElementById('level-display').textContent = '1';
    document.getElementById('start-screen').style.display = 'none';
    document.getElementById('game-screen').style.display = 'block';
    document.getElementById('game-over-modal').classList.remove('active');

    setTimeout(nextSequence, 1000);
}

function nextSequence() {
    playerSequence = [];
    level++;
    document.getElementById('level-display').textContent = level;

    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    sequence.push(randomColor);

    let delay = 1000;
    // Speed increases as level grows
    const speed = Math.max(300, 800 - (level * 50));

    sequence.forEach((color, index) => {
        setTimeout(() => {
            activatePad(color);
        }, delay + (index * speed));
    });
}

function handlePadClick(color) {
    if (!playing) return;

    activatePad(color);
    playerSequence.push(color);

    const currentIndex = playerSequence.length - 1;

    if (playerSequence[currentIndex] !== sequence[currentIndex]) {
        gameOver();
        return;
    }

    if (playerSequence.length === sequence.length) {
        setTimeout(nextSequence, 1000);
    }
}

function gameOver() {
    playing = false;

    // Flash red
    document.body.style.backgroundColor = 'rgba(255,0,0,0.2)';
    setTimeout(() => document.body.style.backgroundColor = '', 200);

    // Calculate Score
    const finalScore = level - 1;
    const xpEarned = finalScore * 15; // 15 XP per successful level

    if (finalScore > 0) {
        saveGameProgress('pattern_quest', xpEarned, finalScore);
    }

    setTimeout(() => {
        document.getElementById('game-screen').style.display = 'none';
        const modal = document.getElementById('game-over-modal');
        document.getElementById('final-score').textContent = finalScore;
        document.getElementById('xp-earned').textContent = `+${xpEarned} XP`;
        modal.classList.add('active');
    }, 1000);
}

document.addEventListener('DOMContentLoaded', () => {
    const startBtn = document.getElementById('start-btn');
    if (startBtn) startBtn.addEventListener('click', startPatternGame);

    const restartBtn = document.getElementById('restart-btn');
    if (restartBtn) restartBtn.addEventListener('click', () => {
        startPatternGame();
    });

    colors.forEach(color => {
        const pad = document.getElementById(`pad-${color}`);
        if (pad) {
            // Styling setup
            pad.style.opacity = '0.7';
            pad.style.transition = 'all 0.2s ease';
            pad.addEventListener('click', () => handlePadClick(color));
        }
    });
});
