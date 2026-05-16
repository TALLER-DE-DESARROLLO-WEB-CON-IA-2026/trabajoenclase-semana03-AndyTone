const campo = document.getElementById("campo");

const filas = 5;
const columnas = 9;

const tamañoCuadroX = 120;
const tamañoCuadroY = 95;

let soles = 150;

let eliminados = 0;

let oleada = 1;

let plantaSeleccionada = null;

let plantas = [];

let zombies = [];

actualizarSoles();
actualizarOleada();

/* ========================= */
/* SISTEMA DE INTERFAZ */
/* ========================= */

function actualizarSoles() {

    document.getElementById("soles").innerHTML =
        "☀️ Soles: " + soles;
}

function actualizarOleada() {

    let contador = document.getElementById("oleada");

    if (!contador) {

        contador = document.createElement("div");

        contador.id = "oleada";

        contador.style.fontSize = "25px";

        contador.style.marginTop = "10px";

        document.getElementById("panelSuperior")
            .appendChild(contador);
    }

    contador.innerHTML = "🧟 Oleada: " + oleada;
}

function seleccionarPlanta(tipo) {

    plantaSeleccionada = tipo;
}

/* ========================= */
/* SISTEMA DE GRID */
/* ========================= */

campo.addEventListener("click", function(e) {

    if (!plantaSeleccionada) return;

    let rect = campo.getBoundingClientRect();

    let x = e.clientX - rect.left;
    let y = e.clientY - rect.top;

    let columna = Math.floor(x / tamañoCuadroX);
    let fila = Math.floor(y / tamañoCuadroY);

    let posicionX = columna * tamañoCuadroX + 20;
    let posicionY = fila * tamañoCuadroY + 10;

    let ocupada = plantas.find(p =>
        p.fila === fila &&
        p.columna === columna
    );

    if (ocupada) {

        alert("Ese cuadro ya está ocupado");

        return;
    }

    crearPlanta(
        plantaSeleccionada,
        posicionX,
        posicionY,
        fila,
        columna
    );
});

/* ========================= */
/* CREAR PLANTAS */
/* ========================= */

function crearPlanta(tipo, x, y, fila, columna) {

    let costo = 0;

    if (tipo === "girasol") costo = 50;
    if (tipo === "lanzaguisantes") costo = 100;
    if (tipo === "nuez") costo = 75;

    if (soles < costo) {

        alert("No tienes suficientes soles");

        return;
    }

    soles -= costo;

    actualizarSoles();

    let planta = document.createElement("div");

    planta.classList.add("planta");

    planta.style.left = x + "px";

    planta.style.top = y + "px";

    planta.fila = fila;

    planta.columna = columna;

    /* GIRASOL */

    if (tipo === "girasol") {

        planta.innerHTML = "🌻";

        planta.tipo = "girasol";

        planta.vida = 5;

        producirSoles(planta);
    }

    /* LANZAGUISANTES */

    if (tipo === "lanzaguisantes") {

        planta.innerHTML = "🌱";

        planta.tipo = "ataque";

        planta.vida = 5;

        disparar(planta);
    }

    /* NUEZ */

    if (tipo === "nuez") {

        planta.innerHTML = "🟤";

        planta.tipo = "defensa";

        planta.vida = 20;
    }

    campo.appendChild(planta);

    plantas.push(planta);
}

/* ========================= */
/* GIRASOL */
/* ========================= */

function producirSoles(planta) {

    planta.produccion = setInterval(() => {

        if (!planta.parentElement) {

            clearInterval(planta.produccion);

            return;
        }

        let sol = document.createElement("div");

        sol.classList.add("sol");

        sol.innerHTML = "☀️";

        sol.style.left =
            parseInt(planta.style.left) + 20 + "px";

        sol.style.top =
            parseInt(planta.style.top) + "px";

        campo.appendChild(sol);

        sol.onclick = () => {

            soles += 25;

            actualizarSoles();

            sol.remove();
        };

        setTimeout(() => {

            if (sol.parentElement) {
                sol.remove();
            }

        }, 5000);

    }, 7000);
}

/* ========================= */
/* DISPARAR */
/* ========================= */

