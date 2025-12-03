// src/components/Login.js
import React, { useState } from "react";
import {
  Box,
  Stack,
  TextField,
  Button,
  CircularProgress,
} from "@mui/material";
import { useSnackbar } from "notistack";
import axios from "axios";
import { useHistory, Link } from "react-router-dom";

import { config } from "../App";
import Header from "./Header";
import Footer from "./Footer";
import "./Login.css";

const Login = () => {
  const { enqueueSnackbar } = useSnackbar();
  const history = useHistory();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  /**
   * Validate the input values so that any bad or illegal values are not passed to the backend.
   *
   * @param {{ username: string, password: string }} data
   *
   * @returns {boolean}
   *
   * Conditions (from problem statement):
   * - Username is required  -> "Username is a required field"
   * - Password is required  -> "Password is a required field"
   */
  const validateInput = (data) => {
    if (!data.username) {
      enqueueSnackbar("Username is a required field", {
        variant: "warning",
      });
      return false;
    }

    if (!data.password) {
      enqueueSnackbar("Password is a required field", {
        variant: "warning",
      });
      return false;
    }

    return true;
  };

  /**
   * Store login information in localStorage
   *
   * @param {string} token
   * @param {string} username
   * @param {number|string} balance
   */
  const persistLogin = (token, username, balance) => {
    localStorage.setItem("token", token);
    localStorage.setItem("username", username);
    localStorage.setItem("balance", balance);
  };

  /**
   * Perform the Login API call
   *
   * POST /auth/login
   */
  const login = async (data) => {
    if (!validateInput(data)) return;

    try {
      setLoading(true);

      const response = await axios.post(
        `${config.endpoint}/auth/login`,
        {
          username: data.username,
          password: data.password,
        }
      );

      // Example success response:
      // HTTP 201
      // { success: true, token, username, balance }
      if (response.status === 201 && response.data.success) {
        enqueueSnackbar("Logged in successfully", {
          variant: "success",
        });

        const { token, username, balance } = response.data;
        persistLogin(token, username, balance);

        // Navigate to products page
        history.push("/");

      } else {
        // Fallback if backend sends unexpected structure
        enqueueSnackbar("Login failed. Please try again.", {
          variant: "error",
        });
      }
    } catch (error) {
      if (error.response && error.response.status === 400) {
        // Backend-provided error message, e.g. "Password is incorrect"
        enqueueSnackbar(error.response.data.message, {
          variant: "error",
        });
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
    <Box
      display="flex"
      flexDirection="column"
      justifyContent="space-between"
      minHeight="100vh"
    >
      <Header hasHiddenAuthButtons />

      <Box className="content">
        <Stack spacing={2} className="form">
          <h2 className="title">Login</h2>

          <TextField
            id="username"
            label="Username"
            name="username"
            placeholder="Enter Username"
            variant="outlined"
            fullWidth
            value={formData.username}
            onChange={handleChange}
          />

          <TextField
            id="password"
            label="Password"
            name="password"
            type="password"
            placeholder="Enter Password"
            variant="outlined"
            fullWidth
            value={formData.password}
            onChange={handleChange}
          />

          {loading ? (
            <Box display="flex" justifyContent="center">
              <CircularProgress size={24} />
            </Box>
          ) : (
            <Button
              className="button"
              variant="contained"
              fullWidth
              onClick={() => login(formData)}
            >
              Login to QKart
            </Button>
          )}

          <p className="secondary-action">
            Don&apos;t have an account?{" "}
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
