import Player from './classes/Player.js'
import Projectile from './classes/Projectile.js'
import Invader from './classes/Invader.js'
import {
    INVADER_BASE_VELOCITY,
    INVADER_COLS,
    INVADER_GAP,
    INVADER_HEIGHT,
    INVADER_ROWS,
    INVADER_SHOOT_CHANCE,
    INVADER_STEP_DOWN,
    INVADER_WIDTH,
    PATH_AUDIO_EXPLOSION,
    PATH_AUDIO_HIT,
    PATH_AUDIO_NEXT_LEVEL,
    PATH_AUDIO_SHOOT,
    PLAYER_LIVES,
    PLAYER_SHOOT_COOLDOWN,
    PROJECTILE_VELOCITY,
} from './utils/constantes.js'

let canvas, ctx
let styleTag
let gameAreaRef

let hudScoreEl, hudLevelEl, hudLivesEl
let startScreenEl, gameOverEl, goScoreEl

let player
let playerProjectiles = []
let enemyProjectiles = []
let invaders = []

let invaderDirection = 1
let invaderVelocity = INVADER_BASE_VELOCITY

let score = 0
let level = 1
let lives = PLAYER_LIVES

let isRunning = false
let lastShotTime = 0

let rafId
let transitionTimeoutId

const keys = { left: false, right: false, shoot: false }

let keydownHandler, keyupHandler

let sfxShoot, sfxHit, sfxExplosion, sfxNextLevel

function playSfx(audio) {
    if (!audio) return
    audio.currentTime = 0
    audio.play().catch(() => {})
}

function aabbCollision(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    )
}

function updateHud() {
    hudScoreEl.textContent = String(score)
    hudLevelEl.textContent = String(level)
    hudLivesEl.textContent = '❤'.repeat(Math.max(lives, 0)) || '—'
}

function spawnInvaders() {
    invaders = []
    invaderDirection = 1
    invaderVelocity = INVADER_BASE_VELOCITY + (level - 1) * 0.35

    const gridWidth = INVADER_COLS * INVADER_WIDTH + (INVADER_COLS - 1) * INVADER_GAP
    const startX = (canvas.width - gridWidth) / 2
    const startY = 50

    for (let row = 0; row < INVADER_ROWS; row++) {
        for (let col = 0; col < INVADER_COLS; col++) {
            const x = startX + col * (INVADER_WIDTH + INVADER_GAP)
            const y = startY + row * (INVADER_HEIGHT + INVADER_GAP)
            const invader = new Invader(x, y)
            invader.row = row
            invader.col = col
            invaders.push(invader)
        }
    }
}

function aliveInvaders() {
    return invaders.filter((invader) => invader.alive)
}

function updateInvaders() {
    const alive = aliveInvaders()
    if (alive.length === 0) return

    const minX = Math.min(...alive.map((invader) => invader.position.x))
    const maxX = Math.max(...alive.map((invader) => invader.position.x + invader.width))

    let shouldStepDown = false

    if ((maxX >= canvas.width - 6 && invaderDirection === 1) || (minX <= 6 && invaderDirection === -1)) {
        invaderDirection *= -1
        shouldStepDown = true
        invaderVelocity += 0.12
    }

    alive.forEach((invader) => {
        invader.position.x += invaderVelocity * invaderDirection
        if (shouldStepDown) {
            invader.position.y += INVADER_STEP_DOWN
        }
    })

    const invaded = alive.some((invader) => invader.position.y + invader.height >= player.position.y)
    if (invaded) {
        gameOver()
        return
    }

    if (Math.random() < INVADER_SHOOT_CHANCE) {
        const columns = [...new Set(alive.map((invader) => invader.col))]
        const chosenCol = columns[Math.floor(Math.random() * columns.length)]
        const shooters = alive.filter((invader) => invader.col === chosenCol)
        const shooter = shooters.reduce((lowest, current) =>
            current.position.y > lowest.position.y ? current : lowest
        )

        enemyProjectiles.push(
            new Projectile(
                { x: shooter.position.x + shooter.width / 2, y: shooter.position.y + shooter.height },
                PROJECTILE_VELOCITY * 0.6,
                '#ff2e6c'
            )
        )
    }
}

function updatePlayerProjectiles() {
    playerProjectiles.forEach((projectile) => projectile.update())
    playerProjectiles = playerProjectiles.filter((projectile) => !projectile.isOffScreen(canvas.height))

    playerProjectiles.forEach((projectile) => {
        aliveInvaders().forEach((invader) => {
            if (
                aabbCollision(
                    { x: projectile.position.x - projectile.width / 2, y: projectile.position.y, width: projectile.width, height: projectile.height },
                    { x: invader.position.x, y: invader.position.y, width: invader.width, height: invader.height }
                )
            ) {
                invader.alive = false
                projectile.hit = true
                score += 10
                playSfx(sfxExplosion)
            }
        })
    })

    playerProjectiles = playerProjectiles.filter((projectile) => !projectile.hit)
}

function updateEnemyProjectiles() {
    enemyProjectiles.forEach((projectile) => projectile.update())
    enemyProjectiles = enemyProjectiles.filter((projectile) => !projectile.isOffScreen(canvas.height))

    enemyProjectiles.forEach((projectile) => {
        if (
            aabbCollision(
                { x: projectile.position.x - projectile.width / 2, y: projectile.position.y, width: projectile.width, height: projectile.height },
                { x: player.position.x, y: player.position.y, width: player.width, height: player.height }
            )
        ) {
            projectile.hit = true
            lives -= 1
            updateHud()
            playSfx(sfxHit)

            if (lives <= 0) {
                gameOver()
            }
        }
    })

    enemyProjectiles = enemyProjectiles.filter((projectile) => !projectile.hit)
}

