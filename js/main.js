/**
 * TRINI AUTO CHESS - MAIN GAME CONTROLLER
 * Handles rendering, UI interactions, and game loop
 */

// ==================== DOM ELEMENTS ====================
const elements = {
    // Screens
    lobbyScreen: null,
    battleScreen: null,
    resultScreen: null,
    titleScreen: null,
    
    // Lobby elements
    placementBoard: null,
    shopUnits: null,
    playerHealth: null,
    healthValue: null,
    goldValue: null,
    manaValue: null,
    roundValue: null,
    unitCount: null,
    rerollBtn: null,
    levelBtn: null,
    startBattleBtn: null,
    playerLevel: null,
    
    // Battle elements
    battleBoard: null,
    battlePlayerHealth: null,
    battleOpponentHealth: null,
    battleTimer: null,
    speedToggle: null,
    forfeitBtn: null,
    
    // Result elements
    resultIcon: null,
    resultTitle: null,
    damagDealt: null,
    unitsSurvived: null,
    goldEarned: null,
    continueBtn: null,
    
    // Title elements
    startGameBtn: null,
    
    // Floating containers
    damageContainer: null,
    vfxContainer: null
};

// ==================== GAME STATE ====================
let draggedUnit = null;
let draggedElement = null;
let battleInterval = null;
let battleTurnCount = 0;

// ==================== INITIALIZATION ====================
function init() {
    // Get DOM elements
    elements.titleScreen = document.getElementById('title-screen');
    elements.lobbyScreen = document.getElementById('lobby-screen');
    elements.battleScreen = document.getElementById('battle-screen');
    elements.resultScreen = document.getElementById('result-screen');
    
    elements.placementBoard = document.getElementById('placement-board');
    elements.shopUnits = document.getElementById('shop-units');
    elements.playerHealth = document.getElementById('player-health');
    elements.healthValue = document.getElementById('health-value');
    elements.goldValue = document.getElementById('gold-value');
    elements.manaValue = document.getElementById('mana-value');
    elements.roundValue = document.getElementById('round-value');
    elements.unitCount = document.getElementById('unit-count');
    elements.rerollBtn = document.getElementById('reroll-btn');
    elements.levelBtn = document.getElementById('level-btn');
    elements.startBattleBtn = document.getElementById('start-battle-btn');
    elements.playerLevel = document.getElementById('player-level');
    
    elements.battleBoard = document.getElementById('battle-board');
    elements.battlePlayerHealth = document.getElementById('battle-player-health');
    elements.battleOpponentHealth = document.getElementById('battle-opponent-health');
    elements.battleTimer = document.getElementById('battle-timer');
    elements.speedToggle = document.getElementById('speed-toggle');
    elements.forfeitBtn = document.getElementById('forfeit-btn');
    
    elements.resultIcon = document.getElementById('result-icon');
    elements.resultTitle = document.getElementById('result-title');
    elements.damagDealt = document.getElementById('damage-dealt');
    elements.unitsSurvived = document.getElementById('units-survived');
    elements.goldEarned = document.getElementById('gold-earned');
    elements.continueBtn = document.getElementById('continue-btn');
    elements.startGameBtn = document.getElementById('start-game-btn');
    
    elements.damageContainer = document.getElementById('damage-container');
    elements.vfxContainer = document.getElementById('vfx-container');
    
    // Initialize boards
    createPlacementBoard();
    createBattleBoard();
    
    // Setup event listeners
    setupEventListeners();
    
    // Initial render
    updateUI();
    renderShop();

    // Ensure we start at the Title Screen
    switchScreen('title');
}

// ==================== BOARD CREATION ====================
function createPlacementBoard() {
    elements.placementBoard.innerHTML = '';
    
    for (let i = 0; i < 64; i++) {
        const cell = document.createElement('div');
        cell.className = 'cell';
        cell.dataset.index = i;
        
        // Add drop event listeners
        cell.addEventListener('dragover', handleDragOver);
        cell.addEventListener('drop', handleDrop);
        cell.addEventListener('click', () => handleCellClick(i));
        
        elements.placementBoard.appendChild(cell);
    }
}

function createBattleBoard() {
    elements.battleBoard.innerHTML = '';
    
    for (let i = 0; i < 64; i++) {
        const cell = document.createElement('div');
        cell.className = 'cell';
        cell.dataset.index = i;
        elements.battleBoard.appendChild(cell);
    }
}

