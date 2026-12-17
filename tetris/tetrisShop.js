const returnBtn = document.getElementById('return');
const pauseBtn = document.getElementById('pauseBtn');
const pauseView = document.getElementById('iframe');
const scoreText = document.getElementById('score');
const linesText = document.getElementById('lines');

let paused = false;

function syncStats() {
    const tetrons = Number.isFinite(Number(localStorage.getItem('tetrons'))) ? Number(localStorage.getItem('tetrons')) : 0;
    const lines = Number.isFinite(Number(localStorage.getItem('lines'))) ? Number(localStorage.getItem('lines')) : 0;

    if (scoreText) scoreText.textContent = tetrons;
    if (linesText) linesText.textContent = lines;
}

function setShopPaused(nextPaused) {
    paused = nextPaused;
    if (pauseView) {
        pauseView.style.display = paused ? 'block' : 'none';
    }
    if (pauseBtn) {
        pauseBtn.classList.toggle('is-paused', paused);
        pauseBtn.textContent = paused ? 'Log In' : 'Pause Game';
    }
}

if (pauseBtn) {
    pauseBtn.addEventListener('click', (e) => {
        e.preventDefault();
        setShopPaused(!paused);
    });
}

if (returnBtn) {
    returnBtn.addEventListener('click', (e) => {
        e.preventDefault();
        setShopPaused(false);

        if (window.parent && window.parent !== window && window.frameElement) {
            window.frameElement.style.display = 'none';
            if (typeof window.parent.setShopState === 'function') {
                window.parent.setShopState(false);
            }
        } else {
            window.location.href = '../index.html';
        }
    });
}

syncStats();
