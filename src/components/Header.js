// src/components/Header.js
import React from "react";
import { Button, Stack, Avatar } from "@mui/material";
import { useHistory } from "react-router-dom";
import "./Header.css";

const Header = ({ hasHiddenAuthButtons }) => {
  const history = useHistory();

  // Buttons
  const goToExplore = () => history.push("/");
  const goToLogin = () => history.push("/login");
  const goToRegister = () => history.push("/register");

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    localStorage.removeItem("balance");

    // required by assignment → force reload so header rerenders
    window.location.reload();
  };

  // Logged-in state
  const token = localStorage.getItem("token");
  const username = localStorage.getItem("username") || "";
  const balanceStr = localStorage.getItem("balance");
  const balance = balanceStr ? Number(balanceStr) : 0;

  // ---------------- REGISTER / LOGIN page header ----------------
  if (hasHiddenAuthButtons) {
    return (
      <header className="header">
        <div className="header-row">
          <div className="logo" onClick={goToExplore}>
            QKart
          </div>

          <div style={{ marginLeft: "auto" }}>
            <Button variant="text" onClick={goToExplore}>
              Back to explore
            </Button>
          </div>
        </div>
      </header>
    );
  }

  // ---------------- PRODUCTS page header ----------------
  return (
    <header className="header">
      <div className="header-row">
        <div className="logo" onClick={goToExplore}>
          QKart
        </div>

        <div style={{ marginLeft: "auto" }}>
          {!token ? (
            /* LOGGED OUT HEADER */
            <Stack direction="row" spacing={2} alignItems="center">
              <Button variant="text" onClick={goToLogin}>
                LOGIN
              </Button>

              <Button variant="contained" onClick={goToRegister}>
                REGISTER
              </Button>
            </Stack>
          ) : (
            /* LOGGED IN HEADER */
            <Stack direction="row" spacing={2} alignItems="center">
              <Stack direction="row" spacing={1} alignItems="center">
                <Avatar src="avatar.png" alt={username} />

                <div style={{ display: "flex", flexDirection: "column" }}>
                  <strong>{username}</strong>
                  <span style={{ fontSize: "0.85rem" }}>
                    Wallet balance: ₹{balance}
                  </span>
                </div>
              </Stack>

              <Button variant="contained" onClick={logout}>
                LOGOUT
              </Button>
            </Stack>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
