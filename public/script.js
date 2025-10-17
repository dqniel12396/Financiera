document.addEventListener('DOMContentLoaded', () => {
    // Cargar clientes cuando la página cargue
    cargarClientes();

    // Selección de cliente
    document.getElementById('ver-detalles').addEventListener('click', mostrarDetallesCliente);
    document.getElementById('eliminar-transaccion').addEventListener('click', eliminarUltimaTransaccion);

    // Actualizar datos del cliente
    document.getElementById('update-form').addEventListener('submit', actualizarCliente);
});

// Función para cargar la lista de clientes
function cargarClientes() {
    fetch('/clientes')  // Realiza la solicitud GET a la ruta '/clientes'
        .then(response => {
            // Verificar si la respuesta es exitosa
            if (!response.ok) {
                throw new Error('Error en la solicitud');
            }
            return response.json();  // Convierte la respuesta a JSON
        })
        .then(data => {
            const select = document.getElementById('cliente-selector');
            data.forEach(cliente => {
                const option = document.createElement('option');
                option.value = cliente.cliente_id;
                option.textContent = `${cliente.primer_nombre} ${cliente.primer_apellido}`;
                select.appendChild(option);
            });
        })
        .catch(error => {
            console.error('Error al cargar clientes:', error);
        });
}

// Función para mostrar los detalles de un cliente
function mostrarDetallesCliente() {
    const clienteId = document.getElementById('cliente-selector').value;
    if (clienteId === '0') return;

    fetch(`/cliente/${clienteId}`)  // Ruta para obtener los detalles del cliente
        .then(response => response.json())
        .then(cliente => {
            document.getElementById('cliente-nombre').textContent = cliente.primer_nombre;
            document.getElementById('cliente-doc').textContent = cliente.num_doc;
            document.getElementById('cliente-email').textContent = cliente.email;
            document.getElementById('cliente-saldo').textContent = cliente.saldo;

            // Mostrar transacciones
            mostrarTransacciones(clienteId);
        })
        .catch(error => console.error('Error al cargar detalles del cliente:', error));
}


// Función para eliminar la última transacción
function eliminarUltimaTransaccion() {
    const clienteId = document.getElementById('cliente-selector').value;
    if (clienteId === '0') return;

    // Obtener la última transacción
    fetch(`/transacciones/${clienteId}`)
        .then(response => response.json())
        .then(transacciones => {
            if (transacciones.length > 0) {
                const ultimaTransaccion = transacciones[transacciones.length - 1]; // Última transacción
                const transaccionId = ultimaTransaccion.transaccion_id;

                // Hacer la solicitud DELETE para eliminar la última transacción
                fetch(`/eliminar-transaccion/${transaccionId}`, {
                    method: 'DELETE',
                })
                .then(response => response.json())
                .then(data => {
                    alert('Última transacción eliminada');
                    document.getElementById('ver-transacciones').click(); // Recargar transacciones
                })
                .catch(error => console.error('Error al eliminar transacción:', error));
            } else {
                alert('No hay transacciones para eliminar');
            }
        })
        .catch(error => console.error('Error al obtener transacciones:', error));
}


// Función para mostrar las transacciones de un cliente
function mostrarTransacciones(clienteId) {
    fetch(`/transacciones/${clienteId}`)  // Ruta para obtener las transacciones
        .then(response => response.json())
        .then(transacciones => {
            const table = document.getElementById('transacciones-table');
            table.innerHTML = ` 
                <tr>
                    <th>Fecha</th>
                    <th>Descripción</th>
                    <th>Monto</th>
                    <th>Acción</th>
                </tr>
            `;

            transacciones.forEach(transaccion => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${transaccion.fecha}</td>
                    <td>${transaccion.descripcion}</td>
                    <td>${transaccion.monto}</td>
                    <td><button onclick="eliminarTransaccion(${transaccion.transaccion_id})">Eliminar</button></td>
                `;
                table.appendChild(row);
            });
        })
        .catch(error => console.error('Error al cargar transacciones:', error));
}

// Función para eliminar la última transacción
function eliminarTransaccion(transaccionId) {
    fetch(`/eliminar-transaccion/${transaccionId}`, {
        method: 'DELETE'
    })
    .then(response => response.json())
    .then(data => {
        alert(data.message);
        document.getElementById('ver-transacciones').click();
    })
    .catch(error => console.error('Error al eliminar transacción:', error));
}

// Función para actualizar la información del cliente
function actualizarCliente(event) {
    event.preventDefault();
    const nombre = document.getElementById('nuevo-nombre').value;
    const email = document.getElementById('nuevo-email').value;
    const clienteId = document.getElementById('cliente-selector').value;

    fetch(`/actualizar-cliente/${clienteId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, email })
    })
    .then(response => response.json())
    .then(data => {
        alert('Cliente actualizado');
        mostrarDetallesCliente();  // Recargar detalles del cliente
    })
    .catch(error => console.error('Error al actualizar cliente:', error));
}
