const resultado = document.querySelector('#resultado');
const formulario = document.querySelector('#formulario');
const paginacionDiv = document.querySelector('#paginacion');

const registrosPorPagina = 40;
let totalPaginas;
let iterador;
let paginaActual = 1;

// Registrar el submit para el formulario
window.onload = () => { // Cuando carga la página (window.onload), registras el listener:
    formulario.addEventListener('submit', validarFormulario); // Ese submit se dispara cuando: haces clic en el botón type="submit", validamos el formulario
}
// Agarra el input termino si esta vacio muestra ese mensaje
function validarFormulario(e) {
    e.preventDefault();

    const terminoBusqueda = document.querySelector('#termino').value;

    if (terminoBusqueda === '') {
        mostrarAlerta('escribe algo cojones')
        return;
    }

    // Una vez pasada la validación vamos a buscarImagenes()
    buscarImagenes();
}

function mostrarAlerta(mensaje) {

    const existeAlerta = document.querySelector('.bg-red-100');

    if ( /*si no existe existe alerta*/ !existeAlerta) /*agrega esto */ {

        const alerta = document.createElement('P');

        alerta.classList.add('bg-red-100', 'border-red-400', 'text-red-700', 'px-4', 'py-3', 'rounded', 'max-w-lg', 'mx-auto', 'mt-6', 'text-center');

        alerta.innerHTML = `
        <strong class="font-bold">la cagaste burlancaste !</strong>
        <span class="block sm:inline">${mensaje}</span>
        `;

        formulario.appendChild(alerta);

        setTimeout(() => {
            alerta.remove()
        }, 3000)
    }
}
function buscarImagenes() {
    // Tomamos el valor de lo que el usuario haya escrito en el input
    const termino = document.querySelector('#termino').value;

    const key = '54638601-5b83ba97bbb54bf28e25774ad'; // cuando tienes api key te las pueden copiar y hacer doble uso entonces, usas react, vue.js, angular te permiten tener variables de entorno, quedan ocultas
    const url = `https://pixabay.com/api/?key=${key}&q=${termino}&per_page=${registrosPorPagina}&page=${paginaActual}`; 

    fetch(url) //Hace la solicitud GET a esa URL.
        .then(respuesta => respuesta.json()) //Cuando llega la respuesta, la convierte de texto JSON a objeto JavaScript.
        .then(resultado => { // Ya con el objeto JS llamado (resultado) ejecutas lógica:
            totalPaginas = calcularPaginas(resultado.totalHits) // Calculamos nuestras páginas de forma dinámica Ejemplo si nos trae 500 resultados y paginamos por cada 40 arriba const registrosPorPagina = 40 nos traera un resultado u otro
            mostrarImagenes(resultado.hits)
        })
}

// Generador va a permitirte iterar sobre todos los registros y te dice cuando llegas al final

function *crearPaginador(totalDeResultados) { // va a tomar el total de paginas
    console.log(totalDeResultados)
    for (let i = 1; i <= totalDeResultados; i++) {
        yield i; // En cada vuelta hace yield i, entrega el número de página actual, pausa la función, cuando le piden el siguiente valor, continúa desde ahí. Ej. total = 3: primer next() -> 1 segundo next() -> 2 tercer next() -> 3
    }
}

function calcularPaginas(totalDeResultados) {
    return ( Math.ceil( totalDeResultados / registrosPorPagina));
}

function mostrarImagenes(imagenes) {
    // Primero limpia el HTML
    while(resultado.firstChild) {
        resultado.removeChild(resultado.firstChild);
    }
    // Corre sobre todo el arreglo y va mostrando los resultados
    imagenes.forEach(element => {
        const { previewURL, likes, views, largeImageURL } = element;
        resultado.innerHTML += `
        <div class="w-1/2 md:w-1/3 lg:w-1/4 p-3 mb-4">
            <div class="bg-white">
                <img class="w-full" src="${previewURL}">
                <div class="p-4">
                    <p class="font-bold"> ${likes} <span class="font-light"> Me Gusta </span> </p>
                    <p class="font-bold"> ${views} <span class="font-light"> Veces vista </span> </p>

                    <a
                    class="block w-full bg-blue-800 hover:bg-blue-500 text-white uppercase font-bold text-center rounded mt-5 p-1"
                     href="${largeImageURL}" target="_blank" rel="noopener noreferrer" >  
                        Ver Imagen
                    </a>
                </div>
            </div>
        </div>
        `
    }); // rel="noopener noreferrer da seguridad

    // Limpiar paginador previo
    while(paginacionDiv.firstChild){
        paginacionDiv.removeChild(paginacionDiv.firstChild)
    }
    // Generamos el nuevo html
    imprimirPaginador();

}
function imprimirPaginador() { // del yield tomara los valores para mostrarlos en este imprimir paginador
      const iterador = crearPaginador(totalPaginas);
      while(true) {
        const {value,done} = iterador.next();
        if(done) return;
        
        // En caso contrario genera un boton por acda elemento en el generador
        const boton = document.createElement('A');
        boton.href = '#';
        boton.dataset.pagina = value;
        boton.textContent = value;
        boton.classList.add('siguiente', 'bg-yellow-400','px-4','py-1','mr-2','font-bold','mb-4','rounded');

        boton.onclick = () => {
            paginaActual = value;

            buscarImagenes();
        }

        paginacionDiv.appendChild(boton);
    }
}