// src/components/Header.js
import React from "react";
import { Button, Stack, Avatar } from "@mui/material";
import { useHistory } from "react-router-dom";
import "./Header.css";

const Header = ({ hasHiddenAuthButtons, children }) => {
  const history = useHistory();

  const goToExplore = () => history.push("/");
  const goToLogin = () => history.push("/login");
  const goToRegister = () => history.push("/register");

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    localStorage.removeItem("balance");
    window.location.reload();
  };

  const token = localStorage.getItem("token");
  const username = localStorage.getItem("username") || "";
  const balanceStr = localStorage.getItem("balance");
  const balance = balanceStr ? Number(balanceStr) : 0;

  // Header used on Login/Register pages (no search bar)
  if (hasHiddenAuthButtons) {
    return (
      <header className="header">
        <div className="header-row">
          <div className="logo" onClick={goToExplore}>
            QKart
          </div>

          <div style={{ marginLeft: "auto" }}>
            <Button
              className="explore-button"
              variant="text"
              onClick={goToExplore}
            >
              Back to explore
            </Button>
          </div>
        </div>
      </header>
    );
  }

  // Normal header (Products page etc.)
  return (
    <header className="header">
      <div className="header-row">
        {/* QKart logo */}
        <div className="logo" onClick={goToExplore}>
          QKart
        </div>

        {/* Search bar only when Header receives children (Products page) */}
        {children && (
          <div className="search-desktop-wrapper">
            {children}
          </div>
        )}

        {/* Auth / user info section on the right */}
        <div style={{ marginLeft: "auto" }}>
          {!token ? (
            <Stack direction="row" spacing={2} alignItems="center">
              <Button variant="text" onClick={goToLogin}>
                LOGIN
              </Button>
              <Button variant="contained" onClick={goToRegister}>
                REGISTER
              </Button>
            </Stack>
          ) : (
            <Stack direction="row" spacing={2} alignItems="center">
              <Stack direction="row" spacing={1} alignItems="center">
                <Avatar src="avatar.png" alt={username} />
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <strong>{username}</strong>
                  <span className="username-text">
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
