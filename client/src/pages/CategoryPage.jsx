import { useEffect, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/axios";

function CategoryPage() {
  const { category } = useParams();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [nextCursor, setNextCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);

  const loaderRef = useRef(null);

  const fetchProducts = async (cursor = null) => {
    try {
      if (!cursor) setLoading(true);

      const params = {
        category,
        limit: 12
      };

      if (cursor) params.cursor = cursor;

      const res = await api.get("/products", { params });

      const fetchedProducts = res.data?.data?.products || [];

      setProducts(prev =>
        cursor ? [...prev, ...fetchedProducts] : fetchedProducts
      );

      setNextCursor(res.data.pagination?.nextCursor || null);
      setHasMore(res.data.pagination?.hasMore || false);
    } catch (err) {
      console.error("Failed to load category products", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setProducts([]);
    setNextCursor(null);
    fetchProducts();
  }, [category]);

  // Vertical infinite scroll
  useEffect(() => {
    if (!hasMore) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !loading) {
          fetchProducts(nextCursor);
        }
      },
      { threshold: 1 }
    );

    if (loaderRef.current) {
      observer.observe(loaderRef.current);
    }

    return () => observer.disconnect();
  }, [nextCursor, hasMore, loading]);

  return (
    <div style={{ padding: "20px" }}>
      <h2>{category}</h2>

      <Link to="/">← Back to Home</Link>

      {loading && products.length === 0 && <p>Loading products...</p>}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
          gap: "20px",
          marginTop: "20px"
        }}
      >
        {products.map(product => (
          <div
            key={product._id}
            style={{
              border: "1px solid #ccc",
              padding: "10px"
            }}
          >
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              style={{
                width: "100%",
                height: "160px",
                objectFit: "cover"
              }}
            />

            <h4>{product.name}</h4>
            <p>₹ {product.price}</p>

            <Link to={`/product/${product._id}`}>View</Link>
          </div>
        ))}
      </div>

      {/* INFINITE SCROLL TRIGGER */}
      {hasMore && (
        <div
          ref={loaderRef}
          style={{ height: "1px", marginTop: "20px" }}
        />
      )}
    </div>
  );
}

export default CategoryPage;
