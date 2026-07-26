import {
    INITIAL_FRAMES,
    PATH_ENGINE_IMAGE,
    PATH_ENGINE_SPRITES,
    PATH_SPACESHIP_IMAGE,
    PLAYER_SIZE,
    PLAYER_VELOCITY,
} from '../utils/constantes.js'

class Player {
    constructor(canvasWidth, canvasHeight) {
        this.width = PLAYER_SIZE
        this.height = PLAYER_SIZE
        this.velocity = PLAYER_VELOCITY

        this.position = {
            x: canvasWidth / 2 - this.width / 2,
            y: canvasHeight - this.height - 24,
        }

        this.image = this.getImage(PATH_SPACESHIP_IMAGE)
        this.engineImage = this.getImage(PATH_ENGINE_IMAGE)
        this.engineSprites = this.getImage(PATH_ENGINE_SPRITES)

        this.sx = 0
        this.framesCounter = 0

        this.alive = true
    }

    getImage(path) {
        const image = new Image()
        image.src = path
        return image
    }

    moveLeft() {
        this.position.x -= this.velocity
    }

    moveRight() {
        this.position.x += this.velocity
    }

    getMuzzlePosition() {
        return {
            x: this.position.x + this.width / 2,
            y: this.position.y,
        }
    }

    draw(ctx) {
        ctx.drawImage(this.image, this.position.x, this.position.y, this.width, this.height)

        ctx.drawImage(
            this.engineSprites,
            this.sx,
            0,
            48,
            48,
            this.position.x,
            this.position.y + 8,
            this.width,
            this.height
        )

        ctx.drawImage(
            this.engineImage,
            this.position.x,
            this.position.y + 5,
            this.width,
            this.height
        )

        this.update()
    }

    update() {
        if (this.framesCounter === 0) {
            this.sx = this.sx === 96 ? 0 : this.sx + 48
            this.framesCounter = INITIAL_FRAMES
        }

        this.framesCounter--
    }
}

export default Player