function disparar(planta) {

    planta.intervalo = setInterval(() => {

        let enemigo = zombies.find(z =>
            z.fila === planta.fila
        );

        if (!enemigo) return;

        let bala = document.createElement("div");

        bala.classList.add("bala");

        bala.innerHTML = "🟢";

        bala.style.left =
            parseInt(planta.style.left) + 50 + "px";

        bala.style.top =
            parseInt(planta.style.top) + 15 + "px";

        campo.appendChild(bala);

        let posicion =
            parseInt(bala.style.left);

        let mover = setInterval(() => {

            posicion += 8;

            bala.style.left = posicion + "px";

            zombies.forEach((zombie, index) => {

                if (!zombie.parentElement) return;

                let zx = parseInt(zombie.style.left);

                if (
                    Math.abs(posicion - zx) < 30 &&
                    zombie.fila === planta.fila
                ) {

                    zombie.vida--;

                    bala.remove();

                    clearInterval(mover);

                    if (zombie.vida <= 0) {

                        eliminarZombie(zombie, index);
                    }
                }
            });

            if (posicion > campo.offsetWidth) {

                bala.remove();

                clearInterval(mover);
            }

        }, 20);

    }, 1400);
}

/* ========================= */
/* CREAR ZOMBIES */
/* ========================= */

function crearZombie() {

    let zombie = document.createElement("div");

    zombie.classList.add("zombie");

    let tipos = [

        {
            emoji: "🧟",
            vida: 5,
            velocidad: 1
        },

        {
            emoji: "🪣",
            vida: 10,
            velocidad: 0.7
        },

        {
            emoji: "🚧",
            vida: 15,
            velocidad: 0.5
        }
    ];

    let tipo =
        tipos[Math.floor(Math.random() * tipos.length)];

    zombie.innerHTML = tipo.emoji;

    zombie.vida = tipo.vida + oleada;

    zombie.velocidad = tipo.velocidad;

    zombie.fila =
        Math.floor(Math.random() * filas);

    zombie.style.top =
        zombie.fila * tamañoCuadroY + 10 + "px";

    zombie.style.left =
        campo.offsetWidth - 100 + "px";

    campo.appendChild(zombie);

    zombies.push(zombie);

    moverZombie(zombie);
}

/* ========================= */
/* MOVIMIENTO ZOMBIE */
/* ========================= */

function moverZombie(zombie) {

    let posicion = campo.offsetWidth - 100;

    zombie.intervalo = setInterval(() => {

        posicion -= zombie.velocidad;

        zombie.style.left = posicion + "px";

        let planta = plantas.find(p => {

            return (
                p.fila === zombie.fila &&
                Math.abs(
                    parseInt(p.style.left) - posicion
                ) < 50
            );
        });

        if (planta) {

            clearInterval(zombie.intervalo);

            comerPlanta(zombie, planta);

            return;
        }

        if (posicion <= 0) {

            alert("💀 GAME OVER");

            location.reload();
        }

    }, 20);
}

/* ========================= */
/* COMER PLANTAS */
/* ========================= */

function comerPlanta(zombie, planta) {

    zombie.comiendo = setInterval(() => {

        if (!planta.parentElement) {

            clearInterval(zombie.comiendo);

            moverZombie(zombie);

            return;
        }

        planta.vida--;

        planta.style.opacity =
            planta.vida / 20 + 0.3;

        if (planta.vida <= 0) {

            clearInterval(planta.intervalo);
            clearInterval(planta.produccion);

            planta.remove();

            plantas =
                plantas.filter(p => p !== planta);

            clearInterval(zombie.comiendo);

            moverZombie(zombie);
        }

    }, 700);
}

/* ========================= */
/* ELIMINAR ZOMBIE */
/* ========================= */

function eliminarZombie(zombie, index) {

    clearInterval(zombie.intervalo);

    clearInterval(zombie.comiendo);

    zombie.remove();

    zombies.splice(index, 1);

    eliminados++;

    document.getElementById("contador").innerHTML =
        "Zombies eliminados: " + eliminados;
}

/* ========================= */
/* SOLES DEL CIELO */
/* ========================= */

setInterval(() => {

    let sol = document.createElement("div");

    sol.classList.add("sol");

    sol.innerHTML = "☀️";

    sol.style.left =
        Math.random() * (campo.offsetWidth - 100) + "px";

    sol.style.top = "0px";

    campo.appendChild(sol);

    sol.onclick = () => {

        soles += 25;

        actualizarSoles();

        sol.remove();
    };

    setTimeout(() => {

        if (sol.parentElement) {
            sol.remove();
        }

    }, 6000);

}, 5000);

/* ========================= */
/* SISTEMA DE OLEADAS */
/* ========================= */

function iniciarOleada() {

    let cantidad = 3 + oleada;

    let enviados = 0;

    let intervalo = setInterval(() => {

        crearZombie();

        enviados++;

        if (enviados >= cantidad) {

            clearInterval(intervalo);

            setTimeout(() => {

                oleada++;

                actualizarOleada();

                iniciarOleada();

            }, 8000);
        }

    }, 2500);
}

iniciarOleada();