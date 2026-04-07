// src/App.js
import React from "react";
import { Routes, Route } from "react-router-dom";
import Login from "./components/Login";
import ClienteList from "./components/ClienteList";
import PisoList from "./components/PisoList"; // ✅ Import nuevo
import Panel from "./components/Panel";
import HabitacionList from "./components/HabitacionList";
import ServicioList from "./components/ServicioList";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/panel" element={<Panel />} />
      <Route path="/clientes" element={<ClienteList />} />
      <Route path="/pisos" element={<PisoList />} /> 
      <Route path="/habitaciones" element={<HabitacionList />} /> 
      <Route path="/servicios" element={<ServicioList />} /> 
      {/* ✅ Nueva ruta */}
    </Routes>
  );
}

export default App;




/*import AuthorList from './components/ClienteList';
import Panel from "./components/Panel";


import './App.css';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './components/Login';
import ClienteList from './components/ClienteList';


function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login/>}/>
        
        <Route path="/ClienteList" element={<ClienteList/>}/>
        
        
      </Routes>
    </Router>
  );
}
export default App;*/