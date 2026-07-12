import React, { useState } from "react";
import styles from "../Login.module.css";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { toast, Bounce } from "react-toastify";
import api from "../lib/api";
import { useAuth } from "../auth/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, login } = useAuth();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    role: "student",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { email, password, role } = formData;

    if (!email || !password || !role) {
      alert("Please fill all fields!");
      return;
    }

    try {
      const res = await api.post("/login", {
        email,
        password,
        role,
      });
      if (res.data && res.data.success) {
        login(res.data);
        setFormData({
          email: "",
          password: "",
          role: "student",
        });
        toast.success("Login success", {
          position: "top-center",
          autoClose: 2000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          theme: "light",
          transition: Bounce,
        });
        navigate(location.state?.from?.pathname || "/app", { replace: true });
      }
    } catch (err) {
      if (err.response) {
        if (err.response.status === 401) {
          alert(err.response.data?.message || "Invalid email or password");
        } else {
          alert(err.response.data?.message || `Error ${err.response.status}`);
        }
      } else {
        alert("Network error. Please try again.");
      }
    }
  };

  if (isAuthenticated) {
    return <Navigate to="/app" replace />;
  }

  return (
    <div className={styles["auth-page"]}>
      <div className={styles["auth-card"]}>
        <section
          className={`${styles["auth-panel"]} ${styles["auth-panelBrand"]}`}
        >
          <div>
            <p className={styles.brandKicker}>Hostel Hub</p>
            <h1 className={styles.brandTitle}>Welcome back.</h1>
            <p className={styles.brandText}>
              Sign in as a student or warden to continue managing hostel life,
              room operations, complaints, and fee activity.
            </p>
          </div>

          <div className={styles.brandStats}>
            <div className={styles.brandStat}>
              <strong>2 Roles</strong>
              <span>Student and warden access</span>
            </div>
            <div className={styles.brandStat}>
              <strong>1 Dashboard</strong>
              <span>Profile, rooms, fees and complaints</span>
            </div>
          </div>
        </section>

        <section className={`${styles["auth-panel"]} ${styles["authPanelForm"]}`}>
          <div className={styles["login-container"]}>
            <div className={styles["login-logo"]}>
              <h1>Sign In</h1>
              <p>Use your role-based account credentials to enter the portal.</p>
            </div>

            <form className={styles["login-form"]} onSubmit={handleSubmit}>
              <div className={styles["form-group"]}>
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className={styles["form-group"]}>
                <label htmlFor="password">Password</label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className={styles["form-group"]}>
                <label htmlFor="role">Role</label>
                <select
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  required
                >
                  <option value="student">Student</option>
                  <option value="warden">Warden</option>
                </select>
              </div>

              <button type="submit" className={styles["btn-login"]}>
                Login
              </button>
            </form>

            <div className={styles["register-link"]}>
              Do not have an account? <Link to="/register">Create one here</Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
