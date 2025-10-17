const express = require('express');
const { Client } = require('pg');
const app = express();
const port = 3000;

// Configuración de la conexión a PostgreSQL
const client = new Client({
  host: 'localhost',  // Cambia esto si tu base de datos está en otro host
  port: 5432,         // El puerto por defecto de PostgreSQL
  user: 'postgres',   // Tu usuario de PostgreSQL
  password: '',  // Tu contraseña de PostgreSQL
  database: 'SistemaFinanciero',  // Nombre de tu base de datos
});

// Conexión a la base de datos
client.connect()
  .then(() => console.log('Conectado a PostgreSQL'))
  .catch(err => console.error('Error de conexión', err.stack));

// Middleware para servir archivos estáticos (HTML, CSS, JS)
app.use(express.static('public'));
app.use(express.json());



// Ruta para obtener todos los clientes
app.get('/clientes', async (req, res) => {
    try {
        const result = await client.query('SELECT * FROM cliente');  // Consulta para obtener los clientes
        res.json(result.rows);  // Devuelve los clientes como JSON
    } catch (error) {
        console.error('Error al cargar clientes:', error);
        res.status(500).send('Error al cargar clientes');
    }
});


// Ruta para obtener los detalles de un cliente
app.get('/cliente/:id', async (req, res) => {
  const clienteId = req.params.id;
  try {
    const result = await client.query('SELECT * FROM cliente WHERE cliente_id = $1', [clienteId]);
    res.json(result.rows[0]);  // Retorna los detalles del cliente como JSON
  } catch (error) {
    console.error('Error al cargar detalles del cliente:', error);
    res.status(500).send('Error al cargar detalles del cliente');
  }
});

// Ruta para obtener las transacciones de un cliente
app.get('/transacciones/:id', async (req, res) => {
  const clienteId = req.params.id;
  try {
    const result = await client.query('SELECT * FROM transacciones WHERE cliente_id = $1', [clienteId]);
    res.json(result.rows);  // Retorna las transacciones del cliente como JSON
  } catch (error) {
    console.error('Error al cargar transacciones:', error);
    res.status(500).send('Error al cargar transacciones');
  }
});

// Ruta para eliminar una transacción
app.delete('/eliminar-transaccion/:id', async (req, res) => {
  const transaccionId = req.params.id;
  try {
    await client.query('DELETE FROM transacciones WHERE transaccion_id = $1', [transaccionId]);
    res.json({ message: 'Transacción eliminada' });
  } catch (error) {
    console.error('Error al eliminar transacción:', error);
    res.status(500).send('Error al eliminar transacción');
  }
});

// Ruta para actualizar los datos de un cliente
app.put('/actualizar-cliente/:id', async (req, res) => {
  const clienteId = req.params.id;
  const { nombre, email } = req.body;
  try {
    await client.query(
      'UPDATE cliente SET primer_nombre = $1, email = $2 WHERE cliente_id = $3',
      [nombre, email, clienteId]
    );
    res.json({ message: 'Cliente actualizado' });
  } catch (error) {
    console.error('Error al actualizar cliente:', error);
    res.status(500).send('Error al actualizar cliente');
  }
});

// Iniciar el servidor
app.listen(port, () => {
  console.log(`Servidor escuchando en http://localhost:${port}`);
});
