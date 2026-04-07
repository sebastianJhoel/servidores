"use client"

import { useEffect, useState } from "react"
import { getToken, removeToken } from "../util/auth"
import { useNavigate } from "react-router-dom"
import {
  BedDouble,
  Trash2,
  Edit3,
  PlusCircle,
  Building2,
  Search,
  X,
  Sparkles,
  Hash,
  DollarSign,
  Users,
  Maximize,
  Bed,
  Bath,
  Monitor,
  WifiIcon,
} from "lucide-react"
import toast from "react-hot-toast"
import { motion, AnimatePresence } from "framer-motion"

function HabitacionList() {
  const [habitaciones, setHabitaciones] = useState([])
  const [habitacionesFiltradas, setHabitacionesFiltradas] = useState([])
  const [busqueda, setBusqueda] = useState("")
  const [error, setError] = useState(null)
  const [numeroHabitacion, setNumeroHabitacion] = useState("")
  const [tipo, setTipo] = useState("")
  const [precio, setPrecio] = useState("")
  const [capacidad, setCapacidad] = useState("")
  const [tamano, setTamano] = useState("")
  const [editandoId, setEditandoId] = useState(null)
  const [seleccionada, setSeleccionada] = useState(null)
  const [confirmandoEliminacion, setConfirmandoEliminacion] = useState(false)
  const [pisos, setPisos] = useState([])
  const [pisoId, setPisoId] = useState("")
  const [modalErrorNumeroVisible, setModalErrorNumeroVisible] = useState(false)
  const [errorMensajeNumero, setErrorMensajeNumero] = useState("")
  const [modalAgregarVisible, setModalAgregarVisible] = useState(false)

  const apiUrl = "http://localhost:8080/habitaciones"
  const token = getToken()
  const navigate = useNavigate()

  // Colores neon más transparentes para las tarjetas de habitaciones
  const coloresHabitaciones = [
    "from-indigo-400/30 to-purple-500/40",
    "from-blue-400/30 to-indigo-500/40",
    "from-purple-400/30 to-violet-500/40",
    "from-emerald-400/30 to-teal-500/40",
    "from-pink-400/30 to-rose-500/40",
    "from-orange-400/30 to-amber-500/40",
    "from-cyan-400/30 to-sky-500/40",
    "from-red-400/30 to-pink-500/40",
    "from-green-400/30 to-emerald-500/40",
    "from-yellow-400/30 to-orange-500/40",
  ]

  // Colores para el borde neon
  const bordeNeonHabitaciones = [
    "shadow-indigo-400/50 border-indigo-400/60",
    "shadow-blue-400/50 border-blue-400/60",
    "shadow-purple-400/50 border-purple-400/60",
    "shadow-emerald-400/50 border-emerald-400/60",
    "shadow-pink-400/50 border-pink-400/60",
    "shadow-orange-400/50 border-orange-400/60",
    "shadow-cyan-400/50 border-cyan-400/60",
    "shadow-red-400/50 border-red-400/60",
    "shadow-green-400/50 border-green-400/60",
    "shadow-yellow-400/50 border-yellow-400/60",
  ]

  const getColorHabitacion = (id) => {
    return coloresHabitaciones[id % coloresHabitaciones.length]
  }

  const getBordeNeonHabitacion = (id) => {
    return bordeNeonHabitaciones[id % bordeNeonHabitaciones.length]
  }

  const getTipoColor = (tipo) => {
    switch (tipo) {
      case "SENCILLA":
        return "text-blue-400"
      case "NORMAL":
        return "text-emerald-400"
      case "LUJOSA":
        return "text-purple-400"
      default:
        return "text-gray-400"
    }
  }

  useEffect(() => {
    if (!token) navigate("/")
    else {
      fetchHabitaciones()
      fetchPisos()
    }
  }, [])

  useEffect(() => {
    const filtro = habitaciones.filter((h) => h.numeroHabitacion.toString().includes(busqueda))
    setHabitacionesFiltradas(filtro)
  }, [busqueda, habitaciones])

  const fetchPisos = async () => {
    try {
      const res = await fetch("http://localhost:8080/pisos", {
        headers: { Authorization: `Bearer ${token}` },
      })
      const verificado = await verificarSesion(res)
      if (!verificado) return
      const data = await res.json()
      setPisos(data)
    } catch (err) {
      console.error("Error al traer pisos", err)
    }
  }

  const verificarSesion = async (response) => {
    if (response.status === 403) {
      removeToken()
      alert("Sesión expirada. Inicia sesión nuevamente.")
      navigate("/")
      return null
    }
    return response
  }

  const fetchHabitaciones = async () => {
    try {
      const res = await fetch(apiUrl, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })
      const verificado = await verificarSesion(res)
      if (!verificado) return
      const data = await verificado.json()
      setHabitaciones(data)
    } catch (err) {
      setError(err.message)
    }
  }

  const confirmarEliminar = async () => {
    try {
      const res = await fetch(`${apiUrl}/${seleccionada.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })
      const verificado = await verificarSesion(res)
      if (!verificado) return
      toast.success("Habitación eliminada")
      setSeleccionada(null)
      setConfirmandoEliminacion(false)
      fetchHabitaciones()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (Number.parseInt(numeroHabitacion) <= 0 || Number.parseFloat(precio) <= 0 || Number.parseInt(capacidad) <= 0) {
      setErrorMensajeNumero("Los valores deben ser positivos. No se permiten negativos o cero.")
      setModalErrorNumeroVisible(true)
      return
    }

    const habitacion = {
      numeroHabitacion: Number.parseInt(numeroHabitacion),
      tipoHabitacion: tipo,
      precio: Number.parseFloat(precio),
      capacidad: Number.parseInt(capacidad),
      tamaño: tamano,
      piso: { id: Number.parseInt(pisoId) },
    }

    const url = editandoId ? `${apiUrl}/${editandoId}` : apiUrl
    const method = editandoId ? "PUT" : "POST"

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(habitacion),
      })

      const verificado = await verificarSesion(res)
      if (!verificado) return

      if (res.status === 400) {
        const msg = await res.text()
        if (msg.includes("ya existe")) {
          setErrorMensajeNumero(msg)
          setModalErrorNumeroVisible(true)
          return
        }
        toast.error(msg || "Error")
        return
      }

      toast.success(editandoId ? "Habitación actualizada" : "Habitación agregada")
      limpiarFormulario()
      fetchHabitaciones()
    } catch (err) {
      setError(err.message)
    }
  }

  const limpiarFormulario = () => {
    setNumeroHabitacion("")
    setTipo("")
    setPrecio("")
    setCapacidad("")
    setTamano("")
    setPisoId("")
    setEditandoId(null)
    setSeleccionada(null)
    setModalAgregarVisible(false)
  }

  const handleEditar = () => {
    if (!seleccionada) return toast.error("Selecciona una habitación")
    setNumeroHabitacion(seleccionada.numeroHabitacion)
    setTipo(seleccionada.tipoHabitacion)
    setPrecio(seleccionada.precio)
    setCapacidad(seleccionada.capacidad)
    setTamano(seleccionada.tamaño)
    setPisoId(seleccionada.piso?.id || "")
    setEditandoId(seleccionada.id)
    setModalAgregarVisible(true)
  }

  const handleEliminar = () => {
    if (!seleccionada) return toast.error("Selecciona una habitación")
    setConfirmandoEliminacion(true)
  }

  const abrirModalAgregar = () => {
    limpiarFormulario()
    setModalAgregarVisible(true)
  }

  const cerrarModal = () => {
    setModalAgregarVisible(false)
    limpiarFormulario()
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
                    ? "#6366f1"
                    : i % 5 === 1
                      ? "#8b5cf6"
                      : i % 5 === 2
                        ? "#10b981"
                        : i % 5 === 3
                          ? "#f59e0b"
                          : "#ec4899",
                boxShadow: `0 0 10px ${
                  i % 5 === 0
                    ? "#6366f1"
                    : i % 5 === 1
                      ? "#8b5cf6"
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
                backgroundColor: i % 3 === 0 ? "#6366f1" : i % 3 === 1 ? "#a855f7" : "#22c55e",
                boxShadow: `0 0 8px ${i % 3 === 0 ? "#6366f1" : i % 3 === 1 ? "#a855f7" : "#22c55e"}`,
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
            className="w-20 h-20 bg-gradient-to-r from-indigo-500 via-purple-500 to-blue-500 rounded-full flex items-center justify-center shadow-2xl mx-auto mb-6 relative"
          >
            <BedDouble className="text-white w-12 h-12" />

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
              className="absolute inset-0 rounded-full border-4 border-indigo-400"
            />
          </motion.div>

          <h1 className="text-5xl font-black bg-gradient-to-r from-indigo-400 via-purple-400 to-blue-400 bg-clip-text text-transparent drop-shadow-2xl">
            Gestión de Habitaciones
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
                    "0 0 20px rgba(99, 102, 241, 0.3)",
                    "0 0 40px rgba(139, 92, 246, 0.4)",
                    "0 0 20px rgba(99, 102, 241, 0.3)",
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
                <Search className="text-slate-400 w-5 h-5 group-focus-within:text-indigo-400 transition-colors" />
              </motion.div>

              <input
                type="text"
                placeholder=" Buscar habitación por número..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="relative w-full pl-12 pr-4 py-4 text-base rounded-xl border-2 border-slate-600 bg-slate-800/90 backdrop-blur-xl text-white placeholder-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-400/30 transition-all duration-500 shadow-2xl group-focus-within:shadow-indigo-400/50"
              />

              {/* Efecto de ondas al escribir */}
              {busqueda && (
                <motion.div
                  initial={{ scale: 0, opacity: 1 }}
                  animate={{ scale: 1.5, opacity: 0 }}
                  transition={{ duration: 0.6, repeat: Number.POSITIVE_INFINITY }}
                  className="absolute inset-0 rounded-xl border-2 border-indigo-400 pointer-events-none"
                />
              )}
            </div>

            {/* Botón Agregar Habitación SÚPER GENIAL */}
            <motion.button
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              whileHover={{
                scale: 1.1,
                boxShadow: "0 0 30px rgba(99, 102, 241, 0.8)",
              }}
              whileTap={{ scale: 0.9 }}
              onClick={abrirModalAgregar}
              className="relative flex items-center gap-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white px-6 py-4 rounded-xl font-bold text-base shadow-2xl transition-all duration-300 overflow-hidden"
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

        {/* Lista de Habitaciones Optimizada */}
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="w-full max-w-6xl"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 justify-items-center">
            <AnimatePresence>
              {habitacionesFiltradas.map((habitacion, index) => (
                <motion.div
                  key={habitacion.id}
                  initial={{ opacity: 0, y: 50, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -50, scale: 0.9 }}
                  transition={{ duration: 0.5, delay: index * 0.05 }}
                  whileHover={{
                    scale: 1.05,
                    rotateY: 5,
                    boxShadow: "0 25px 50px rgba(0,0,0,0.5)",
                  }}
                  onClick={() => setSeleccionada(habitacion)}
                  className={`relative group cursor-pointer rounded-2xl overflow-hidden shadow-2xl transition-all duration-500 border-2 backdrop-blur-xl w-full min-w-[280px] max-w-[320px] ${getBordeNeonHabitacion(habitacion.id)} ${
                    seleccionada?.id === habitacion.id ? "ring-4 ring-indigo-400 ring-opacity-75 scale-105" : ""
                  }`}
                >
                  {/* Fondo con gradiente neon transparente */}
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${getColorHabitacion(habitacion.id)} backdrop-blur-sm`}
                  />

                  {/* Efectos de brillo neon */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-white/10" />

                  {/* Contenido de la tarjeta */}
                  <div className="relative z-10 p-4 text-white flex">
                    {/* Contenido principal (lado izquierdo) */}
                    <div className="flex-1 pr-4">
                      {/* ID Badge CIRCULAR ESPECTACULAR */}
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.2 + index * 0.05, type: "spring", stiffness: 200 }}
                        className="absolute -top-3 -right-3 w-12 h-12 rounded-full flex items-center justify-center shadow-2xl"
                        style={{
                          background: `linear-gradient(135deg, #6366f1, #4f46e5, #4338ca)`,
                          boxShadow: "0 0 20px rgba(99, 102, 241, 0.8), inset 0 0 20px rgba(255, 255, 255, 0.3)",
                        }}
                      >
                        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-indigo-300 to-purple-400 flex items-center justify-center text-black font-black text-sm border-2 border-white/50">
                          {habitacion.id}
                        </div>
                      </motion.div>

                      {/* Número de Habitación */}
                      <div className="mb-4 mt-2">
                        <h3 className="text-lg font-bold text-white drop-shadow-lg text-center">
                          Habitación #{habitacion.numeroHabitacion}
                        </h3>
                      </div>

                      {/* Información */}
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <BedDouble className="w-4 h-4 text-white/80 flex-shrink-0" />
                          <span className={`font-medium text-sm truncate ${getTipoColor(habitacion.tipoHabitacion)}`}>
                            {habitacion.tipoHabitacion}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <DollarSign className="w-4 h-4 text-white/80 flex-shrink-0" />
                          <span className="text-green-400 font-medium text-sm truncate">Bs. {habitacion.precio}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-white/80 flex-shrink-0" />
                          <span className="text-white/90 font-medium text-sm truncate">
                            {habitacion.capacidad} persona{habitacion.capacidad !== 1 ? "s" : ""}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Maximize className="w-4 h-4 text-white/80 flex-shrink-0" />
                          <span className="text-white/90 font-medium text-sm truncate">{habitacion.tamaño}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-white/80 flex-shrink-0" />
                          <span className="text-white/90 font-medium text-sm truncate">
                            Piso {habitacion.piso?.numero ?? "No asignado"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Panel de Amenidades (lado derecho) */}
                    {(habitacion.tieneCama ||
                      habitacion.tieneTelevision ||
                      habitacion.tieneBañoPrivado ||
                      habitacion.tieneWifi) && (
                      <div className="w-20 flex flex-col items-center justify-center space-y-4 border-l border-white/20 pl-3">
                        <div className="text-xs text-white/70 font-semibold mb-1">Amenidades</div>

                        {habitacion.tieneCama && (
                          <motion.div
                            whileHover={{ scale: 1.2 }}
                            className="flex flex-col items-center gap-1 group/amenity"
                          >
                            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500/30 to-indigo-600/40 backdrop-blur-sm border border-blue-400/50 flex items-center justify-center shadow-lg">
                              <Bed className="w-5 h-5 text-blue-300" />
                            </div>
                            <span className="text-xs text-blue-300 font-medium opacity-0 group-hover/amenity:opacity-100 transition-opacity">
                              Cama
                            </span>
                          </motion.div>
                        )}

                        {habitacion.tieneWifi && (
                          <motion.div
                            whileHover={{ scale: 1.2 }}
                            className="flex flex-col items-center gap-1 group/amenity"
                          >
                            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-emerald-500/30 to-teal-600/40 backdrop-blur-sm border border-emerald-400/50 flex items-center justify-center shadow-lg">
                              <WifiIcon className="w-5 h-5 text-emerald-300" />
                            </div>
                            <span className="text-xs text-emerald-300 font-medium opacity-0 group-hover/amenity:opacity-100 transition-opacity">
                              WiFi
                            </span>
                          </motion.div>
                        )}

                        {habitacion.tieneTelevision && (
                          <motion.div
                            whileHover={{ scale: 1.2 }}
                            className="flex flex-col items-center gap-1 group/amenity"
                          >
                            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-500/30 to-violet-600/40 backdrop-blur-sm border border-purple-400/50 flex items-center justify-center shadow-lg">
                              <Monitor className="w-5 h-5 text-purple-300" />
                            </div>
                            <span className="text-xs text-purple-300 font-medium opacity-0 group-hover/amenity:opacity-100 transition-opacity">
                              TV
                            </span>
                          </motion.div>
                        )}

                        {habitacion.tieneBañoPrivado && (
                          <motion.div
                            whileHover={{ scale: 1.2 }}
                            className="flex flex-col items-center gap-1 group/amenity"
                          >
                            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-cyan-500/30 to-sky-600/40 backdrop-blur-sm border border-cyan-400/50 flex items-center justify-center shadow-lg">
                              <Bath className="w-5 h-5 text-cyan-300" />
                            </div>
                            <span className="text-xs text-cyan-300 font-medium opacity-0 group-hover/amenity:opacity-100 transition-opacity">
                              Baño
                            </span>
                          </motion.div>
                        )}
                      </div>
                    )}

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
                          setSeleccionada(habitacion)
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
                          setSeleccionada(habitacion)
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
                    {seleccionada?.id === habitacion.id && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute bottom-3 right-3 w-6 h-6 bg-indigo-500 rounded-full flex items-center justify-center shadow-lg border-2 border-white"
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

          {/* Mensaje cuando no hay habitaciones */}
          {habitacionesFiltradas.length === 0 && (
            <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} className="text-center py-16">
              <BedDouble className="w-24 h-24 text-slate-400 mx-auto mb-6" />
              <h3 className="text-3xl font-bold text-slate-300 mb-4 drop-shadow-lg">
                {busqueda ? "🔍 No se encontraron habitaciones" : " No hay habitaciones registradas"}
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
              className="relative bg-black/20 backdrop-blur-3xl rounded-3xl p-8 shadow-2xl max-w-6xl w-full border border-white/10 max-h-[90vh] overflow-y-auto"
              style={{
                boxShadow: "0 0 50px rgba(99, 102, 241, 0.2), inset 0 0 50px rgba(139, 92, 246, 0.05)",
              }}
            >
              {/* Header del Modal TRANSPARENTE */}
              <div className="relative z-10 flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-gradient-to-r from-indigo-500/80 to-purple-600/80 backdrop-blur-sm rounded-full flex items-center justify-center shadow-2xl border border-white/20">
                    <PlusCircle className="w-8 h-8 text-white" />
                  </div>

                  <div>
                    <h2 className="text-4xl font-black text-white/90 mb-2">
                      {editandoId ? " Editar Habitación" : " Agregar Nueva Habitación"}
                    </h2>
                    <p className="text-white/70">Completa la información de la habitación</p>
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
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Campo Número de Habitación */}
                  <motion.div
                    initial={{ x: -50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.1 }}
                    className="relative group"
                  >
                    <Hash className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/60 w-5 h-5 group-focus-within:text-indigo-400 transition-colors z-10" />
                    <input
                      type="number"
                      placeholder="N° habitación"
                      value={numeroHabitacion}
                      onChange={(e) => setNumeroHabitacion(e.target.value)}
                      required
                      className="w-full pl-12 pr-4 py-4 rounded-xl border-2 border-white/20 bg-white/10 backdrop-blur-xl text-white placeholder-white/50 focus:border-indigo-400/60 focus:outline-none focus:ring-4 focus:ring-indigo-400/10 transition-all duration-300"
                    />
                  </motion.div>

                  {/* Campo Tipo */}
                  <motion.div
                    initial={{ x: 0, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="relative group"
                  >
                    <BedDouble className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/60 w-5 h-5 group-focus-within:text-purple-400 transition-colors z-10" />
                    <select
                      value={tipo}
                      onChange={(e) => setTipo(e.target.value)}
                      required
                      className="w-full pl-12 pr-4 py-4 rounded-xl border-2 border-white/20 bg-white/10 backdrop-blur-xl text-white focus:border-purple-400/60 focus:outline-none focus:ring-4 focus:ring-purple-400/10 transition-all duration-300"
                    >
                      <option value="" className="bg-slate-800">
                        Tipo de habitación
                      </option>
                      <option value="SENCILLA" className="bg-slate-800">
                        SENCILLA
                      </option>
                      <option value="NORMAL" className="bg-slate-800">
                        NORMAL
                      </option>
                      <option value="LUJOSA" className="bg-slate-800">
                        LUJOSA
                      </option>
                    </select>
                  </motion.div>

                  {/* Campo Precio */}
                  <motion.div
                    initial={{ x: 50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="relative group"
                  >
                    <DollarSign className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/60 w-5 h-5 group-focus-within:text-emerald-400 transition-colors z-10" />
                    <input
                      type="number"
                      placeholder="Precio"
                      value={precio}
                      onChange={(e) => setPrecio(e.target.value)}
                      required
                      className="w-full pl-12 pr-4 py-4 rounded-xl border-2 border-white/20 bg-white/10 backdrop-blur-xl text-white placeholder-white/50 focus:border-emerald-400/60 focus:outline-none focus:ring-4 focus:ring-emerald-400/10 transition-all duration-300"
                    />
                  </motion.div>

                  {/* Campo Capacidad */}
                  <motion.div
                    initial={{ x: -50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="relative group"
                  >
                    <Users className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/60 w-5 h-5 group-focus-within:text-blue-400 transition-colors z-10" />
                    <input
                      type="number"
                      placeholder="Capacidad"
                      value={capacidad}
                      onChange={(e) => setCapacidad(e.target.value)}
                      required
                      className="w-full pl-12 pr-4 py-4 rounded-xl border-2 border-white/20 bg-white/10 backdrop-blur-xl text-white placeholder-white/50 focus:border-blue-400/60 focus:outline-none focus:ring-4 focus:ring-blue-400/10 transition-all duration-300"
                    />
                  </motion.div>

                  {/* Campo Tamaño */}
                  <motion.div
                    initial={{ x: 0, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="relative group"
                  >
                    <Maximize className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/60 w-5 h-5 group-focus-within:text-orange-400 transition-colors z-10" />
                    <input
                      type="text"
                      placeholder="Tamaño"
                      value={tamano}
                      onChange={(e) => setTamano(e.target.value)}
                      required
                      className="w-full pl-12 pr-4 py-4 rounded-xl border-2 border-white/20 bg-white/10 backdrop-blur-xl text-white placeholder-white/50 focus:border-orange-400/60 focus:outline-none focus:ring-4 focus:ring-orange-400/10 transition-all duration-300"
                    />
                  </motion.div>

                  {/* Campo Piso */}
                  <motion.div
                    initial={{ x: 50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    className="relative group"
                  >
                    <Building2 className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/60 w-5 h-5 group-focus-within:text-pink-400 transition-colors z-10" />
                    <select
                      value={pisoId}
                      onChange={(e) => setPisoId(e.target.value)}
                      required
                      className="w-full pl-12 pr-4 py-4 rounded-xl border-2 border-white/20 bg-white/10 backdrop-blur-xl text-white focus:border-pink-400/60 focus:outline-none focus:ring-4 focus:ring-pink-400/10 transition-all duration-300"
                    >
                      <option value="" className="bg-slate-800">
                        Seleccionar piso
                      </option>
                      {pisos.map((p) => (
                        <option key={p.id} value={p.id} className="bg-slate-800">
                          Piso #{p.numero}
                        </option>
                      ))}
                    </select>
                  </motion.div>
                </div>

                {/* Botones del formulario TRANSPARENTES */}
                <motion.div
                  initial={{ y: 50, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.7 }}
                  className="flex flex-wrap gap-4 justify-center pt-6"
                >
                  <motion.button
                    whileHover={{
                      scale: 1.05,
                      boxShadow: "0 20px 40px rgba(99, 102, 241, 0.3)",
                    }}
                    whileTap={{ scale: 0.95 }}
                    type="submit"
                    className="relative flex items-center gap-3 bg-gradient-to-r from-indigo-500/80 to-purple-600/80 hover:from-indigo-400/80 hover:to-purple-500/80 backdrop-blur-sm text-white px-8 py-4 rounded-xl font-bold text-lg shadow-xl transition-all duration-300 overflow-hidden border border-white/20"
                  >
                    <motion.div
                      animate={{ x: [-100, 200] }}
                      transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, repeatDelay: 1 }}
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12"
                    />
                    <Sparkles className="w-6 h-6 relative z-10" />
                    <span className="relative z-10">
                      {editandoId ? "Actualizar Habitación" : " Agregar Habitación"}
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

      {/* Modal de confirmación de eliminación */}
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
                <h2 className="text-2xl font-bold text-slate-800 mb-4">¿Eliminar Habitación?</h2>
                <p className="text-slate-600 mb-8">
                  Esta acción no se puede deshacer. La habitación será eliminada permanentemente.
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

      {/* Modal de error */}
      <AnimatePresence>
        {modalErrorNumeroVisible && (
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
                  <BedDouble className="w-10 h-10 text-red-500" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800 mb-4">Error de Validación</h2>
                <p className="text-red-600 font-semibold mb-8">{errorMensajeNumero}</p>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setModalErrorNumeroVisible(false)
                    setErrorMensajeNumero("")
                    limpiarFormulario()
                  }}
                  className="px-8 py-3 bg-indigo-500 text-white rounded-xl font-bold hover:bg-indigo-400 transition-all duration-300"
                >
                  OK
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

export default HabitacionList
