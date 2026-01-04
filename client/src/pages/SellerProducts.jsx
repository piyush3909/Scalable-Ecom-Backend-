import { useEffect, useState } from "react";
import api from "../api/axios";

function SellerProducts() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState(null);

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        price: "",
        category: "Electronics",
        stock: "",
        image: null
    });

    const fetchProducts = async () => {
        try {
            const res = await api.get("/products/my-products");
            setProducts(res.data.data.products);
        } catch {
            alert("Failed to load products");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    const handleChange = (e) => {
        const { name, value, files } = e.target;
        if (name === "image") {
            setFormData({ ...formData, image: files[0] });
        } else {
            setFormData({ ...formData, [name]: value });
        }
    };

    const submitProduct = async (e) => {
        e.preventDefault();

        try {
            const data = new FormData();
            data.append("name", formData.name);
            data.append("description", formData.description);
            data.append("price", formData.price);
            data.append("category", formData.category);
            data.append("stock", formData.stock);

            if (formData.image) {
                data.append("image", formData.image);
            }

            if (editingId) {
                // UPDATE
                await api.patch(`/products/${editingId}`, data);
                alert("Product updated");
            } else {
                // CREATE
                await api.post("/products", data);
                alert("Product created");
            }

            resetForm();
            fetchProducts();
        } catch (err) {
            alert(err.response?.data?.message || "Operation failed");
        }
    };

    const editProduct = (product) => {
        setEditingId(product._id);
        setFormData({
            name: product.name,
            description: product.description,
            price: product.price,
            category: product.category,
            stock: product.stock,
            image: null
        });
    };

    const resetForm = () => {
        setEditingId(null);
        setFormData({
            name: "",
            description: "",
            price: "",
            category: "Electronics",
            stock: "",
            image: null
        });
    };

    const deleteProduct = async (id) => {
        if (!window.confirm("Delete this product?")) return;
        await api.delete(`/products/${id}`);
        fetchProducts();
    };

    if (loading) return <p style={{ padding: "20px" }}>Loading...</p>;

    return (
        <div style={{ padding: "20px" }}>
            <h2>Seller Dashboard</h2>
            <p>
                <a href="/seller/orders">View My Orders</a>
            </p>
            {/* FORM */}
            <form onSubmit={submitProduct} style={{ marginBottom: "30px" }}>
                <h3>{editingId ? "Edit Product" : "Create Product"}</h3>

                <input
                    name="name"
                    placeholder="Name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                /><br /><br />

                <textarea
                    name="description"
                    placeholder="Description"
                    value={formData.description}
                    onChange={handleChange}
                    required
                /><br /><br />

                <input
                    type="number"
                    name="price"
                    placeholder="Price"
                    value={formData.price}
                    onChange={handleChange}
                    required
                /><br /><br />

                <select name="category" value={formData.category} onChange={handleChange}>
                    <option>Electronics</option>
                    <option>Clothing</option>
                    <option>Home</option>
                    <option>Books</option>
                    <option>Beauty</option>
                </select><br /><br />

                <input
                    type="number"
                    name="stock"
                    placeholder="Stock"
                    value={formData.stock}
                    onChange={handleChange}
                    required
                /><br /><br />

                <input
                    type="file"
                    name="image"
                    accept="image/*"
                    onChange={handleChange}
                /><br /><br />

                <button type="submit">
                    {editingId ? "Update Product" : "Create Product"}
                </button>

                {editingId && (
                    <button type="button" onClick={resetForm} style={{ marginLeft: "10px" }}>
                        Cancel
                    </button>
                )}
            </form>

            {/* PRODUCT LIST */}
            <h3>My Products</h3>

            {products.map((product) => (
                <div
                    key={product._id}
                    style={{
                        border: "1px solid #ccc",
                        padding: "10px",
                        marginBottom: "10px",
                        display: "flex",
                        gap: "15px",
                        alignItems: "center"
                    }}
                >
                    <img
                        src={product.image}
                        alt={product.name}
                        style={{ width: "80px", height: "80px", objectFit: "cover" }}
                    />

                    <div>
                        <h4>{product.name}</h4>
                        <p>₹ {product.price}</p>
                        <p>Stock: {product.stock}</p>

                        <button onClick={() => editProduct(product)}>Edit</button>
                        <button
                            onClick={() => deleteProduct(product._id)}
                            style={{ marginLeft: "10px" }}
                        >
                            Delete
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}

export default SellerProducts;
