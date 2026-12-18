import ProductList from "../../components/productList/ProductList";

function ClothingPage({ searchTerm, products, loading, error }) {
  return (
    <main>
      <ProductList
        products={products}
        searchTerm={searchTerm}
        categoryId="clothing"
        title="انواع لباس زنانه"
        description="مدل‌های مختلف لباس را مشاهده و انتخاب کن."
        loading={loading}
        error={error}
      />
    </main>
  );
}

export default ClothingPage;
