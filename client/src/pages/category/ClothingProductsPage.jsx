import { useParams, Navigate } from "react-router-dom";
import ProductList from "../../components/productList/ProductList";
import clothingCategories from "../../data/clothingCategories";

function ClothingProductsPage({ searchTerm }) {
  const { slug } = useParams();

  const category = clothingCategories.find((item) => item.id === slug);

  if (!category) {
    return <Navigate to="/category/clothing" replace />;
  }

  return (
    <main className="container category-page">
      <h1 className="category-page__title">{category.title}</h1>

      <ProductList searchTerm={searchTerm || category.title} />
    </main>
  );
}

export default ClothingProductsPage;
