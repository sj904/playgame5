class Game2048 {
    constructor() {
        this.grid = [];
        this.score = 0;
        this.bestScore = this.getBestScore();
        this.gameOver = false;
        this.gameWon = false;
        this.keepPlaying = false;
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
        
        this.updateScore();
        this.hideGameMessage();
        this.tileContainer.innerHTML = '';
        
        this.addRandomTile();
        this.addRandomTile();
    }
    
    createEmptyGrid() {
        const grid = [];
        for (let i = 0; i < 4; i++) {
            grid.push([]);
            for (let j = 0; j < 4; j++) {
                grid[i].push(null);
            }
        }
        return grid;
    }
    
    getEmptyCells() {
        const cells = [];
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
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
        const value = Math.random() < 0.9 ? 2 : 4;
        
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
        
        if (isNew) {
            tileElement.classList.add('tile-new');
        }
        
        this.positionTile(tileElement, tile.row, tile.col);
        this.tileContainer.appendChild(tileElement);
    }
    
    positionTile(element, row, col) {
        const boardSize = this.tileContainer.offsetWidth;
        const cellSize = (boardSize - 15 * 5) / 4;
        const gapSize = 15;
        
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
        
        if (this.move(direction)) {
            this.addRandomTile();
            
            if (this.isGameWon() && !this.keepPlaying) {
                this.gameWon = true;
                this.showGameMessage('你赢了！', false);
            } else if (this.isGameOver()) {
                this.gameOver = true;
                this.showGameMessage('游戏结束！', true);
            }
        }
    }
    
    move(direction) {
        let moved = false;
        const mergedTiles = [];
        
        this.clearTileElements();
        
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                if (this.grid[i][j]) {
                    this.grid[i][j].merged = false;
                }
            }
        }
        
        const vectors = {
            'up': { row: -1, col: 0 },
            'down': { row: 1, col: 0 },
            'left': { row: 0, col: -1 },
            'right': { row: 0, col: 1 }
        };
        
        const vector = vectors[direction];
        const traversals = this.buildTraversals(direction);
        
        traversals.rows.forEach(row => {
            traversals.cols.forEach(col => {
                const tile = this.grid[row][col];
                if (tile) {
                    const positions = this.findFarthestPosition(row, col, vector);
                    const next = this.grid[positions.next.row] ? this.grid[positions.next.row][positions.next.col] : null;
                    
                    if (next && next.value === tile.value && !next.merged) {
                        const mergedValue = tile.value * 2;
                        const merged = {
                            value: mergedValue,
                            row: positions.next.row,
                            col: positions.next.col,
                            merged: true
                        };
                        
                        this.grid[row][col] = null;
                        this.grid[positions.next.row][positions.next.col] = merged;
                        
                        this.score += mergedValue;
                        this.updateScore();
                        
                        mergedTiles.push(merged);
                        moved = true;
                    } else {
                        this.moveTile(tile, positions.farthest.row, positions.farthest.col);
                        if (row !== positions.farthest.row || col !== positions.farthest.col) {
                            moved = true;
                        }
                    }
                }
            });
        });
        
        this.renderTiles(mergedTiles);
        return moved;
    }
    
    buildTraversals(direction) {
        const traversals = {
            rows: [],
            cols: []
        };
        
        for (let i = 0; i < 4; i++) {
            traversals.rows.push(i);
            traversals.cols.push(i);
        }
        
        if (direction === 'right') {
            traversals.cols.reverse();
        }
        
        if (direction === 'down') {
            traversals.rows.reverse();
        }
        
        return traversals;
    }
    
    findFarthestPosition(row, col, vector) {
        let previous;
        
        do {
            previous = { row, col };
            row += vector.row;
            col += vector.col;
        } while (this.isWithinBounds(row, col) && !this.grid[row][col]);
        
        return {
            farthest: previous,
            next: { row, col }
        };
    }
    
    isWithinBounds(row, col) {
        return row >= 0 && row < 4 && col >= 0 && col < 4;
    }
    
    moveTile(tile, newRow, newCol) {
        this.grid[tile.row][tile.col] = null;
        this.grid[newRow][newCol] = tile;
        tile.row = newRow;
        tile.col = newCol;
    }
    
    clearTileElements() {
        const tiles = this.tileContainer.querySelectorAll('.tile');
        tiles.forEach(tile => {
            tile.style.zIndex = '5';
        });
    }
    
    renderTiles(mergedTiles) {
        this.tileContainer.innerHTML = '';
        
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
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
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                if (this.grid[i][j] && this.grid[i][j].value === 1024) {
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
        
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                const tile = this.grid[i][j];
                if (!tile) continue;
                
                if (j < 3 && this.grid[i][j + 1] && this.grid[i][j + 1].value === tile.value) {
                    return false;
                }
                
                if (i < 3 && this.grid[i + 1][j] && this.grid[i + 1][j].value === tile.value) {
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