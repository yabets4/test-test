import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import React from "react";
import HomePage from "./pages/Homepage";
import Customizer from "./pages/Customizer.jsx";


export default function App() {
return (
<Router>
<Routes>
<Route path="/" element={<HomePage />} />
<Route path="/customizer" element={<Customizer />} />
</Routes>
</Router>
);
}