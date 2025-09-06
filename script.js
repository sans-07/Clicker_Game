const canvas = document.getElementById('interactiveCanvas');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// --- DOM 요소 ---
const scoreDisplay = document.getElementById('score');
const ppsDisplay = document.getElementById('pps');
const critChanceDisplay = document.getElementById('crit-chance');
const critDamageDisplay = document.getElementById('crit-damage');
const clicker = document.getElementById('clicker');

// 상점 관련 요소
const shopBtn = document.getElementById('shopBtn');
const shopPanel = document.getElementById('shop-panel');

// 업그레이드 버튼
const clickUpgradeBtn = document.getElementById('clickUpgradeBtn');
const autoClickUpgradeBtn = document.getElementById('autoClickUpgradeBtn');
const critUpgradeBtn = document.getElementById('critUpgradeBtn');
const critDamageUpgradeBtn = document.getElementById('critDamageUpgradeBtn');
const goldenCircleUpgradeBtn = document.getElementById('goldenCircleUpgradeBtn');

// --- 게임 변수 ---
let score = 0;
const particles = [];
let pointsPerClick = 1;
let clickUpgradeCost = 10;
let pointsPerSecond = 0;
let autoClickerCost = 25;
let criticalChance = 0;
let criticalMultiplier = 10;
let critUpgradeCost = 100;
let critDamageUpgradeCost = 300;
let goldenCircleChance = 1; // 초당 체크 시, 나타날 확률
let goldenCircleBonus = 500;
let goldenCircleUpgradeCost = 1000;
let isGolden = false;

// --- 이벤트 리스너 ---

clicker.addEventListener('click', () => {
    const clickerRect = clicker.getBoundingClientRect();
    const clickX = clickerRect.left + clickerRect.width / 2;
    const clickY = clickerRect.top + clickerRect.height / 2;
    
    if (isGolden) {
        score += goldenCircleBonus;
        isGolden = false;
        clicker.classList.remove('golden');
        createClickEffect(clickX, clickY, true, true); // 골든 서클 특별 이펙트
    } else {
        let pointsGained = pointsPerClick;
        if (Math.random() * 100 < criticalChance) {
            pointsGained *= criticalMultiplier;
            createClickEffect(clickX, clickY, true, false); // 크리티컬 이펙트
        } else {
            createClickEffect(clickX, clickY, false, false); // 일반 이펙트
        }
        score += pointsGained;
    }
    updateDisplay();
});

// 그지같은 통합 상점 토글 로직
window.addEventListener('click', (e) => {
    const shopWasOpen = !shopPanel.classList.contains('hidden');

    // Case 1 : 상점 버튼을 클릭한 경우 (열기/닫기 토글)
    if (shopBtn.contains(e.target)) {
        shopPanel.classList.toggle('hidden');
    } 
    // Case 2 : 상점이 열려있고, 상점 패널 내부를 클릭한 경우
    else if (shopWasOpen && shopPanel.contains(e.target)) {
        // 아무것도 하지 않고, 메뉴를 열린 상태로 둡니다.
    }
    // Case 3 : 상점이 열려있고, 그 외 다른 곳을 클릭한 경우 (닫기)
    else if (shopWasOpen) {
        shopPanel.classList.add('hidden');
    }
});

// --- 업그레이드 버튼 리스너 ---

clickUpgradeBtn.addEventListener('click', () => upgradeHandler('click'));
autoClickUpgradeBtn.addEventListener('click', () => upgradeHandler('auto'));
critUpgradeBtn.addEventListener('click', () => upgradeHandler('critChance'));
critDamageUpgradeBtn.addEventListener('click', () => upgradeHandler('critDamage'));
goldenCircleUpgradeBtn.addEventListener('click', () => upgradeHandler('goldenCircle'));

