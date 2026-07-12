import React, { useState } from "react";
import styles from "../Register.module.css";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { toast, Bounce } from "react-toastify";
import api from "../lib/api";
import { useAuth } from "../auth/AuthContext";

export default function Register() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [formData, setFormData] = useState({
    username: "",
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

    const username = formData.username?.trim();
    const email = formData.email?.trim();
    const password = formData.password?.trim();
    const role = formData.role?.trim();

    const emailOk = /\S+@\S+\.\S+/.test(email);
    if (!username || !email || !password || !role) {
      alert("Please fill all fields!");
      return;
    }
    if (!emailOk) {
      alert("Please enter a valid email address.");
      return;
    }

    try {
      const res = await api.post("/register", {
        username,
        email,
        password,
        role,
      });

      if (res.data?.success) {
        toast.success("Registration successful", {
          position: "top-center",
          autoClose: 2000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          theme: "light",
          transition: Bounce,
        });
        setFormData({ username: "", email: "", password: "", role: "student" });
        navigate("/login");
      } else {
        alert(res.data?.message || "Registration failed");
      }
    } catch (err) {
      const apiMsg = err?.response?.data?.message || err?.response?.data?.error;
      console.error("Registration error:", err);
      alert(apiMsg || "Server error. Please try again later.");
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
            <h1 className={styles.brandTitle}>Create your access.</h1>
            <p className={styles.brandText}>
              Set up a student or warden account to use the role-based hostel
              dashboard and connected services.
            </p>
          </div>

          <div className={styles.brandStats}>
            <div className={styles.brandStat}>
              <strong>Fast Setup</strong>
              <span>Create your role-based account in one step</span>
            </div>
            <div className={styles.brandStat}>
              <strong>Secure Access</strong>
              <span>JWT login with protected student and warden routes</span>
            </div>
          </div>
        </section>

        <section className={styles["auth-panel"]}>
          <div className={styles["register-container"]}>
            <div className={styles["register-logo"]}>
              <h1>Register</h1>
              <p>Fill in your details and choose the role you need.</p>
            </div>

            <form className={styles["register-form"]} onSubmit={handleSubmit}>
              <div className={styles["form-group"]}>
                <label htmlFor="username">Username</label>
                <input
                  type="text"
                  id="username"
                  name="username"
                  placeholder="Enter your username"
                  value={formData.username}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className={styles["form-group"]}>
                <label htmlFor="email">Email Address</label>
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
                  placeholder="Create a strong password"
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

              <button type="submit" className={styles["btn-register"]}>
                Register Now
              </button>
            </form>

            <div className={styles["login-link"]}>
              Already have an account? <Link to="/login">Login here</Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
