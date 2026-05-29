// DOM
const formulario = document.getElementById("formulario");
const tablaGastos = document.getElementById("tablaGastos");
const elementoError = document.getElementById("error");
const btnGuardar = document.getElementById("btnGuardar");
const totalAcumuladoElement = document.getElementById("totalAcumulado");

// variables globales
let gastosRegistrados = [];
let indiceGastoEnEdicion = null;
const LIMITE_SEGURIDAD = 2000000;

const categoriaSelect = document.getElementById("categoria");
const inputMotivo = document.getElementById("motivo");
const grupoMotivo = document.getElementById("grupo-motivo");
const inputMonto = document.getElementById("monto");

// Limitar caracteres en campo de monto a 20
inputMonto.addEventListener("input", function() {
    if(this.value.length > 20) {
        this.value = this.value.slice(0, 20);
    }
    // Permitir solo números
    this.value = this.value.replace(/[^0-9.]/g, '');
});

// Mostrar contador de caracteres en motivo
inputMotivo.addEventListener("input", function() {
    const conteo = document.getElementById("conteo-motivo");
    conteo.textContent = this.value.length + "/20";
});

categoriaSelect.addEventListener("change", function() {
    mostrarCampoMotivo();
});

function mostrarCampoMotivo() {
    if (categoriaSelect.value === "Otros") {
        grupoMotivo.classList.remove("hidden");
        inputMotivo.setAttribute("required", "true");
    } else {
        grupoMotivo.classList.add("hidden");
        inputMotivo.removeAttribute("required");
        inputMotivo.value = "";
        document.getElementById("conteo-motivo").textContent = "0/20";
    }
}

// envio del formulario
formulario.addEventListener("submit", function(e){
    e.preventDefault(); // Prevenir recarga de página
    
    // limpiar mensaje de error
    elementoError.style.display = "none";
    elementoError.textContent = "";
    
    // obtener valores del formulario
    const categoria = document.getElementById("categoria").value;
    const montoInput = document.getElementById("monto");
    const monto = parseFloat(montoInput.value);
    const motivo = inputMotivo.value.trim();
    
    // validar que se haya seleccionado una categoria
    if(!categoria){
        mostrarError("Por favor, seleccione una categoría");
        return;
    }
    
    // validar motivo cuando se selecciona Otros
    if(categoria === "Otros" && motivo.length === 0){
        mostrarError("Por favor, ingrese el motivo del gasto");
        return;
    }
    
    if(categoria === "Otros" && motivo.length > 20){
        mostrarError("El motivo no puede tener más de 20 caracteres");
        return;
    }
    
    // validar limite de caracteres de monto
    if(montoInput.value.trim().length > 20){
        mostrarError("El monto no puede tener más de 20 caracteres");
        return;
    }
    
    // validar que el monto sea un numero valido y mayor a 0
    if(isNaN(monto) || monto <= 0){
        mostrarError("Por favor, ingrese un monto válido mayor a 0");
        return;
    }
    
    // validar que el monto no sea negativo
    if(monto < 0){
        mostrarError("El monto no puede ser negativo");
        return;
    }
    
    // crear objeto de gasto
    const nuevoGasto = {
        categoriaSeleccionada: categoria,
        categoria: categoria === "Otros" ? motivo : categoria,
        monto: monto
    };
    
    // agregar o actualizar gasto
    if(indiceGastoEnEdicion === null){
        // crear nuevo gasto
        gastosRegistrados.push(nuevoGasto);
    } else {
        // actualizar gasto existente
        gastosRegistrados[indiceGastoEnEdicion] = nuevoGasto;
        indiceGastoEnEdicion = null;
        btnGuardar.textContent = "Registrar Gasto";
    }
    
    // actualizar tabla y total
    mostrarGastos();
    actualizarTotal();
    
    // limpiar formulario
    formulario.reset();
});

// mostrar gastos en la tabla
function mostrarGastos(){
    tablaGastos.innerHTML = ""; 
    
    gastosRegistrados.forEach((gasto, indice) => {
        
        // determinar si el gasto supera el límite de seguridad
        const superaLimite = gasto.monto > LIMITE_SEGURIDAD;
        const estadoGasto = superaLimite ? "Advertencia" : "Seguro";
        const claseEstado = superaLimite ? "advertencia" : "seguro";
        
        // crear fila de la tabla
        const fila = document.createElement("tr");
        fila.innerHTML = `
            <td>${gasto.categoria}</td>
            <td>$${gasto.monto.toLocaleString('es-CO')}</td>
            <td class="${claseEstado}">${estadoGasto}</td>
            <td>
                <button class="editar" onclick="editarGasto(${indice})">Editar</button>
                <button class="eliminar" onclick="eliminarGasto(${indice})">Eliminar</button>
            </td>
        `;
        
        tablaGastos.appendChild(fila);
    });
}

// editar gasto
function editarGasto(indice){
    const gasto = gastosRegistrados[indice];
    
    // formulario con datos del gasto a editar
    document.getElementById("categoria").value = gasto.categoriaSeleccionada || gasto.categoria;
    mostrarCampoMotivo();
    if(gasto.categoriaSeleccionada === "Otros") {
        inputMotivo.value = gasto.categoria;
    }
    document.getElementById("monto").value = gasto.monto;
    
    indiceGastoEnEdicion = indice;
    
    btnGuardar.textContent = "Actualizar Gasto";
    
    window.scrollTo(0, 0);
}

// eliminiar gasto
function eliminarGasto(indice){

    gastosRegistrados.splice(indice, 1);
    
    mostrarGastos();
    actualizarTotal();
    
    if(indiceGastoEnEdicion === indice){
        formulario.reset();
        indiceGastoEnEdicion = null;
        btnGuardar.textContent = "Registrar Gasto";
    }
}

// total acumulado
function actualizarTotal(){
    // Calcular la suma de todos los gastos
    const total = gastosRegistrados.reduce((suma, gasto) => suma + gasto.monto, 0);
    
    // Mostrar el total con formato
    totalAcumuladoElement.textContent = total.toLocaleString('es-CO');
}

// mensaje de error
function mostrarError(mensaje){
    elementoError.textContent = mensaje;
    elementoError.style.display = "block";
}