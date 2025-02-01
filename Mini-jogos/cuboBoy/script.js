const cuboBoy = document.querySelector(".cuboBoy")
const traps = document.querySelector(".traps")

const jump = () => {
    cuboBoy.classList.add("jump")

    setTimeout(() => {
        cuboBoy.classList.remove("jump")
    }, 500)

}


const loop = setInterval(() => {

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


document.addEventListener("keydown", jump)