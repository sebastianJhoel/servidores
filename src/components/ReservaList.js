"use client"

import { useEffect, useState } from "react"

import {
  CalendarCheck2,
  Users,
  Search,
  Edit3,
  Trash2,
  PlusCircle,
  BedDouble,
  CheckCircle,
  X,
  Sparkles,
  Calendar,
  MapPin,
  Settings,
} from "lucide-react"

import { getToken, removeToken } from "../util/auth"

import { useNavigate } from "react-router-dom"

import toast from "react-hot-toast"

import { motion, AnimatePresence } from "framer-motion"

function ReservaList() {
  const [reservas, setReservas] = useState([])
  const [clientes, setClientes] = useState([])
  const [habitaciones, setHabitaciones] = useState([])
  const [servicios, setServicios] = useState([])
  const [reservaSeleccionada, setReservaSeleccionada] = useState(null)
  const [editandoId, setEditandoId] = useState(null)
  const [confirmandoEliminacion, setConfirmandoEliminacion] = useState(false)
  const [confirmandoFinalizacion, setConfirmandoFinalizacion] = useState(false)
  const [fechaInicio, setFechaInicio] = useState("")
  const [fechaSalida, setFechaSalida] = useState("")
  const [clienteIds, setClienteIds] = useState([])
  const [habitacionId, setHabitacionId] = useState("")
  const [servicioIds, setServicioIds] = useState([])
  const [estadoReserva, setEstadoReserva] = useState("CONFIRMADA")
  const [busqueda, setBusqueda] = useState("")
  const [errorHabitacionOcupada, setErrorHabitacionOcupada] = useState(false)
  const [modalAgregarVisible, setModalAgregarVisible] = useState(false)
  const [errorMensaje, setErrorMensaje] = useState("")
  const [mostrarError, setMostrarError] = useState(false)

  const token = getToken()
  const navigate = useNavigate()
  const apiUrl = "http://localhost:8080/api/reservas"

  // Colores neon más transparentes para las tarjetas de reservas
  const coloresReservas = [
    "from-blue-400/30 to-indigo-500/40",
    "from-purple-400/30 to-violet-500/40",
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
  const bordeNeonReservas = [
    "shadow-blue-400/50 border-blue-400/60",
    "shadow-purple-400/50 border-purple-400/60",
    "shadow-emerald-400/50 border-emerald-400/60",
    "shadow-pink-400/50 border-pink-400/60",
    "shadow-orange-400/50 border-orange-400/60",
    "shadow-cyan-400/50 border-cyan-400/60",
    "shadow-red-400/50 border-red-400/60",
    "shadow-green-400/50 border-green-400/60",
    "shadow-yellow-400/50 border-yellow-400/60",
    "shadow-indigo-400/50 border-indigo-400/60",
  ]

  const getColorReserva = (id) => {
    return coloresReservas[id % coloresReservas.length]
  }

  const getBordeNeonReserva = (id) => {
    return bordeNeonReservas[id % bordeNeonReservas.length]
  }

  const getEstadoColor = (estado) => {
    switch (estado) {
      case "CONFIRMADA":
        return "text-green-400"
      case "CANCELADO":
        return "text-red-400"
      case "FINALIZADO":
        return "text-blue-400"
      default:
        return "text-gray-400"
    }
  }

  useEffect(() => {
    if (!token) navigate("/")
    else {
      fetchReservas()
      fetchClientes()
      fetchHabitaciones()
      fetchServicios()
    }
  }, [])

  const verificarSesion = async (res) => {
    if (res.status === 403) {
      removeToken()
      alert("Sesión expirada. Inicia sesión nuevamente.")
      navigate("/")
      return null
    }
    return res
  }

  const fetchReservas = async () => {
    try {
      const res = await fetch(apiUrl, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const verificado = await verificarSesion(res)
      if (!verificado) return
      const data = await res.json()
      setReservas(data)
    } catch (err) {
      console.error(err)
    }
  }

  const fetchClientes = async () => {
    const res = await fetch("http://localhost:8080/clientes", {
      headers: { Authorization: `Bearer ${token}` },
    })
    const data = await res.json()
    setClientes(data)
  }

  const fetchHabitaciones = async () => {
    const res = await fetch("http://localhost:8080/habitaciones", {
      headers: { Authorization: `Bearer ${token}` },
    })
    const data = await res.json()
    setHabitaciones(data)
  }

  const fetchServicios = async () => {
    const res = await fetch("http://localhost:8080/servicios", {
      headers: { Authorization: `Bearer ${token}` },
    })
    const data = await res.json()
    setServicios(data)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const reserva = {
      fechaInicio,
      fechaSalida,
      clientes: clienteIds.map((id) => ({ id })),
      habitacion: { id: habitacionId },
      servicios: servicioIds.map((id) => ({ id })),
      estadoReserva,
    }

    // Si estamos editando, agregar el ID
    if (editandoId) {
      reserva.id = editandoId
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
        body: JSON.stringify(reserva),
      })

      const verificado = await verificarSesion(res)
      if (!verificado) return

      if (res.ok) {
        toast.success(editandoId ? "Reserva actualizada" : "Reserva creada")
        limpiar()
        fetchReservas()
      } else if (res.status === 409) {
        setErrorHabitacionOcupada(true)
      } else {
        const errorText = await res.text()
        setErrorMensaje(errorText || "Error al guardar la reserva")
        setMostrarError(true)
      }
    } catch (err) {
      console.error("Error:", err)
      setErrorMensaje("Error de conexión")
      setMostrarError(true)
    }
  }

  const handleEditar = () => {
    if (!reservaSeleccionada) return toast.error("Selecciona una reserva")

    const r = reservaSeleccionada
    setEditandoId(r.id)
    setFechaInicio(r.fechaInicio)
    setFechaSalida(r.fechaSalida)
    setClienteIds(r.clientes.map((c) => c.id))
    setHabitacionId(r.habitacion?.id || "")
    setServicioIds(r.servicios.map((s) => s.id))
    setEstadoReserva(r.estadoReserva)
    setModalAgregarVisible(true)
  }

  const handleEliminar = () => {
    if (!reservaSeleccionada) return toast.error("Selecciona una reserva")
    setConfirmandoEliminacion(true)
  }

  const handleFinalizar = () => {
    if (!reservaSeleccionada) return toast.error("Selecciona una reserva")
    if (reservaSeleccionada.estadoReserva !== "CONFIRMADA") {
      return toast.error("Solo se pueden finalizar reservas confirmadas")
    }
    setConfirmandoFinalizacion(true)
  }

  const confirmarEliminar = async () => {
    try {
      const res = await fetch(`${apiUrl}/${reservaSeleccionada.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })

      const verificado = await verificarSesion(res)
      if (!verificado) return

      if (res.ok) {
        toast.success("Reserva eliminada")
        setReservaSeleccionada(null)
        setConfirmandoEliminacion(false)
        fetchReservas()
      } else {
        toast.error("Error al eliminar")
      }
    } catch (err) {
      console.error("Error:", err)
      toast.error("Error de conexión")
    }
  }

  const confirmarFinalizar = async () => {
    try {
      const res = await fetch(`${apiUrl}/${reservaSeleccionada.id}/finalizar`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      })

      const verificado = await verificarSesion(res)
      if (!verificado) return

      if (res.ok) {
        toast.success("Reserva finalizada correctamente")
        setReservaSeleccionada(null)
        setConfirmandoFinalizacion(false)
        fetchReservas()
      } else {
        const errorText = await res.text()
        toast.error(errorText || "Error al finalizar")
      }
    } catch (err) {
      console.error("Error:", err)
      toast.error("Error de conexión")
    }
  }

  const limpiar = () => {
    setEditandoId(null)
    setFechaInicio("")
    setFechaSalida("")
    setClienteIds([])
    setHabitacionId("")
    setServicioIds([])
    setEstadoReserva("CONFIRMADA")
    setReservaSeleccionada(null)
    setModalAgregarVisible(false)
  }

  const abrirModalAgregar = () => {
    limpiar()
    setModalAgregarVisible(true)
  }

  const cerrarModal = () => {
    setModalAgregarVisible(false)
    limpiar()
  }

  const reservasFiltradas = reservas.filter((r) => r.habitacion?.numeroHabitacion?.toString().includes(busqueda))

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
                    ? "#3b82f6"
                    : i % 5 === 1
                      ? "#6366f1"
                      : i % 5 === 2
                        ? "#10b981"
                        : i % 5 === 3
                          ? "#f59e0b"
                          : "#ec4899",
                boxShadow: `0 0 10px ${
                  i % 5 === 0
                    ? "#3b82f6"
                    : i % 5 === 1
                      ? "#6366f1"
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
                backgroundColor: i % 3 === 0 ? "#06b6d4" : i % 3 === 1 ? "#6366f1" : "#22c55e",
                boxShadow: `0 0 8px ${i % 3 === 0 ? "#06b6d4" : i % 3 === 1 ? "#6366f1" : "#22c55e"}`,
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
            className="w-20 h-20 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 rounded-full flex items-center justify-center shadow-2xl mx-auto mb-6 relative"
          >
            <CalendarCheck2 className="text-white w-12 h-12" />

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
              className="absolute inset-0 rounded-full border-4 border-blue-400"
            />
          </motion.div>

          <h1 className="text-5xl font-black bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent drop-shadow-2xl">
            Gestión de Reservas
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
                    "0 0 20px rgba(59, 130, 246, 0.3)",
                    "0 0 40px rgba(99, 102, 241, 0.4)",
                    "0 0 20px rgba(59, 130, 246, 0.3)",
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
                <Search className="text-slate-400 w-5 h-5 group-focus-within:text-blue-400 transition-colors" />
              </motion.div>

              <input
                type="text"
                placeholder=" Buscar por número de habitación..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="relative w-full pl-12 pr-4 py-4 text-base rounded-xl border-2 border-slate-600 bg-slate-800/90 backdrop-blur-xl text-white placeholder-slate-400 focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-400/30 transition-all duration-500 shadow-2xl group-focus-within:shadow-blue-400/50"
              />

              {/* Efecto de ondas al escribir */}
              {busqueda && (
                <motion.div
                  initial={{ scale: 0, opacity: 1 }}
                  animate={{ scale: 1.5, opacity: 0 }}
                  transition={{ duration: 0.6, repeat: Number.POSITIVE_INFINITY }}
                  className="absolute inset-0 rounded-xl border-2 border-blue-400 pointer-events-none"
                />
              )}
            </div>

            {/* Botón Agregar Reserva SÚPER GENIAL */}
            <motion.button
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              whileHover={{
                scale: 1.1,
                boxShadow: "0 0 30px rgba(59, 130, 246, 0.8)",
              }}
              whileTap={{ scale: 0.9 }}
              onClick={abrirModalAgregar}
              className="relative flex items-center gap-3 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white px-6 py-4 rounded-xl font-bold text-base shadow-2xl transition-all duration-300 overflow-hidden"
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

        {/* Lista de Reservas Optimizada */}
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="w-full max-w-[95vw]"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-6 justify-items-center">
            <AnimatePresence>
              {reservasFiltradas.map((reserva, index) => (
                <motion.div
                  key={reserva.id}
                  initial={{ opacity: 0, y: 50, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -50, scale: 0.9 }}
                  transition={{ duration: 0.5, delay: index * 0.05 }}
                  whileHover={{
                    scale: 1.05,
                    rotateY: 5,
                    boxShadow: "0 25px 50px rgba(0,0,0,0.5)",
                  }}
                  onClick={() => setReservaSeleccionada(reserva)}
                  className={`relative group cursor-pointer rounded-2xl overflow-hidden shadow-2xl transition-all duration-500 border-2 backdrop-blur-xl w-full min-w-[260px] max-w-[300px] ${getBordeNeonReserva(reserva.id)} ${
                    reservaSeleccionada?.id === reserva.id ? "ring-4 ring-blue-400 ring-opacity-75 scale-105" : ""
                  }`}
                >
                  {/* Fondo con gradiente neon transparente */}
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${getColorReserva(reserva.id)} backdrop-blur-sm`}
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
                        background: `linear-gradient(135deg, #3b82f6, #1d4ed8, #1e40af)`,
                        boxShadow: "0 0 20px rgba(59, 130, 246, 0.8), inset 0 0 20px rgba(255, 255, 255, 0.3)",
                      }}
                    >
                      <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-300 to-indigo-400 flex items-center justify-center text-black font-black text-sm border-2 border-white/50">
                        {reserva.id}
                      </div>
                    </motion.div>

                    {/* Número de Habitación */}
                    <div className="mb-4 mt-2">
                      <h3 className="text-lg font-bold text-white drop-shadow-lg text-center">
                        Habitación #{reserva.habitacion?.numeroHabitacion}
                      </h3>
                    </div>

                    {/* Información */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Settings className="w-4 h-4 text-white/80 flex-shrink-0" />
                        <span className={`font-medium text-sm truncate ${getEstadoColor(reserva.estadoReserva)}`}>
                          {reserva.estadoReserva}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-white/80 flex-shrink-0" />
                        <span className="text-white/90 font-medium text-xs truncate">
                          {reserva.fechaInicio} → {reserva.fechaSalida}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-white/80 flex-shrink-0" />
                        <span className="text-white/90 font-medium text-xs truncate">
                          {reserva.clientes?.map((c) => `${c.nombre} ${c.apellido || ""}`).join(", ")}
                        </span>
                      </div>

                      {reserva.servicios && reserva.servicios.length > 0 && (
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-white/80 flex-shrink-0" />
                          <span className="text-white/90 font-medium text-xs truncate">
                            {reserva.servicios.map((s) => s.nombre).join(", ")}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* BOTONES DE ACCIÓN SÚPER GENIALES */}
                    <div className="absolute top-3 right-16 flex gap-1 opacity-0 group-hover:opacity-100 transition-all duration-300">
                      {/* Botón Editar */}
                      <motion.button
                        whileHover={{
                          scale: 1.3,
                          boxShadow: "0 0 20px rgba(234, 179, 8, 0.8)",
                        }}
                        whileTap={{ scale: 0.8 }}
                        onClick={(e) => {
                          e.stopPropagation()
                          setReservaSeleccionada(reserva)
                          handleEditar()
                        }}
                        className="relative w-8 h-8 rounded-full flex items-center justify-center shadow-xl transition-all duration-300 overflow-hidden"
                        style={{
                          background: "linear-gradient(135deg, #eab308, #facc15, #fde047)",
                        }}
                      >
                        <Edit3 className="w-4 h-4 text-black relative z-10" />
                      </motion.button>

                      {/* Botón Finalizar (solo para reservas confirmadas) */}
                      {reserva.estadoReserva === "CONFIRMADA" && (
                        <motion.button
                          whileHover={{
                            scale: 1.3,
                            boxShadow: "0 0 20px rgba(34, 197, 94, 0.8)",
                          }}
                          whileTap={{ scale: 0.8 }}
                          onClick={(e) => {
                            e.stopPropagation()
                            setReservaSeleccionada(reserva)
                            handleFinalizar()
                          }}
                          className="relative w-8 h-8 rounded-full flex items-center justify-center shadow-xl transition-all duration-300 overflow-hidden"
                          style={{
                            background: "linear-gradient(135deg, #22c55e, #16a34a, #15803d)",
                          }}
                        >
                          <CheckCircle className="w-4 h-4 text-white relative z-10" />
                        </motion.button>
                      )}

                      {/* Botón Eliminar */}
                      <motion.button
                        whileHover={{
                          scale: 1.3,
                          boxShadow: "0 0 20px rgba(239, 68, 68, 0.8)",
                        }}
                        whileTap={{ scale: 0.8 }}
                        onClick={(e) => {
                          e.stopPropagation()
                          setReservaSeleccionada(reserva)
                          handleEliminar()
                        }}
                        className="relative w-8 h-8 rounded-full flex items-center justify-center shadow-xl transition-all duration-300 overflow-hidden"
                        style={{
                          background: "linear-gradient(135deg, #ef4444, #f87171, #fca5a5)",
                        }}
                      >
                        <Trash2 className="w-4 h-4 text-white relative z-10" />
                      </motion.button>
                    </div>

                    {/* Indicador de selección */}
                    {reservaSeleccionada?.id === reserva.id && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute bottom-3 right-3 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center shadow-lg border-2 border-white"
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

          {/* Mensaje cuando no hay reservas */}
          {reservasFiltradas.length === 0 && (
            <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} className="text-center py-16">
              <CalendarCheck2 className="w-24 h-24 text-slate-400 mx-auto mb-6" />
              <h3 className="text-3xl font-bold text-slate-300 mb-4 drop-shadow-lg">
                {busqueda ? "🔍 No se encontraron reservas" : "📅 No hay reservas registradas"}
              </h3>
              <p className="text-slate-400 drop-shadow-md text-lg">
                {busqueda ? "Intenta con otros términos de búsqueda" : "Usa el botón '✨ Agregar' para comenzar"}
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
                boxShadow: "0 0 50px rgba(59, 130, 246, 0.2), inset 0 0 50px rgba(99, 102, 241, 0.05)",
              }}
            >
              {/* Header del Modal TRANSPARENTE */}
              <div className="relative z-10 flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-500/80 to-indigo-600/80 backdrop-blur-sm rounded-full flex items-center justify-center shadow-2xl border border-white/20">
                    <PlusCircle className="w-8 h-8 text-white" />
                  </div>

                  <div>
                    <h2 className="text-4xl font-black text-white/90 mb-2">
                      {editandoId ? " Editar Reserva" : " Agregar Nueva Reserva"}
                    </h2>
                    <p className="text-white/70">Completa la información de la reserva</p>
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
                  {/* Campo Fecha Inicio */}
                  <motion.div
                    initial={{ x: -50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.1 }}
                    className="relative group"
                  >
                    <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/60 w-5 h-5 group-focus-within:text-blue-400 transition-colors z-10" />
                    <input
                      type="date"
                      value={fechaInicio}
                      onChange={(e) => setFechaInicio(e.target.value)}
                      required
                      className="w-full pl-12 pr-4 py-4 rounded-xl border-2 border-white/20 bg-white/10 backdrop-blur-xl text-white placeholder-white/50 focus:border-blue-400/60 focus:outline-none focus:ring-4 focus:ring-blue-400/10 transition-all duration-300"
                    />
                  </motion.div>

                  {/* Campo Fecha Salida */}
                  <motion.div
                    initial={{ x: 50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="relative group"
                  >
                    <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/60 w-5 h-5 group-focus-within:text-emerald-400 transition-colors z-10" />
                    <input
                      type="date"
                      value={fechaSalida}
                      onChange={(e) => setFechaSalida(e.target.value)}
                      required
                      className="w-full pl-12 pr-4 py-4 rounded-xl border-2 border-white/20 bg-white/10 backdrop-blur-xl text-white placeholder-white/50 focus:border-emerald-400/60 focus:outline-none focus:ring-4 focus:ring-emerald-400/10 transition-all duration-300"
                    />
                  </motion.div>

                  {/* Campo Habitación */}
                  <motion.div
                    initial={{ x: -50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="relative group"
                  >
                    <BedDouble className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/60 w-5 h-5 group-focus-within:text-purple-400 transition-colors z-10" />
                    <select
                      value={habitacionId}
                      onChange={(e) => setHabitacionId(e.target.value)}
                      required
                      className="w-full pl-12 pr-4 py-4 rounded-xl border-2 border-white/20 bg-white/10 backdrop-blur-xl text-white focus:border-purple-400/60 focus:outline-none focus:ring-4 focus:ring-purple-400/10 transition-all duration-300"
                    >
                      <option value="" className="bg-slate-800">
                        Selecciona habitación
                      </option>
                      {habitaciones.map((h) => (
                        <option key={h.id} value={h.id} className="bg-slate-800">
                          #{h.numeroHabitacion} - {h.tipoHabitacion}
                        </option>
                      ))}
                    </select>
                  </motion.div>

                  {/* Campo Estado */}
                  <motion.div
                    initial={{ x: 50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="relative group"
                  >
                    <Settings className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/60 w-5 h-5 group-focus-within:text-orange-400 transition-colors z-10" />
                    <select
                      value={estadoReserva}
                      onChange={(e) => setEstadoReserva(e.target.value)}
                      required
                      className="w-full pl-12 pr-4 py-4 rounded-xl border-2 border-white/20 bg-white/10 backdrop-blur-xl text-white focus:border-orange-400/60 focus:outline-none focus:ring-4 focus:ring-orange-400/10 transition-all duration-300"
                    >
                      <option value="CONFIRMADA" className="bg-slate-800">
                        CONFIRMADA
                      </option>
                      <option value="FINALIZADO" className="bg-slate-800">
                        FINALIZADO
                      </option>
                    </select>
                  </motion.div>
                </div>

                {/* Selección múltiple de clientes y servicios */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Clientes */}
                  <motion.div
                    initial={{ y: 50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="relative group"
                  >
                    <Users className="absolute left-4 top-4 text-white/60 w-5 h-5 group-focus-within:text-pink-400 transition-colors z-10" />
                    <select
                      multiple
                      value={clienteIds}
                      onChange={(e) => setClienteIds(Array.from(e.target.selectedOptions, (o) => o.value))}
                      className="w-full pl-12 pr-4 py-4 rounded-xl border-2 border-white/20 bg-white/10 backdrop-blur-xl text-white focus:border-pink-400/60 focus:outline-none focus:ring-4 focus:ring-pink-400/10 transition-all duration-300 h-32"
                    >
                      {clientes.map((c) => (
                        <option key={c.id} value={c.id} className="bg-slate-800">
                          {c.nombre} {c.apellido || ""}
                        </option>
                      ))}
                    </select>
                    <p className="text-white/50 text-xs mt-2">Mantén Ctrl presionado para seleccionar múltiples</p>
                  </motion.div>

                  {/* Servicios */}
                  <motion.div
                    initial={{ y: 50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    className="relative group"
                  >
                    <MapPin className="absolute left-4 top-4 text-white/60 w-5 h-5 group-focus-within:text-cyan-400 transition-colors z-10" />
                    <select
                      multiple
                      value={servicioIds}
                      onChange={(e) => setServicioIds(Array.from(e.target.selectedOptions, (o) => o.value))}
                      className="w-full pl-12 pr-4 py-4 rounded-xl border-2 border-white/20 bg-white/10 backdrop-blur-xl text-white focus:border-cyan-400/60 focus:outline-none focus:ring-4 focus:ring-cyan-400/10 transition-all duration-300 h-32"
                    >
                      {servicios.map((s) => (
                        <option key={s.id} value={s.id} className="bg-slate-800">
                          {s.nombre}
                        </option>
                      ))}
                    </select>
                    <p className="text-white/50 text-xs mt-2">Mantén Ctrl presionado para seleccionar múltiples</p>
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
                      boxShadow: "0 20px 40px rgba(59, 130, 246, 0.3)",
                    }}
                    whileTap={{ scale: 0.95 }}
                    type="submit"
                    className="relative flex items-center gap-3 bg-gradient-to-r from-blue-500/80 to-indigo-600/80 hover:from-blue-400/80 hover:to-indigo-500/80 backdrop-blur-sm text-white px-8 py-4 rounded-xl font-bold text-lg shadow-xl transition-all duration-300 overflow-hidden border border-white/20"
                  >
                    <motion.div
                      animate={{ x: [-100, 200] }}
                      transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, repeatDelay: 1 }}
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12"
                    />
                    <Sparkles className="w-6 h-6 relative z-10" />
                    <span className="relative z-10">{editandoId ? " Actualizar Reserva" : " Agregar Reserva"}</span>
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
                <h2 className="text-2xl font-bold text-slate-800 mb-4">¿Eliminar Reserva?</h2>
                <p className="text-slate-600 mb-8">
                  Esta acción no se puede deshacer. La reserva será eliminada permanentemente.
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

      {/* Modal de confirmación de finalización */}
      <AnimatePresence>
        {confirmandoFinalizacion && (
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
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle className="w-10 h-10 text-green-500" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800 mb-4">¿Finalizar Reserva?</h2>
                <p className="text-slate-600 mb-8">
                  La reserva será marcada como finalizada y la habitación quedará disponible.
                </p>
                <div className="flex gap-4">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setConfirmandoFinalizacion(false)}
                    className="flex-1 px-6 py-3 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl font-bold transition-all duration-300"
                  >
                    Cancelar
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={confirmarFinalizar}
                    className="flex-1 px-6 py-3 bg-green-500 hover:bg-green-400 text-white rounded-xl font-bold transition-all duration-300"
                  >
                    Finalizar
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal de error de habitación ocupada */}
      <AnimatePresence>
        {errorHabitacionOcupada && (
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
                <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <BedDouble className="w-10 h-10 text-orange-500" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800 mb-4">Habitación Ocupada</h2>
                <p className="text-slate-600 mb-8">
                  La habitación seleccionada ya está reservada en las fechas indicadas.
                </p>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setErrorHabitacionOcupada(false)}
                  className="px-8 py-3 bg-blue-500 text-white rounded-xl font-bold hover:bg-blue-400 transition-all duration-300"
                >
                  Entendido
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal de error general */}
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
    </div>
  )
}

export default ReservaList
