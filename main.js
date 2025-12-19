const canvas = document.getElementById("cv");
const ctx = canvas.getContext("2d");

// ========== PLAYER ==========
const player = {
    x: 50,
    y: 50,
    w: 40,
    h: 40,
    vx: 0,
    vy: 0,
    speed: 200,
    jumpPower: -400,
    onGround: false,
};

// 重力
const GRAVITY = 900;

// 中段足場のコライダー（ON/OFF）
let colliderEnabled = false;

// ========== PLATFORMS（足場） ==========
// index 0 が「地面」＝常にコライダー ON
const platforms = [
    { x: 0,   y: 300, w: 600, h: 50, alwaysOn: true },  // 地面（常時有効）
    { x: 150, y: 220, w: 200, h: 20, alwaysOn: false },
    { x: 400, y: 150, w: 150, h: 20, alwaysOn: false }
];

// 入力状態
const keys = {};
window.addEventListener("keydown", (e) => {
    keys[e.key] = true;

    if (e.key === "c" || e.key === "C") {
        colliderEnabled = !colliderEnabled;
    }
});
window.addEventListener("keyup", (e) => keys[e.key] = false);

// ========== AABB 衝突判定 ==========
function aabb(a, b) {
    return (
        a.x < b.x + b.w &&
        a.x + a.w > b.x &&
        a.y < b.y + b.h &&
        a.y + a.h > b.y
    );
}

// ========== UPDATE ==========
let last = performance.now();
function update(dt) {
    // 横移動
    let move = 0;
    if (keys["ArrowLeft"]) move -= 1;
    if (keys["ArrowRight"]) move += 1;
    player.vx = move * player.speed;

    // 重力
    player.vy += GRAVITY * dt;

    // ジャンプ
    if (keys[" "] && player.onGround) {
        player.vy = player.jumpPower;
        player.onGround = false;
    }

    // 位置更新
    player.x += player.vx * dt;
    player.y += player.vy * dt;

    // 足場との衝突処理
    player.onGround = false;

    for (const pf of platforms) {
        const beforeY = player.y - player.vy * dt;

        // 中段足場は colliderEnabled が OFF なら無効、地面は常に有効
        const active = pf.alwaysOn || colliderEnabled;

        if (!active) continue;

        if (aabb(player, pf)) {
            // 上から乗った場合
            if (beforeY + player.h <= pf.y) {
                player.y = pf.y - player.h;
                player.vy = 0;
                player.onGround = true;
            }
        }
    }
}

// ========== DRAW ==========
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 足場描画
    for (const pf of platforms) {
        if (pf.alwaysOn) {
            ctx.fillStyle = "#44f"; // 地面（常時ON）
        } else {
            ctx.fillStyle = colliderEnabled ? "#5d5" : "#444"; // 中段足場
        }
        ctx.fillRect(pf.x, pf.y, pf.w, pf.h);
    }

    // プレイヤー
    ctx.fillStyle = "orange";
    ctx.fillRect(player.x, player.y, player.w, player.h);

    // 状態表示
    ctx.fillStyle = "white";
    ctx.fillText(
        `Middle Platforms: ${colliderEnabled ? "Collider ON" : "Collider OFF"}`,
        10,
        20
    );
}

// ========== MAIN LOOP ==========
function loop(now) {
    const dt = (now - last) / 1000;
    last = now;

    update(dt);
    draw();

    requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
