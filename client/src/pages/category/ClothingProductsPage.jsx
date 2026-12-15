import { Navigate, useParams } from "react-router-dom";
import ProductList from "../../components/productList/ProductList";

function ClothingProductsPage({
  searchTerm,
  products,
  categories,
  loading,
  error,
}) {
  const { slug } = useParams();

  const category = categories.find(
    (item) => item.slug === slug && item.parent_id !== null,
  );

  if (!loading && !category && !error) {
    return <Navigate to="/category/clothing" replace />;
  }

  return (
    <main>
      <ProductList
        products={products}
        searchTerm={searchTerm}
        categoryId={slug}
        title={category ? `محصولات ${category.name}` : "محصولات"}
        description={
          category ? `مدل‌های مختلف ${category.name} را مشاهده کن.` : ""
        }
        loading={loading}
        error={error}
      />
    </main>
  );
}

export default ClothingProductsPage;
