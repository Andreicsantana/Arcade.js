let intervalId
let jumpHandler

async function init(gameArea) {
    const windowContext = await fetch('./robotBoy.html')
    const html = await windowContext.text()
    gameArea.innerHTML = html
    const cuboBoy = gameArea.querySelector(".robotBoy")
    const traps = gameArea.querySelector(".traps")

    jumpHandler = () => {
        cuboBoy.classList.add("jump")

        setTimeout(() => {
            cuboBoy.classList.remove("jump")
        }, 500)

    }


    intervalId = setInterval(() => {

        const trapsPosition = traps.offsetLeft
        const cuboBoyPosition = +window.getComputedStyle(cuboBoy).bottom.replace('px', '')
        

        if(trapsPosition <= 90 && trapsPosition > 0 && cuboBoyPosition < 80){
            
            traps.style.animation = 'none'
            traps.style.left = `${trapsPosition}px`

            cuboBoy.style.animation = 'none'
            cuboBoy.style.bottom = `${cuboBoyPosition}px`
            cuboBoy.style.backgroundColor = 'red'
        }
    }, 10)

    document.addEventListener("keydown", jumpHandler)
}

function destroy() {
    clearInterval(intervalId)
    document.removeEventListener("keydown", jumpHandler)
}

export default {
    init,
    destroy
}