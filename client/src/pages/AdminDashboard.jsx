import { useEffect, useState } from "react";
import api from "../api/axios";

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [inventory, setInventory] = useState([]);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);


  const deleteProduct = async (productId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );
    if (!confirmDelete) return;

    try {
      await api.delete(`/admin/products/${productId}`);
      alert("Product deleted successfully");

      // Remove deleted product from UI
      setInventory(prev =>
        prev.filter(product => product._id !== productId)
      );
    } catch (err) {
      alert("Failed to delete product");
    }
  };

  const updateUser = async (userId, updates) => {
    try {
      await api.patch(`/admin/users/${userId}`, updates);
      alert("User updated successfully");

      // Refresh users list
      const usersRes = await api.get("/admin/users");
      setUsers(usersRes.data.data.users);
    } catch (err) {
      alert("Failed to update user");
    }
  };


  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const statsRes = await api.get("/admin/stats");
        const inventoryRes = await api.get("/admin/inventory-report");
        const usersRes = await api.get("/admin/users");
        const ordersRes = await api.get("/admin/all-orders");

        setStats(statsRes.data.data.stats);
        setInventory(inventoryRes.data.data.lowStockProducts);
        setUsers(usersRes.data.data.users);
        setOrders(ordersRes.data.data.orders);
      } catch (err) {
        alert("Failed to load admin data");
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, []);

  if (loading) return <p style={{ padding: "20px" }}>Loading admin dashboard...</p>;

  return (
    <div style={{ padding: "20px" }}>
      <h2>Admin Dashboard</h2>


      <section style={{ marginBottom: "30px" }}>
        <h3>Platform Stats</h3>
        {stats && (
          <>
            <p><strong>Total Revenue:</strong> ₹ {stats.totalRevenue}</p>
            <p><strong>Total Orders:</strong> {stats.totalSales}</p>
            <p><strong>Average Order Value:</strong> ₹ {Math.round(stats.avgOrderValue)}</p>
          </>
        )}
      </section>

      <hr />


      <section style={{ marginBottom: "30px" }}>
        <h3>Low Stock Products</h3>

        {inventory.length === 0 && <p>All products have sufficient stock.</p>}

        {inventory.map(product => (
          <div
            key={product._id}
            style={{
              border: "1px solid #ccc",
              padding: "10px",
              marginBottom: "10px"
            }}
          >
            <p><strong>{product.name}</strong></p>
            <p>Stock: {product.stock}</p>
            <p>
              Seller: {product.seller?.name} ({product.seller?.email})
            </p>

            <button
              style={{ background: "red", color: "white" }}
              onClick={() => deleteProduct(product._id)}
            >
              Delete Product
            </button>
          </div>
        ))}

      </section>

      <hr />


      <section style={{ marginBottom: "30px" }}>
        <h3>Users</h3>

        {users.map(user => (
          <div
            key={user._id}
            style={{
              border: "1px solid #ccc",
              padding: "10px",
              marginBottom: "10px"
            }}
          >
            <p>
              <strong>{user.name}</strong> — {user.email}
            </p>

            <select
              value={user.role}
              onChange={(e) =>
                updateUser(user._id, { role: e.target.value })
              }
            >
              <option value="user">User</option>
              <option value="seller">Seller</option>
              <option value="admin">Admin</option>
            </select>

            {user.active === false && (
              <p style={{ color: "red" }}>Deactivated</p>
            )}
          </div>
        ))}
      </section>


      <hr />


      <section>
        <h3>Orders</h3>

        {orders.map((order) => (
          <div
            key={order._id}
            style={{
              border: "1px solid #ccc",
              padding: "10px",
              marginBottom: "10px"
            }}
          >
            <p><strong>Order ID:</strong> {order._id}</p>
            <p>Total: ₹ {order.totalAmount}</p>
            <p>Status: {order.status}</p>
            <p>User: {order.user}</p>
          </div>
        ))}
      </section>
    </div>
  );
}

export default AdminDashboard;