// ==================== EVENT LISTENERS ====================
function setupEventListeners() {
    // Shop actions
    elements.rerollBtn.addEventListener('click', handleReroll);
    elements.startBattleBtn.addEventListener('click', startBattle);
    
    // Battle controls
    elements.speedToggle.addEventListener('click', toggleBattleSpeed);
    elements.forfeitBtn.addEventListener('click', forfeitBattle);
    
    // Result screen
    elements.continueBtn.addEventListener('click', returnToLobby);

    // Title screen
    elements.startGameBtn.addEventListener('click', startGame);
    const createBtn = document.getElementById('create-room-btn');
    const joinBtn = document.getElementById('join-room-btn');
    if (createBtn) createBtn.addEventListener('click', handleCreateRoom);
    if (joinBtn) joinBtn.addEventListener('click', handleJoinRoom);
}

// ==================== MATCHMAKING LOGIC ====================
let matchmakingVisible = false;

// Multiplayer: Opponent UI and readiness state
let opponentReady = false;
let playerReady = false;

// Update opponent status UI
window.updateOpponentUI = function(opponentData) {
    // Update opponent health, gold, round, level, unit count
    const healthEl = document.getElementById('opponent-health-value');
    const goldEl = document.getElementById('opponent-gold-value');
    const roundEl = document.getElementById('opponent-round-value');
    const levelEl = document.getElementById('opponent-level-value');
    const unitCountEl = document.getElementById('opponent-unit-count');
    if (healthEl && typeof opponentData.health === 'number') healthEl.textContent = opponentData.health;
    if (goldEl && typeof opponentData.gold === 'number') goldEl.textContent = opponentData.gold;
    if (roundEl && typeof opponentData.round === 'number') roundEl.textContent = opponentData.round;
    if (levelEl && typeof opponentData.level === 'number') levelEl.textContent = opponentData.level;
    if (unitCountEl && typeof opponentData.unitCount === 'number') unitCountEl.textContent = opponentData.unitCount;
    // Ready indicator
    const readyEl = document.getElementById('opponent-ready-indicator');
    if (readyEl) {
        if (opponentData.ready) {
            readyEl.classList.add('ready');
            readyEl.textContent = 'Ready!';
        } else {
            readyEl.classList.remove('ready');
            readyEl.textContent = 'Not Ready';
        }
    }
    opponentReady = !!opponentData.ready;
};

// Listen for opponent readiness
if (typeof networkManager !== 'undefined' && networkManager.onOpponentReady) {
    networkManager.onOpponentReady((isReady) => {
        opponentReady = isReady;
        // Optionally update UI here if not handled by updateOpponentUI
    });
}

// Ready button logic
const readyBtn = document.getElementById('ready-btn');
if (readyBtn) {
    readyBtn.addEventListener('click', () => {
        playerReady = !playerReady;
        if (typeof networkManager !== 'undefined' && networkManager.setReadyState) {
            networkManager.setReadyState(playerReady);
        }
        // Update own ready indicator
        const myReadyEl = document.getElementById('my-ready-indicator');
        if (myReadyEl) {
            if (playerReady) {
                myReadyEl.classList.add('ready');
                myReadyEl.textContent = 'Ready!';
            } else {
                myReadyEl.classList.remove('ready');
                myReadyEl.textContent = 'Not Ready';
            }
        }
        // If both ready and host, trigger battle
        if (playerReady && opponentReady && networkManager.isHost && networkManager.triggerBattle) {
            networkManager.triggerBattle();
        }
    });
}

// Listen for battle trigger (host sets startBattle in Firestore)
window.onBattleTriggered = function() {
    // Only start battle if both are ready
    if (playerReady && opponentReady) {
        startBattle();
        // Reset ready state for next round
        playerReady = false;
        if (typeof networkManager !== 'undefined' && networkManager.setReadyState) {
            networkManager.setReadyState(false);
        }
        const myReadyEl = document.getElementById('my-ready-indicator');
        if (myReadyEl) {
            myReadyEl.classList.remove('ready');
            myReadyEl.textContent = 'Not Ready';
        }
    }
};

function startGame() {
    // Show matchmaking panel instead of lobby until room joined/created
    const panel = document.getElementById('matchmaking');
    if (panel) {
        panel.classList.remove('hidden');
        matchmakingVisible = true;
    }
}

