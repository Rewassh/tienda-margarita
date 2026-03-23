import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'

export const useTiendaStore = defineStore('tienda', () => {
  // 1. ESTADO
  const productos = ref([
    { id: 1, nombre: 'Cerveza Artesanal IPA', precio: 8500, categoria: 'alcohol', imagen: 'https://images.unsplash.com/photo-1532634922-8fe0b757fb13?q=80&w=400&auto=format&fit=crop' },
    { id: 2, nombre: 'Tequila Don Julio', precio: 120000, categoria: 'alcohol', imagen: 'https://images.unsplash.com/photo-1516535794938-6063878f08cc?q=80&w=400&auto=format&fit=crop' },
    { id: 3, nombre: 'Set de Globos Dorados', precio: 15000, categoria: 'confiteria', imagen: 'https://plus.unsplash.com/premium_photo-1675884023667-9a1903611653?q=80&w=765&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
    { id: 4, nombre: 'Caja de Regalo Sorpresa', precio: 25000, categoria: 'confiteria', imagen: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=400&auto=format&fit=crop' },
    { id: 5, nombre: 'Postre de Tres Leches', precio: 12000, categoria: 'panaderia', imagen: 'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?q=80&w=400&auto=format&fit=crop' },
    { id: 6, nombre: 'Croissant de Almendras', precio: 6000, categoria: 'panaderia', imagen: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=400&auto=format&fit=crop' }
  ])
  
  // INICIALIZAR DESDE LOCALSTORAGE
  const favoritosGuardados = localStorage.getItem('tienda_favoritos')
  const favoritos = ref(favoritosGuardados ? JSON.parse(favoritosGuardados) : [])
  
  // --- NUEVO: ESTADO DEL CARRITO ---
  const carritoGuardado = localStorage.getItem('tienda_carrito')
  const carrito = ref(carritoGuardado ? JSON.parse(carritoGuardado) : [])
  
  const busqueda = ref('')
  const categoriaFiltro = ref('todas')
  const orden = ref('defecto')

  // 2. GETTERS
  const productosFiltrados = computed(() => {
    let resultado = [...productos.value]
    if (categoriaFiltro.value !== 'todas') resultado = resultado.filter(p => p.categoria === categoriaFiltro.value)
    if (busqueda.value) resultado = resultado.filter(p => p.nombre.toLowerCase().includes(busqueda.value.toLowerCase()))
    if (orden.value === 'menor') resultado.sort((a, b) => a.precio - b.precio)
    else if (orden.value === 'mayor') resultado.sort((a, b) => b.precio - a.precio)
    return resultado
  })

  // --- NUEVO: GETTERS DEL CARRITO ---
  const totalCarrito = computed(() => {
    return carrito.value.reduce((total, item) => total + (item.precio * item.cantidad), 0)
  })

  const cantidadItemsCarrito = computed(() => {
    return carrito.value.reduce((total, item) => total + item.cantidad, 0)
  })

  // 3. ACCIONES
  const alternarFavorito = (producto) => {
    const index = favoritos.value.findIndex(f => f.id === producto.id)
    if (index === -1) favoritos.value.push(producto)
    else favoritos.value.splice(index, 1)
  }

  // --- NUEVO: LÓGICA DEL CARRITO ---
  const agregarAlCarrito = (producto) => {
    const itemExistente = carrito.value.find(item => item.id === producto.id)
    if (itemExistente) {
      itemExistente.cantidad++ // Si ya existe, suma 1
    } else {
      carrito.value.push({ ...producto, cantidad: 1 }) // Si no existe, lo agrega con cantidad 1
    }
  }

  const cambiarCantidad = (id, cantidad) => {
    const item = carrito.value.find(item => item.id === id)
    if (item) {
      item.cantidad += cantidad
      if (item.cantidad <= 0) eliminarDelCarrito(id) // Si llega a 0, lo borra
    }
  }

  const eliminarDelCarrito = (id) => {
    carrito.value = carrito.value.filter(item => item.id !== id)
  }

  const vaciarCarrito = () => {
    carrito.value = []
  }

  // GUARDADO AUTOMÁTICO EN LOCALSTORAGE
  watch(favoritos, (nuevos) => localStorage.setItem('tienda_favoritos', JSON.stringify(nuevos)), { deep: true })
  watch(carrito, (nuevos) => localStorage.setItem('tienda_carrito', JSON.stringify(nuevos)), { deep: true })

  return { 
    productos, favoritos, carrito, busqueda, categoriaFiltro, orden, productosFiltrados, 
    totalCarrito, cantidadItemsCarrito, // Exportamos lo del carrito
    alternarFavorito, agregarAlCarrito, cambiarCantidad, eliminarDelCarrito, vaciarCarrito 
  }
})