let intervalId
let jumpHandler
let styleTag

async function init(gameArea) {
    const urlHtml = new URL('./robotBoy.html', import.meta.url)
    const windowContext = await fetch(urlHtml)
    const html = await windowContext.text()
    gameArea.innerHTML = html

    const robotBoy = gameArea.querySelector(".robotBoy")
    const traps = gameArea.querySelector(".traps")

    const cssUrl = new URL('./robotBoy.css', import.meta.url)
    const styleContext = await fetch(cssUrl)
    const css = await styleContext.text()
    styleTag = document.createElement('style')
    styleTag.textContent = css
    document.head.appendChild(styleTag)

    jumpHandler = () => {
        robotBoy.classList.add("jump")

        setTimeout(() => {
            robotBoy.classList.remove("jump")
        }, 500)

    }


    intervalId = setInterval(() => {
        const trapsPosition = traps.offsetLeft
        const robotBoyPosition = +window.getComputedStyle(robotBoy).bottom.replace('px', '')
        

        if(trapsPosition <= 90 && trapsPosition > 0 && robotBoyPosition < 80){
            
            traps.style.animation = 'none'
            traps.style.left = `${trapsPosition}px`

            robotBoy.style.animation = 'none'
            robotBoy.style.bottom = `${robotBoyPosition}px`
            robotBoy.style.backgroundColor = 'red'
        }
    }, 10)

    document.addEventListener("keydown", jumpHandler)
}

function destroy() {
    clearInterval(intervalId)
    document.removeEventListener("keydown", jumpHandler)
    document.head.removeChild(styleTag)
}

export default {
    init,
    destroy
}