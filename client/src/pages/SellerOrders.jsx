import { useEffect, useState, useContext } from "react";
import api from "../api/axios";
import { AuthContext } from "../context/AuthContext";

function SellerOrders() {
  const { user } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusMap, setStatusMap] = useState({});

  const fetchOrders = async () => {
    try {
      const res = await api.get("/orders/seller");
      const fetchedOrders = res.data.data.orders;

      setOrders(fetchedOrders);

      // Initialize local status state
      const map = {};
      fetchedOrders.forEach(order => {
        order.items.forEach(item => {
          map[item._id] = item.deliveryStatus;
        });
      });
      setStatusMap(map);
    } catch {
      alert("Failed to load seller orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = (itemId, value) => {
    setStatusMap(prev => ({
      ...prev,
      [itemId]: value
    }));
  };

  const updateStatus = async (orderId, itemId) => {
    try {
      await api.patch(`/orders/${orderId}/items/${itemId}`, {
        deliveryStatus: statusMap[itemId]
      });
      alert("Delivery status updated");
      fetchOrders();
    } catch {
      alert("Failed to update status");
    }
  };

  if (loading) return <p style={{ padding: "20px" }}>Loading orders...</p>;

  return (
    <div style={{ padding: "20px" }}>
      <h2>My Orders</h2>

      {orders.length === 0 && <p>No orders found</p>}

      {orders.map(order => (
        <div
          key={order._id}
          style={{
            border: "1px solid #ccc",
            padding: "10px",
            marginBottom: "15px"
          }}
        >
          <p><strong>Order ID:</strong> {order._id}</p>
          <p><strong>Buyer:</strong> {order.user?.email}</p>

          <hr />

          {order.items
            .filter(
              item => item.seller && item.seller.toString() === user._id
            )
            .map(item => (
              <div
                key={item._id}
                style={{
                  border: "1px dashed #aaa",
                  padding: "10px",
                  marginBottom: "10px",
                  display: "flex",
                  gap: "12px",
                  alignItems: "center"
                }}
              >
                {/* PRODUCT IMAGE */}
                {item.product ? (
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    style={{
                      width: "70px",
                      height: "70px",
                      objectFit: "cover",
                      borderRadius: "4px",
                      border: "1px solid #ccc"
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: "70px",
                      height: "70px",
                      background: "#eee",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "12px",
                      color: "#666"
                    }}
                  >
                    No Image
                  </div>
                )}

                {/* PRODUCT INFO */}
                <div>
                  <p>
                    <strong>Product:</strong>{" "}
                    {item.product?.name || "Product removed"}
                  </p>
                  <p><strong>Quantity:</strong> {item.quantity}</p>
                  <p><strong>Price:</strong> ₹ {item.price}</p>

                  <select
                    value={statusMap[item._id]}
                    onChange={(e) =>
                      handleStatusChange(item._id, e.target.value)
                    }
                  >
                    <option value="pending">Pending</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                  </select>

                  <button
                    style={{ marginLeft: "10px" }}
                    onClick={() => updateStatus(order._id, item._id)}
                  >
                    Update
                  </button>
                </div>
              </div>
            ))}
        </div>
      ))}
    </div>
  );
}

export default SellerOrders;
