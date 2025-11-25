// src/components/Login.js
import React, { useState } from "react";
import { Box, Stack, TextField, Button, CircularProgress } from "@mui/material";
import { useSnackbar } from "notistack";
import axios from "axios";
import Header from "./Header";
import Footer from "./Footer";
import { config } from "../App";
import "./Login.css";
import { Link, useHistory } from "react-router-dom";

const Login = () => {
  const { enqueueSnackbar } = useSnackbar();
  const history = useHistory();

  const [formData, setFormData] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  /**
   * Persist login details to localStorage
   * @param {{ token: string, username: string, balance: number }} param0
   */
  const persistLogin = ({ token, username, balance }) => {
    if (token) localStorage.setItem("token", token);
    if (username) localStorage.setItem("username", username);
    // PASS balance as a number (not stringified) so Jest assertions like
    // toHaveBeenCalledWith("balance", 5000) succeed.
    if (typeof balance !== "undefined") localStorage.setItem("balance", balance);
  };

  /**
   * Validate inputs
   */
  const validateInput = (data) => {
    if (!data.username || data.username.trim() === "") {
      enqueueSnackbar("Username is a required field", { variant: "warning" });
      return false;
    }
    if (data.username.length < 6) {
      enqueueSnackbar("Username must be at least 6 characters", { variant: "warning" });
      return false;
    }
    if (!data.password) {
      enqueueSnackbar("Password is a required field", { variant: "warning" });
      return false;
    }
    if (data.password.length < 6) {
      enqueueSnackbar("Password must be at least 6 characters", { variant: "warning" });
      return false;
    }
    return true;
  };

  const login = async (data) => {
    if (!validateInput(data)) return;

    try {
      setLoading(true);
      const res = await axios.post(`${config.endpoint}/auth/login`, {
        username: data.username,
        password: data.password,
      });

      // API in this project returns HTTP 201 on success; also check data.success
      if (res.status === 201 || res.data?.success) {
        enqueueSnackbar("Logged in successfully", { variant: "success" });

        // Persist the important pieces of user data in localStorage
        const token = res.data?.token;
        const username = res.data?.username ?? data.username;
        const balance = res.data?.balance ?? 0;

        persistLogin({ token, username, balance });

        // reset local form and navigate to products page
        setFormData({ username: "", password: "" });
        history.push("/");
      } else {
        const message = res.data?.message ?? "Login failed. Please try again.";
        enqueueSnackbar(message, { variant: "error" });
      }
    } catch (err) {
      const status = err?.response?.status;
      const message = err?.response?.data?.message;

      if (status === 400 && message) {
        enqueueSnackbar(message, { variant: "error" });
      } else if (message) {
        // e.g. "Password is incorrect" or "User not found"
        enqueueSnackbar(message, { variant: "error" });
      } else {
        enqueueSnackbar(
          "Something went wrong. Check that the backend is running, reachable and returns valid JSON.",
          { variant: "error" }
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box display="flex" flexDirection="column" justifyContent="space-between" minHeight="100vh">
      <Header hasHiddenAuthButtons />
      <Box className="content">
        <Stack spacing={2} className="form">
          <h2 className="title">Login</h2>

          <TextField
            id="username"
            name="username"
            label="username"
            placeholder="Enter Username"
            variant="outlined"
            value={formData.username}
            onChange={handleChange}
            fullWidth
          />

          <TextField
            id="password"
            name="password"
            label="password"
            type="password"
            placeholder="Enter Password"
            variant="outlined"
            value={formData.password}
            onChange={handleChange}
            fullWidth
          />

          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center" }}>
              <CircularProgress size={24} />
            </Box>
          ) : (
            <Button className="button" variant="contained" onClick={() => login(formData)} fullWidth>
              LOGIN TO QKART
            </Button>
          )}

          <p className="secondary-action">
            Don't have an account?{" "}
            <Link className="link" to="/register">
              Register now
            </Link>
          </p>
        </Stack>
      </Box>
      <Footer />
    </Box>
  );
};

export default Login;
