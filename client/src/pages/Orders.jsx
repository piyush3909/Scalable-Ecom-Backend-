import { useEffect, useState } from "react";
import api from "../api/axios";

function Orders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const res = await api.get("/orders/my-orders");
                setOrders(res.data.data.orders);
            } catch (err) {
                alert("Failed to load orders");
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, []);

    if (loading) return <p style={{ padding: "20px" }}>Loading orders...</p>;

    if (orders.length === 0) {
        return <p style={{ padding: "20px" }}>No orders found</p>;
    }

    return (
        <div style={{ padding: "20px" }}>
            <h2>My Orders</h2>

            {orders.map((order) => (
                <div
                    key={order._id}
                    style={{
                        border: "1px solid #ccc",
                        padding: "10px",
                        marginBottom: "15px"
                    }}
                >
                    <p><strong>Order ID:</strong> {order._id}</p>
                    <p><strong>Total:</strong> ₹ {order.totalAmount}</p>
                    <p><strong>Status:</strong> {order.status}</p>
                    <p><strong>Address:</strong> {order.shippingAddress}</p>

                    <h4>Items</h4>
                    {order.items.map((item, idx) => (
                        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                            <img
                                src={item.product.image}
                                alt={item.product.name}
                                style={{ width: "60px", height: "60px", objectFit: "cover" }}
                            />

                            <div>
                                <p><strong>{item.product.name}</strong></p>
                                <p>
                                    {item.quantity} × ₹ {item.price}
                                </p>
                            </div>
                        </div>

                    ))}
                </div>
            ))}
        </div>
    );
}

export default Orders;
