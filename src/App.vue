<script setup>
import { ref } from 'vue'
import { useTiendaStore } from './stores/useTiendaStore'

const tienda = useTiendaStore()

// Controla si el panel del carrito está abierto o cerrado
const mostrarCarrito = ref(false)

const esFavorito = (id) => {
  return tienda.favoritos.some(f => f.id === id)
}
</script>

<template>
  <div class="app-container">
    <header class="header-principal">
      <div class="top-bar">
        <span>❤️ Favoritos: {{ tienda.favoritos.length }}</span>
        <button class="btn-abrir-carrito" @click="mostrarCarrito = true">
          🛒 Carrito ({{ tienda.cantidadItemsCarrito }})
        </button>
      </div>
      <div class="logo-container">
        <h1>TIENDA MARGARITA</h1>
        <p class="subtitulo">Alcohol • Confitería • Panadería</p>
      </div>
    </header>

    <div class="contenido-principal">
      <section class="panel-herramientas">
        <div class="busqueda-orden">
          <div class="input-icono">
            <span>🔍</span>
            <input 
              type="text" 
              v-model="tienda.busqueda" 
              placeholder="¿Qué estás buscando hoy?" 
              class="buscador"
            />
          </div>
          <select v-model="tienda.orden" class="selector-orden">
            <option value="defecto">Ordenar por...</option>
            <option value="menor">Precio: Menor a Mayor</option>
            <option value="mayor">Precio: Mayor a Menor</option>
          </select>
        </div>

        <div class="filtros">
          <button :class="{ activo: tienda.categoriaFiltro === 'todas' }" @click="tienda.categoriaFiltro = 'todas'">Todas</button>
          <button :class="{ activo: tienda.categoriaFiltro === 'alcohol' }" @click="tienda.categoriaFiltro = 'alcohol'">🥂 Alcohol</button>
          <button :class="{ activo: tienda.categoriaFiltro === 'confiteria' }" @click="tienda.categoriaFiltro = 'confiteria'">🎈 Confitería</button>
          <button :class="{ activo: tienda.categoriaFiltro === 'panaderia' }" @click="tienda.categoriaFiltro = 'panaderia'">🥐 Panadería</button>
        </div>
      </section>

      <main class="grid-productos">
        <div v-if="tienda.productosFiltrados.length > 0" v-for="producto in tienda.productosFiltrados" :key="producto.id" class="tarjeta-producto">
          <div class="imagen-contenedor">
            <img :src="producto.imagen" :alt="producto.nombre" class="imagen-producto" />
            <span class="etiqueta-categoria">{{ producto.categoria }}</span>
            
            <button @click="tienda.alternarFavorito(producto)" class="btn-favorito-flotante" :class="{ 'corazon-rojo': esFavorito(producto.id) }">
              {{ esFavorito(producto.id) ? '❤️' : '🤍' }}
            </button>
          </div>
          
          <div class="info-producto">
            <h3>{{ producto.nombre }}</h3>
            <p class="precio">${{ producto.precio.toLocaleString() }}</p>
            
            <button @click="tienda.agregarAlCarrito(producto)" class="btn-agregar-carrito">
              🛒 Agregar al carrito
            </button>
          </div>
        </div>

        <div v-else class="estado-vacio">
          <span class="icono-triste">🛒</span>
          <h2>¡Ups!</h2>
          <p>No encontramos nada con esa búsqueda.</p>
        </div>
      </main>
    </div>

    <div class="overlay-carrito" v-if="mostrarCarrito" @click="mostrarCarrito = false"></div>
    
    <aside class="panel-carrito" :class="{ 'abierto': mostrarCarrito }">
      <div class="carrito-header">
        <h2>Tu Carrito 🛒</h2>
        <button class="btn-cerrar" @click="mostrarCarrito = false">❌</button>
      </div>

      <div class="carrito-body" v-if="tienda.carrito.length > 0">
        <div class="item-carrito" v-for="item in tienda.carrito" :key="item.id">
          <img :src="item.imagen" :alt="item.nombre" class="img-mini" />
          <div class="item-info">
            <h4>{{ item.nombre }}</h4>
            <p class="item-precio">${{ (item.precio * item.cantidad).toLocaleString() }}</p>
            <div class="controles-cantidad">
              <button @click="tienda.cambiarCantidad(item.id, -1)">-</button>
              <span>{{ item.cantidad }}</span>
              <button @click="tienda.cambiarCantidad(item.id, 1)">+</button>
            </div>
          </div>
          <button class="btn-eliminar" @click="tienda.eliminarDelCarrito(item.id)">🗑️</button>
        </div>
      </div>
      
      <div class="carrito-vacio" v-else>
        <p>Tu carrito está vacío.</p>
        <p>¡Anímate a comprar algo!</p>
      </div>

      <div class="carrito-footer" v-if="tienda.carrito.length > 0">
        <div class="total">
          <span>Total:</span>
          <span>${{ tienda.totalCarrito.toLocaleString() }}</span>
        </div>
        <button class="btn-pagar" @click="alert('¡Gracias por tu compra simulada en Tienda Margarita!')">
          Proceder al pago
        </button>
        <button class="btn-vaciar" @click="tienda.vaciarCarrito">Vaciar carrito</button>
      </div>
    </aside>
  </div>