function handleCreateRoom() {
    const input = document.getElementById('room-id-input');
    const status = document.getElementById('matchmaking-status');
    const roomId = (input.value || '').trim();
    if (!roomId) {
        status.textContent = 'Enter a Room ID to create.';
        return;
    }
    status.textContent = 'Creating room...';
    networkManager.createRoom(roomId).then(res => {
        if (res.ok) {
            status.textContent = 'Room created. Waiting for players...';
            proceedToLobby();
        } else {
            status.textContent = res.error;
        }
    });
}

function handleJoinRoom() {
    const input = document.getElementById('room-id-input');
    const status = document.getElementById('matchmaking-status');
    const roomId = (input.value || '').trim();
    if (!roomId) {
        status.textContent = 'Enter a Room ID to join.';
        return;
    }
    status.textContent = 'Joining room...';
    networkManager.joinRoom(roomId).then(res => {
        if (res.ok) {
            status.textContent = 'Joined room successfully.';
            proceedToLobby();
        } else {
            status.textContent = res.error;
        }
    });
}

function proceedToLobby() {
    const panel = document.getElementById('matchmaking');
    if (panel) panel.classList.add('hidden');
    matchmakingVisible = false;
    switchScreen('lobby');
}

// Exposed globally for networking callbacks
window.updateOpponentRound = function(newRound) {
    // Update round display if remote change differs
    if (typeof newRound === 'number' && newRound > gameState.round) {
        gameState.round = newRound;
        updateUI();
    }
};

// ==================== SHOP RENDERING ====================
function renderShop() {
    elements.shopUnits.innerHTML = '';
    
    gameState.shopUnits.forEach((unit, index) => {
        if (!unit) {
            // Sold out slot
            const soldOutCard = document.createElement('div');
            soldOutCard.className = 'unit-card sold-out';
            soldOutCard.innerHTML = '<div class="unit-card-name">Sold</div>';
            elements.shopUnits.appendChild(soldOutCard);
            return;
        }
        
        const card = createUnitCard(unit, index);
        elements.shopUnits.appendChild(card);
    });
}

function createUnitCard(unit, shopIndex) {
    const card = document.createElement('div');
    card.className = `unit-card tier-${unit.tier}`;
    card.draggable = true;
    
    card.innerHTML = `
        <div class="unit-card-icon type-${unit.type}">
            ${unit.icon}
        </div>
        <div class="unit-card-name">${unit.name}</div>
        <div class="unit-card-cost">
            <i class="fas fa-coins"></i> ${unit.cost}
        </div>
    `;
    
    // Drag events
    card.addEventListener('dragstart', (e) => handleUnitDragStart(e, unit, shopIndex));
    card.addEventListener('dragend', handleDragEnd);
    
    // Touch/click to buy
    card.addEventListener('click', () => handleBuyUnit(shopIndex));
    
    return card;
}

// ==================== DRAG AND DROP ====================
function handleUnitDragStart(e, unit, shopIndex) {
    if (gameState.playerGold < unit.cost) {
        e.preventDefault();
        showNotification('Not enough gold!', 'error');
        return;
    }
    
    draggedUnit = { unit, fromShop: true, shopIndex };
    draggedElement = e.target;
    e.dataTransfer.effectAllowed = 'move';
    e.target.style.opacity = '0.5';
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    e.currentTarget.classList.add('highlighted');
}

function handleDrop(e) {
    e.preventDefault();
    e.currentTarget.classList.remove('highlighted');
    
    if (!draggedUnit) return;
    
    const cellIndex = parseInt(e.currentTarget.dataset.index);
    
    if (draggedUnit.fromShop) {
        // Buy unit and place on board
        const unit = gameState.buyUnit(draggedUnit.shopIndex);
        if (unit) {
            gameState.placeUnit(unit, cellIndex);
            renderShop();
            updateUI();
            renderBoard();
            showNotification(`${unit.name} purchased!`, 'success');
        }
    } else {
        // Move unit on board
        gameState.placeUnit(draggedUnit.unit, cellIndex);
        renderBoard();
    }
}

function handleDragEnd(e) {
    e.target.style.opacity = '1';
    draggedUnit = null;
    draggedElement = null;
    
    // Remove all highlights
    document.querySelectorAll('.cell.highlighted').forEach(cell => {
        cell.classList.remove('highlighted');
    });
}

function handleCellClick(cellIndex) {
    const unit = gameState.playerBoard[cellIndex];
    if (unit) {
        // Right-click or long press to sell (for now, just click)
        if (confirm(`Sell ${unit.name} for ${Math.floor(unit.cost * 0.7)} gold?`)) {
            gameState.sellUnit(cellIndex);
            renderBoard();
            updateUI();
            showNotification(`${unit.name} sold!`, 'success');
        }
    }
}

