import { Link, useNavigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

function Navbar() {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate("/login");
    };

    return (
        <nav
            style={{
                padding: "10px",
                borderBottom: "1px solid #ccc",
                display: "flex",
                gap: "10px",
                alignItems: "center"
            }}
        >
            {/* Always visible */}
            <Link to="/">Products</Link>

            {/* NOT LOGGED IN */}
            {!user && (
                <>
                    <Link to="/login">Login</Link>
                    <Link to="/signup">Signup</Link>
                </>
            )}

            {/* LOGGED IN */}
            {user && (
                <>
                    <Link to="/cart">Cart</Link>

                    <Link to="/orders">My Orders</Link>
                    <Link to="/profile" style={{ marginRight: "10px" }}>
                        Profile
                    </Link>

                    {user.role === "seller" && (
                        <>
                            

                            <Link to="/seller">My Products</Link>
                            <Link to="/seller/orders">My Orders</Link>
                        </>
                    )}

                    {user.role === "admin" && (
                        <>
                            
                            <Link to="/admin">Admin Dashboard</Link>
                        </>


                    )}

                    <button onClick={handleLogout}>Logout</button>
                </>
            )}
        </nav>
    );
}

export default Navbar;
