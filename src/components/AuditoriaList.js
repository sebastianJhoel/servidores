"use client"

import { useEffect, useState } from "react"
import { Hash } from "lucide-react" // Import Hash icon

import { Search, History, ShieldCheck, CalendarDays, UserCircle, Info, Clock, Activity } from "lucide-react"

import { getToken, removeToken } from "../util/auth"

import { useNavigate } from "react-router-dom"

import { motion, AnimatePresence } from "framer-motion"

function AuditoriaList() {
  const [auditorias, setAuditorias] = useState([])
  const [busqueda, setBusqueda] = useState("")
  const [filtradas, setFiltradas] = useState([])
  const [usuarioActual, setUsuarioActual] = useState("")

  const token = getToken()
  const navigate = useNavigate()

  useEffect(() => {
    if (!token) navigate("/")
    else {
      fetchAuditorias()
      fetchUsuario()
    }
  }, [])

  useEffect(() => {
    const filtro = auditorias.filter(
      (a) =>
        a.descripcion.toLowerCase().includes(busqueda.toLowerCase()) ||
        a.accion.toLowerCase().includes(busqueda.toLowerCase()),
    )
    setFiltradas(filtro)
  }, [busqueda, auditorias])

  const verificarSesion = async (res) => {
    if (res.status === 403) {
      removeToken()
      alert("Sesión expirada. Inicia sesión nuevamente.")
      navigate("/")
      return null
    }
    return res
  }

  const fetchAuditorias = async () => {
    try {
      const res = await fetch("http://localhost:8080/api/auditoria/mis-movimientos", {
        headers: { Authorization: `Bearer ${token}` },
      })
      const verificado = await verificarSesion(res)
      if (!verificado) return
      const data = await res.json()
      setAuditorias(data)
    } catch (err) {
      console.error("Error al obtener auditorías", err)
    }
  }

  const fetchUsuario = async () => {
    try {
      const res = await fetch("http://localhost:8080/api/auditoria/usuario-actual", {
        headers: { Authorization: `Bearer ${token}` },
      })
      const verificado = await verificarSesion(res)
      if (!verificado) return
      const texto = await res.text()
      setUsuarioActual(texto.replace("Usuario actual: ", ""))
    } catch (err) {
      console.error("Error al obtener usuario actual", err)
    }
  }

  const getAccionColor = (accion) => {
    const accionLower = accion.toLowerCase()
    if (accionLower.includes("crear") || accionLower.includes("agregar")) return "text-green-400"
    if (accionLower.includes("actualizar") || accionLower.includes("editar")) return "text-yellow-400"
    if (accionLower.includes("eliminar") || accionLower.includes("borrar")) return "text-red-400"
    if (accionLower.includes("login") || accionLower.includes("acceso")) return "text-blue-400"
    return "text-purple-400"
  }

  const getAccionIcon = (accion) => {
    const accionLower = accion.toLowerCase()
    if (accionLower.includes("crear") || accionLower.includes("agregar")) return ""
    if (accionLower.includes("actualizar") || accionLower.includes("editar")) return ""
    if (accionLower.includes("eliminar") || accionLower.includes("borrar")) return ""
    if (accionLower.includes("login") || accionLower.includes("acceso")) return ""
    return ""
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
            <ShieldCheck className="text-white w-12 h-12" />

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
            Historial de Registro
          </h1>

          <p className="text-xl text-slate-300 font-semibold mt-2 drop-shadow-lg">
            Registro de Actividades del Sistema
          </p>
        </motion.div>

        {/* Usuario Actual */}
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mb-8 flex items-center gap-3 bg-white/10 backdrop-blur-xl rounded-2xl px-6 py-4 border border-white/20 shadow-2xl"
        >
          <motion.div
            animate={{
              rotate: [0, 360],
            }}
            transition={{
              duration: 8,
              repeat: Number.POSITIVE_INFINITY,
              ease: "linear",
            }}
            className="w-12 h-12 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center shadow-lg"
          >
            <UserCircle className="text-white w-6 h-6" />
          </motion.div>
          <div>
            <p className="text-white/70 text-sm font-medium">Usuario Actual:</p>
            <p className="text-white font-bold text-lg">{usuarioActual}</p>
          </div>
        </motion.div>

        {/* BUSCADOR SÚPER GENIAL */}
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-8 w-full max-w-4xl"
        >
          <div className="relative group">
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
              placeholder=" Buscar por acción o descripción..."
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
        </motion.div>

        {/* Lista de Auditorías como Formulario/Lista */}
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="w-full max-w-6xl"
        >
          <div className="bg-black/20 backdrop-blur-3xl rounded-3xl p-8 shadow-2xl border border-white/10">
            {/* Header de la tabla */}
            <div className="grid grid-cols-12 gap-4 mb-6 pb-4 border-b border-white/20">
              <div className="col-span-1 text-white/70 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
                <Hash className="w-4 h-4" />
                ID
              </div>
              <div className="col-span-3 text-white/70 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
                <Activity className="w-4 h-4" />
                Acción
              </div>
              <div className="col-span-5 text-white/70 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
                <Info className="w-4 h-4" />
                Descripción
              </div>
              <div className="col-span-3 text-white/70 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Fecha y Hora
              </div>
            </div>

            {/* Filas de auditoría */}
            <div className="space-y-3 max-h-[60vh] overflow-y-auto scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent">
              <AnimatePresence>
                {filtradas.map((auditoria, index) => (
                  <motion.div
                    key={auditoria.id}
                    initial={{ opacity: 0, x: -50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 50 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    whileHover={{
                      scale: 1.02,
                      backgroundColor: "rgba(255, 255, 255, 0.05)",
                    }}
                    className="grid grid-cols-12 gap-4 p-4 rounded-xl border border-white/10 hover:border-white/30 transition-all duration-300 bg-white/5 backdrop-blur-sm"
                  >
                    {/* ID */}
                    <div className="col-span-1 flex items-center">
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.1 + index * 0.05, type: "spring", stiffness: 200 }}
                        className="w-8 h-8 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg"
                      >
                        <span className="text-white font-bold text-xs">{auditoria.id}</span>
                      </motion.div>
                    </div>

                    {/* Acción */}
                    <div className="col-span-3 flex items-center gap-2">
                      <span className="text-2xl">{getAccionIcon(auditoria.accion)}</span>
                      <span className={`font-bold text-sm ${getAccionColor(auditoria.accion)}`}>
                        {auditoria.accion}
                      </span>
                    </div>

                    {/* Descripción */}
                    <div className="col-span-5 flex items-center">
                      <p className="text-white/90 text-sm leading-relaxed">{auditoria.descripcion}</p>
                    </div>

                    {/* Fecha */}
                    <div className="col-span-3 flex items-center gap-2">
                      <CalendarDays className="w-4 h-4 text-white/60" />
                      <div className="text-white/80 text-sm">
                        <div>{new Date(auditoria.fecha).toLocaleDateString()}</div>
                        <div className="text-xs text-white/60">{new Date(auditoria.fecha).toLocaleTimeString()}</div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Mensaje cuando no hay auditorías */}
            {filtradas.length === 0 && (
              <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} className="text-center py-16">
                <History className="w-24 h-24 text-slate-400 mx-auto mb-6" />
                <h3 className="text-3xl font-bold text-slate-300 mb-4 drop-shadow-lg">
                  {busqueda ? " No se encontraron registros" : " No hay actividades registradas"}
                </h3>
                <p className="text-slate-400 drop-shadow-md text-lg">
                  {busqueda
                    ? "Intenta con otros términos de búsqueda"
                    : "Las actividades aparecerán aquí cuando realices acciones en el sistema"}
                </p>
              </motion.div>
            )}

            {/* Estadísticas al final */}
            {filtradas.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="mt-6 pt-4 border-t border-white/20 flex items-center justify-between"
              >
                <div className="flex items-center gap-4 text-white/70">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4" />
                    <span className="text-sm">Total de registros: {filtradas.length}</span>
                  </div>
                  {busqueda && (
                    <div className="flex items-center gap-2">
                      <Search className="w-4 h-4" />
                      <span className="text-sm">
                        Filtrados: {filtradas.length} de {auditorias.length}
                      </span>
                    </div>
                  )}
                </div>
                <div className="text-white/50 text-xs">Última actualización: {new Date().toLocaleString()}</div>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default AuditoriaList
