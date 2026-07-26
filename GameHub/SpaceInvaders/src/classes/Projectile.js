import { PROJECTILE_HEIGHT, PROJECTILE_WIDTH } from '../utils/constantes.js'

class Projectile {
    constructor(position, velocity, color = '#fff') {
        this.position = { x: position.x, y: position.y }
        this.width = PROJECTILE_WIDTH
        this.height = PROJECTILE_HEIGHT
        this.velocity = velocity
        this.color = color
    }

    update() {
        this.position.y += this.velocity
    }

    isOffScreen(canvasHeight) {
        return this.position.y + this.height < 0 || this.position.y > canvasHeight
    }

    draw(ctx) {
        ctx.save()
        ctx.shadowColor = this.color
        ctx.shadowBlur = 8
        ctx.fillStyle = this.color
        ctx.fillRect(this.position.x - this.width / 2, this.position.y, this.width, this.height)
        ctx.restore()
    }
}

export default Projectile
