const keys = [
    { digit: "6", position: "0 1.3 -2" },
    { digit: "7", position: "-2 0.5 -5" },
    { digit: "6", position: "2.5 1.1 5" },
    { digit: "7", position: "-1.5 0.7 -9" }
]

const scene = document.querySelector("a-scene")
const keypad = document.getElementById("keypad")
const dialog = document.getElementById("door-dialog")
const form = document.getElementById("door-form")
const message = document.getElementById("door-message")
const closeButton = document.getElementById("close-keypad")

const foundDigits = Array(keys.length).fill("_")
const doorCode = keys.map(key => key.digit).join("")
let doorUnlocked = false

function addRing(key, index) {
    const ring = document.createElement("a-torus")
    ring.classList.add("clickable")
    ring.setAttribute("position", key.position)
    ring.setAttribute("radius", "0.14")
    ring.setAttribute("radius-tubular", "0.035")
    ring.setAttribute("color", "gold")

    ring.addEventListener("click", () => {
        foundDigits[index] = key.digit
        ring.remove()

        const clueNumber = index + 1
        alert("Digit " + clueNumber + " of " + keys.length + " is " + key.digit)
    })

    scene.appendChild(ring)
}

keys.forEach(addRing)

keypad.addEventListener("click", () => {
    message.textContent = doorUnlocked ? "Door unlocked!" : ""
    dialog.showModal()
})

closeButton.addEventListener("click", () => {
    dialog.close()
})

form.addEventListener("submit", event => {
    event.preventDefault()

    if (foundDigits.includes("_")) {
        message.textContent = "Find all four rings first."
        return
    }

    if (form.elements.code.value !== doorCode) {
        message.textContent = "Wrong code. Try again."
        return
    }

    doorUnlocked = true
    keypad.setAttribute("color", "lime")
    message.location.href = "./win.html"
})