function handleBuyUnit(shopIndex) {
    const unit = gameState.shopUnits[shopIndex];
    if (!unit) return;
    
    if (gameState.playerGold < unit.cost) {
        showNotification('Not enough gold!', 'error');
        return;
    }
    
    const emptySlot = gameState.playerBoard.findIndex(slot => slot === null);
    if (emptySlot === -1) {
        showNotification('Board is full!', 'error');
        return;
    }
    
    const boughtUnit = gameState.buyUnit(shopIndex);
    if (boughtUnit) {
        gameState.placeUnit(boughtUnit, emptySlot);
        renderShop();
        updateUI();
        renderBoard();
        showNotification(`${boughtUnit.name} purchased!`, 'success');
    }
}

// ==================== BOARD RENDERING ====================
function renderBoard() {
    const cells = elements.placementBoard.querySelectorAll('.cell');
    
    cells.forEach((cell, index) => {
        // Clear existing unit
        const existingUnit = cell.querySelector('.unit');
        if (existingUnit) existingUnit.remove();
        cell.classList.remove('occupied');
        
        // Render unit if present
        const unit = gameState.playerBoard[index];
        if (unit) {
            cell.classList.add('occupied');
            const unitEl = createUnitElement(unit);
            cell.appendChild(unitEl);
            
            // Make draggable
            unitEl.draggable = true;
            unitEl.addEventListener('dragstart', (e) => {
                draggedUnit = { unit, fromShop: false, boardIndex: index };
                draggedElement = e.target;
                e.target.style.opacity = '0.5';
            });
            unitEl.addEventListener('dragend', handleDragEnd);
        }
    });
    
    // Update unit count
    elements.unitCount.textContent = gameState.getUnitCount();
}

function createUnitElement(unit) {
    const unitEl = document.createElement('div');
    unitEl.className = `unit type-${unit.type}`;
    unitEl.innerHTML = `
        <div class="unit-icon">${unit.icon}</div>
        <div class="unit-health">
            <div class="unit-health-bar" style="width: ${(unit.currentHp / unit.stats.hp) * 100}%"></div>
        </div>
    `;

    // Low health visual stress outside battle too
    const percent = (unit.currentHp / unit.stats.hp) * 100;
    if (percent < 25) {
        unitEl.classList.add('attack-charge');
        const hb = unitEl.querySelector('.unit-health-bar');
        hb.classList.add('low');
    }
    return unitEl;
}

// ==================== UI UPDATES ====================
function updateUI() {
    // Health
    const healthPercent = (gameState.playerHealth / 100) * 100;
    elements.playerHealth.style.width = healthPercent + '%';
    elements.healthValue.textContent = gameState.playerHealth;
    
    // Update health bar color
    elements.playerHealth.classList.remove('medium', 'low');
    if (healthPercent < 50 && healthPercent >= 25) {
        elements.playerHealth.classList.add('medium');
    } else if (healthPercent < 25) {
        elements.playerHealth.classList.add('low');
    }
    
    // Resources
    elements.goldValue.textContent = gameState.playerGold;
    elements.manaValue.textContent = gameState.playerMana;
    
    // Round
    elements.roundValue.textContent = gameState.round;
    
    // Level
    elements.playerLevel.textContent = gameState.playerLevel;
}

// ==================== SHOP ACTIONS ====================
function handleReroll() {
    if (gameState.rerollShop(2)) {
        renderShop();
        updateUI();
        showNotification('Shop rerolled!', 'success');
    } else {
        showNotification('Not enough gold!', 'error');
    }
}

// ==================== BATTLE SYSTEM ====================
function startBattle() {
    if (gameState.getUnitCount() === 0) {
        showNotification('Place at least one unit!', 'error');
        return;
    }
    
    // Switch to battle screen
    switchScreen('battle');
    
    // Start battle
    const battleData = gameState.startBattle();
    renderBattleBoard(battleData);
    
    // Start battle loop
    battleTurnCount = 0;
    battleInterval = setInterval(processBattleTurn, 1000 / gameState.battleSpeed);
}

