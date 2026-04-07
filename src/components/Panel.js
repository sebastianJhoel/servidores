"use client"

import React, { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import ClienteList from "./ClienteList"
import PisoList from "./PisoList"
import HabitacionList from "./HabitacionList"
import ServicioList from "./ServicioList"
import ReservaList from "./ReservaList"
import AuditoriaList from "./AuditoriaList"
import { removeToken, getToken, isAuthenticated } from "../util/auth"
import toast from "react-hot-toast"
import { motion } from "framer-motion"
import {
  User,
  LogOut,
  ArrowLeftCircle,
  Building2,
  BedDouble,
  ConciergeBell,
  CalendarCheck2,
  FileText,
  Crown,
  Clock,
} from "lucide-react"

function Panel() {
  const navigate = useNavigate()
  const [componenteActual, setComponenteActual] = useState(null)
  const [sesionExpirada, setSesionExpirada] = useState(false)
  const [nombreUsuario, setNombreUsuario] = useState("")
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const token = getToken()
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]))
        setNombreUsuario(payload.username || payload.sub || "Usuario")
      } catch (error) {
        console.error("Error al decodificar token:", error)
        setNombreUsuario("Usuario")
      }
    }

    // Actualizar hora cada segundo
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const handleLogout = async () => {
    const token = getToken()
    try {
      const res = await fetch("http://localhost:8080/auth/logout", {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      })
      await res.text()
      toast.success("Sesión cerrada correctamente")
    } catch (err) {
      console.error("❌ Error al cerrar sesión:", err)
      toast.error("Error al cerrar sesión")
    }
    removeToken()
    setSesionExpirada(true)
    setComponenteActual(null)
  }

  const renderContenido = () => {
    if (sesionExpirada || !isAuthenticated()) {
      return (
        <div className="text-center text-white text-xl font-bold">
          Su sesión ha expirado o no está autenticado.
          <br />
          Por favor vuelva a iniciar sesión.
          <br />
          <button
            onClick={() => navigate("/")}
            className="mt-4 px-6 py-3 bg-gradient-to-r from-slate-700 to-slate-800 hover:from-slate-600 hover:to-slate-700 text-white rounded-xl font-semibold shadow-lg transition-all duration-300"
          >
            Volver al Login
          </button>
        </div>
      )
    }

    switch (componenteActual) {
      case "auditoria":
        return <AuditoriaList />
      case "clientes":
        return <ClienteList />
      case "pisos":
        return <PisoList />
      case "habitaciones":
        return <HabitacionList />
      case "servicios":
        return <ServicioList />
      case "reservas":
        return <ReservaList />
      default:
        return (
          <div className="text-center text-white text-2xl font-semibold animate-pulse mt-10">
            <div className="mb-4">
              <span className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                Bienvenido al panel de administración
              </span>
            </div>
            <span className="text-xl text-emerald-400 font-bold">{nombreUsuario}</span>
            <br />
            <span className="text-base text-slate-300">Selecciona una opción del menú para comenzar</span>
          </div>
        )
    }
  }

  // Botón deslizante individual con colores más oscuros
  const renderBotonDeslizante = (label, icon, key, colorScheme, delay = 0) => (
    <div key={key} className="relative group">
      <div className="relative">
        {/* Botón circular principal */}
        <button
          onClick={() => {
            if (sesionExpirada || !isAuthenticated()) {
              toast.error("Debe iniciar sesión para acceder")
              setComponenteActual(null)
            } else {
              setComponenteActual(key)
            }
          }}
          className={`relative w-12 h-12 rounded-full flex items-center justify-center transition-all duration-500 transform group-hover:scale-110 z-10 ${
            componenteActual === key
              ? `${colorScheme.active} shadow-2xl scale-110`
              : sesionExpirada || !isAuthenticated()
                ? "bg-slate-800 cursor-not-allowed"
                : `bg-slate-800/80 hover:${colorScheme.hover} hover:shadow-xl`
          }`}
          disabled={sesionExpirada || !isAuthenticated()}
        >
          {/* Efecto de brillo */}
          <div
            className={`absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${
              componenteActual === key ? "opacity-100" : ""
            } ${colorScheme.glow} blur-lg`}
          ></div>

          {/* Icono */}
          {React.cloneElement(icon, {
            className: `w-5 h-5 relative z-10 transition-all duration-300 ${
              componenteActual === key ? "text-white" : "text-slate-400 group-hover:text-white"
            }`,
          })}

          {/* Indicador activo */}
          {componenteActual === key && (
            <div
              className={`absolute -right-1 -top-1 w-3 h-3 ${colorScheme.indicator} rounded-full animate-pulse`}
            ></div>
          )}
        </button>

        {/* Etiqueta deslizante */}
        <div
          className={`absolute left-14 top-1/2 transform -translate-y-1/2 bg-gradient-to-r ${colorScheme.labelBg} text-white px-4 py-2 rounded-r-full shadow-lg transition-all duration-500 ease-out opacity-0 group-hover:opacity-100 translate-x-[-20px] group-hover:translate-x-0 pointer-events-none z-50`}
          style={{ transitionDelay: `${delay}ms` }}
        >
          <span className="text-sm font-bold whitespace-nowrap">{label}</span>
          {/* Flecha */}
          <div
            className={`absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-full border-4 border-transparent ${colorScheme.arrow}`}
          ></div>
        </div>
      </div>
    </div>
  )

  // Esquemas de colores más oscuros
  const colorSchemes = {
    auditoria: {
      active: "bg-gradient-to-r from-amber-600 to-orange-600 shadow-amber-600/50",
      hover: "bg-amber-700",
      glow: "bg-gradient-to-r from-amber-600/40 to-orange-600/40",
      indicator: "bg-amber-500",
      labelBg: "from-amber-600 to-orange-600",
      arrow: "border-r-amber-600",
    },
    clientes: {
      active: "bg-gradient-to-r from-emerald-600 to-teal-600 shadow-emerald-600/50",
      hover: "bg-emerald-700",
      glow: "bg-gradient-to-r from-emerald-600/40 to-teal-600/40",
      indicator: "bg-emerald-500",
      labelBg: "from-emerald-600 to-teal-600",
      arrow: "border-r-emerald-600",
    },
    pisos: {
      active: "bg-gradient-to-r from-violet-600 to-purple-600 shadow-violet-600/50",
      hover: "bg-violet-700",
      glow: "bg-gradient-to-r from-violet-600/40 to-purple-600/40",
      indicator: "bg-violet-500",
      labelBg: "from-violet-600 to-purple-600",
      arrow: "border-r-violet-600",
    },
    habitaciones: {
      active: "bg-gradient-to-r from-blue-600 to-indigo-600 shadow-blue-600/50",
      hover: "bg-blue-700",
      glow: "bg-gradient-to-r from-blue-600/40 to-indigo-600/40",
      indicator: "bg-blue-500",
      labelBg: "from-blue-600 to-indigo-600",
      arrow: "border-r-blue-600",
    },
    servicios: {
      active: "bg-gradient-to-r from-cyan-600 to-sky-600 shadow-cyan-600/50",
      hover: "bg-cyan-700",
      glow: "bg-gradient-to-r from-cyan-600/40 to-sky-600/40",
      indicator: "bg-cyan-500",
      labelBg: "from-cyan-600 to-sky-600",
      arrow: "border-r-cyan-600",
    },
    reservas: {
      active: "bg-gradient-to-r from-pink-600 to-rose-600 shadow-pink-600/50",
      hover: "bg-pink-700",
      glow: "bg-gradient-to-r from-pink-600/40 to-rose-600/40",
      indicator: "bg-pink-500",
      labelBg: "from-pink-600 to-rose-600",
      arrow: "border-r-pink-600",
    },
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Barra superior más oscura */}
      <div className="fixed top-0 left-0 right-0 h-16 bg-black backdrop-blur-2xl border-b border-slate-700/50 z-50">
        {/* LUZ NEON QUE RECORRE LA BARRA SUPERIOR - SIN AFECTAR LAYOUT */}
        <motion.div
          animate={{
            x: [-20, typeof window !== "undefined" ? window.innerWidth + 20 : 1200],
          }}
          transition={{
            duration: 4,
            repeat: Number.POSITIVE_INFINITY,
            ease: "linear",
            repeatDelay: 2,
          }}
          className="absolute bottom-0 w-3 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent rounded-full pointer-events-none"
          style={{
            boxShadow: "0 0 10px #00bcd4, 0 0 20px #00bcd4, 0 0 30px #00bcd4",
          }}
        />

        {/* Segunda luz más rápida */}
        <motion.div
          animate={{
            x: [-15, typeof window !== "undefined" ? window.innerWidth + 15 : 1200],
          }}
          transition={{
            duration: 3,
            repeat: Number.POSITIVE_INFINITY,
            ease: "linear",
            repeatDelay: 3,
            delay: 1.5,
          }}
          className="absolute bottom-0 w-2 h-0.5 bg-gradient-to-r from-transparent via-blue-400 to-transparent rounded-full pointer-events-none"
          style={{
            boxShadow: "0 0 8px #2196f3, 0 0 15px #2196f3",
          }}
        />

        <div className="h-full flex items-center justify-between px-6">
          {/* Logo y título - Izquierda */}
          <div className="flex items-center gap-4 flex-1">
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg">
              <Crown className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-cyan-400">Panel de Administración</h1>
              <p className="text-xs text-blue-300">Sistema de Gestión</p>
            </div>
          </div>

          {/* Reloj - Centro */}
          <div className="flex items-center gap-2 bg-slate-800/80 backdrop-blur-sm rounded-full px-4 py-2 border border-cyan-500/30">
            <Clock className="w-5 h-5 text-cyan-400" />
            <span className="text-lg font-bold text-white font-mono">{currentTime.toLocaleTimeString()}</span>
          </div>

          {/* Usuario y Auditoría - Derecha */}
          <div className="flex items-center gap-4 flex-1 justify-end">
            {/* Usuario */}
            <div className="flex items-center gap-2 bg-slate-800/80 backdrop-blur-sm rounded-full px-3 py-1 border border-emerald-500/30">
              <div className="w-6 h-6 rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 flex items-center justify-center">
                <User className="w-3 h-3 text-white" />
              </div>
              <span className="text-sm font-semibold text-emerald-400">{nombreUsuario}</span>
            </div>

            {/* Botón de Auditoría */}
            <div className="relative group">
              <button
                onClick={() => {
                  if (sesionExpirada || !isAuthenticated()) {
                    toast.error("Debe iniciar sesión para acceder")
                    setComponenteActual(null)
                  } else {
                    setComponenteActual("auditoria")
                  }
                }}
                className={`relative w-12 h-12 rounded-full flex items-center justify-center transition-all duration-500 transform group-hover:scale-110 ${
                  componenteActual === "auditoria"
                    ? "bg-gradient-to-r from-amber-600 to-orange-600 shadow-2xl shadow-amber-600/50 scale-110"
                    : sesionExpirada || !isAuthenticated()
                      ? "bg-slate-800 cursor-not-allowed"
                      : "bg-slate-800/80 hover:bg-amber-700 hover:shadow-xl"
                }`}
                disabled={sesionExpirada || !isAuthenticated()}
              >
                <div
                  className={`absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${
                    componenteActual === "auditoria" ? "opacity-100" : ""
                  } bg-gradient-to-r from-amber-600/40 to-orange-600/40 blur-lg`}
                ></div>
                <FileText
                  className={`w-5 h-5 relative z-10 transition-all duration-300 ${
                    componenteActual === "auditoria" ? "text-white" : "text-slate-400 group-hover:text-white"
                  }`}
                />
                {componenteActual === "auditoria" && (
                  <div className="absolute -right-1 -top-1 w-3 h-3 bg-amber-500 rounded-full animate-pulse"></div>
                )}
              </button>

              <div className="absolute right-0 top-14 bg-black text-white px-3 py-1 rounded-lg text-sm font-semibold opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none whitespace-nowrap shadow-lg border border-amber-500/30">
                Auditoría
                <div className="absolute bottom-full right-4 transform border-4 border-transparent border-b-black"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Panel lateral más oscuro y centrado */}
      <div className="fixed left-0 top-16 h-[calc(100vh-4rem)] w-16 bg-black backdrop-blur-2xl text-white shadow-2xl border-r border-slate-700/50 z-40">
        {/* LUZ NEON QUE RECORRE EL PANEL LATERAL - SIN AFECTAR LAYOUT */}
        <motion.div
          animate={{
            y: [-20, typeof window !== "undefined" ? window.innerHeight : 800],
          }}
          transition={{
            duration: 5,
            repeat: Number.POSITIVE_INFINITY,
            ease: "linear",
            repeatDelay: 1.5,
          }}
          className="absolute right-0 w-1 h-4 bg-gradient-to-b from-transparent via-emerald-400 to-transparent rounded-full pointer-events-none"
          style={{
            boxShadow: "0 0 10px #10b981, 0 0 20px #10b981, 0 0 30px #10b981",
          }}
        />

        {/* Segunda luz del panel */}
        <motion.div
          animate={{
            y: [-15, typeof window !== "undefined" ? window.innerHeight + 15 : 800],
          }}
          transition={{
            duration: 3.5,
            repeat: Number.POSITIVE_INFINITY,
            ease: "linear",
            repeatDelay: 2.5,
            delay: 2,
          }}
          className="absolute right-0 w-0.5 h-3 bg-gradient-to-b from-transparent via-cyan-400 to-transparent rounded-full pointer-events-none"
          style={{
            boxShadow: "0 0 8px #00bcd4, 0 0 15px #00bcd4",
          }}
        />

        {/* Tercera luz más sutil */}
        <motion.div
          animate={{
            y: [-10, typeof window !== "undefined" ? window.innerHeight + 10 : 800],
          }}
          transition={{
            duration: 6,
            repeat: Number.POSITIVE_INFINITY,
            ease: "linear",
            repeatDelay: 1,
            delay: 4,
          }}
          className="absolute right-0 w-0.5 h-2 bg-gradient-to-b from-transparent via-purple-400 to-transparent rounded-full opacity-70 pointer-events-none"
          style={{
            boxShadow: "0 0 6px #a855f7, 0 0 12px #a855f7",
          }}
        />

        {/* Efectos de fondo más oscuros */}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-800/10 via-transparent to-slate-700/10 blur-2xl opacity-60"></div>
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-slate-700 via-slate-600 to-slate-700"></div>

        {/* Contenido del panel centrado */}
        <div className="relative z-10 h-full flex flex-col justify-center py-6">
          {/* Texto MENU en lugar del logo */}
          <div className="flex items-center justify-center mb-8">
            <div className="text-center">
              <span className="text-xs font-bold text-slate-400 tracking-widest">MENU</span>
            </div>
          </div>

          {/* Botones principales centrados */}
          <div className="flex-1 flex flex-col justify-center space-y-6 px-2">
            {renderBotonDeslizante("Clientes", <User className="w-5 h-5" />, "clientes", colorSchemes.clientes, 50)}
            {renderBotonDeslizante("Pisos", <Building2 className="w-5 h-5" />, "pisos", colorSchemes.pisos, 100)}
            {renderBotonDeslizante(
              "Habitaciones",
              <BedDouble className="w-5 h-5" />,
              "habitaciones",
              colorSchemes.habitaciones,
              150,
            )}
            {renderBotonDeslizante(
              "Servicios",
              <ConciergeBell className="w-5 h-5" />,
              "servicios",
              colorSchemes.servicios,
              200,
            )}
            {renderBotonDeslizante(
              "Reservas",
              <CalendarCheck2 className="w-5 h-5" />,
              "reservas",
              colorSchemes.reservas,
              250,
            )}
          </div>

          {/* Botón de logout */}
          <div className="px-2 pt-6 border-t border-slate-800/50">
            <div className="relative group">
              <button
                onClick={handleLogout}
                className="relative w-12 h-12 rounded-full bg-gradient-to-r from-red-600 to-rose-600 flex items-center justify-center transition-all duration-500 transform group-hover:scale-110 shadow-lg shadow-red-600/50 z-10"
              >
                <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-r from-red-600/40 to-rose-600/40 blur-lg"></div>
                <LogOut className="w-5 h-5 relative z-10 text-white" />
              </button>

              {/* Etiqueta deslizante para logout */}
              <div className="absolute left-14 top-1/2 transform -translate-y-1/2 bg-gradient-to-r from-red-600 to-rose-600 text-white px-4 py-2 rounded-r-full shadow-lg transition-all duration-500 ease-out opacity-0 group-hover:opacity-100 translate-x-[-20px] group-hover:translate-x-0 pointer-events-none z-50">
                <span className="text-sm font-bold whitespace-nowrap">Cerrar Sesión</span>
                <div className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-full border-4 border-transparent border-r-red-600"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Contenido principal con fondo oscuro */}
      <div className="ml-16 pt-8 px-4 overflow-auto relative min-h-screen">
        {/* Fondo negro oscuro */}
        <div className="absolute inset-0 bg-black"></div>

        {componenteActual && (
          <div className="fixed top-20 right-6 z-50">
            <motion.button
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setComponenteActual(null)}
              className="flex items-center gap-2 bg-gradient-to-r from-cyan-600/90 to-blue-600/90 hover:from-cyan-500/90 hover:to-blue-500/90 text-white px-4 py-2 rounded-full shadow-lg shadow-cyan-500/50 backdrop-blur-xl border border-cyan-500/50 transition-all duration-300 font-medium text-sm"
            >
              <ArrowLeftCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Menú</span>
            </motion.button>
          </div>
        )}

        <div className="relative z-10 flex items-center justify-center min-h-[calc(100vh-8rem)] w-full max-w-none">
          {renderContenido()}
        </div>
      </div>
    </div>
  )
}

export default Panel
