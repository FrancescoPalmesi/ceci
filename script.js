// Game state
let fragments = [];
let collectedFragments = [];
let totalFragments = 0;
let gameArea = null;
let fragmentInterval = null;

// Poetic fragments that form a complete message
const fragmentSets = [
    {
        fragments: [
            "Quando penso em você,",
            "o tempo parece",
            "desacelerar",
            "e cada segundo",
            "ganha profundidade",
            "que antes não tinha."
        ],
        completeMessage: "Quando penso em você, o tempo parece desacelerar e cada segundo ganha profundidade que antes não tinha."
    },
    {
        fragments: [
            "Há uma quietude",
            "que só existe",
            "quando seu nome",
            "sussurra na minha mente,",
            "trazendo uma calma",
            "que não consigo explicar."
        ],
        completeMessage: "Há uma quietude que só existe quando seu nome sussurra na minha mente, trazendo uma calma que não consigo explicar."
    },
    {
        fragments: [
            "Você me faz sentir",
            "que pertenço",
            "a um lugar",
            "que só você conhece,",
            "um espaço de verdade",
            "onde tudo faz sentido."
        ],
        completeMessage: "Você me faz sentir que pertenço a um lugar que só você conhece, um espaço de verdade onde tudo faz sentido."
    }
];

let currentSetIndex = 0;

// Initialize game
function initGame() {
    gameArea = document.getElementById('game-area');
    gameArea.innerHTML = '';
    collectedFragments = [];
    currentSetIndex = Math.floor(Math.random() * fragmentSets.length);
    
    const currentSet = fragmentSets[currentSetIndex];
    fragments = [...currentSet.fragments];
    totalFragments = fragments.length;
    
    document.getElementById('total-fragments').textContent = totalFragments;
    document.getElementById('fragments-collected').textContent = 0;
    document.getElementById('progress-fill').style.width = '0%';
    document.getElementById('message-display').classList.remove('show');
    
    // Remove message paragraph if it exists
    const messagePara = document.querySelector('.complete-message');
    if (messagePara) {
        messagePara.remove();
    }
    
    document.getElementById('continue-btn').style.display = 'none';
    
    // Clear any existing interval
    if (fragmentInterval) {
        clearInterval(fragmentInterval);
    }
    
    // Start spawning fragments
    spawnFragment();
    fragmentInterval = setInterval(() => {
        if (collectedFragments.length < totalFragments) {
            spawnFragment();
        }
    }, 2000);
}

// Spawn a random fragment
function spawnFragment() {
    if (collectedFragments.length >= totalFragments) {
        clearInterval(fragmentInterval);
        return;
    }
    
    // Get a fragment that hasn't been collected
    const availableFragments = fragments.filter((f, i) => !collectedFragments.includes(i));
    if (availableFragments.length === 0) return;
    
    const randomIndex = Math.floor(Math.random() * availableFragments.length);
    const fragmentText = availableFragments[randomIndex];
    const originalIndex = fragments.indexOf(fragmentText);
    
    const fragment = document.createElement('div');
    fragment.className = 'fragment';
    fragment.textContent = fragmentText;
    fragment.dataset.index = originalIndex;
    
    // Random position
    const maxX = gameArea.offsetWidth - 200;
    const maxY = gameArea.offsetHeight - 100;
    const x = Math.random() * Math.max(maxX, 100);
    const y = Math.random() * Math.max(maxY, 100);
    
    fragment.style.left = x + 'px';
    fragment.style.top = y + 'px';
    fragment.style.animationDelay = Math.random() * 2 + 's';
    
    // Random color gradient
    const colors = [
        'linear-gradient(135deg, #ff6b9d, #ff8fab)',
        'linear-gradient(135deg, #c084fc, #d8b4fe)',
        'linear-gradient(135deg, #60a5fa, #93c5fd)',
        'linear-gradient(135deg, #22d3ee, #67e8f9)',
        'linear-gradient(135deg, #fbbf24, #fcd34d)'
    ];
    fragment.style.background = colors[Math.floor(Math.random() * colors.length)];
    
    fragment.addEventListener('click', () => collectFragment(fragment, originalIndex));
    
    gameArea.appendChild(fragment);
    
    // Remove fragment after 8 seconds if not collected
    setTimeout(() => {
        if (fragment.parentNode && !fragment.classList.contains('collected')) {
            fragment.remove();
        }
    }, 8000);
}

// Collect fragment
function collectFragment(fragment, index) {
    if (collectedFragments.includes(index)) return;
    
    fragment.classList.add('collected');
    collectedFragments.push(index);
    
    updateProgress();
    
    setTimeout(() => {
        fragment.remove();
    }, 600);
    
    // Check if all fragments collected
    if (collectedFragments.length === totalFragments) {
        clearInterval(fragmentInterval);
        setTimeout(() => {
            showCompleteMessage();
        }, 800);
    }
}

// Update progress
function updateProgress() {
    const progress = (collectedFragments.length / totalFragments) * 100;
    document.getElementById('progress-fill').style.width = progress + '%';
    document.getElementById('fragments-collected').textContent = collectedFragments.length;
}

// Show complete message
function showCompleteMessage() {
    const messageDisplay = document.getElementById('message-display');
    const continueBtn = document.getElementById('continue-btn');
    
    // Create message paragraph if it doesn't exist
    let messagePara = messageDisplay.querySelector('.complete-message');
    if (!messagePara) {
        messagePara = document.createElement('p');
        messagePara.className = 'complete-message';
        messageDisplay.insertBefore(messagePara, continueBtn);
    }
    messagePara.textContent = fragmentSets[currentSetIndex].completeMessage;
    
    messageDisplay.classList.add('show');
    continueBtn.style.display = 'block';
}

// Show end screen
function showEndScreen() {
    document.getElementById('game-screen').classList.remove('active');
    document.getElementById('end-screen').classList.add('active');
}

// Screen navigation
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    // Start button
    document.getElementById('start-btn').addEventListener('click', () => {
        showScreen('game-screen');
        initGame();
    });
    
    // Reset button
    document.getElementById('reset-btn').addEventListener('click', () => {
        initGame();
    });
    
    // Restart button
    document.getElementById('restart-btn').addEventListener('click', () => {
        showScreen('game-screen');
        initGame();
    });
    
    // Continue button
    document.getElementById('continue-btn').addEventListener('click', () => {
        showEndScreen();
    });
    
    // Prevent double-tap zoom
    let lastTouchEnd = 0;
    document.addEventListener('touchend', (event) => {
        const now = Date.now();
        if (now - lastTouchEnd <= 300) {
            event.preventDefault();
        }
        lastTouchEnd = now;
    }, false);
});

// Add touch feedback for fragments
document.addEventListener('touchstart', (e) => {
    if (e.target.classList.contains('fragment')) {
        e.target.style.transform = 'scale(0.95)';
    }
}, { passive: true });

document.addEventListener('touchend', (e) => {
    if (e.target.classList.contains('fragment')) {
        e.target.style.transform = '';
    }
}, { passive: true });

