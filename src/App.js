// src/App.js
import React from "react";
import Register from "./components/Register";
import ipConfig from "./ipConfig.json";
import { Route, Switch } from "react-router-dom";
import Login from "./components/Login";
import Products from "./components/Products";
import { ThemeProvider } from "@mui/material/styles";
import theme from "./theme";

export const config = {
  endpoint: `http://${ipConfig.workspaceIp}:8082/api/v1`,
};

function App() {
  return (
    <ThemeProvider theme={theme}>
      <React.StrictMode>
        <div className="App">
          {/* Routing for QKart */}
          <Switch>
            {/* Product page (home) */}
            <Route exact path="/" component={Products} />

            {/* Register page */}
            <Route path="/register" component={Register} />

            {/* Login page */}
            <Route path="/login" component={Login} />
          </Switch>
        </div>
      </React.StrictMode>
    </ThemeProvider>
  );
}

export default App;
