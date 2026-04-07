"use client"

import { useState, useEffect } from "react"

import { useNavigate } from "react-router-dom"

import { saveToken } from "../util/auth"

import { motion, AnimatePresence } from "framer-motion"

import { User, Lock, Eye, EyeOff, Camera } from "lucide-react"

function Login() {
  const [username, setUsername] = useState("")

  const [password, setPassword] = useState("")

  const [modoRegistro, setModoRegistro] = useState(false)

  const [errorLogin, setErrorLogin] = useState("")

  const [showPassword, setShowPassword] = useState(false)

  const [avatarImage, setAvatarImage] = useState(null)

  const navigate = useNavigate()

  const handleAuth = async (e) => {
    e.preventDefault()

    setErrorLogin("")

    const endpoint = modoRegistro ? "register" : "login"

    const url = `http://localhost:8080/auth/${endpoint}`

    try {
      const response = await fetch(url, {
        method: "POST",

        headers: { "Content-Type": "application/json" },

        body: JSON.stringify({ username, password }),
      })

      if (!response.ok) {
        const errorText = await response.text()

        setErrorLogin(errorText || "⚠ Error desconocido")

        return
      }

      if (modoRegistro) {
        setUsername("")

        setPassword("")

        setModoRegistro(false)

        return
      }

      const token = await response.text()

      saveToken(token)

      navigate("/panel")
    } catch (error) {
      console.error("Error:", error)

      setErrorLogin("⚠ Error de conexión al servidor")
    }
  }

  const handleImageUpload = (e) => {
    const file = e.target.files[0]

    if (file) {
      const reader = new FileReader()

      reader.onload = (e) => {
        setAvatarImage(e.target.result)
      }

      reader.readAsDataURL(file)
    }
  }

  useEffect(() => {
    if (errorLogin) {
      const timeout = setTimeout(() => setErrorLogin(""), 4000)

      return () => clearTimeout(timeout)
    }
  }, [errorLogin])

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      {/* Fondo Súper Oscuro con Toques de Color */}

      <div className="absolute inset-0 bg-black">
        {/* Patrón Hexagonal Muy Sutil */}

        <div className="absolute inset-0 opacity-8">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `

                linear-gradient(30deg, rgba(0, 255, 255, 0.15) 12%, transparent 12.5%, transparent 87%, rgba(0, 255, 255, 0.15) 87.5%, rgba(0, 255, 255, 0.15)),

                linear-gradient(150deg, rgba(128, 0, 255, 0.1) 12%, transparent 12.5%, transparent 87%, rgba(128, 0, 255, 0.1) 87.5%, rgba(128, 0, 255, 0.1))

              `,

              backgroundSize: "60px 60px",
            }}
          />
        </div>

        {/* Gradientes Radiales con Más Color */}

        <div className="absolute inset-0 opacity-15">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `

                radial-gradient(circle at 15% 40%, rgba(0, 255, 255, 0.2) 0%, transparent 60%),

                radial-gradient(circle at 85% 15%, rgba(255, 0, 128, 0.15) 0%, transparent 60%),

                radial-gradient(circle at 45% 85%, rgba(128, 0, 255, 0.18) 0%, transparent 60%),

                radial-gradient(circle at 75% 60%, rgba(0, 128, 255, 0.12) 0%, transparent 60%)

              `,
            }}
          />
        </div>

        {/* Puntos de Luz Sutiles */}

        <div className="absolute inset-0">
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              animate={{
                opacity: [0.1, 0.4, 0.1],

                scale: [0.8, 1.2, 0.8],
              }}
              transition={{
                duration: 4 + i * 0.5,

                repeat: Number.POSITIVE_INFINITY,

                delay: i * 0.8,

                ease: "easeInOut",
              }}
              className="absolute w-1 h-1 rounded-full"
              style={{
                left: `${15 + i * 12}%`,

                top: `${20 + i * 8}%`,

                backgroundColor: i % 3 === 0 ? "#00ffff" : i % 3 === 1 ? "#8000ff" : "#ff0080",

                boxShadow: `0 0 20px ${i % 3 === 0 ? "#00ffff" : i % 3 === 1 ? "#8000ff" : "#ff0080"}`,
              }}
            />
          ))}
        </div>

        {/* Líneas de Energía Sutiles */}

        <div className="absolute inset-0 opacity-10">
          <motion.div
            animate={{
              backgroundPosition: ["0% 0%", "100% 100%"],
            }}
            transition={{
              duration: 25,

              repeat: Number.POSITIVE_INFINITY,

              ease: "linear",
            }}
            className="absolute inset-0"
            style={{
              backgroundImage: `

                linear-gradient(45deg, transparent 48%, rgba(0, 255, 255, 0.3) 49%, rgba(0, 255, 255, 0.3) 51%, transparent 52%),

                linear-gradient(-45deg, transparent 48%, rgba(128, 0, 255, 0.2) 49%, rgba(128, 0, 255, 0.2) 51%, transparent 52%)

              `,

              backgroundSize: "200px 200px",
            }}
          />
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-10 w-full max-w-6xl relative z-10 px-4 py-8">
        {/* Welcome Container - CON IMAGEN ESTÁTICA */}

        <motion.div
          initial={{ x: -250, opacity: 0, rotateY: -20 }}
          animate={{ x: 0, opacity: 1, rotateY: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="lg:w-1/2 w-full relative"
        >
          {/* LED Border Estático con Pulsación */}

          <motion.div
            animate={{
              boxShadow: [
                "0 0 20px rgba(0, 255, 255, 0.5), inset 0 0 20px rgba(0, 255, 255, 0.1)",

                "0 0 40px rgba(0, 255, 255, 0.8), inset 0 0 40px rgba(0, 255, 255, 0.2)",

                "0 0 20px rgba(0, 255, 255, 0.5), inset 0 0 20px rgba(0, 255, 255, 0.1)",
              ],
            }}
            transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
            className="absolute inset-0 rounded-3xl border-2 border-cyan-400/60"
            style={{
              background: `linear-gradient(45deg, 

                rgba(0, 255, 255, 0.1) 0%, 

                rgba(0, 128, 255, 0.1) 25%, 

                rgba(128, 0, 255, 0.1) 50%, 

                rgba(255, 0, 128, 0.1) 75%, 

                rgba(0, 255, 255, 0.1) 100%)`,
            }}
          />

          <div className="relative h-[480px] rounded-3xl overflow-hidden bg-black/60 backdrop-blur-3xl border border-cyan-400/30 shadow-2xl shadow-cyan-400/20 m-[2px]">
            {/* Glassmorphism Border */}

            <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-cyan-400/20 via-blue-400/20 to-purple-400/20 p-[1px]">
              <div className="h-full w-full rounded-3xl bg-black/50 backdrop-blur-3xl"></div>
            </div>

            {/* Content con Imagen Estática */}

            <div className="relative z-10 h-full flex flex-col justify-center items-center p-8 text-center">
              {/* Imagen Principal */}

              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.6, type: "spring", stiffness: 120, damping: 12 }}
                className="mb-8 relative"
              >
                <div className="w-48 h-48 rounded-2xl bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 p-1 shadow-2xl shadow-cyan-400/50">
                  <div className="w-full h-full rounded-2xl overflow-hidden bg-gradient-to-br from-slate-900 to-black relative">
                    <img
                      src="/2.jpg"
                      alt="Welcome Image"
                      className="w-full h-full object-cover opacity-90"
                    />

                    {/* Overlay sutil para mejor integración */}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-cyan-400/10"></div>

                    {/* Borde interno brillante */}

                    <div className="absolute inset-0 rounded-2xl border border-cyan-400/30"></div>
                  </div>
                </div>

                {/* Glow Effect Sutil */}

                <motion.div
                  animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.1, 0.3] }}
                  transition={{ duration: 3, repeat: Number.POSITIVE_INFINITY }}
                  className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-purple-500 rounded-2xl blur-xl -z-10"
                ></motion.div>
              </motion.div>

              {/* Textos con Animaciones Rápidas */}

              <motion.h1
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="text-6xl font-black mb-4 bg-gradient-to-r from-white via-cyan-100 to-blue-100 bg-clip-text text-transparent"
              >
                {modoRegistro ? "Únete a" : "Bienvenido"}
              </motion.h1>

              <motion.h2
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="text-4xl font-bold mb-6 bg-gradient-to-r from-cyan-100 via-blue-100 to-purple-100 bg-clip-text text-transparent"
              >
                {modoRegistro ? "Nuestra Familia" : "de Vuelta"}
              </motion.h2>

              <motion.p
                initial={{ y: 15, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className="text-xl text-white/90 max-w-sm leading-relaxed font-medium"
              >
                {modoRegistro
                  ? "Crea tu cuenta y forma parte de nuestra comunidad. Juntos construimos experiencias increíbles."
                  : "Nos alegra verte de nuevo. Accede a tu cuenta y continúa donde lo dejaste."}
              </motion.p>
            </div>
          </div>
        </motion.div>

        {/* Form Container con LED Border - CON IMAGEN */}

        <motion.div
          initial={{ x: 250, opacity: 0, rotateY: 20 }}
          animate={{ x: 0, opacity: 1, rotateY: 0 }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.1 }}
          className="lg:w-1/2 w-full relative"
        >
          {/* LED Border Estático con Pulsación */}

          <motion.div
            animate={{
              boxShadow: [
                "0 0 20px rgba(0, 128, 255, 0.5), inset 0 0 20px rgba(0, 128, 255, 0.1)",

                "0 0 40px rgba(0, 128, 255, 0.8), inset 0 0 40px rgba(0, 128, 255, 0.2)",

                "0 0 20px rgba(0, 128, 255, 0.5), inset 0 0 20px rgba(0, 128, 255, 0.1)",
              ],
            }}
            transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut", delay: 0.5 }}
            className="absolute inset-0 rounded-3xl border-2 border-blue-400/60"
            style={{
              background: `linear-gradient(45deg, 

                rgba(0, 128, 255, 0.1) 0%, 

                rgba(128, 0, 255, 0.1) 25%, 

                rgba(255, 0, 64, 0.1) 50%, 

                rgba(255, 64, 0, 0.1) 75%, 

                rgba(0, 128, 255, 0.1) 100%)`,
            }}
          />

          <div className="relative h-[480px] rounded-3xl overflow-hidden bg-black/60 backdrop-blur-3xl border border-blue-400/30 shadow-2xl shadow-blue-400/20 m-[2px]">
            {/* Glassmorphism Border */}

            <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-blue-400/20 via-purple-400/20 to-cyan-400/20 p-[1px]">
              <div className="h-full w-full rounded-3xl bg-black/50 backdrop-blur-3xl"></div>
            </div>

            {/* Form Content */}

            <div className="relative z-10 h-full flex flex-col justify-center p-8">
              {/* Avatar con Opción de Imagen - SOLO EN CONTENEDOR DERECHO */}

              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="flex justify-center mb-6"
              >
                <div className="relative group">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-r from-blue-400 via-purple-500 to-cyan-400 p-1 shadow-xl shadow-blue-400/30">
                    {avatarImage ? (
                      <div className="w-full h-full rounded-full overflow-hidden bg-gradient-to-br from-slate-900 to-black">
                        <img
                          src={avatarImage || "/placeholder.svg"}
                          alt="Avatar"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="w-full h-full rounded-full bg-gradient-to-br from-slate-900 to-black flex items-center justify-center">
                        <User className="w-8 h-8 text-blue-300" />
                      </div>
                    )}
                  </div>

                  {/* Botón para subir imagen */}

                  <motion.label
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className="absolute -bottom-1 -right-1 w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center cursor-pointer shadow-lg hover:shadow-blue-400/50 transition-all duration-300"
                  >
                    <Camera className="w-4 h-4 text-white" />

                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </motion.label>
                </div>
              </motion.div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={modoRegistro ? "register" : "login"}
                  initial={{ x: modoRegistro ? 350 : -350, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: modoRegistro ? -350 : 350, opacity: 0 }}
                  transition={{ duration: 0.5, type: "spring", stiffness: 100 }}
                >
                  <motion.h2
                    className="text-4xl font-bold mb-8 text-center bg-gradient-to-r from-white via-cyan-100 to-blue-100 bg-clip-text text-transparent"
                    initial={{ y: -20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.1 }}
                  >
                    {modoRegistro ? " Crear Cuenta" : " Iniciar Sesión"}
                  </motion.h2>

                  <form onSubmit={handleAuth} className="space-y-6">
                    <motion.div
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.15 }}
                      className="relative group"
                    >
                      <label className="block text-white/90 mb-2 font-bold text-sm">Usuario</label>

                      <div className="relative">
                        <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-cyan-200/70 w-5 h-5 group-focus-within:text-cyan-200 transition-colors" />

                        <input
                          type="text"
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          className="w-full pl-12 pr-4 py-4 rounded-2xl border border-cyan-400/40 bg-black/30 backdrop-blur-xl focus:border-cyan-300 focus:ring-4 focus:ring-cyan-400/30 focus:outline-none text-white placeholder-cyan-200/60 transition-all duration-300 hover:border-cyan-300/60 hover:bg-black/40"
                          placeholder="Ingresa tu usuario"
                          required
                        />

                        {/* Crystal Glow Effect */}

                        <motion.div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-cyan-400/20 to-blue-400/20 opacity-0 group-focus-within:opacity-100 transition-opacity pointer-events-none blur-sm"></motion.div>
                      </div>
                    </motion.div>

                    <motion.div
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.2 }}
                      className="relative group"
                    >
                      <label className="block text-white/90 mb-2 font-bold text-sm">Contraseña</label>

                      <div className="relative">
                        <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-cyan-200/70 w-5 h-5 group-focus-within:text-cyan-200 transition-colors" />

                        <input
                          type={showPassword ? "text" : "password"}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full pl-12 pr-12 py-4 rounded-2xl border border-cyan-400/40 bg-black/30 backdrop-blur-xl focus:border-cyan-300 focus:ring-4 focus:ring-cyan-400/30 focus:outline-none text-white placeholder-cyan-200/60 transition-all duration-300 hover:border-cyan-300/60 hover:bg-black/40"
                          placeholder="Ingresa tu contraseña"
                          required
                        />

                        <motion.button
                          whileHover={{ scale: 1.2, rotate: 15 }}
                          whileTap={{ scale: 0.8 }}
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-4 top-1/2 transform -translate-y-1/2 text-cyan-200/70 hover:text-cyan-200 transition-colors"
                        >
                          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </motion.button>

                        {/* Crystal Glow Effect */}

                        <motion.div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-cyan-400/20 to-blue-400/20 opacity-0 group-focus-within:opacity-100 transition-opacity pointer-events-none blur-sm"></motion.div>
                      </div>
                    </motion.div>

                    <motion.button
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.25 }}
                      whileHover={{
                        scale: 1.06,

                        boxShadow: "0 30px 60px rgba(0, 255, 255, 0.5)",

                        background: "linear-gradient(135deg, #00ffff 0%, #0080ff 50%, #8000ff 100%)",
                      }}
                      whileTap={{ scale: 0.94 }}
                      type="submit"
                      className="w-full py-4 rounded-2xl bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 hover:from-cyan-300 hover:via-blue-400 hover:to-purple-500 text-black font-black text-xl transition-all duration-300 shadow-2xl shadow-cyan-400/40 relative overflow-hidden border border-cyan-300/50"
                    >
                      {/* Button Wave Effect */}

                      <motion.div
                        animate={{ x: [-200, 500] }}
                        transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, repeatDelay: 1.5 }}
                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/60 to-transparent skew-x-12"
                      ></motion.div>

                      {modoRegistro ? "Crear Cuenta" : " Acceder Ahora"}
                    </motion.button>
                  </form>

                  <motion.div
                    initial={{ y: 15, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="mt-6 text-center"
                  >
                    <p className="text-white/80 text-sm font-semibold">
                      {modoRegistro ? "¿Ya tienes una cuenta?" : "¿No tienes cuenta?"}{" "}
                      <motion.button
                        whileHover={{ scale: 1.1, textShadow: "0 0 15px rgba(0, 255, 255, 1)" }}
                        whileTap={{ scale: 0.9 }}
                        className="text-transparent bg-gradient-to-r from-cyan-200 to-blue-200 bg-clip-text hover:from-blue-200 hover:to-purple-200 underline font-black transition-all duration-300"
                        onClick={() => setModoRegistro(!modoRegistro)}
                      >
                        {modoRegistro ? " Iniciar Sesión" : " Registrarse"}
                      </motion.button>
                    </p>
                  </motion.div>

                  <AnimatePresence>
                    {errorLogin && (
                      <motion.div
                        initial={{ opacity: 0, y: 15, scale: 0.8 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -15, scale: 0.8 }}
                        className="mt-4 p-4 bg-red-500/30 backdrop-blur-xl border border-red-400/50 rounded-2xl text-red-100 text-center font-bold shadow-2xl"
                      >
                        {errorLogin}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default Login
