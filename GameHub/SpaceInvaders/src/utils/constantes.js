const ASSETS_BASE = new URL('../assets/', import.meta.url)

const asset = (path) => new URL(path, ASSETS_BASE).href

export const PATH_SPACESHIP_IMAGE = asset('images/spaceship.png')
export const PATH_ENGINE_IMAGE = asset('images/engine.png')
export const PATH_ENGINE_SPRITES = asset('images/engine_sprites.png')
export const PATH_INVADER_IMAGE = asset('images/invader.png')

export const PATH_AUDIO_SHOOT = asset('audios/shoot.mp3')
export const PATH_AUDIO_HIT = asset('audios/hit.mp3')
export const PATH_AUDIO_EXPLOSION = asset('audios/explosion.mp3')
export const PATH_AUDIO_NEXT_LEVEL = asset('audios/next_level.mp3')

export const INITIAL_FRAMES = 8

export const PLAYER_VELOCITY = 8
export const PLAYER_SIZE = 48 * 1.6
export const PLAYER_SHOOT_COOLDOWN = 260

export const PROJECTILE_VELOCITY = 9
export const PROJECTILE_WIDTH = 3
export const PROJECTILE_HEIGHT = 16

export const INVADER_ROWS = 4
export const INVADER_COLS = 8
export const INVADER_WIDTH = 40
export const INVADER_HEIGHT = 30
export const INVADER_GAP = 22
export const INVADER_STEP_DOWN = 26
export const INVADER_BASE_VELOCITY = 1.1
export const INVADER_SHOOT_CHANCE = 0.012

export const PLAYER_LIVES = 3
