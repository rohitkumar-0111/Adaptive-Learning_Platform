const questions = [
    { q: "What is the capital of France?", options: ["London", "Berlin", "Paris", "Madrid"], answer: 2 },
    { q: "Which planet is known as the Red Planet?", options: ["Venus", "Mars", "Jupiter", "Saturn"], answer: 1 },
    { q: "What is 7 x 8?", options: ["54", "56", "64", "62"], answer: 1 },
    { q: "Who wrote 'Hamlet'?", options: ["Charles Dickens", "Leo Tolstoy", "William Shakespeare", "Mark Twain"], answer: 2 },
    { q: "What is the largest ocean on Earth?", options: ["Atlantic Ocean", "Indian Ocean", "Arctic Ocean", "Pacific Ocean"], answer: 3 },
    { q: "What is the boiling point of water?", options: ["90°C", "100°C", "110°C", "120°C"], answer: 1 },
    { q: "Which animal is the tallest in the world?", options: ["Elephant", "Giraffe", "Ostrich", "Kangaroo"], answer: 1 },
    { q: "What is the chemical symbol for Gold?", options: ["Ag", "Au", "Pb", "Fe"], answer: 1 },
    { q: "How many continents are there?", options: ["5", "6", "7", "8"], answer: 2 },
    { q: "What language is typically used for web styling?", options: ["HTML", "Python", "CSS", "Java"], answer: 2 }
];

let currentQuestion = 0;
let score = 0;
let timerInterval;
const TIME_LIMIT = 15;
let timeLeft = TIME_LIMIT;
let quizActive = false;

function initQuiz() {
    currentQuestion = 0;
    score = 0;
    quizActive = true;
    document.getElementById('quiz-intro').style.display = 'none';
    document.getElementById('quiz-container').style.display = 'block';
    document.getElementById('game-over-modal').classList.remove('active');
    loadQuestion();
}

function loadQuestion() {
    if (currentQuestion >= questions.length) {
        endQuiz();
        return;
    }

    const qData = questions[currentQuestion];
    document.getElementById('question-text').textContent = qData.q;
    document.getElementById('question-counter').textContent = `Question ${currentQuestion + 1}/${questions.length}`;

    const optionsContainer = document.getElementById('options-container');
    optionsContainer.innerHTML = '';

    qData.options.forEach((opt, index) => {
        const btn = document.createElement('button');
        btn.className = 'btn btn-primary quiz-option';
        btn.style.width = '100%';
        btn.style.marginBottom = '1rem';
        btn.style.justifyContent = 'flex-start';
        btn.style.padding = '1.5rem';
        btn.style.fontSize = '1.1rem';
        btn.textContent = opt;
        btn.onclick = () => selectAnswer(index);
        optionsContainer.appendChild(btn);
    });

    resetTimer();
}

function resetTimer() {
    if (timerInterval) clearInterval(timerInterval);
    timeLeft = TIME_LIMIT;
    document.getElementById('time-left').textContent = timeLeft;
    document.getElementById('time-bar-fill').style.width = '100%';
    document.getElementById('time-bar-fill').style.transition = 'width 1s linear';

    // trigger reflow
    void document.getElementById('time-bar-fill').offsetWidth;

    timerInterval = setInterval(() => {
        timeLeft--;
        document.getElementById('time-left').textContent = timeLeft;
        document.getElementById('time-bar-fill').style.width = `${(timeLeft / TIME_LIMIT) * 100}%`;

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            handleTimeOut();
        }
    }, 1000);
}

function handleTimeOut() {
    selectAnswer(-1); // Automatically marked wrong if timeout
}

function selectAnswer(selectedIndex) {
    if (!quizActive) return;
    clearInterval(timerInterval);

    const qData = questions[currentQuestion];
    const isCorrect = selectedIndex === qData.answer;

    const options = document.querySelectorAll('.quiz-option');
    options.forEach((opt, index) => {
        opt.disabled = true;
        if (index === qData.answer) {
            opt.style.background = 'var(--accent)';
            opt.style.color = '#000';
            opt.style.boxShadow = '0 0 20px rgba(0,245,160,0.5)';
        } else if (index === selectedIndex && !isCorrect) {
            opt.style.background = '#ff4b4b';
            opt.style.color = '#fff';
            opt.style.animation = 'shake 0.5s cubic-bezier(.36,.07,.19,.97) both';
        }
    });

    if (isCorrect) {
        score++;
        document.getElementById('quiz-container').style.boxShadow = 'inset 0 0 50px rgba(0,245,160,0.2)';
    } else {
        document.getElementById('quiz-container').style.boxShadow = 'inset 0 0 50px rgba(255,75,75,0.2)';
    }

    setTimeout(() => {
        document.getElementById('quiz-container').style.boxShadow = 'none';
        currentQuestion++;
        loadQuestion();
    }, 1500);
}

function endQuiz() {
    quizActive = false;
    document.getElementById('quiz-container').style.display = 'none';

    let xp = score * 5; // 5 XP per correct answer
    saveGameProgress('speed_quiz', xp, score);

    const modal = document.getElementById('game-over-modal');
    document.getElementById('final-score').textContent = `${score}/${questions.length}`;
    document.getElementById('xp-earned').textContent = `+${xp} XP`;
    modal.classList.add('active');
}

document.addEventListener('DOMContentLoaded', () => {
    const startBtn = document.getElementById('start-btn');
    if (startBtn) startBtn.addEventListener('click', initQuiz);

    const restartBtn = document.getElementById('restart-btn');
    if (restartBtn) restartBtn.addEventListener('click', () => {
        document.getElementById('quiz-intro').style.display = 'block';
        initQuiz();
    });
});

// Add Shake Animation to CSS dynamically
const style = document.createElement('style');
style.innerHTML = `
@keyframes shake {
  10%, 90% { transform: translate3d(-1px, 0, 0); }
  20%, 80% { transform: translate3d(2px, 0, 0); }
  30%, 50%, 70% { transform: translate3d(-4px, 0, 0); }
  40%, 60% { transform: translate3d(4px, 0, 0); }
}
`;
document.head.appendChild(style);
