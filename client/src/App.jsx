import { useEffect, useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Header from "./components/header/Header";
import products from "./data/products";
import HomePage from "./pages/home/HomePage";
import PantsPage from "./pages/category/PantsPage";
import ClothingPage from "./pages/category/ClothingPage";
import ClothingProductsPage from "./pages/category/ClothingProductsPage";
import ProductDetailsPage from "./pages/product/ProductDetailsPage";
import CartPage from "./pages/cart/CartPage";
import "./App.css";

function getInitialCartItems() {
  try {
    const savedCart = localStorage.getItem("shalvar-market-cart");

    if (!savedCart) {
      return [];
    }

    const parsedCart = JSON.parse(savedCart);

    if (!Array.isArray(parsedCart)) {
      return [];
    }

    return parsedCart.filter((item) => {
      return (
        item &&
        typeof item.key === "string" &&
        Number.isInteger(item.productId) &&
        Number.isInteger(item.price) &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0 &&
        typeof item.name === "string" &&
        typeof item.size === "string" &&
        typeof item.color === "string"
      );
    });
  } catch {
    return [];
  }
}

function App() {
  const [searchTerm, setSearchTerm] = useState("");
  const [cartItems, setCartItems] = useState(getInitialCartItems);

  useEffect(() => {
    try {
      localStorage.setItem("shalvar-market-cart", JSON.stringify(cartItems));
    } catch {
      console.error("Unable to save cart items.");
    }
  }, [cartItems]);

  const handleAddToCart = (item) => {
    const product = products.find(
      (productItem) => productItem.id === item.productId,
    );

    if (!product) {
      return;
    }

    const itemKey = `${item.productId}-${item.size}-${item.color}`;

    setCartItems((currentItems) => {
      const existingItem = currentItems.find(
        (cartItem) => cartItem.key === itemKey,
      );

      if (existingItem) {
        return currentItems.map((cartItem) =>
          cartItem.key === itemKey
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem,
        );
      }

      return [
        ...currentItems,
        {
          ...item,
          key: itemKey,
          symbol: product.symbol,
          quantity: 1,
        },
      ];
    });
  };

  const handleUpdateQuantity = (itemKey, change) => {
    setCartItems((currentItems) =>
      currentItems.map((item) =>
        item.key === itemKey
          ? {
              ...item,
              quantity: Math.max(1, item.quantity + change),
            }
          : item,
      ),
    );
  };

  const handleRemoveItem = (itemKey) => {
    setCartItems((currentItems) =>
      currentItems.filter((item) => item.key !== itemKey),
    );
  };

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  return (
    <BrowserRouter>
      <Header
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        cartCount={cartCount}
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

        <Route
          path="/product/:slug"
          element={<ProductDetailsPage onAddToCart={handleAddToCart} />}
        />

        <Route
          path="/cart"
          element={
            <CartPage
              cartItems={cartItems}
              onUpdateQuantity={handleUpdateQuantity}
              onRemoveItem={handleRemoveItem}
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
