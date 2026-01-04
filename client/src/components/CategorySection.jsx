import { useEffect, useRef, useState, useMemo } from "react";
import api from "../api/axios";
import { Link } from "react-router-dom";

function CategorySection({ category }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [nextCursor, setNextCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  const loaderRef = useRef(null);
  const isScrollingRef = useRef(false);

  const fetchProducts = async (cursor = null) => {
    try {
      if (!cursor) setLoading(true);

      const params = { category, limit: 10 };
      if (cursor) params.cursor = cursor;

      const res = await api.get("/products", { params });
      const fetchedProducts = res.data?.data?.products || [];

      setProducts(prev =>
        cursor ? [...prev, ...fetchedProducts] : fetchedProducts
      );

      setNextCursor(res.data.pagination?.nextCursor || null);
      setHasMore(res.data.pagination?.hasMore || false);
    } catch (err) {
      console.error(`Failed to load ${category}`, err);
    } finally {
      setLoading(false);
      setIsInitialLoad(false);
    }
  };

  /* INITIAL LOAD */
  useEffect(() => {
    setProducts([]);
    setNextCursor(null);
    setIsInitialLoad(true);
    fetchProducts();
  }, [category]);

  /* INFINITE SCROLL OBSERVER */
  useEffect(() => {
    if (!hasMore) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (
          entry.isIntersecting &&
          !loading &&
          !isInitialLoad &&
          !isScrollingRef.current
        ) {
          fetchProducts(nextCursor);
        }
      },
      { threshold: 1 }
    );

    if (loaderRef.current) observer.observe(loaderRef.current);
    return () => observer.disconnect();
  }, [nextCursor, hasMore, loading, isInitialLoad]);

  /* MEMOIZED PRODUCT CARDS */
  const renderedProducts = useMemo(() => {
    return products.map(product => (
      <div
        key={product._id}
        style={{
          minWidth: "180px",
          flexShrink: 0,
          border: "1px solid #ccc",
          padding: "10px"
        }}
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          decoding="async"
          style={{
            width: "100%",
            height: "120px",
            objectFit: "cover"
          }}
        />
        <h4 style={{ fontSize: "14px" }}>{product.name}</h4>
        <p>₹ {product.price}</p>
        <Link to={`/product/${product._id}`}>View</Link>
      </div>
    ));
  }, [products]);

  if (loading && products.length === 0) {
    return <p style={{ padding: "10px" }}>Loading {category}...</p>;
  }

  if (products.length === 0) return null;

  return (
    <div style={{ marginBottom: "30px" }}>
      {/* HEADER */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "10px"
        }}
      >
        <h3>{category}</h3>
        <Link to={`/category/${category}`}>View All</Link>
      </div>

      {/* HORIZONTAL SCROLL CONTAINER */}
      <div
        style={{
          display: "flex",
          gap: "15px",
          overflowX: "auto",
          scrollBehavior: "smooth",
          willChange: "transform",
          WebkitOverflowScrolling: "touch"
        }}
        onScroll={() => {
          isScrollingRef.current = true;
          clearTimeout(isScrollingRef.current._t);
          isScrollingRef.current._t = setTimeout(() => {
            isScrollingRef.current = false;
          }, 150);
        }}
      >
        {renderedProducts}

        {/* INFINITE SCROLL TRIGGER */}
        {hasMore && <div ref={loaderRef} style={{ minWidth: "1px" }} />}
      </div>
    </div>
  );
}

export default CategorySection;
