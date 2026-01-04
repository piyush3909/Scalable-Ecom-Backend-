import { useEffect, useState, useContext } from "react";
import api from "../api/axios";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

function Profile() {
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: ""
  });

  const [passwordData, setPasswordData] = useState({
    passwordCurrent: "",
    password: "",
    passwordConfirm: ""
  });

  // Fetch profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get("/users/me");
        const userData = res.data.data.user;

        setUser(userData);
        setFormData({
          name: userData.name || "",
          email: userData.email || "",
          phone: userData.phone || ""
        });
      } catch {
        alert("Failed to load profile");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // Profile change handler
  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Password change handler
  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({ ...prev, [name]: value }));
  };

  // Update profile
  const updateProfile = async () => {
    try {
      setSaving(true);
      const res = await api.patch("/users/updateMe", formData);
      setUser(res.data.data.user);
      setEditMode(false);
      alert("Profile updated successfully");
    } catch (err) {
      alert(err.response?.data?.message || "Profile update failed");
    } finally {
      setSaving(false);
    }
  };

  // Update password
  const updatePassword = async (e) => {
    e.preventDefault();

    if (passwordData.password !== passwordData.passwordConfirm) {
      return alert("Passwords do not match");
    }

    try {
      await api.patch("/users/updateMyPassword", passwordData);
      alert("Password updated successfully");

      setPasswordData({
        passwordCurrent: "",
        password: "",
        passwordConfirm: ""
      });
    } catch (err) {
      alert(err.response?.data?.message || "Password update failed");
    }
  };

  // Deactivate account
  const deactivateAccount = async () => {
    const confirm = window.confirm(
      "This will deactivate your account. Are you sure?"
    );
    if (!confirm) return;

    try {
      await api.delete("/users/deleteMe");
      alert("Account deactivated");
      await logout();
      navigate("/login");
    } catch {
      alert("Failed to deactivate account");
    }
  };

  if (loading) return <p style={{ padding: "20px" }}>Loading profile...</p>;

  return (
    <div style={{ maxWidth: "500px", margin: "30px auto" }}>
      <h2>My Profile</h2>

      {/* PROFILE INFO */}
      {!editMode ? (
        <>
          <p><strong>Name:</strong> {user.name}</p>
          <p><strong>Email:</strong> {user.email}</p>
          {user.phone && <p><strong>Phone:</strong> {user.phone}</p>}
          <p><strong>Role:</strong> {user.role}</p>

          <button onClick={() => setEditMode(true)}>
            Edit Profile
          </button>
        </>
      ) : (
        <>
          <input
            name="name"
            value={formData.name}
            onChange={handleProfileChange}
            placeholder="Name"
          />
          <input
            name="email"
            value={formData.email}
            onChange={handleProfileChange}
            placeholder="Email"
          />
          <input
            name="phone"
            value={formData.phone}
            onChange={handleProfileChange}
            placeholder="Phone"
          />

          <div style={{ marginTop: "10px" }}>
            <button onClick={updateProfile} disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </button>
            <button
              style={{ marginLeft: "10px" }}
              onClick={() => setEditMode(false)}
            >
              Cancel
            </button>
          </div>
        </>
      )}

      <hr style={{ margin: "30px 0" }} />

      {/* CHANGE PASSWORD */}
      <h3>Change Password</h3>

      <form onSubmit={updatePassword}>
        <input
          type="password"
          name="passwordCurrent"
          placeholder="Current password"
          value={passwordData.passwordCurrent}
          onChange={handlePasswordChange}
          required
        />

        <input
          type="password"
          name="password"
          placeholder="New password"
          value={passwordData.password}
          onChange={handlePasswordChange}
          required
        />

        <input
          type="password"
          name="passwordConfirm"
          placeholder="Confirm new password"
          value={passwordData.passwordConfirm}
          onChange={handlePasswordChange}
          required
        />

        <button type="submit">
          Update Password
        </button>
      </form>

      <hr style={{ margin: "30px 0" }} />

      {/* DANGER ZONE */}
      <h3 style={{ color: "red" }}>Danger Zone</h3>
      <button
        style={{ background: "red", color: "white" }}
        onClick={deactivateAccount}
      >
        Deactivate Account
      </button>
    </div>
  );
}

export default Profile;
