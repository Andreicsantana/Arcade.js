import { INVADER_HEIGHT, INVADER_WIDTH, PATH_INVADER_IMAGE } from '../utils/constantes.js'

let sharedImage = null

class Invader {
    constructor(x, y) {
        this.width = INVADER_WIDTH
        this.height = INVADER_HEIGHT

        this.position = { x, y }

        if (!sharedImage) {
            sharedImage = new Image()
            sharedImage.src = PATH_INVADER_IMAGE
        }
        this.image = sharedImage

        this.alive = true
    }

    draw(ctx) {
        if (!this.alive) return
        ctx.drawImage(this.image, this.position.x, this.position.y, this.width, this.height)
    }
}

export default Invader