function renderBattleBoard(battleData) {
    const cells = elements.battleBoard.querySelectorAll('.cell');
    
    cells.forEach((cell, index) => {
        cell.innerHTML = '';
        
        // Render player units (bottom half)
        const playerUnit = gameState.playerBoard[index];
        if (playerUnit && index >= 32) {
            const unitEl = createBattleUnit(playerUnit, true);
            cell.appendChild(unitEl);
        }
        
        // Render opponent units (top half)
        const opponentUnit = gameState.opponentBoard[index];
        if (opponentUnit && index < 32) {
            const unitEl = createBattleUnit(opponentUnit, false);
            cell.appendChild(unitEl);
        }
    });
}

function createBattleUnit(unit, isPlayer) {
    const unitEl = document.createElement('div');
    unitEl.className = `unit type-${unit.type}`;
    unitEl.dataset.instanceId = unit.instanceId;
    unitEl.innerHTML = `
        <div class="unit-icon">${unit.icon}</div>
        <div class="unit-health">
            <div class="unit-health-bar" style="width: 100%"></div>
        </div>
    `;
    return unitEl;
}

function processBattleTurn() {
    battleTurnCount++;
    
    // Process battle logic
    const battleLog = gameState.processBattleTurn();
    
    if (battleLog) {
        // Animate battle actions
        battleLog.forEach((action, index) => {
            setTimeout(() => {
                animateBattleAction(action);
            }, index * 200);
        });
    }
    
    // Update health bars
    updateBattleHealthBars();
    
    // Check for battle end
    const result = gameState.checkBattleEnd();
    if (result || battleTurnCount > 100) {
        endBattle(result || { winner: 'opponent', damage: 5 });
    }
}

function animateBattleAction(action) {
    // Find unit elements
    const attackerEl = elements.battleBoard.querySelector(`[data-instance-id="${action.attacker.instanceId}"]`);
    const targetEl = elements.battleBoard.querySelector(`[data-instance-id="${action.target.instanceId}"]`);
    
    if (!attackerEl || !targetEl) return;
    
    // Create attack line
    const attackerRect = attackerEl.getBoundingClientRect();
    const targetRect = targetEl.getBoundingClientRect();
    
    createAttackLine(
        attackerRect.left + attackerRect.width / 2,
        attackerRect.top + attackerRect.height / 2,
        targetRect.left + targetRect.width / 2,
        targetRect.top + targetRect.height / 2,
        action.damageType
    );
    
    // Show damage number
    setTimeout(() => {
        createDamageNumber(
            targetRect.left + targetRect.width / 2,
            targetRect.top,
            action.damage,
            action.damageType
        );
        
        // Create hit impact
        createHitImpact(
            targetRect.left + targetRect.width / 2,
            targetRect.top + targetRect.height / 2
        );
    }, 200);
}

function updateBattleHealthBars() {
    // Update player units
    gameState.playerUnits.forEach(unit => {
        const unitEl = elements.battleBoard.querySelector(`[data-instance-id="${unit.instanceId}"]`);
        if (unitEl) {
            const healthBar = unitEl.querySelector('.unit-health-bar');
            const healthPercent = Math.max(0, (unit.currentHp / unit.stats.hp) * 100);
            healthBar.style.width = healthPercent + '%';
            
            // Update color
            healthBar.classList.remove('medium', 'low');
            if (healthPercent < 50 && healthPercent >= 25) {
                healthBar.classList.add('medium');
            } else if (healthPercent < 25) {
                healthBar.classList.add('low');
            }
            // Stressed unit effect when low
            unitEl.classList.toggle('attack-charge', healthPercent < 25);
            
            // Death animation
            if (unit.currentHp <= 0 && !unitEl.classList.contains('death-fade')) {
                unitEl.classList.add('death-fade');
            }
        }
    });
    
    // Update opponent units
    gameState.opponentUnits.forEach(unit => {
        const unitEl = elements.battleBoard.querySelector(`[data-instance-id="${unit.instanceId}"]`);
        if (unitEl) {
            const healthBar = unitEl.querySelector('.unit-health-bar');
            const healthPercent = Math.max(0, (unit.currentHp / unit.stats.hp) * 100);
            healthBar.style.width = healthPercent + '%';
            
            // Death animation
            if (unit.currentHp <= 0 && !unitEl.classList.contains('death-fade')) {
                unitEl.classList.add('death-fade');
            }
        }
    });
}

function endBattle(result) {
    clearInterval(battleInterval);
    
    const endResult = gameState.endBattle(result);
    // Sync round number if hosting a room
    if (networkManager && networkManager.isHost && networkManager.roomId) {
        networkManager.updateRound(gameState.round);
    }
    
    // Show result screen
    setTimeout(() => {
        showResultScreen(result, endResult);
    }, 1000);
}

