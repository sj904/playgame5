class Game2048 {
    constructor() {
        this.grid = [];
        this.score = 0;
        this.bestScore = this.getBestScore();
        this.gameOver = false;
        this.gameWon = false;
        this.keepPlaying = false;
        this.selectedTile = null;
        this.gridSize = 8;
        this.initialTileCount = 50;
        this.tileContainer = document.getElementById('tile-container');
        this.scoreElement = document.getElementById('score');
        this.bestScoreElement = document.getElementById('best-score');
        this.gameMessage = document.getElementById('game-message');
        this.messageText = document.getElementById('message-text');
        this.messageButton = document.getElementById('message-button');
        this.newGameButton = document.getElementById('new-game');
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.newGame();
    }
    
    setupEventListeners() {
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        this.newGameButton.addEventListener('click', () => this.newGame());
        this.messageButton.addEventListener('click', () => this.keepPlaying ? this.continueGame() : this.newGame());
    }
    
    newGame() {
        this.grid = this.createEmptyGrid();
        this.score = 0;
        this.gameOver = false;
        this.gameWon = false;
        this.keepPlaying = false;
        this.selectedTile = null;
        
        this.updateScore();
        this.hideGameMessage();
        this.tileContainer.innerHTML = '';
        
        for (let i = 0; i < this.initialTileCount; i++) {
            this.addRandomTile();
        }
    }
    
    createEmptyGrid() {
        const grid = [];
        for (let i = 0; i < this.gridSize; i++) {
            grid.push([]);
            for (let j = 0; j < this.gridSize; j++) {
                grid[i].push(null);
            }
        }
        return grid;
    }
    
    getEmptyCells() {
        const cells = [];
        for (let i = 0; i < this.gridSize; i++) {
            for (let j = 0; j < this.gridSize; j++) {
                if (!this.grid[i][j]) {
                    cells.push({ row: i, col: j });
                }
            }
        }
        return cells;
    }
    
    addRandomTile() {
        const emptyCells = this.getEmptyCells();
        if (emptyCells.length === 0) return false;
        
        const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
        const randomValue = Math.random();
        let value;
        if (randomValue < 0.6) {
            value = 2;
        } else if (randomValue < 0.9) {
            value = 4;
        } else {
            value = 8;
        }
        
        this.grid[randomCell.row][randomCell.col] = {
            value: value,
            row: randomCell.row,
            col: randomCell.col,
            merged: false
        };
        
        this.createTileElement(this.grid[randomCell.row][randomCell.col], true);
        return true;
    }
    
    createTileElement(tile, isNew = false) {
        const tileElement = document.createElement('div');
        tileElement.className = `tile tile-${tile.value}`;
        tileElement.textContent = tile.value;
        tileElement.id = `tile-${tile.row}-${tile.col}`;
        tileElement.dataset.row = tile.row;
        tileElement.dataset.col = tile.col;
        
        if (isNew) {
            tileElement.classList.add('tile-new');
        }
        
        if (this.selectedTile && 
            this.selectedTile.row === tile.row && 
            this.selectedTile.col === tile.col) {
            tileElement.classList.add('tile-selected');
        }
        
        tileElement.addEventListener('click', (e) => {
            e.stopPropagation();
            this.selectTile(tile.row, tile.col);
        });
        
        this.positionTile(tileElement, tile.row, tile.col);
        this.tileContainer.appendChild(tileElement);
    }
    
    selectTile(row, col) {
        const tile = this.grid[row][col];
        if (!tile) return;
        
        const allTiles = this.tileContainer.querySelectorAll('.tile');
        allTiles.forEach(t => {
            t.classList.remove('tile-selected');
        });
        
        if (this.selectedTile && 
            this.selectedTile.row === row && 
            this.selectedTile.col === col) {
            this.selectedTile = null;
        } else {
            this.selectedTile = { row, col };
            const tileElement = document.getElementById(`tile-${row}-${col}`);
            if (tileElement) {
                tileElement.classList.add('tile-selected');
            }
        }
    }
    
    positionTile(element, row, col) {
        const boardSize = this.tileContainer.offsetWidth;
        const cellSize = (boardSize - 10 * 9) / this.gridSize;
        const gapSize = 10;
        
        element.style.width = `${cellSize}px`;
        element.style.height = `${cellSize}px`;
        element.style.left = `${gapSize + col * (cellSize + gapSize)}px`;
        element.style.top = `${gapSize + row * (cellSize + gapSize)}px`;
    }
    
    handleKeyPress(e) {
        if (this.gameOver && !this.keepPlaying) return;
        
        const keyMap = {
            'ArrowUp': 'up',
            'ArrowDown': 'down',
            'ArrowLeft': 'left',
            'ArrowRight': 'right'
        };
        
        const direction = keyMap[e.key];
        if (!direction) return;
        
        e.preventDefault();
        
        if (this.selectedTile) {
            if (this.moveSelectedTile(direction)) {
                if (this.isGameWon() && !this.keepPlaying) {
                    this.gameWon = true;
                    this.showGameMessage('你赢了！', false);
                } else if (this.isGameOver()) {
                    this.gameOver = true;
                    this.showGameMessage('游戏结束！', true);
                }
            }
        }
    }
    
    moveSelectedTile(direction) {
        if (!this.selectedTile) return false;
        
        const vectors = {
            'up': { row: -1, col: 0 },
            'down': { row: 1, col: 0 },
            'left': { row: 0, col: -1 },
            'right': { row: 0, col: 1 }
        };
        
        const vector = vectors[direction];
        const { row, col } = this.selectedTile;
        const tile = this.grid[row][col];
        
        if (!tile) return false;
        
        let newRow = row + vector.row;
        let newCol = col + vector.col;
        
        if (!this.isWithinBounds(newRow, newCol)) return false;
        
        const targetTile = this.grid[newRow][newCol];
        
        if (targetTile) {
            if (targetTile.value === tile.value) {
                const mergedValue = tile.value * 2;
                
                this.grid[row][col] = null;
                this.grid[newRow][newCol] = {
                    value: mergedValue,
                    row: newRow,
                    col: newCol,
                    merged: true
                };
                
                this.score += mergedValue;
                this.updateScore();
                
                this.selectedTile = { row: newRow, col: newCol };
                this.renderTiles([this.grid[newRow][newCol]]);
                
                this.addRandomTile();
                
                return true;
            }
            return false;
        }
        
        this.grid[row][col] = null;
        this.grid[newRow][newCol] = {
            value: tile.value,
            row: newRow,
            col: newCol,
            merged: false
        };
        
        this.selectedTile = { row: newRow, col: newCol };
        this.renderTiles([]);
        
        return true;
    }
    
    isWithinBounds(row, col) {
        return row >= 0 && row < this.gridSize && col >= 0 && col < this.gridSize;
    }
    
    renderTiles(mergedTiles) {
        this.tileContainer.innerHTML = '';
        
        for (let i = 0; i < this.gridSize; i++) {
            for (let j = 0; j < this.gridSize; j++) {
                if (this.grid[i][j]) {
                    const isMerged = mergedTiles.some(t => 
                        t.row === i && t.col === j && t.value === this.grid[i][j].value
                    );
                    this.createTileElement(this.grid[i][j], isMerged);
                }
            }
        }
    }
    
    updateScore() {
        this.scoreElement.textContent = this.score;
        
        if (this.score > this.bestScore) {
            this.bestScore = this.score;
            this.bestScoreElement.textContent = this.bestScore;
            this.setBestScore(this.bestScore);
        }
    }
    
    getBestScore() {
        const bestScore = localStorage.getItem('bestScore');
        return bestScore ? parseInt(bestScore, 10) : 0;
    }
    
    setBestScore(score) {
        localStorage.setItem('bestScore', score.toString());
    }
    
    isGameWon() {
        for (let i = 0; i < this.gridSize; i++) {
            for (let j = 0; j < this.gridSize; j++) {
                if (this.grid[i][j] && this.grid[i][j].value === 2048) {
                    return true;
                }
            }
        }
        return false;
    }
    
    isGameOver() {
        if (this.getEmptyCells().length > 0) {
            return false;
        }
        
        for (let i = 0; i < this.gridSize; i++) {
            for (let j = 0; j < this.gridSize; j++) {
                const tile = this.grid[i][j];
                if (!tile) continue;
                
                if (j < this.gridSize - 1 && this.grid[i][j + 1] && this.grid[i][j + 1].value === tile.value) {
                    return false;
                }
                
                if (i < this.gridSize - 1 && this.grid[i + 1][j] && this.grid[i + 1][j].value === tile.value) {
                    return false;
                }
            }
        }
        
        return true;
    }
    
    showGameMessage(message, isGameOver) {
        this.messageText.textContent = message;
        this.messageButton.textContent = isGameOver ? '再来一局' : '继续游戏';
        this.gameMessage.classList.add('show');
    }
    
    hideGameMessage() {
        this.gameMessage.classList.remove('show');
    }
    
    continueGame() {
        this.keepPlaying = true;
        this.hideGameMessage();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new Game2048();
});