const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

// Middleware para leer JSON en las peticiones
app.use(express.json());

// Ruta del archivo JSON
const rutaProductos = path.join(__dirname, "../data/productos.json");

// Función para leer el archivo JSON
const leerProductos = () => {
  try {
    const data = fs.readFileSync(rutaProductos, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    console.log("Error al leer el archivo JSON:", error.message);
    return [];
  }
};

// Función para guardar productos en el archivo JSON
const guardarProductos = (productos) => {
  try {
    fs.writeFileSync(rutaProductos, JSON.stringify(productos, null, 2), "utf-8");
    return true;
  } catch (error) {
    console.log("Error al guardar el archivo JSON:", error.message);
    return false;
  }
};

// Ruta principal de prueba
app.get("/", (req, res) => {
  res.status(200).json({
    mensaje: "Servidor funcionando correctamente"
  });
});

// GET 1: obtener los primeros 10 productos
app.get("/productos", (req, res) => {
  try {
    const productos = leerProductos();
    res.status(200).json(productos.slice(0, 10));
  } catch (error) {
    console.log("Error en GET /productos:", error.message);
    res.status(500).json({
      mensaje: "Error al obtener los productos"
    });
  }
});

// GET 2: obtener un producto por ID
app.get("/productos/:id", (req, res) => {
  try {
    const productos = leerProductos();
    const id = parseInt(req.params.id);

    const producto = productos.find(p => p.id === id);

    if (!producto) {
      return res.status(404).json({
        mensaje: "Producto no encontrado"
      });
    }

    res.status(200).json(producto);
  } catch (error) {
    console.log("Error en GET /productos/:id:", error.message);
    res.status(500).json({
      mensaje: "Error al obtener el producto"
    });
  }
});

// POST: agregar un nuevo producto
app.post("/productos", (req, res) => {
  try {
    const productos = leerProductos();

    const { nombre, categoria, precio, stock, marca } = req.body;

    if (!nombre || !categoria || precio === undefined || stock === undefined || !marca) {
      return res.status(400).json({
        mensaje: "Todos los campos son obligatorios: nombre, categoria, precio, stock, marca"
      });
    }

    const nuevoId =
      productos.length > 0
        ? Math.max(...productos.map(p => p.id)) + 1
        : 1;

    const nuevoProducto = {
      id: nuevoId,
      nombre,
      categoria,
      precio,
      stock,
      marca
    };

    productos.push(nuevoProducto);

    const guardado = guardarProductos(productos);

    if (!guardado) {
      return res.status(500).json({
        mensaje: "No se pudo guardar el nuevo producto"
      });
    }

    res.status(201).json({
      mensaje: "Producto agregado correctamente",
      producto: nuevoProducto
    });
  } catch (error) {
    console.log("Error en POST /productos:", error.message);
    res.status(500).json({
      mensaje: "Error al agregar el producto"
    });
  }
});

// PUT: modificar un producto existente
app.put("/productos/:id", (req, res) => {
  try {
    const productos = leerProductos();
    const id = parseInt(req.params.id);

    const { nombre, categoria, precio, stock, marca } = req.body;

    if (!nombre || !categoria || precio === undefined || stock === undefined || !marca) {
      return res.status(400).json({
        mensaje: "Todos los campos son obligatorios: nombre, categoria, precio, stock, marca"
      });
    }

    const indiceProducto = productos.findIndex(p => p.id === id);

    if (indiceProducto === -1) {
      return res.status(404).json({
        mensaje: "Producto no encontrado para modificar"
      });
    }

    productos[indiceProducto] = {
      id,
      nombre,
      categoria,
      precio,
      stock,
      marca
    };

    const guardado = guardarProductos(productos);

    if (!guardado) {
      return res.status(500).json({
        mensaje: "No se pudo actualizar el producto"
      });
    }

    res.status(200).json({
      mensaje: "Producto actualizado correctamente",
      producto: productos[indiceProducto]
    });
  } catch (error) {
    console.log("Error en PUT /productos/:id:", error.message);
    res.status(500).json({
      mensaje: "Error al actualizar el producto"
    });
  }
});

// DELETE: eliminar un producto
app.delete("/productos/:id", (req, res) => {
  try {
    const productos = leerProductos();
    const id = parseInt(req.params.id);

    const indiceProducto = productos.findIndex(p => p.id === id);

    if (indiceProducto === -1) {
      return res.status(404).json({
        mensaje: "Producto no encontrado para eliminar"
      });
    }

    const productoEliminado = productos.splice(indiceProducto, 1);

    const guardado = guardarProductos(productos);

    if (!guardado) {
      return res.status(500).json({
        mensaje: "No se pudo eliminar el producto"
      });
    }

    res.status(200).json({
      mensaje: "Producto eliminado correctamente",
      producto: productoEliminado[0]
    });
  } catch (error) {
    console.log("Error en DELETE /productos/:id:", error.message);
    res.status(500).json({
      mensaje: "Error al eliminar el producto"
    });
  }
});

// Levantar servidor
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});