function handleShooting(now) {
    if (keys.shoot && now - lastShotTime > PLAYER_SHOOT_COOLDOWN) {
        lastShotTime = now
        playerProjectiles.push(
            new Projectile(player.getMuzzlePosition(), -PROJECTILE_VELOCITY, '#21e6ff')
        )
        playSfx(sfxShoot)
    }
}

function nextLevel() {
    isRunning = false
    playSfx(sfxNextLevel)

    transitionTimeoutId = setTimeout(() => {
        level += 1
        updateHud()
        spawnInvaders()
        isRunning = true
        lastFrameTime = performance.now()
        rafId = requestAnimationFrame(gameLoop)
    }, 900)
}

let lastFrameTime = 0

function gameLoop(timestamp) {
    if (!isRunning) return

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    ctx.save()
    ctx.translate(player.position.x + player.width / 2, player.position.y + player.width / 2)

    if (keys.left && player.position.x >= 0) {
        player.moveLeft()
        ctx.rotate(-0.15)
    }

    if (keys.right && player.position.x <= canvas.width - player.width) {
        player.moveRight()
        ctx.rotate(0.15)
    }

    ctx.translate(-(player.position.x + player.width / 2), -(player.position.y + player.width / 2))
    player.draw(ctx)
    ctx.restore()

    handleShooting(timestamp)

    updatePlayerProjectiles()
    updateEnemyProjectiles()
    updateInvaders()

    playerProjectiles.forEach((projectile) => projectile.draw(ctx))
    enemyProjectiles.forEach((projectile) => projectile.draw(ctx))
    invaders.forEach((invader) => invader.draw(ctx))

    updateHud()

    if (!isRunning) return

    if (aliveInvaders().length === 0) {
        nextLevel()
        return
    }

    rafId = requestAnimationFrame(gameLoop)
}

function startGame() {
    score = 0
    level = 1
    lives = PLAYER_LIVES
    invaderDirection = 1
    playerProjectiles = []
    enemyProjectiles = []
    keys.left = false
    keys.right = false
    keys.shoot = false

    startScreenEl.classList.remove('visible')
    gameOverEl.classList.remove('visible')

    player = new Player(canvas.width, canvas.height)
    spawnInvaders()
    updateHud()

    isRunning = true
    cancelAnimationFrame(rafId)
    rafId = requestAnimationFrame(gameLoop)
}

function gameOver() {
    isRunning = false
    cancelAnimationFrame(rafId)
    clearTimeout(transitionTimeoutId)

    playSfx(sfxExplosion)

    goScoreEl.textContent = String(score)
    gameOverEl.classList.add('visible')
}

async function init(gameArea) {
    gameAreaRef = gameArea

    const htmlUrl = new URL('./spaceInvaders.html', import.meta.url)
    const html = await (await fetch(htmlUrl)).text()
    gameArea.innerHTML = html

    const cssUrl = new URL('./spaceInvaders.css', import.meta.url)
    const css = await (await fetch(cssUrl)).text()
    styleTag = document.createElement('style')
    styleTag.textContent = css
    document.head.appendChild(styleTag)

    canvas = gameArea.querySelector('canvas')
    ctx = canvas.getContext('2d')

    const screenWrap = gameArea.querySelector('.screenWrap')
    canvas.width = screenWrap.clientWidth
    canvas.height = screenWrap.clientHeight
    ctx.imageSmoothingEnabled = false

    hudScoreEl = gameArea.querySelector('.hud-score')
    hudLevelEl = gameArea.querySelector('.hud-level')
    hudLivesEl = gameArea.querySelector('.hud-lives')
    startScreenEl = gameArea.querySelector('.start-screen')
    gameOverEl = gameArea.querySelector('.gameOver-screen')
    goScoreEl = gameArea.querySelector('.go-score-value')

    sfxShoot = new Audio(PATH_AUDIO_SHOOT)
    sfxHit = new Audio(PATH_AUDIO_HIT)
    sfxExplosion = new Audio(PATH_AUDIO_EXPLOSION)
    sfxNextLevel = new Audio(PATH_AUDIO_NEXT_LEVEL)

    player = new Player(canvas.width, canvas.height)
    updateHud()

    gameArea.querySelector('.btn-start').addEventListener('click', startGame)
    gameArea.querySelector('.btn-restart').addEventListener('click', startGame)

    keydownHandler = (event) => {
        const key = event.key.toLowerCase()

        if (key === 'a' || key === 'arrowleft') keys.left = true
        if (key === 'd' || key === 'arrowright') keys.right = true
        if (key === ' ' || event.code === 'Space') {
            event.preventDefault()
            keys.shoot = true
        }

        if (event.code === 'Enter' && !isRunning) {
            startGame()
        }
    }

    keyupHandler = (event) => {
        const key = event.key.toLowerCase()

        if (key === 'a' || key === 'arrowleft') keys.left = false
        if (key === 'd' || key === 'arrowright') keys.right = false
        if (key === ' ' || event.code === 'Space') keys.shoot = false
    }

    document.addEventListener('keydown', keydownHandler)
    document.addEventListener('keyup', keyupHandler)
}

function destroy() {
    isRunning = false
    cancelAnimationFrame(rafId)
    clearTimeout(transitionTimeoutId)

    if (keydownHandler) document.removeEventListener('keydown', keydownHandler)
    if (keyupHandler) document.removeEventListener('keyup', keyupHandler)

    if (styleTag && styleTag.parentNode) {
        document.head.removeChild(styleTag)
    }

    if (gameAreaRef) {
        gameAreaRef.innerHTML = ''
    }

    playerProjectiles = []
    enemyProjectiles = []
    invaders = []
}

export default {
    init,
    destroy,
}
