// src/App.js
// Disable TypeScript checking in this JS file (Crio environment often runs TS)
 // @ts-nocheck

 import React from "react";
 import { BrowserRouter as Router, Switch, Route } from "react-router-dom";
 import { ThemeProvider } from "@mui/material/styles";
 
 import Register from "./components/Register";
 import Login from "./components/Login";
 import Products from "./components/Products";
 import ipConfig from "./ipConfig.json";
 import theme from "./theme";
 
 // Exporting backend config for use in API calls
 export const config = {
   // Backend is running on 8082 (as you mentioned)
   endpoint: `http://${ipConfig.workspaceIp}:8082/api/v1`,
 };
 
 function App() {
   return (
     <ThemeProvider theme={theme}>
       <Router>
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
       </Router>
     </ThemeProvider>
   );
 }
 
 export default App;
 