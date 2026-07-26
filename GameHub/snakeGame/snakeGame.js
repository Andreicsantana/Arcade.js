const size = 30
const inicialPosition = { x: 270, y: 240 }

let canvas, ctx
let scoreEl, finalScoreEl, menuEl, startScreenEl, btnPlay, btnStart
let audio

let snake = [inicialPosition]
let food = { x: 0, y: 0, color: '#fff' }
let direction
let loopId

let styleTag
let gameAreaRef
let keyHandler

const incrementScore = () => {
    scoreEl.innerText = String(+scoreEl.innerText + 10).padStart(2, '0')
}

const randomNumber = (min, max) => Math.round(Math.random() * (max - min) + min)

const randomPosition = () => {
    const number = randomNumber(0, canvas.width - size)
    return Math.round(number / size) * size
}

const randomColor = () => {
    const red = randomNumber(0, 255)
    const green = randomNumber(0, 255)
    const blue = randomNumber(0, 255)
    return `rgb(${red}, ${green}, ${blue})`
}

const drawFood = () => {
    const { x, y, color } = food
    ctx.shadowColor = color
    ctx.shadowBlur = 6
    ctx.fillStyle = color
    ctx.fillRect(x, y, size, size)
    ctx.shadowBlur = 0
}

const drawSnake = () => {
    ctx.fillStyle = 'rgb(77, 3, 173)'

    snake.forEach((position, index) => {
        if (index === snake.length - 1) {
            ctx.fillStyle = 'rgb(111, 0, 255)'
        }
        ctx.fillRect(position.x, position.y, size, size)
    })
}

const moveSnake = () => {
    const head = snake[snake.length - 1]

    if (direction === 'right') {
        snake.push({ x: head.x + size, y: head.y })
    }
    if (direction === 'left') {
        snake.push({ x: head.x - size, y: head.y })
    }
    if (direction === 'down') {
        snake.push({ x: head.x, y: head.y + size })
    }
    if (direction === 'up') {
        snake.push({ x: head.x, y: head.y - size })
    }

    if (snake.length > 1) {
        snake.shift()
    }
}

const drawGrid = () => {
    ctx.lineWidth = 1
    ctx.strokeStyle = 'rgb(40, 20, 60)'

    for (let i = size; i < canvas.width; i += size) {
        ctx.beginPath()
        ctx.lineTo(i, 0)
        ctx.lineTo(i, canvas.height)
        ctx.stroke()
    }

    for (let i = size; i < canvas.height; i += size) {
        ctx.beginPath()
        ctx.lineTo(0, i)
        ctx.lineTo(canvas.width, i)
        ctx.stroke()
    }
}

const checkEat = () => {
    const head = snake[snake.length - 1]

    if (head.x === food.x && head.y === food.y) {
        incrementScore()
        snake.push(head)
        audio.currentTime = 0
        audio.play().catch(() => {})

        let x = randomPosition()
        let y = randomPosition()

        while (snake.find((position) => position.x === x && position.y === y)) {
            x = randomPosition()
            y = randomPosition()
        }

        food.x = x
        food.y = y
        food.color = randomColor()
    }
}

const checkCollision = () => {
    const head = snake[snake.length - 1]
    const canvasLimitX = canvas.width - size
    const canvasLimitY = canvas.height - size
    const neckIndex = snake.length - 2

    const wallCollision =
        head.x < 0 || head.x > canvasLimitX || head.y < 0 || head.y > canvasLimitY

    const selfCollision = snake.find((position, index) => {
        return index < neckIndex && position.x === head.x && position.y === head.y
    })

    if (wallCollision || selfCollision) {
        gameOver()
    }
}

const gameOver = () => {
    direction = undefined
    menuEl.classList.add('visible')
    finalScoreEl.innerText = scoreEl.innerText
    canvas.style.filter = 'blur(5px)'
}

const gameLoop = () => {
    clearTimeout(loopId)

    ctx.clearRect(0, 0, canvas.width, canvas.height)
    drawGrid()
    drawFood()
    moveSnake()
    drawSnake()
    checkEat()
    checkCollision()

    loopId = setTimeout(() => {
        gameLoop()
    }, 300)
}

const startGame = () => {
    startScreenEl.classList.remove('visible')
    menuEl.classList.remove('visible')
    direction = undefined
    scoreEl.innerText = '00'
    canvas.style.filter = 'none'

    snake = [inicialPosition]
    food = { x: randomPosition(), y: randomPosition(), color: randomColor() }

    gameLoop()
}

async function init(gameArea) {
    gameAreaRef = gameArea

    const htmlUrl = new URL('./snakeGame.html', import.meta.url)
    const html = await (await fetch(htmlUrl)).text()
    gameArea.innerHTML = html

    const cssUrl = new URL('./snakeGame.css', import.meta.url)
    const css = await (await fetch(cssUrl)).text()
    styleTag = document.createElement('style')
    styleTag.textContent = css
    document.head.appendChild(styleTag)

    canvas = gameArea.querySelector('canvas')
    ctx = canvas.getContext('2d')

    scoreEl = gameArea.querySelector('.score-value')
    finalScoreEl = gameArea.querySelector('.final-score > span')
    menuEl = gameArea.querySelector('.menu-screen')
    startScreenEl = gameArea.querySelector('.start-screen')
    btnPlay = gameArea.querySelector('.btn-play')
    btnStart = gameArea.querySelector('.btn-start')

    const audioUrl = new URL('./assets/audio.mp3', import.meta.url)
    audio = new Audio(audioUrl)

    food = { x: randomPosition(), y: randomPosition(), color: randomColor() }
    snake = [inicialPosition]

    btnPlay.addEventListener('click', startGame)
    btnStart.addEventListener('click', startGame)

    keyHandler = ({ key }) => {
        if (key === 'ArrowRight' && direction !== 'left') direction = 'right'
        if (key === 'ArrowLeft' && direction !== 'right') direction = 'left'
        if (key === 'ArrowDown' && direction !== 'up') direction = 'down'
        if (key === 'ArrowUp' && direction !== 'down') direction = 'up'
    }

    document.addEventListener('keydown', keyHandler)
}

function destroy() {
    clearTimeout(loopId)

    if (keyHandler) {
        document.removeEventListener('keydown', keyHandler)
    }

    if (styleTag && styleTag.parentNode) {
        document.head.removeChild(styleTag)
    }

    if (gameAreaRef) {
        gameAreaRef.innerHTML = ''
    }

    direction = undefined
    snake = [inicialPosition]
}

export default {
    init,
    destroy,
}
