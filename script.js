// Variáveis globais do jogo
let canvas, ctx;
let gameState = 'start'; // 'start', 'playing', 'gameOver'
let score = 0;
let lives = 3;
let collected = 0;

// Objetos do jogo
let player = {
    x: 400,
    y: 500,
    width: 40,
    height: 40,
    speed: 5,
    color: '#4ecdc4'
};

let debris = [];
let tractorBeam = {
    active: false,
    x: 0,
    y: 0,
    width: 60,
    height: 60
};

// Tipos de lixo espacial
const debrisTypes = [
    { name: 'Pequeno Detrito', color: '#ff6b6b', size: 15, speed: 2, points: 10 },
    { name: 'Satélite Antigo', color: '#ffd700', size: 25, speed: 1.5, points: 25 },
    { name: 'Estágio de Foguete', color: '#ff9500', size: 35, speed: 3, points: 50 }
];

// Inicialização do jogo
function initGame() {
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');
    
    // Event listeners
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);
    
    // Iniciar loop de renderização
    gameLoop();
}

// Controles do teclado
let keys = {};

function handleKeyDown(e) {
    keys[e.code] = true;
    
    if (e.code === 'Space') {
        e.preventDefault();
        if (gameState === 'playing') {
            activateTractorBeam();
        }
    }
}

function handleKeyUp(e) {
    keys[e.code] = false;
}

// Iniciar o jogo
function startGame() {
    gameState = 'playing';
    score = 0;
    lives = 3;
    collected = 0;
    debris = [];
    
    player.x = 400;
    player.y = 500;
    
    document.getElementById('startScreen').classList.add('hidden');
    document.getElementById('gameOver').classList.add('hidden');
    
    updateHUD();
    
    // Gerar lixo espacial periodicamente
    setInterval(generateDebris, 2000);
}

// Reiniciar o jogo
function restartGame() {
    startGame();
}

// Atualizar HUD
function updateHUD() {
    document.getElementById('score').textContent = score;
    document.getElementById('lives').textContent = lives;
    document.getElementById('collected').textContent = collected;
}

// Movimento do jogador
function updatePlayer() {
    if (keys['ArrowLeft'] && player.x > 0) {
        player.x -= player.speed;
    }
    if (keys['ArrowRight'] && player.x < canvas.width - player.width) {
        player.x += player.speed;
    }
    if (keys['ArrowUp'] && player.y > 0) {
        player.y -= player.speed;
    }
    if (keys['ArrowDown'] && player.y < canvas.height - player.height) {
        player.y += player.speed;
    }
}

// Gerar lixo espacial
function generateDebris() {
    if (gameState !== 'playing') return;
    
    const type = debrisTypes[Math.floor(Math.random() * debrisTypes.length)];
    const newDebris = {
        x: Math.random() * (canvas.width - type.size),
        y: -type.size,
        width: type.size,
        height: type.size,
        speed: type.speed,
        color: type.color,
        points: type.points,
        name: type.name
    };
    
    debris.push(newDebris);
}

// Atualizar lixo espacial
function updateDebris() {
    for (let i = debris.length - 1; i >= 0; i--) {
        debris[i].y += debris[i].speed;
        
        // Remover lixo que saiu da tela
        if (debris[i].y > canvas.height) {
            debris.splice(i, 1);
            lives--;
            if (lives <= 0) {
                gameOver();
            }
            updateHUD();
        }
    }
}

// Ativar raio trator
function activateTractorBeam() {
    tractorBeam.active = true;
    tractorBeam.x = player.x - 10;
    tractorBeam.y = player.y - 20;
    
    // Verificar colisão com lixo espacial
    for (let i = debris.length - 1; i >= 0; i--) {
        if (checkCollision(tractorBeam, debris[i])) {
            score += debris[i].points;
            collected++;
            debris.splice(i, 1);
            updateHUD();
        }
    }
    
    // Desativar raio trator após um tempo
    setTimeout(() => {
        tractorBeam.active = false;
    }, 200);
}

// Verificar colisão
function checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

// Verificar colisões com o jogador
function checkPlayerCollisions() {
    for (let i = debris.length - 1; i >= 0; i--) {
        if (checkCollision(player, debris[i])) {
            lives--;
            debris.splice(i, 1);
            if (lives <= 0) {
                gameOver();
            }
            updateHUD();
        }
    }
}

// Fim de jogo
function gameOver() {
    gameState = 'gameOver';
    document.getElementById('finalScore').textContent = score;
    document.getElementById('finalCollected').textContent = collected;
    document.getElementById('gameOver').classList.remove('hidden');
}

