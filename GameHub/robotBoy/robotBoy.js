let collisionIntervalId
let scoreIntervalId
let spriteIntervalId
let jumpTimeoutId
let deadTimeoutId

let keyHandler
let styleTag
let gameAreaRef

let robotBoyEl, trapsEl, hudScoreEl, goScoreEl, gameOverEl, startScreenEl

let frames = {}
let currentFrames = []
let frameIndex = 0

let isRunning = false
let isJumping = false
let isDead = false
let score = 0

function assetUrl(name) {
    return new URL(`./assets/${name}`, import.meta.url).href
}

function buildFrames(prefix, count) {
    const frameList = []
    for (let i = 1; i <= count; i++) {
        frameList.push(assetUrl(`${prefix} (${i}).png`))
    }
    return frameList
}

function preload(urls) {
    urls.forEach((url) => {
        const img = new Image()
        img.src = url
    })
}

function setSprite(frameArray, speed) {
    clearInterval(spriteIntervalId)
    currentFrames = frameArray
    frameIndex = 0
    robotBoyEl.style.backgroundImage = `url("${currentFrames[0]}")`

    if (frameArray.length > 1) {
        spriteIntervalId = setInterval(() => {
            frameIndex = (frameIndex + 1) % currentFrames.length
            robotBoyEl.style.backgroundImage = `url("${currentFrames[frameIndex]}")`
        }, speed)
    }
}

async function init(gameArea) {
    gameAreaRef = gameArea

    const htmlUrl = new URL('./robotBoy.html', import.meta.url)
    const html = await (await fetch(htmlUrl)).text()
    gameArea.innerHTML = html

    const cssUrl = new URL('./robotBoy.css', import.meta.url)
    const css = await (await fetch(cssUrl)).text()
    styleTag = document.createElement('style')
    styleTag.textContent = css
    document.head.appendChild(styleTag)

    robotBoyEl = gameArea.querySelector('.robotBoy')
    trapsEl = gameArea.querySelector('.traps')
    hudScoreEl = gameArea.querySelector('.hud-score')
    goScoreEl = gameArea.querySelector('.go-score-value')
    gameOverEl = gameArea.querySelector('.gameOver-screen')
    startScreenEl = gameArea.querySelector('.start-screen')

    frames = {
        idle: buildFrames('Idle', 10),
        run: buildFrames('Run', 8),
        jump: buildFrames('Jump', 10),
        dead: buildFrames('Dead', 10),
    }

    preload([...frames.idle, ...frames.run, ...frames.jump, ...frames.dead])

    setSprite(frames.idle, 130)

    gameArea.querySelector('.btn-start').addEventListener('click', startGame)
    gameArea.querySelector('.btn-restart').addEventListener('click', startGame)

    keyHandler = (event) => {
        const key = event.code

        if (key === 'Space' || key === 'ArrowUp') {
            event.preventDefault()

            if (isRunning && !isJumping && !isDead) {
                doJump()
            } else if (!isRunning) {
                startGame()
            }
        }

        if (key === 'Enter' && !isRunning) {
            startGame()
        }
    }

    document.addEventListener('keydown', keyHandler)
}

function startGame() {
    clearAllTimers()

    score = 0
    isDead = false
    isJumping = false
    isRunning = true

    hudScoreEl.textContent = '0'
    gameOverEl.classList.remove('visible')
    startScreenEl.classList.remove('visible')

    robotBoyEl.classList.remove('jump')
    robotBoyEl.style.animation = ''
    robotBoyEl.style.bottom = ''
    robotBoyEl.style.backgroundColor = ''

    trapsEl.style.animation = ''
    trapsEl.style.left = ''
    trapsEl.classList.remove('paused')

    setSprite(frames.run, 90)

    scoreIntervalId = setInterval(() => {
        score += 1
        hudScoreEl.textContent = String(score)
    }, 200)

    collisionIntervalId = setInterval(checkCollision, 10)
}

function doJump() {
    isJumping = true
    robotBoyEl.classList.add('jump')
    setSprite(frames.jump, 50)

    jumpTimeoutId = setTimeout(() => {
        robotBoyEl.classList.remove('jump')
        isJumping = false

        if (isRunning && !isDead) {
            setSprite(frames.run, 90)
        }
    }, 500)
}

function checkCollision() {
    const trapsPosition = trapsEl.offsetLeft
    const robotBoyPosition = +window.getComputedStyle(robotBoyEl).bottom.replace('px', '')

    if (trapsPosition <= 90 && trapsPosition > 0 && robotBoyPosition < 96) {
        gameOver()
    }
}

function gameOver() {
    isDead = true
    isRunning = false

    clearInterval(collisionIntervalId)
    clearInterval(scoreIntervalId)
    clearTimeout(jumpTimeoutId)

    const trapsPosition = trapsEl.offsetLeft
    trapsEl.style.animation = 'none'
    trapsEl.style.left = `${trapsPosition}px`

    robotBoyEl.classList.remove('jump')
    robotBoyEl.style.animation = 'none'

    setSprite(frames.dead, 80)

    deadTimeoutId = setTimeout(() => {
        clearInterval(spriteIntervalId)
        goScoreEl.textContent = String(score)
        gameOverEl.classList.add('visible')
    }, frames.dead.length * 80)
}

function clearAllTimers() {
    clearInterval(collisionIntervalId)
    clearInterval(scoreIntervalId)
    clearInterval(spriteIntervalId)
    clearTimeout(jumpTimeoutId)
    clearTimeout(deadTimeoutId)
}

function destroy() {
    clearAllTimers()

    if (keyHandler) {
        document.removeEventListener('keydown', keyHandler)
    }

    if (styleTag && styleTag.parentNode) {
        document.head.removeChild(styleTag)
    }

    if (gameAreaRef) {
        gameAreaRef.innerHTML = ''
    }

    isRunning = false
    isJumping = false
    isDead = false
}

export default {
    init,
    destroy,
}
