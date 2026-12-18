const returnBtn = document.getElementById('return');
const pauseBtn = document.getElementById('pauseBtn');
const pauseView = document.getElementById('iframe');
const scoreText = document.getElementById('score');
const linesText = document.getElementById('lines');
const itemElements = document.getElementsByClassName('buy-btn');

const defaultUpgrades = {
    nextPiece: false,
    holdPiece: false,
    technoAudio: false
};

function loadUpgrades() {
    try {
        const saved = JSON.parse(localStorage.getItem('upgrades'));
        return { ...defaultUpgrades, ...(saved && typeof saved === 'object' ? saved : {}) };
    } catch {
        return { ...defaultUpgrades };
    }
}

let upgrades = loadUpgrades();
let paused = false;

function getStoredNumber(key) {
    const num = Number(localStorage.getItem(key));
    return Number.isFinite(num) ? num : 0;
}

function syncStats() {
    const tetrons = getStoredNumber('tetrons');
    const lines = getStoredNumber('lines');

    if (scoreText) scoreText.textContent = tetrons;
    if (linesText) linesText.textContent = lines;
}

function syncUpgradeButtons() {
    const tetrons = getStoredNumber('tetrons');

    for (const item of itemElements) {
        const upgradeKey = item.dataset.upgrade;
        const cost = Number(item.dataset.cost);

        if (!upgradeKey || !(upgradeKey in upgrades)) continue;

        if (!item.dataset.originalText) {
            item.dataset.originalText = item.textContent.trim();
        }

        const isOwned = Boolean(upgrades[upgradeKey]);
        const canAfford = Number.isFinite(cost) && tetrons >= cost;

        if (isOwned) {
            item.disabled = true;
            item.classList.add('is-owned');
            item.classList.remove('can-afford');
            item.textContent = 'Owned';
        } else {
            item.disabled = !canAfford;
            item.classList.remove('is-owned');
            item.classList.toggle('can-afford', canAfford);
            item.textContent = item.dataset.originalText;
        }
    }
}

for (const item of itemElements) {
    item.addEventListener('click', () => {
        const upgradeKey = item.dataset.upgrade;
        const cost = Number(item.dataset.cost);
        let tetrons = getStoredNumber('tetrons');

        if (!upgradeKey || !(upgradeKey in upgrades) || !Number.isFinite(cost)) return;
        if (upgrades[upgradeKey]) return; // Already owned

        if (tetrons >= cost) {
            tetrons -= cost;
            upgrades[upgradeKey] = true;

            localStorage.setItem('tetrons', String(tetrons));
            localStorage.setItem('upgrades', JSON.stringify(upgrades));
            syncStats();
            syncUpgradeButtons();
        }
    });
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

document.addEventListener('keydown', (e) => {
    if (gameover) return;

    if (e.code === 'KeyR' || e.code === 'Escape') {
        if (e.repeat) return;
        setPausedState(!paused);
        return;
    }
})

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
syncUpgradeButtons();
