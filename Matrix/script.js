

const canvas = document.getElementById("canvas")
const ctx = canvas.getContext('2d')

let cw = window.innerWidth
let ch = window.innerHeight

canvas.width = cw
canvas.height = ch

let gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)
gradient.addColorStop(0, "red")
gradient.addColorStop(0.2, "yellow")
gradient.addColorStop(0.4, "green")
gradient.addColorStop(0.6, "cyan")
gradient.addColorStop(0.8, "blue")
gradient.addColorStop(1, "magenta")

let arregloNumero = [
"a", 
"b", 
"c", 
"d", 
"e", 
"f", 
"g", 
"h", 
"i", 
"j", 
"k", 
"l", 
"m", 
"n", 
"ñ", 
"o", 
"p", 
"q", 
"r", 
"s", 
"t", 
"u", 
"v", 
"w", 
"x", 
"y", 
"z",
"£",
"¥",
"§",
"¤"
];

let codigoArray = []
let conteoCodigo = 100
let fontSize = 15
let numeroColumna = cw / fontSize
let frame = 0
let descifrando = false
let faseDescifrado = 0 // 0: normal, 1: congelando letras, 2: mensaje revelado
let fraseRomantica = "Te amo en todo lo que soy cuando nadie me mira, y en lo que sueño cuando cierro los ojos."
let letrasCongeladas = [] // Array para guardar qué columnas ya están congeladas
let tiempoCongelado = 0

class Matrix {

	constructor(x, y, columnaIndex) {
		this.x = x
		this.y = y
		this.columnaIndex = columnaIndex
		this.congelada = false
		this.letraFinal = ""
		this.yFinal = ch / 2 // Posición donde se quedará la letra descifrada
	}

	draw(ctx) {
		// Si está congelada, mostrar solo la letra final estática
		if (this.congelada) {
			ctx.fillStyle = "rgba(0,255,0)"
			ctx.font = fontSize + "px san-serif"
			ctx.fillText(this.letraFinal, this.x, this.yFinal)
			return
		}

		// Código Matrix normal bajando
		this.valor = arregloNumero[Math.floor(Math.random() * (arregloNumero.length - 1))].toUpperCase()
		this.velocidad = Math.random() * fontSize * 3 / 4 + fontSize * 3 / 4

		ctx.fillStyle = "rgba(0,255,0)"
		ctx.font = fontSize + "px san-serif"
		ctx.fillText(this.valor, this.x, this.y)

		this.y += this.velocidad

		if (this.y > ch) {
			this.y = 0
			this.velocidad = (-Math.random() * fontSize * 3) / 4 + (fontSize * 3) / 4
		}
	}
	
	congelar(letra) {
		this.congelada = true
		this.letraFinal = letra
		// La letra se queda en la posición actual o en el centro
		this.yFinal = ch / 2
	}
}


// Función para descifrar
function descifrar() {
	const btn = document.getElementById('decryptBtn')
	
	if (descifrando) return
	
	descifrando = true
	faseDescifrado = 1
	btn.classList.add('decrypting')
	btn.textContent = 'Descifrando...'
	
	// Calcular cuántas columnas necesitamos para la frase (incluye espacios)
	let fraseSinEspacios = fraseRomantica.replace(/ /g, '')
	let columnasNecesarias = fraseSinEspacios.length
	
	// Calcular espaciado entre letras
	let espacioDisponible = cw - 40 // Margen
	let espaciadoLetra = espacioDisponible / (fraseRomantica.length - 1)
	
	// Ir congelando columnas progresivamente
	let letraIndex = 0
	let posicionX = 20 // Margen inicial
	
	let intervaloCongelado = setInterval(() => {
		if (letraIndex < fraseRomantica.length) {
			let letra = fraseRomantica[letraIndex]
			
			if (letra !== ' ') {
				// Buscar la columna más cercana a esta posición X
				let columnaIndex = -1
				let menorDistancia = Infinity
				
				for (let i = 0; i < codigoArray.length; i++) {
					if (!codigoArray[i].congelada) {
						let distancia = Math.abs(codigoArray[i].x - posicionX)
						if (distancia < menorDistancia) {
							menorDistancia = distancia
							columnaIndex = i
						}
					}
				}
				
				if (columnaIndex !== -1) {
					codigoArray[columnaIndex].congelar(letra)
					letrasCongeladas.push(columnaIndex)
				}
			}
			
			posicionX += espaciadoLetra
			letraIndex++
		} else {
			clearInterval(intervaloCongelado)
			
			// Después de congelar todas, eliminar columnas no congeladas
			setTimeout(() => {
				faseDescifrado = 2
				btn.classList.add('hidden')
				
				// Solo mantener columnas congeladas
				codigoArray = codigoArray.filter(col => col.congelada)
			}, 1500)
		}
		
		tiempoCongelado++
	}, 200) // Congelar una letra cada 200ms
}

// Event listener del botón
document.getElementById('decryptBtn').addEventListener('click', descifrar)

// Ajustar canvas en resize
window.addEventListener('resize', () => {
	cw = window.innerWidth
	ch = window.innerHeight
	canvas.width = cw
	canvas.height = ch
	numeroColumna = cw / fontSize
})

let update = () => {
	// Solo agregar nuevas columnas al inicio
	if (codigoArray.length < conteoCodigo && faseDescifrado === 0) {
		let columnaX = Math.floor(codigoArray.length % numeroColumna) * fontSize
		let matrix = new Matrix(columnaX, 0, codigoArray.length)
		codigoArray.push(matrix)
	}

	// Limpiar canvas
	ctx.fillStyle = "rgba(0,0,0,0.05)"
	ctx.fillRect(0,0,cw,ch)

	// Dibujar código Matrix
	for (let i = 0; i < codigoArray.length; i++) {
		// Las columnas congeladas siempre se dibujan, las demás cada 2 frames
		if (codigoArray[i].congelada || frame % 2 == 0) {
			codigoArray[i].draw(ctx)
		}
	}

	requestAnimationFrame(update)
	frame++
}



update()