</template>

<style scoped>
/* Estilos generales (se mantienen los anteriores) */
.app-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #fff5f5 0%, #fff 50%, #fdfbfb 100%);
  font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  color: #2d3436;
  padding-bottom: 50px;
}

.header-principal {
  position: sticky;
  top: 0;
  z-index: 10;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
  padding: 10px 20px 20px;
  text-align: center;
}

.top-bar {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 20px;
  max-width: 1200px;
  margin: 0 auto;
  font-weight: bold;
  color: #ff4757;
  font-size: 0.95rem;
}

.btn-abrir-carrito {
  background: #2ed573;
  color: white;
  border: none;
  padding: 8px 15px;
  border-radius: 20px;
  cursor: pointer;
  font-weight: bold;
  transition: transform 0.2s;
}

.btn-abrir-carrito:hover {
  transform: scale(1.05);
  background: #28b864;
}

.logo-container h1 { font-size: 2.5rem; font-weight: 900; margin: 10px 0 5px; color: #2d3436; letter-spacing: 2px; }
.subtitulo { color: #636e72; font-size: 1rem; font-weight: 500; }
.contenido-principal { max-width: 1200px; margin: 0 auto; padding: 30px 20px; }

/* Herramientas */
.panel-herramientas {
  display: flex; flex-direction: column; align-items: center; gap: 20px; margin-bottom: 40px;
  background: #ffffff; padding: 20px; border-radius: 16px; box-shadow: 0 4px 15px rgba(0,0,0,0.03);
}
.busqueda-orden { display: flex; gap: 15px; width: 100%; max-width: 700px; flex-wrap: wrap; }
.input-icono { position: relative; flex: 1; min-width: 250px; }
.input-icono span { position: absolute; left: 15px; top: 50%; transform: translateY(-50%); font-size: 1.2rem; }
.buscador { width: 100%; padding: 12px 15px 12px 45px; border: 1px solid #dfe6e9; border-radius: 30px; font-size: 1rem; background: #fdfdfd; box-sizing: border-box; }
.buscador:focus { outline: none; border-color: #ff4757; box-shadow: 0 0 0 3px rgba(255, 71, 87, 0.1); }
.selector-orden { padding: 12px 20px; border: 1px solid #dfe6e9; border-radius: 30px; background: #fff; font-size: 1rem; cursor: pointer; outline: none; }
.filtros { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; }
.filtros button { background: #f1f2f6; border: none; padding: 10px 20px; border-radius: 30px; cursor: pointer; transition: all 0.3s; font-weight: 600; color: #2f3542; }
.filtros button:hover { background: #eccc68; color: #fff; }
.filtros button.activo { background: #ff4757; color: #fff; box-shadow: 0 4px 10px rgba(255, 71, 87, 0.3); }

/* Tarjetas de producto */
.grid-productos { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 30px; }
.tarjeta-producto { background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 8px 20px rgba(0,0,0,0.06); transition: transform 0.3s; display: flex; flex-direction: column; }
.tarjeta-producto:hover { transform: translateY(-10px); box-shadow: 0 15px 30px rgba(0,0,0,0.12); }
.imagen-contenedor { position: relative; height: 250px; width: 100%; }
.imagen-producto { width: 100%; height: 100%; object-fit: cover; }
.etiqueta-categoria { position: absolute; top: 15px; left: 15px; background: rgba(255, 255, 255, 0.9); padding: 5px 12px; border-radius: 20px; font-size: 0.8rem; font-weight: bold; text-transform: uppercase; color: #ff4757; }

/* Botón favorito flotante */
.btn-favorito-flotante { position: absolute; top: 15px; right: 15px; background: white; border: none; width: 40px; height: 40px; border-radius: 50%; font-size: 1.2rem; cursor: pointer; box-shadow: 0 2px 10px rgba(0,0,0,0.1); transition: transform 0.2s; }
.btn-favorito-flotante:hover { transform: scale(1.1); }
.corazon-rojo { color: #ff4757; }

.info-producto { padding: 20px; text-align: center; flex-grow: 1; display: flex; flex-direction: column; justify-content: space-between; }
.info-producto h3 { font-size: 1.2rem; margin: 0 0 10px; color: #2d3436; }
.precio { font-size: 1.4rem; font-weight: 800; color: #2ed573; margin-bottom: 20px; }

/* Botón agregar al carrito principal */
.btn-agregar-carrito { background: #2f3542; color: white; border: none; padding: 12px; border-radius: 10px; cursor: pointer; font-size: 1rem; font-weight: bold; transition: all 0.3s; }
.btn-agregar-carrito:hover { background: #2ed573; transform: translateY(-2px); box-shadow: 0 5px 15px rgba(46, 213, 115, 0.4); }

.estado-vacio { grid-column: 1 / -1; text-align: center; padding: 60px 20px; background: #fff; border-radius: 16px; box-shadow: 0 4px 15px rgba(0,0,0,0.03); }
.icono-triste { font-size: 4rem; display: block; margin-bottom: 10px; }

/* --- PANEL LATERAL DEL CARRITO --- */
.overlay-carrito { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.5); z-index: 99; backdrop-filter: blur(2px); }
.panel-carrito { position: fixed; top: 0; right: -400px; width: 100%; max-width: 400px; height: 100vh; background: white; z-index: 100; box-shadow: -5px 0 20px rgba(0,0,0,0.1); display: flex; flex-direction: column; transition: right 0.3s ease; }
.panel-carrito.abierto { right: 0; }
.carrito-header { padding: 20px; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: center; background: #fdfbfb; }
.carrito-header h2 { margin: 0; color: #2d3436; }
.btn-cerrar { background: transparent; border: none; font-size: 1.2rem; cursor: pointer; }
.carrito-body { flex-grow: 1; overflow-y: auto; padding: 20px; }
.carrito-vacio { flex-grow: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; color: #7f8fa6; text-align: center; }

/* Ítems dentro del carrito */
.item-carrito { display: flex; align-items: center; gap: 15px; margin-bottom: 20px; padding-bottom: 20px; border-bottom: 1px solid #f1f2f6; }
.img-mini { width: 70px; height: 70px; object-fit: cover; border-radius: 10px; }
.item-info { flex-grow: 1; }
.item-info h4 { margin: 0 0 5px; font-size: 0.9rem; color: #2d3436; }
.item-precio { margin: 0 0 10px; font-weight: bold; color: #2ed573; }
.controles-cantidad { display: flex; align-items: center; gap: 10px; }
.controles-cantidad button { background: #f1f2f6; border: none; width: 25px; height: 25px; border-radius: 5px; cursor: pointer; font-weight: bold; }
.btn-eliminar { background: transparent; border: none; font-size: 1.2rem; cursor: pointer; transition: transform 0.2s; }
.btn-eliminar:hover { transform: scale(1.2); }

/* Footer del carrito */
.carrito-footer { padding: 20px; border-top: 1px solid #eee; background: #fdfbfb; }
.total { display: flex; justify-content: space-between; font-size: 1.4rem; font-weight: 900; margin-bottom: 15px; color: #2d3436; }
.btn-pagar { width: 100%; background: #2ed573; color: white; border: none; padding: 15px; border-radius: 10px; font-size: 1.1rem; font-weight: bold; cursor: pointer; margin-bottom: 10px; transition: background 0.3s; }
.btn-pagar:hover { background: #28b864; }
.btn-vaciar { width: 100%; background: transparent; color: #ff4757; border: 1px solid #ff4757; padding: 10px; border-radius: 10px; font-weight: bold; cursor: pointer; transition: all 0.3s; }
.btn-vaciar:hover { background: #ff4757; color: white; }

@media (max-width: 600px) { .busqueda-orden { flex-direction: column; } .selector-orden { width: 100%; } .grid-productos { grid-template-columns: 1fr; } }
</style>