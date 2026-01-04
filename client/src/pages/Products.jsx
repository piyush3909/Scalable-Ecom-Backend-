import CategorySection from "../components/CategorySection";

function Products() {
  return (
    <div style={{ padding: "20px" }}>
      <h2>Welcome to Our Store</h2>

      <CategorySection category="Electronics" />
      <CategorySection category="Clothing" />
      <CategorySection category="Beauty" />
      <CategorySection category="Home" />
      <CategorySection category="Books" />
    </div>
  );
}

export default Products;
