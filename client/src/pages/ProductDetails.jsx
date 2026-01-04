import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { AuthContext } from "../context/AuthContext";

function ProductDetails() {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  const [reviewText, setReviewText] = useState("");
  const [rating, setRating] = useState(5);

  // Fetch product + reviews
  useEffect(() => {
    const fetchData = async () => {
      try {
        const productRes = await api.get(`/products/${id}`);
        const reviewRes = await api.get(`/products/${id}/reviews`);

        setProduct(productRes.data.data.product);
        setReviews(reviewRes.data.data.reviews);
      } catch (err) {
        alert("Failed to load product");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  // Add to cart
  const handleAddToCart = async () => {
    if (!user) {
      navigate("/login");
      return;
    }

    try {
      setAdding(true);
      await api.post("/cart", {
        productId: product._id,
        quantity: 1
      });
      alert("Added to cart");
    } catch {
      alert("Failed to add to cart");
    } finally {
      setAdding(false);
    }
  };

  // Submit review
  const submitReview = async (e) => {
    e.preventDefault();

    if (!user) {
      navigate("/login");
      return;
    }

    try {
      await api.post(`/products/${id}/reviews`, {
        review: reviewText,
        rating
      });

      alert("Review added");

      // Reload reviews
      const res = await api.get(`/products/${id}/reviews`);
      setReviews(res.data.data.reviews);

      setReviewText("");
      setRating(5);
    } catch (err) {
      alert(err.response?.data?.message || "Review failed");
    }
  };

  if (loading) return <p style={{ padding: "20px" }}>Loading...</p>;
  if (!product) return <p>Product not found</p>;

  return (
    <div style={{ padding: "20px" }}>
      <h2>{product.name}</h2>

      <img
        src={product.image}
        alt={product.name}
        style={{ width: "300px", height: "300px", objectFit: "cover" }}
      />

      <p><strong>Price:</strong> ₹ {product.price}</p>
      <p><strong>Description:</strong> {product.description}</p>
      <p><strong>Stock:</strong> {product.stock}</p>

      <button onClick={handleAddToCart} disabled={adding}>
        {adding ? "Adding..." : "Add to Cart"}
      </button>

      <hr />

      {/* REVIEWS */}
      <h3>Reviews</h3>

      {reviews.length === 0 && <p>No reviews yet</p>}

      {reviews.map((rev) => (
        <div
          key={rev._id}
          style={{
            border: "1px solid #ccc",
            padding: "10px",
            marginBottom: "10px"
          }}
        >
          <p><strong>Rating:</strong> {rev.rating} ⭐</p>
          <p>{rev.review}</p>
        </div>
      ))}

      <hr />

      {/*ADD REVIEW */}
      {user && user.role === "user" && (
        <form onSubmit={submitReview}>
          <h4>Add a Review</h4>

          <textarea
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            placeholder="Write your review"
            required
          />
          <br /><br />

          <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
            <option value={5}>5 ⭐</option>
            <option value={4}>4 ⭐</option>
            <option value={3}>3 ⭐</option>
            <option value={2}>2 ⭐</option>
            <option value={1}>1 ⭐</option>
          </select>

          <br /><br />

          <button type="submit">Submit Review</button>
        </form>
      )}
    </div>
  );
}

export default ProductDetails;
