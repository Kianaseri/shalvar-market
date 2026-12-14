import { useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Header from "./components/header/Header";
import HomePage from "./pages/home/HomePage";
import PantsPage from "./pages/category/PantsPage";
import ClothingPage from "./pages/category/ClothingPage";
import ClothingProductsPage from "./pages/category/ClothingProductsPage";
import "./App.css";

function App() {
  const [searchTerm, setSearchTerm] = useState("");

  return (
    <BrowserRouter>
      <Header
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        cartCount={0}
      />

      <Routes>
        <Route path="/" element={<HomePage searchTerm={searchTerm} />} />

        <Route
          path="/category/pants"
          element={<PantsPage searchTerm={searchTerm} />}
        />

        <Route path="/category/clothing" element={<ClothingPage />} />

        <Route
          path="/category/clothing/:slug"
          element={<ClothingProductsPage searchTerm={searchTerm} />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
