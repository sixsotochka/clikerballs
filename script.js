// Игровые переменные
let score = 0;
let lives = 10;
let gameActive = false;
let gameSpeed = 1500; // Интервал появления врагов (мс)
let enemies = [];

// Статистика игрока
let playerStats = {
    clickPower: 1,
    autoClickDamage: 0,
    enemySpeedMultiplier: 1.0
};

// Элементы DOM
const scoreElement = document.getElementById('score');
const livesElement = document.getElementById('lives');
const startBtn = document.getElementById('startBtn');
const gameArea = document.getElementById('gameArea');
const shopElement = document.getElementById('shop');

// Начало игры
startBtn.addEventListener('click', startGame);

function startGame() {
    if (gameActive) return;

    // Сброс значений
    score = 0;
    lives = 10;
    gameActive = true;
    startBtn.disabled = true;
    startBtn.textContent = 'Идет игра...';
    playerStats = { clickPower: 1, autoClickDamage: 0, enemySpeedMultiplier: 1.0 };

    updateUI();

    // Запуск игровых интервалов
    const enemySpawner = setInterval(spawnEnemy, gameSpeed);
    const autoClicker = setInterval(autoClick, 1000); // Автоклик каждую секунду

    // Функция остановки игры
    function stopGame() {
        clearInterval(enemySpawner);
        clearInterval(autoClicker);
        gameActive = false;
        startBtn.disabled = false;
        startBtn.textContent = 'Начать заново';

        // Удалить всех врагов
        enemies.forEach(enemy => {
            if (enemy.element) {
                enemy.element.remove();
            }
        });
        enemies = [];
    }

    // Проверка на конец игры (если жизни закончились)
    const gameOverCheck = setInterval(() => {
        if (lives <= 0) {
            alert(`Игра окончена! Ваш счет: ${score}`);
            stopGame();
            clearInterval(gameOverCheck);
        }
        if (!gameActive) {
            clearInterval(gameOverCheck);
        }
    }, 100);
}

// Создание врага
function spawnEnemy() {
    if (!gameActive) return;

    const enemy = {
        health: 5,
        speed: (2 + Math.random() * 3) * playerStats.enemySpeedMultiplier, // Случайная скорость
        position: 0,
        element: null
    };

    const enemyElement = document.createElement('div');
    enemyElement.className = 'enemy';
    enemyElement.textContent = enemy.health;
    enemyElement.style.top = `${Math.random() * (gameArea.offsetHeight - 50)}px`;
    enemyElement.style.left = '0px';

    // Обработчик клика по врагу
    enemyElement.addEventListener('click', () => {
        if (!gameActive) return;
        enemy.health -= playerStats.clickPower;
        enemyElement.textContent = enemy.health;
        enemyElement.classList.add('hit');
        setTimeout(() => enemyElement.classList.remove('hit'), 200);

        if (enemy.health <= 0) {
            enemy.element.remove();
            enemies = enemies.filter(e => e !== enemy);
            score += 5; // Награда за убийство
            updateUI();
        }
    });

    gameArea.appendChild(enemyElement);
    enemy.element = enemyElement;
    enemies.push(enemy);
}

// Движение врагов
function moveEnemies() {
    enemies.forEach((enemy, index) => {
        if (!enemy.element) return;

        enemy.position += enemy.speed;
        enemy.element.style.left = `${enemy.position}px`;

        // Если враг дошел до конца
        if (enemy.position > gameArea.offsetWidth - 50) {
            enemy.element.remove();
            enemies.splice(index, 1);
            lives--;
            updateUI();
        }
    });
}

// Автокликер (наносит урон всем врагам на экране)
function autoClick() {
    if (!gameActive || playerStats.autoClickDamage <= 0) return;

    enemies.forEach(enemy => {
        enemy.health -= playerStats.autoClickDamage;
        if (enemy.element) {
            enemy.element.textContent = enemy.health;
        }

        if (enemy.health <= 0) {
            if (enemy.element) {
                enemy.element.remove();
            }
            enemies = enemies.filter(e => e !== enemy);
            score += 5;
        }
    });
    updateUI();
}

// Обновление интерфейса
function updateUI() {
    scoreElement.textContent = score;
    livesElement.textContent = lives;

    // Обновление кнопок магазина
    document.querySelectorAll('.upgrade-btn').forEach(btn => {
        const cost = parseInt(btn.getAttribute('data-cost'));
        btn.disabled = score < cost;
    });
}

// Магазин улучшений
shopElement.addEventListener('click', (e) => {
    if (!gameActive) return;
    if (e.target.classList.contains('upgrade-btn')) {
        const upgrade = e.target.getAttribute('data-upgrade');
        const cost = parseInt(e.target.getAttribute('data-cost'));

        if (score >= cost) {
            score -= cost;
            applyUpgrade(upgrade);
            updateUI();

            // Увеличиваем стоимость улучшения (простой баланс)
            e.target.setAttribute('data-cost', cost * 2);
            e.target.textContent = e.target.textContent.replace(`Цена: ${cost}`, `Цена: ${cost * 2}`);
        }
    }
});

// Применение улучшения
function applyUpgrade(upgrade) {
    switch (upgrade) {
        case 'clickPower':
            playerStats.clickPower += 1;
            break;
        case 'autoClick':
            playerStats.autoClickDamage += 1;
            break;
        case 'enemySlow':
            playerStats.enemySpeedMultiplier *= 0.8;
            // Обновляем скорость существующих врагов
            enemies.forEach(enemy => {
                enemy.speed *= 0.8;
            });
            break;
    }
}

// Игровой цикл (движение врагов)
setInterval(moveEnemies, 50);