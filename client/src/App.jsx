import { useCallback, useEffect, useState } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

import Header from "./components/header/Header";
import HomePage from "./pages/home/HomePage";
import PantsPage from "./pages/category/PantsPage";
import ClothingPage from "./pages/category/ClothingPage";
import ClothingProductsPage from "./pages/category/ClothingProductsPage";
import ProductDetailsPage from "./pages/product/ProductDetailsPage";
import CartPage from "./pages/cart/CartPage";
import CheckoutPage from "./pages/checkout/CheckoutPage";
import AdminLoginPage from "./pages/admin/AdminLoginPage";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";

import {
  fetchProducts,
  fetchCategories,
  loginAdmin,
  fetchAdminSession,
  logoutAdmin,
} from "./services/api";

import "./App.css";

function getInitialCartItems() {
  try {
    const savedCart = localStorage.getItem("shalvar-market-cart");

    if (!savedCart) return [];

    const parsedCart = JSON.parse(savedCart);

    if (!Array.isArray(parsedCart)) return [];

    return parsedCart.filter((item) => {
      return (
        item &&
        typeof item.key === "string" &&
        Number.isInteger(item.productId) &&
        Number.isInteger(item.variantId) &&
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

function ProtectedAdminRoute({ admin, authLoading, children }) {
  if (authLoading) {
    return <div className="admin-loading">در حال بررسی نشست مدیر...</div>;
  }

  if (!admin) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}

function AppContent() {
  const location = useLocation();

  const [searchTerm, setSearchTerm] = useState("");
  const [cartItems, setCartItems] = useState(getInitialCartItems);

  const [productList, setProductList] = useState([]);
  const [categories, setCategories] = useState([]);

  const [productsLoading, setProductsLoading] = useState(true);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const [productsError, setProductsError] = useState("");
  const [categoriesError, setCategoriesError] = useState("");

  const [admin, setAdmin] = useState(null);
  const [csrfToken, setCsrfToken] = useState("");
  const [authLoading, setAuthLoading] = useState(true);

  const isAdminPage = location.pathname.startsWith("/admin");

  const refreshProducts = useCallback(async () => {
    const products = await fetchProducts();
    setProductList(products);
  }, []);

  useEffect(() => {
    refreshProducts()
      .catch((error) => setProductsError(error.message))
      .finally(() => setProductsLoading(false));

    fetchCategories()
      .then(setCategories)
      .catch((error) => setCategoriesError(error.message))
      .finally(() => setCategoriesLoading(false));
  }, [refreshProducts]);

  useEffect(() => {
    fetchAdminSession()
      .then((data) => {
        setAdmin(data.admin);
        setCsrfToken(data.csrfToken);
      })
      .catch(() => {
        setAdmin(null);
        setCsrfToken("");
      })
      .finally(() => setAuthLoading(false));
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("shalvar-market-cart", JSON.stringify(cartItems));
    } catch {
      console.error("Unable to save cart items.");
    }
  }, [cartItems]);

  const handleAdminLogin = async (credentials) => {
    const data = await loginAdmin(credentials);

    setAdmin(data.admin);
    setCsrfToken(data.csrfToken);

    return data.admin;
  };

  const handleAdminLogout = async () => {
    await logoutAdmin(csrfToken);

    setAdmin(null);
    setCsrfToken("");
  };

  const handleAdminPasswordChanged = (nextToken) => {
    setCsrfToken(nextToken);
  };

  const handleAddToCart = (item) => {
    if (
      !Number.isInteger(item.variantId) ||
      !Number.isInteger(item.availableStock) ||
      item.availableStock <= 0
    ) {
      return false;
    }

    const itemKey = `${item.productId}-${item.variantId}`;

    const existingItem = cartItems.find((cartItem) => cartItem.key === itemKey);

    if (existingItem && existingItem.quantity >= item.availableStock) {
      return false;
    }

    setCartItems((currentItems) => {
      const currentItem = currentItems.find(
        (cartItem) => cartItem.key === itemKey,
      );

      if (currentItem) {
        return currentItems.map((cartItem) =>
          cartItem.key === itemKey
            ? {
                ...cartItem,
                quantity: cartItem.quantity + 1,
                availableStock: item.availableStock,
              }
            : cartItem,
        );
      }

      return [
        ...currentItems,
        {
          ...item,
          key: itemKey,
          quantity: 1,
        },
      ];
    });

    return true;
  };

  const handleUpdateQuantity = (itemKey, change) => {
    setCartItems((currentItems) =>
      currentItems.map((item) => {
        if (item.key !== itemKey) return item;

        const nextQuantity = item.quantity + change;
        const maximumQuantity = Number.isInteger(item.availableStock)
          ? item.availableStock
          : Number.MAX_SAFE_INTEGER;

        return {
          ...item,
          quantity: Math.min(maximumQuantity, Math.max(1, nextQuantity)),
        };
      }),
    );
  };

  const handleRemoveItem = (itemKey) => {
    setCartItems((currentItems) =>
      currentItems.filter((item) => item.key !== itemKey),
    );
  };

  const handleOrderSuccess = () => {
    setCartItems([]);
  };

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  return (
    <>
      {!isAdminPage && (
        <Header
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          cartCount={cartCount}
        />
      )}

      <Routes>
        <Route
          path="/"
          element={
            <HomePage
              searchTerm={searchTerm}
              products={productList}
              loading={productsLoading}
              error={productsError}
            />
          }
        />

        <Route
          path="/category/pants"
          element={
            <PantsPage
              searchTerm={searchTerm}
              products={productList}
              loading={productsLoading}
              error={productsError}
            />
          }
        />

        <Route
          path="/category/clothing"
          element={
            <ClothingPage
              categories={categories}
              loading={categoriesLoading}
              error={categoriesError}
            />
          }
        />

        <Route
          path="/category/clothing/:slug"
          element={
            <ClothingProductsPage
              searchTerm={searchTerm}
              products={productList}
              categories={categories}
              loading={productsLoading || categoriesLoading}
              error={productsError || categoriesError}
            />
          }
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

        <Route
          path="/checkout"
          element={
            <CheckoutPage
              cartItems={cartItems}
              onOrderSuccess={handleOrderSuccess}
            />
          }
        />

        <Route
          path="/admin/login"
          element={
            authLoading ? (
              <div className="admin-loading">در حال بررسی نشست مدیر...</div>
            ) : admin ? (
              <Navigate to="/admin" replace />
            ) : (
              <AdminLoginPage onLogin={handleAdminLogin} />
            )
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedAdminRoute admin={admin} authLoading={authLoading}>
              <AdminDashboardPage
                admin={admin}
                csrfToken={csrfToken}
                onLogout={handleAdminLogout}
                onPasswordChanged={handleAdminPasswordChanged}
                onProductsChanged={refreshProducts}
              />
            </ProtectedAdminRoute>
          }
        />
      </Routes>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
