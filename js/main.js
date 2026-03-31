

// Initialize the game
function init() {
    // Load saved game or start new
    const loadResult = storageManager.load();
    
    if (loadResult.corrupted) {
        uiManager.showSaveStatus("Save file corrupted! Starting fresh.");
    } else if (!loadResult.isNew && loadResult.offlineGold > 0) {
        setTimeout(() => {
            alert(`Welcome back! You earned ${loadResult.offlineGold.toLocaleString()} gold while away.`);
        }, 500);
    }
    
    // Render UI
    uiManager.renderShop();
    uiManager.renderAchievements();
    uiManager.updateUI();
    
    // Setup event listeners
    uiManager.initEventListeners();
    
    // Start game loops
    startGameLoops();
}

// Passive income loop (every second)
function startGameLoops() {
    // Passive income
    setInterval(() => {
        if (gameState.game.goldPerSecond > 0) {
            const earned = gameState.game.goldPerSecond;
            gameState.addGold(earned);
            uiManager.updateUI();
        }
    }, 1000);

    // Playtime tracking
    setInterval(() => {
        gameState.stats.totalPlayTime++;
    }, 1000);

    // Auto-save every 30 seconds
    setInterval(() => {
        storageManager.save(true);
    }, 30000);

    // Save when closing the tab
    window.addEventListener("beforeunload", () => {
        storageManager.save(false);
    });
}

// Start the game when DOM is ready
document.addEventListener("DOMContentLoaded", init);
