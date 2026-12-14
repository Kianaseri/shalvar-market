import { Navigate, useParams } from "react-router-dom";
import ProductList from "../../components/productList/ProductList";
import clothingCategories from "../../data/clothingCategories";

function ClothingProductsPage({ searchTerm }) {
  const { slug } = useParams();

  const category = clothingCategories.find((item) => item.id === slug);

  if (!category) {
    return <Navigate to="/category/clothing" replace />;
  }

  return (
    <main>
      <ProductList
        searchTerm={searchTerm}
        categoryId={category.id}
        title={`محصولات ${category.title}`}
        description={`مدل‌های مختلف ${category.title} را مشاهده کن.`}
      />
    </main>
  );
}

export default ClothingProductsPage;
