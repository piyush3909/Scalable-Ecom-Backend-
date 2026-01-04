import { useEffect, useState } from "react";
import api from "../api/axios";

function Cart() {
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [address, setAddress] = useState("");
    const [placingOrder, setPlacingOrder] = useState(false);

    const fetchCart = async () => {
        try {
            const res = await api.get("/cart");
            setCart(res.data.data.cart);
        } catch (err) {
            setError("Failed to load cart");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCart();
    }, []);

    const removeItem = async (productId) => {
        try {
            await api.delete("/cart", {
                data: { productId }
            });
            fetchCart(); // refresh cart after removal
        } catch (err) {
            alert("Failed to remove item");
        }
    };

    const handleCheckout = async () => {
        if (!address.trim()) {
            alert("Please enter shipping address");
            return;
        }

        try {
            setPlacingOrder(true);
            await api.post("/orders/checkout", {
                shippingAddress: address
            });
            alert("Order placed successfully");
            setAddress("");
            fetchCart(); // cart will now be empty
        } catch (err) {
            alert(err.response?.data?.message || "Checkout failed");
        } finally {
            setPlacingOrder(false);
        }
    };


    if (loading) return <p style={{ padding: "20px" }}>Loading cart...</p>;
    if (error) return <p style={{ color: "red" }}>{error}</p>;

    if (!cart || cart.items.length === 0) {
        return <p style={{ padding: "20px" }}>Your cart is empty</p>;
    }

    return (
        <div style={{ padding: "20px" }}>
            <h2>My Cart</h2>

            {cart.items.map((item) => (
                <div
                    key={item.product._id}
                    style={{
                        border: "1px solid #ccc",
                        padding: "10px",
                        marginBottom: "10px",
                        display: "flex",
                        gap: "15px",
                        alignItems: "center"
                    }}
                >
                    {/* Product Image */}
                    <img
                        src={item.product.image}
                        alt={item.product.name}
                        style={{
                            width: "80px",
                            height: "80px",
                            objectFit: "cover"
                        }}
                    />

                    <div>
                        <h4>{item.product.name}</h4>
                        <p>Price: ₹ {item.product.price}</p>
                        <p>Quantity: {item.quantity}</p>

                        <button onClick={() => removeItem(item.product._id)}>
                            Remove
                        </button>
                    </div>
                </div>
            ))}


            <h3>Total: ₹ {cart.totalPrice}</h3>
            <div style={{ marginTop: "20px" }}>
                <h4>Shipping Address</h4>
                <textarea
                    rows="3"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    style={{ width: "300px" }}
                />

                <br /><br />

                <button onClick={handleCheckout} disabled={placingOrder}>
                    {placingOrder ? "Placing Order..." : "Place Order"}
                </button>
            </div>

        </div>
    );
}

export default Cart;
