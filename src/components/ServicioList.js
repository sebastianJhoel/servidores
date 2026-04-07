"use client"

import { useEffect, useState } from "react"

import { getToken, removeToken } from "../util/auth"

import { useNavigate } from "react-router-dom"

import { Wrench, PlusCircle, Trash2, Edit3, Search, DollarSign, FileText, Settings, X, Sparkles } from "lucide-react"

import toast from "react-hot-toast"

import { motion, AnimatePresence } from "framer-motion"

function ServicioList() {
  const [servicios, setServicios] = useState([])
  const [serviciosFiltrados, setServiciosFiltrados] = useState([])
  const [busqueda, setBusqueda] = useState("")
  const [error, setError] = useState(null)
  const [nombre, setNombre] = useState("")
  const [descripcion, setDescripcion] = useState("")
  const [precio, setPrecio] = useState("")
  const [editandoId, setEditandoId] = useState(null)
  const [servicioSeleccionado, setServicioSeleccionado] = useState(null)
  const [confirmandoEliminacion, setConfirmandoEliminacion] = useState(false)
  const [errorMensaje, setErrorMensaje] = useState("")
  const [mostrarError, setMostrarError] = useState(false)
  const [modalAgregarVisible, setModalAgregarVisible] = useState(false)

  const apiUrl = "http://localhost:8080/servicios"
  const token = getToken()
  const navigate = useNavigate()

  // Colores neon más transparentes para las tarjetas de servicios
  const coloresServicios = [
    "from-purple-400/30 to-violet-500/40",
    "from-blue-400/30 to-indigo-500/40",
    "from-emerald-400/30 to-teal-500/40",
    "from-pink-400/30 to-rose-500/40",
    "from-orange-400/30 to-amber-500/40",
    "from-cyan-400/30 to-sky-500/40",
    "from-red-400/30 to-pink-500/40",
    "from-green-400/30 to-emerald-500/40",
    "from-yellow-400/30 to-orange-500/40",
    "from-indigo-400/30 to-purple-500/40",
  ]

  // Colores para el borde neon
  const bordeNeonServicios = [
    "shadow-purple-400/50 border-purple-400/60",
    "shadow-blue-400/50 border-blue-400/60",
    "shadow-emerald-400/50 border-emerald-400/60",
    "shadow-pink-400/50 border-pink-400/60",
    "shadow-orange-400/50 border-orange-400/60",
    "shadow-cyan-400/50 border-cyan-400/60",
    "shadow-red-400/50 border-red-400/60",
    "shadow-green-400/50 border-green-400/60",
    "shadow-yellow-400/50 border-yellow-400/60",
    "shadow-indigo-400/50 border-indigo-400/60",
  ]

  const getColorServicio = (id) => {
    return coloresServicios[id % coloresServicios.length]
  }

  const getBordeNeonServicio = (id) => {
    return bordeNeonServicios[id % bordeNeonServicios.length]
  }

  useEffect(() => {
    if (!token) navigate("/")
    else fetchServicios()
  }, [])

  useEffect(() => {
    const filtro = servicios.filter(
      (s) =>
        s.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
        s.descripcion.toLowerCase().includes(busqueda.toLowerCase()),
    )
    setServiciosFiltrados(filtro)
  }, [busqueda, servicios])

  const verificarSesion = async (res) => {
    if (res.status === 403) {
      removeToken()
      alert("Tu sesión ha expirado. Inicia sesión nuevamente.")
      navigate("/")
      return null
    }
    return res
  }

  const fetchServicios = async () => {
    try {
      const res = await fetch(apiUrl, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })
      const verificado = await verificarSesion(res)
      if (!verificado) return
      const data = await res.json()
      setServicios(data)
    } catch (err) {
      console.error("Error al obtener servicios:", err)
      setError(err.message)
    }
  }

  const limpiarFormulario = () => {
    setNombre("")
    setDescripcion("")
    setPrecio("")
    setEditandoId(null)
    setServicioSeleccionado(null)
    setModalAgregarVisible(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (Number.parseFloat(precio) < 0) {
      setErrorMensaje("El precio no puede ser negativo.")
      setMostrarError(true)
      return
    }

    const servicio = { nombre, descripcion, precio: Number.parseFloat(precio) }
    const url = editandoId ? `${apiUrl}/${editandoId}` : apiUrl
    const method = editandoId ? "PUT" : "POST"

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(servicio),
      })
      const verificado = await verificarSesion(res)
      if (!verificado) return

      toast.success(editandoId ? "Servicio actualizado" : "Servicio agregado")
      limpiarFormulario()
      fetchServicios()
    } catch (err) {
      console.error("Error al guardar:", err)
      setError(err.message)
    }
  }

  const handleEditar = () => {
    if (!servicioSeleccionado) return toast.error("Selecciona un servicio")
    setNombre(servicioSeleccionado.nombre)
    setDescripcion(servicioSeleccionado.descripcion)
    setPrecio(servicioSeleccionado.precio)
    setEditandoId(servicioSeleccionado.id)
    setModalAgregarVisible(true)
  }

  const handleEliminar = () => {
    if (!servicioSeleccionado) return toast.error("Selecciona un servicio")
    setConfirmandoEliminacion(true)
  }

  const confirmarEliminar = async () => {
    try {
      const res = await fetch(`${apiUrl}/${servicioSeleccionado.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })
      const verificado = await verificarSesion(res)
      if (!verificado) return

      if (res.ok) {
        toast.success("Servicio eliminado")
        setServicios((prev) => prev.filter((s) => s.id !== servicioSeleccionado.id))
        setServicioSeleccionado(null)
        setConfirmandoEliminacion(false)
      } else {
        toast.error("Error al eliminar")
      }
    } catch (err) {
      console.error("Error al eliminar:", err)
      setError(err.message)
    }
  }

  const abrirModalAgregar = () => {
    setEditandoId(null)
    setNombre("")
    setDescripcion("")
    setPrecio("")
    setServicioSeleccionado(null)
    setModalAgregarVisible(true)
  }

  const cerrarModal = () => {
    setModalAgregarVisible(false)
    setEditandoId(null)
    setNombre("")
    setDescripcion("")
    setPrecio("")
    setServicioSeleccionado(null)
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* FONDO NEGRO CON PARTÍCULAS QUE CAEN */}
      <div className="absolute inset-0 bg-black">
        {/* Partículas que caen como lluvia */}
        <div className="absolute inset-0">
          {[...Array(25)].map((_, i) => (
            <motion.div
              key={i}
              animate={{
                y: [-20, window.innerHeight + 20],
                opacity: [0, 1, 1, 0],
              }}
              transition={{
                duration: 3 + Math.random() * 4,
                repeat: Number.POSITIVE_INFINITY,
                delay: Math.random() * 5,
                ease: "linear",
              }}
              className="absolute rounded-full"
              style={{
                left: `${Math.random() * 100}%`,
                width: `${2 + Math.random() * 3}px`,
                height: `${2 + Math.random() * 3}px`,
                backgroundColor:
                  i % 5 === 0
                    ? "#8b5cf6"
                    : i % 5 === 1
                      ? "#3b82f6"
                      : i % 5 === 2
                        ? "#10b981"
                        : i % 5 === 3
                          ? "#f59e0b"
                          : "#ec4899",
                boxShadow: `0 0 10px ${
                  i % 5 === 0
                    ? "#8b5cf6"
                    : i % 5 === 1
                      ? "#3b82f6"
                      : i % 5 === 2
                        ? "#10b981"
                        : i % 5 === 3
                          ? "#f59e0b"
                          : "#ec4899"
                }`,
              }}
            />
          ))}
        </div>

        {/* Partículas adicionales más lentas */}
        <div className="absolute inset-0">
          {[...Array(15)].map((_, i) => (
            <motion.div
              key={`slow-${i}`}
              animate={{
                y: [-30, window.innerHeight + 30],
                opacity: [0, 0.8, 0.8, 0],
              }}
              transition={{
                duration: 6 + Math.random() * 3,
                repeat: Number.POSITIVE_INFINITY,
                delay: Math.random() * 8,
                ease: "linear",
              }}
              className="absolute rounded-full"
              style={{
                left: `${Math.random() * 100}%`,
                width: `${1 + Math.random() * 2}px`,
                height: `${1 + Math.random() * 2}px`,
                backgroundColor: i % 3 === 0 ? "#a855f7" : i % 3 === 1 ? "#06b6d4" : "#22c55e",
                boxShadow: `0 0 8px ${i % 3 === 0 ? "#a855f7" : i % 3 === 1 ? "#06b6d4" : "#22c55e"}`,
              }}
            />
          ))}
        </div>

        {/* Gradiente sutil para profundidad */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/50 to-black/80" />
      </div>

      {/* Contenido Principal Centralizado */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen py-8 px-4">
        {/* Header Espectacular */}
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-center mb-8"
        >
          <motion.div
            animate={{
              scale: [1, 1.1, 1],
            }}
            transition={{
              scale: { duration: 3, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" },
            }}
            className="w-20 h-20 bg-gradient-to-r from-purple-500 via-indigo-500 to-violet-500 rounded-full flex items-center justify-center shadow-2xl mx-auto mb-6 relative"
          >
            <Wrench className="text-white w-12 h-12" />

            {/* Anillo exterior pulsante */}
            <motion.div
              animate={{
                scale: [1, 1.5, 1],
                opacity: [0.5, 0, 0.5],
              }}
              transition={{
                duration: 2,
                repeat: Number.POSITIVE_INFINITY,
                ease: "easeInOut",
              }}
              className="absolute inset-0 rounded-full border-4 border-purple-400"
            />
          </motion.div>

          <h1 className="text-5xl font-black bg-gradient-to-r from-purple-400 via-indigo-400 to-violet-400 bg-clip-text text-transparent drop-shadow-2xl">
            Gestión de Servicios
          </h1>

          <p className="text-xl text-slate-300 font-semibold mt-2 drop-shadow-lg">Sistema Avanzado de Administración</p>
        </motion.div>

        {/* BUSCADOR SÚPER GENIAL */}
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-8 w-full max-w-7xl"
        >
          <div className="flex gap-4 items-center">
            {/* Buscador con efectos espectaculares */}
            <div className="relative flex-1 group">
              {/* Efecto de brillo exterior */}
              <motion.div
                animate={{
                  boxShadow: [
                    "0 0 20px rgba(139, 92, 246, 0.3)",
                    "0 0 40px rgba(99, 102, 241, 0.4)",
                    "0 0 20px rgba(139, 92, 246, 0.3)",
                  ],
                }}
                transition={{
                  duration: 3,
                  repeat: Number.POSITIVE_INFINITY,
                  ease: "easeInOut",
                }}
                className="absolute inset-0 rounded-xl blur-sm"
              />

              {/* Icono */}
              <motion.div
                animate={{
                  scale: [1, 1.1, 1],
                }}
                transition={{
                  scale: { duration: 2, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" },
                }}
                className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10"
              >
                <Search className="text-slate-400 w-5 h-5 group-focus-within:text-purple-400 transition-colors" />
              </motion.div>

              <input
                type="text"
                placeholder=" Buscar servicio mágicamente..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="relative w-full pl-12 pr-4 py-4 text-base rounded-xl border-2 border-slate-600 bg-slate-800/90 backdrop-blur-xl text-white placeholder-slate-400 focus:border-purple-400 focus:outline-none focus:ring-4 focus:ring-purple-400/30 transition-all duration-500 shadow-2xl group-focus-within:shadow-purple-400/50"
              />

              {/* Efecto de ondas al escribir */}
              {busqueda && (
                <motion.div
                  initial={{ scale: 0, opacity: 1 }}
                  animate={{ scale: 1.5, opacity: 0 }}
                  transition={{ duration: 0.6, repeat: Number.POSITIVE_INFINITY }}
                  className="absolute inset-0 rounded-xl border-2 border-purple-400 pointer-events-none"
                />
              )}
            </div>

            {/* Botón Agregar Servicio SÚPER GENIAL */}
            <motion.button
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              whileHover={{
                scale: 1.1,
                boxShadow: "0 0 30px rgba(139, 92, 246, 0.8)",
              }}
              whileTap={{ scale: 0.9 }}
              onClick={abrirModalAgregar}
              className="relative flex items-center gap-3 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white px-6 py-4 rounded-xl font-bold text-base shadow-2xl transition-all duration-300 overflow-hidden"
            >
              {/* Efecto de brillo interno */}
              <motion.div
                animate={{
                  x: [-100, 200],
                }}
                transition={{
                  duration: 2,
                  repeat: Number.POSITIVE_INFINITY,
                  repeatDelay: 1,
                }}
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-12"
              />

              <PlusCircle className="w-5 h-5 relative z-10" />
              <span className="relative z-10"> Agregar</span>
            </motion.button>
          </div>
        </motion.div>

        {/* Lista de Servicios Optimizada */}
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="w-full max-w-[95vw]"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-6 justify-items-center">
            <AnimatePresence>
              {serviciosFiltrados.map((servicio, index) => (
                <motion.div
                  key={servicio.id}
                  initial={{ opacity: 0, y: 50, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -50, scale: 0.9 }}
                  transition={{ duration: 0.5, delay: index * 0.05 }}
                  whileHover={{
                    scale: 1.05,
                    rotateY: 5,
                    boxShadow: "0 25px 50px rgba(0,0,0,0.5)",
                  }}
                  onClick={() => setServicioSeleccionado(servicio)}
                  className={`relative group cursor-pointer rounded-2xl overflow-hidden shadow-2xl transition-all duration-500 border-2 backdrop-blur-xl w-full min-w-[260px] max-w-[300px] ${getBordeNeonServicio(servicio.id)} ${
                    servicioSeleccionado?.id === servicio.id ? "ring-4 ring-purple-400 ring-opacity-75 scale-105" : ""
                  }`}
                >
                  {/* Fondo con gradiente neon transparente */}
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${getColorServicio(servicio.id)} backdrop-blur-sm`}
                  />

                  {/* Efectos de brillo neon */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-white/10" />

                  {/* Contenido de la tarjeta */}
                  <div className="relative z-10 p-4 text-white">
                    {/* ID Badge CIRCULAR ESPECTACULAR */}
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.2 + index * 0.05, type: "spring", stiffness: 200 }}
                      className="absolute -top-3 -right-3 w-12 h-12 rounded-full flex items-center justify-center shadow-2xl"
                      style={{
                        background: `linear-gradient(135deg, #8b5cf6, #7c3aed, #6d28d9)`,
                        boxShadow: "0 0 20px rgba(139, 92, 246, 0.8), inset 0 0 20px rgba(255, 255, 255, 0.3)",
                      }}
                    >
                      <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-300 to-indigo-400 flex items-center justify-center text-black font-black text-sm border-2 border-white/50">
                        {servicio.id}
                      </div>
                    </motion.div>

                    {/* Nombre del Servicio */}
                    <div className="mb-4 mt-2">
                      <h3 className="text-lg font-bold text-white drop-shadow-lg text-center">{servicio.nombre}</h3>
                    </div>

                    {/* Información */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-white/80 flex-shrink-0" />
                        <span className="text-white/90 font-medium text-xs truncate">{servicio.descripcion}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-white/80 flex-shrink-0" />
                        <span className="text-white/90 font-medium text-sm truncate">Bs. {servicio.precio}</span>
                      </div>
                    </div>

                    {/* BOTONES DE ACCIÓN SÚPER GENIALES */}
                    <div className="absolute top-3 right-16 flex gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                      {/* Botón Editar */}
                      <motion.button
                        whileHover={{
                          scale: 1.3,
                          boxShadow: "0 0 20px rgba(234, 179, 8, 0.8)",
                        }}
                        whileTap={{ scale: 0.8 }}
                        onClick={(e) => {
                          e.stopPropagation()
                          setServicioSeleccionado(servicio)
                          handleEditar()
                        }}
                        className="relative w-10 h-10 rounded-full flex items-center justify-center shadow-xl transition-all duration-300 overflow-hidden"
                        style={{
                          background: "linear-gradient(135deg, #eab308, #facc15, #fde047)",
                        }}
                      >
                        <Edit3 className="w-5 h-5 text-black relative z-10" />
                      </motion.button>

                      {/* Botón Eliminar */}
                      <motion.button
                        whileHover={{
                          scale: 1.3,
                          boxShadow: "0 0 20px rgba(239, 68, 68, 0.8)",
                        }}
                        whileTap={{ scale: 0.8 }}
                        onClick={(e) => {
                          e.stopPropagation()
                          setServicioSeleccionado(servicio)
                          handleEliminar()
                        }}
                        className="relative w-10 h-10 rounded-full flex items-center justify-center shadow-xl transition-all duration-300 overflow-hidden"
                        style={{
                          background: "linear-gradient(135deg, #ef4444, #f87171, #fca5a5)",
                        }}
                      >
                        <Trash2 className="w-5 h-5 text-white relative z-10" />
                      </motion.button>
                    </div>

                    {/* Indicador de selección */}
                    {servicioSeleccionado?.id === servicio.id && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute bottom-3 right-3 w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center shadow-lg border-2 border-white"
                      >
                        <motion.div
                          animate={{ scale: [1, 1.5, 1] }}
                          transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY }}
                          className="w-3 h-3 bg-white rounded-full"
                        />
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Mensaje cuando no hay servicios */}
          {serviciosFiltrados.length === 0 && (
            <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} className="text-center py-16">
              <Wrench className="w-24 h-24 text-slate-400 mx-auto mb-6" />
              <h3 className="text-3xl font-bold text-slate-300 mb-4 drop-shadow-lg">
                {busqueda ? "🔍 No se encontraron servicios" : "🔧 No hay servicios registrados"}
              </h3>
              <p className="text-slate-400 drop-shadow-md text-lg">
                {busqueda ? "Intenta con otros términos de búsqueda" : "Usa el botón ' Agregar' para comenzar"}
              </p>
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* MODAL SÚPER TRANSPARENTE */}
      <AnimatePresence>
        {modalAgregarVisible && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0, y: 100, rotateX: -15 }}
              animate={{ scale: 1, opacity: 1, y: 0, rotateX: 0 }}
              exit={{ scale: 0.5, opacity: 0, y: 100, rotateX: -15 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="relative bg-black/20 backdrop-blur-3xl rounded-3xl p-8 shadow-2xl max-w-4xl w-full border border-white/10 max-h-[90vh] overflow-y-auto"
              style={{
                boxShadow: "0 0 50px rgba(139, 92, 246, 0.2), inset 0 0 50px rgba(99, 102, 241, 0.05)",
              }}
            >
              {/* Efectos de fondo del modal más transparentes */}
              <div className="absolute inset-0 rounded-3xl overflow-hidden">
                <motion.div
                  animate={{
                    backgroundPosition: ["0% 0%", "100% 100%"],
                  }}
                  transition={{
                    duration: 20,
                    repeat: Number.POSITIVE_INFINITY,
                    ease: "linear",
                  }}
                  className="absolute inset-0 opacity-10"
                  style={{
                    backgroundImage: `
                      radial-gradient(circle at 20% 20%, rgba(139, 92, 246, 0.2) 0%, transparent 50%),
                      radial-gradient(circle at 80% 80%, rgba(99, 102, 241, 0.2) 0%, transparent 50%)
                    `,
                    backgroundSize: "400% 400%",
                  }}
                />
              </div>

              {/* Header del Modal TRANSPARENTE */}
              <div className="relative z-10 flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-gradient-to-r from-purple-500/80 to-indigo-600/80 backdrop-blur-sm rounded-full flex items-center justify-center shadow-2xl border border-white/20">
                    <PlusCircle className="w-8 h-8 text-white" />
                  </div>

                  <div>
                    <h2 className="text-4xl font-black text-white/90 mb-2">
                      {editandoId ? " Editar Servicio" : " Agregar Nuevo Servicio"}
                    </h2>
                    <p className="text-white/70">Completa la información del servicio</p>
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={cerrarModal}
                  className="w-12 h-12 bg-red-500/20 hover:bg-red-500/30 backdrop-blur-sm rounded-full flex items-center justify-center transition-colors border border-red-500/30"
                >
                  <X className="w-6 h-6 text-red-400" />
                </motion.button>
              </div>

              {/* Formulario TRANSPARENTE */}
              <form onSubmit={handleSubmit} className="relative z-10 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Campo Nombre TRANSPARENTE */}
                  <motion.div
                    initial={{ x: -50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.1 }}
                    className="relative group"
                  >
                    <Settings className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/60 w-5 h-5 group-focus-within:text-purple-400 transition-colors z-10" />
                    <input
                      type="text"
                      placeholder="Nombre del servicio"
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      required
                      className="w-full pl-12 pr-4 py-4 rounded-xl border-2 border-white/20 bg-white/10 backdrop-blur-xl text-white placeholder-white/50 focus:border-purple-400/60 focus:outline-none focus:ring-4 focus:ring-purple-400/10 transition-all duration-300"
                    />
                  </motion.div>

                  {/* Campo Precio TRANSPARENTE */}
                  <motion.div
                    initial={{ x: 50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="relative group"
                  >
                    <DollarSign className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/60 w-5 h-5 group-focus-within:text-emerald-400 transition-colors z-10" />
                    <input
                      type="number"
                      placeholder="Precio del servicio"
                      value={precio}
                      onChange={(e) => setPrecio(e.target.value)}
                      required
                      className="w-full pl-12 pr-4 py-4 rounded-xl border-2 border-white/20 bg-white/10 backdrop-blur-xl text-white placeholder-white/50 focus:border-emerald-400/60 focus:outline-none focus:ring-4 focus:ring-emerald-400/10 transition-all duration-300"
                    />
                  </motion.div>
                </div>

                {/* Campo Descripción TRANSPARENTE - Ancho completo */}
                <motion.div
                  initial={{ y: 50, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="relative group"
                >
                  <FileText className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/60 w-5 h-5 group-focus-within:text-blue-400 transition-colors z-10" />
                  <input
                    type="text"
                    placeholder="Descripción del servicio"
                    value={descripcion}
                    onChange={(e) => setDescripcion(e.target.value)}
                    required
                    className="w-full pl-12 pr-4 py-4 rounded-xl border-2 border-white/20 bg-white/10 backdrop-blur-xl text-white placeholder-white/50 focus:border-blue-400/60 focus:outline-none focus:ring-4 focus:ring-blue-400/10 transition-all duration-300"
                  />
                </motion.div>

                {/* Botones del formulario TRANSPARENTES */}
                <motion.div
                  initial={{ y: 50, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="flex flex-wrap gap-4 justify-center pt-6"
                >
                  <motion.button
                    whileHover={{
                      scale: 1.05,
                      boxShadow: "0 20px 40px rgba(139, 92, 246, 0.3)",
                    }}
                    whileTap={{ scale: 0.95 }}
                    type="submit"
                    className="relative flex items-center gap-3 bg-gradient-to-r from-purple-500/80 to-indigo-600/80 hover:from-purple-400/80 hover:to-indigo-500/80 backdrop-blur-sm text-white px-8 py-4 rounded-xl font-bold text-lg shadow-xl transition-all duration-300 overflow-hidden border border-white/20"
                  >
                    <motion.div
                      animate={{ x: [-100, 200] }}
                      transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, repeatDelay: 1 }}
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12"
                    />
                    <Sparkles className="w-6 h-6 relative z-10" />
                    <span className="relative z-10">
                      {editandoId ? " Actualizar Servicio" : " Agregar Servicio"}
                    </span>
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    type="button"
                    onClick={cerrarModal}
                    className="px-8 py-4 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white rounded-xl font-bold text-lg shadow-xl transition-all duration-300 border border-white/20"
                  >
                     Cancelar
                  </motion.button>
                </motion.div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal de confirmación mejorado */}
      <AnimatePresence>
        {confirmandoEliminacion && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0, y: 50 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0, y: 50 }}
              className="bg-white rounded-3xl p-8 shadow-2xl max-w-md w-full border border-white/50"
            >
              <div className="text-center">
                <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Trash2 className="w-10 h-10 text-red-500" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800 mb-4">¿Eliminar Servicio?</h2>
                <p className="text-slate-600 mb-8">
                  Esta acción no se puede deshacer. El servicio será eliminado permanentemente.
                </p>
                <div className="flex gap-4">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setConfirmandoEliminacion(false)}
                    className="flex-1 px-6 py-3 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl font-bold transition-all duration-300"
                  >
                    Cancelar
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={confirmarEliminar}
                    className="flex-1 px-6 py-3 bg-red-500 hover:bg-red-400 text-white rounded-xl font-bold transition-all duration-300"
                  >
                    Eliminar
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal de error mejorado */}
      <AnimatePresence>
        {mostrarError && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0, y: 50 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0, y: 50 }}
              className="bg-white rounded-3xl p-8 shadow-2xl max-w-md w-full border border-white/50"
            >
              <div className="text-center">
                <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <X className="w-10 h-10 text-red-500" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800 mb-4">Error</h2>
                <p className="text-red-600 font-semibold mb-8">{errorMensaje}</p>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setMostrarError(false)}
                  className="px-8 py-3 bg-blue-500 text-white rounded-xl font-bold hover:bg-blue-400 transition-all duration-300"
                >
                  Entendido
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-4 right-4 bg-red-500 text-white p-4 rounded-xl shadow-lg z-50"
        >
          {error}
        </motion.div>
      )}
    </div>
  )
}

export default ServicioList