// Renderização
function render() {
    // Limpar canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Desenhar fundo estrelado
    drawStars();
    
    if (gameState === 'playing') {
        // Desenhar jogador (nave espacial)
        drawPlayer();
        
        // Desenhar lixo espacial
        drawDebris();
        
        // Desenhar raio trator
        if (tractorBeam.active) {
            drawTractorBeam();
        }
    }
}

// Desenhar estrelas no fundo
function drawStars() {
    ctx.fillStyle = 'white';
    for (let i = 0; i < 50; i++) {
        const x = (i * 37) % canvas.width;
        const y = (i * 23) % canvas.height;
        ctx.fillRect(x, y, 1, 1);
    }
}

// Desenhar jogador
function drawPlayer() {
    // Nave espacial simples
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);
    
    // Detalhes da nave
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(player.x + 10, player.y + 5, 20, 10);
    ctx.fillRect(player.x + 15, player.y - 5, 10, 10);
    
    // Propulsores
    ctx.fillStyle = '#ff6b6b';
    ctx.fillRect(player.x + 5, player.y + 40, 8, 15);
    ctx.fillRect(player.x + 27, player.y + 40, 8, 15);
}

// Desenhar lixo espacial
function drawDebris() {
    debris.forEach(item => {
        ctx.fillStyle = item.color;
        ctx.fillRect(item.x, item.y, item.width, item.height);
        
        // Adicionar detalhes visuais
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.fillRect(item.x + 2, item.y + 2, item.width - 4, item.height - 4);
    });
}

// Desenhar raio trator
function drawTractorBeam() {
    ctx.fillStyle = 'rgba(78, 205, 196, 0.5)';
    ctx.fillRect(tractorBeam.x, tractorBeam.y, tractorBeam.width, tractorBeam.height);
    
    // Efeito de brilho
    ctx.strokeStyle = '#4ecdc4';
    ctx.lineWidth = 3;
    ctx.strokeRect(tractorBeam.x, tractorBeam.y, tractorBeam.width, tractorBeam.height);
}

// Loop principal do jogo
function gameLoop() {
    if (gameState === 'playing') {
        updatePlayer();
        updateDebris();
        checkPlayerCollisions();
    }
    
    render();
    requestAnimationFrame(gameLoop);
}

// Inicializar quando a página carregar
window.addEventListener('load', initGame);


// Funções para a Enciclopédia Galáctica
function showEncyclopedia() {
    document.getElementById('startScreen').classList.add('hidden');
    document.getElementById('encyclopedia').classList.remove('hidden');
}

function hideEncyclopedia() {
    document.getElementById('encyclopedia').classList.add('hidden');
    document.getElementById('startScreen').classList.remove('hidden');
}

// Mostrar fatos educativos quando lixo é coletado
function showDebrisFact(debrisType) {
    const facts = {
        'Pequeno Detrito': 'Você coletou um pequeno detrito! Mesmo pequenos, estes objetos viajam a 28.000 km/h!',
        'Satélite Antigo': 'Parabéns! Você removeu um satélite fantasma do espaço. Existem milhares deles orbitando a Terra!',
        'Estágio de Foguete': 'Excelente! Você coletou um grande fragmento de foguete. Alguns são do tamanho de um ônibus!'
    };
    
    // Criar elemento de notificação
    const notification = document.createElement('div');
    notification.className = 'debris-notification';
    notification.innerHTML = `
        <div class="notification-content">
            <h4>🎯 Lixo Coletado!</h4>
            <p>${facts[debrisType] || 'Bom trabalho, Guardião da Galáxia!'}</p>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Remover notificação após 3 segundos
    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, 3000);
}

// Modificar a função de ativar raio trator para incluir fatos educativos
function activateTractorBeam() {
    tractorBeam.active = true;
    tractorBeam.x = player.x - 10;
    tractorBeam.y = player.y - 20;
    
    // Verificar colisão com lixo espacial
    for (let i = debris.length - 1; i >= 0; i--) {
        if (checkCollision(tractorBeam, debris[i])) {
            score += debris[i].points;
            collected++;
            
            // Mostrar fato educativo
            showDebrisFact(debris[i].name);
            
            debris.splice(i, 1);
            updateHUD();
        }
    }
    
    // Desativar raio trator após um tempo
    setTimeout(() => {
        tractorBeam.active = false;
    }, 200);
}