function upgradeHandler(type) {
    switch (type) {
        case 'click':
            if (score >= clickUpgradeCost) {
                score -= clickUpgradeCost;
                pointsPerClick++;
                clickUpgradeCost = Math.ceil(clickUpgradeCost * 1.5);
            }
            break;
        case 'auto':
            if (score >= autoClickerCost) {
                score -= autoClickerCost;
                pointsPerSecond++;
                autoClickerCost = Math.ceil(autoClickerCost * 1.8);
            }
            break;
        case 'critChance':
            if (score >= critUpgradeCost) {
                score -= critUpgradeCost;
                criticalChance++;
                critUpgradeCost = Math.ceil(critUpgradeCost * 2.2);
            }
            break;
        case 'critDamage':
            if (score >= critDamageUpgradeCost) {
                score -= critDamageUpgradeCost;
                criticalMultiplier += 5;
                critDamageUpgradeCost = Math.ceil(critDamageUpgradeCost * 2.8);
            }
            break;
        case 'goldenCircle':
            if (score >= goldenCircleUpgradeCost) {
                score -= goldenCircleUpgradeCost;
                goldenCircleChance += 1;
                goldenCircleUpgradeCost = Math.ceil(goldenCircleUpgradeCost * 3.5);
            }
            break;
    }
    updateDisplay();
}

// --- 함수 ---

function updateDisplay() {
    scoreDisplay.textContent = Math.floor(score);
    ppsDisplay.textContent = pointsPerSecond;
    critChanceDisplay.textContent = criticalChance;
    critDamageDisplay.textContent = criticalMultiplier;

    clickUpgradeBtn.textContent = `Upgrade Click (${pointsPerClick}→${pointsPerClick+1}) (Cost: ${clickUpgradeCost})`;
    clickUpgradeBtn.disabled = score < clickUpgradeCost;

    autoClickUpgradeBtn.textContent = `Buy Auto Clicker (Cost: ${autoClickerCost})`;
    autoClickUpgradeBtn.disabled = score < autoClickerCost;

    critUpgradeBtn.textContent = `Upgrade Crit Chance (${criticalChance}→${criticalChance+1}%) (Cost: ${critUpgradeCost})`;
    critUpgradeBtn.disabled = score < critUpgradeCost;

    critDamageUpgradeBtn.textContent = `Upgrade Crit Damage (${criticalMultiplier}x→${criticalMultiplier+5}x) (Cost: ${critDamageUpgradeCost})`;
    critDamageUpgradeBtn.disabled = score < critDamageUpgradeCost;

    goldenCircleUpgradeBtn.textContent = `Upgrade Golden Circle (${goldenCircleChance}%) (Cost: ${goldenCircleUpgradeCost})`;
    goldenCircleUpgradeBtn.disabled = score < goldenCircleUpgradeCost;
}

function createClickEffect(x, y, isCrit, isGolden) {
    let particleCount = 25;
    if (isGolden) particleCount = 100;
    else if (isCrit) particleCount = 60;

    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle(x, y, isCrit, isGolden));
    }
}

// 골든 서클 등장 로직
setInterval(() => {
    if (!isGolden && Math.random() * 100 < goldenCircleChance) {
        isGolden = true;
        clicker.classList.add('golden');
        setTimeout(() => {
            if (isGolden) {
                isGolden = false;
                clicker.classList.remove('golden');
            }
        }, 3000); // 유지 시간 (ex. 1000 == 1초)
    }
}, 5000); // 체크 간격

// 자동 점수 획득
setInterval(() => {
    if (pointsPerSecond > 0) {
        score += pointsPerSecond / 10;
        updateDisplay();
    }
}, 100);

class Particle {
    constructor(x, y, isCrit, isGolden) {
        this.x = x;
        this.y = y;
        this.size = (isGolden || isCrit) ? Math.random() * 15 + 5 : Math.random() * 10 + 3;
        const speed = (isGolden || isCrit) ? 12 : 8;
        this.speedX = Math.random() * speed - speed / 2;
        this.speedY = Math.random() * speed - speed / 2;
        this.color = 'hsl(' + (isGolden ? 50 : (isCrit ? 40 : 180)) + ', 100%, 60%)';
        this.life = 1;
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.life -= 0.03;
    }

    draw() {
        ctx.globalAlpha = this.life > 0 ? this.life : 0;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;
    }
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();
        if (particles[i].life <= 0) {
            particles.splice(i, 1);
            i--;
        }
    }
    requestAnimationFrame(animate);
}

// --- 초기화 ---
updateDisplay();
animate();

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

