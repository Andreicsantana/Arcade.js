const screen = document.getElementById('screen')
const gameSelect = document.getElementById('gameSelect')
const gameArea = document.getElementById('gameArea')
const exitBtn = document.getElementById('exitBtn')
const cartridges = Array.from(document.querySelectorAll('.cartridge'))

const games = {
    robotBoy: () => import('./robotBoy/robotBoy.js'),
    snakeGame: () => import('./snakeGame/snakeGame.js'),
    spaceInvaders: () => import('./SpaceInvaders/src/spaceInvaders.js'),
}

let currentGame = null
let isLaunching = false

function flicker() {
    screen.classList.remove('flicker')
    void screen.offsetWidth
    screen.classList.add('flicker')
}

async function launchGame(name) {
    const loader = games[name]
    if (!loader || isLaunching) return

    isLaunching = true
    flicker()

    gameSelect.classList.add('hidden')
    exitBtn.classList.add('visible')

    try {
        const module = await loader()
        currentGame = module.default
        await currentGame.init(gameArea)
    } catch (error) {
        console.error(`Falha ao carregar o jogo "${name}":`, error)
        returnToMenu()
    } finally {
        isLaunching = false
    }
}

function returnToMenu() {
    flicker()

    if (currentGame) {
        currentGame.destroy()
        currentGame = null
    }

    gameArea.innerHTML = ''
    exitBtn.classList.remove('visible')
    gameSelect.classList.remove('hidden')

    cartridges[focusIndex].focus()
}

cartridges.forEach((card) => {
    card.addEventListener('click', () => launchGame(card.dataset.game))
})

exitBtn.addEventListener('click', returnToMenu)

let focusIndex = 0

document.addEventListener('keydown', (event) => {
    if (gameSelect.classList.contains('hidden')) return

    if (event.key === 'ArrowRight') {
        focusIndex = (focusIndex + 1) % cartridges.length
        cartridges[focusIndex].focus()
    }

    if (event.key === 'ArrowLeft') {
        focusIndex = (focusIndex - 1 + cartridges.length) % cartridges.length
        cartridges[focusIndex].focus()
    }

    if (event.key === 'Enter' && document.activeElement.classList.contains('cartridge')) {
        launchGame(document.activeElement.dataset.game)
    }
})