function showResultScreen(battleResult, endResult) {
    switchScreen('result');
    
    // Set result icon and title
    if (battleResult.winner === 'player') {
        elements.resultIcon.className = 'result-icon victory';
        elements.resultIcon.innerHTML = '<i class="fas fa-trophy"></i>';
        elements.resultTitle.textContent = 'Victory!';
        elements.goldEarned.textContent = `+${battleResult.reward}`;
    } else {
        elements.resultIcon.className = 'result-icon defeat';
        elements.resultIcon.innerHTML = '<i class="fas fa-skull-crossbones"></i>';
        elements.resultTitle.textContent = 'Defeat';
        elements.goldEarned.textContent = '0';
    }
    
    // Set stats
    elements.damagDealt.textContent = battleTurnCount * 10;
    const survived = battleResult.winner === 'player' ? 
        gameState.playerUnits.filter(u => u.currentHp > 0).length : 0;
    elements.unitsSurvived.textContent = survived;
    
    // Check for game over
    if (endResult.gameOver) {
        elements.resultTitle.textContent = 'Game Over!';
        elements.continueBtn.textContent = 'Restart';
    } else {
        elements.continueBtn.textContent = 'Continue';
    }
}

function toggleBattleSpeed() {
    gameState.battleSpeed = gameState.battleSpeed === 1 ? 2 : 1;
    elements.speedToggle.querySelector('span').textContent = 
        gameState.battleSpeed === 2 ? '1x Speed' : '2x Speed';
    
    // Restart interval with new speed
    if (battleInterval) {
        clearInterval(battleInterval);
        battleInterval = setInterval(processBattleTurn, 1000 / gameState.battleSpeed);
    }
}

function forfeitBattle() {
    if (confirm('Are you sure you want to forfeit?')) {
        endBattle({ winner: 'opponent', damage: 10 });
    }
}

function returnToLobby() {
    // Check if game over
    if (gameState.playerHealth <= 0) {
        gameState.reset();
    }
    
    switchScreen('lobby');
    updateUI();
    renderBoard();
    renderShop();
}

// ==================== VISUAL EFFECTS ====================
function createAttackLine(x1, y1, x2, y2, damageType) {
    const line = document.createElement('div');
    line.className = `attack-line ${damageType}`;
    
    const length = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
    const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    
    line.style.left = x1 + 'px';
    line.style.top = y1 + 'px';
    line.style.width = length + 'px';
    line.style.transform = `rotate(${angle}deg)`;
    line.style.setProperty('--line-length', length + 'px');
    
    elements.vfxContainer.appendChild(line);
    
    setTimeout(() => line.remove(), 500);
}

function createDamageNumber(x, y, damage, damageType) {
    const damageEl = document.createElement('div');
    damageEl.className = `damage-number ${damageType}`;
    damageEl.textContent = Math.floor(damage);
    
    damageEl.style.left = x + 'px';
    damageEl.style.top = y + 'px';
    
    elements.damageContainer.appendChild(damageEl);
    
    setTimeout(() => damageEl.remove(), 1200);
}

function createHitImpact(x, y) {
    const impact = document.createElement('div');
    impact.className = 'hit-impact';
    
    impact.style.left = (x - 30) + 'px';
    impact.style.top = (y - 30) + 'px';
    
    elements.vfxContainer.appendChild(impact);
    
    setTimeout(() => impact.remove(), 500);
}

// ==================== SCREEN MANAGEMENT ====================
function switchScreen(screenName) {
    elements.lobbyScreen.classList.remove('active');
    elements.battleScreen.classList.remove('active');
    elements.resultScreen.classList.remove('active');
    elements.titleScreen.classList.remove('active');
    
    switch (screenName) {
        case 'title':
            elements.titleScreen.classList.add('active');
            break;
        case 'lobby':
            elements.lobbyScreen.classList.add('active');
            break;
        case 'battle':
            elements.battleScreen.classList.add('active');
            break;
        case 'result':
            elements.resultScreen.classList.add('active');
            break;
    }
}

// ==================== NOTIFICATIONS ====================
function showNotification(message, type = 'info') {
    console.log(`[${type.toUpperCase()}] ${message}`);
    // Could add toast notifications here
}

// ==================== START GAME ====================
document.addEventListener('DOMContentLoaded', init);
