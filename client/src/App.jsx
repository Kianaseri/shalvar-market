import { useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Header from "./components/header/Header";
import HomePage from "./pages/home/HomePage";
import PantsPage from "./pages/category/PantsPage";
import ClothingPage from "./pages/category/ClothingPage";
import ClothingProductsPage from "./pages/category/ClothingProductsPage";
import ProductDetailsPage from "./pages/product/ProductDetailsPage";
import "./App.css";

function App() {
  const [searchTerm, setSearchTerm] = useState("");
  const [cartItems, setCartItems] = useState([]);

  const handleAddToCart = (item) => {
    setCartItems((currentItems) => [
      ...currentItems,
      { ...item, quantity: 1 },
    ]);
  };

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <BrowserRouter>
      <Header
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        cartCount={cartCount}
      />

      <Routes>
        <Route
          path="/"
          element={<HomePage searchTerm={searchTerm} />}
        />

        <Route
          path="/category/pants"
          element={<PantsPage searchTerm={searchTerm} />}
        />

        <Route
          path="/category/clothing"
          element={<ClothingPage />}
        />

        <Route
          path="/category/clothing/:slug"
          element={<ClothingProductsPage searchTerm={searchTerm} />}
        />

        <Route
          path="/product/:slug"
          element={<ProductDetailsPage onAddToCart={handleAddToCart} />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;