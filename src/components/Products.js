// src/components/Products.js
import { Search, SentimentDissatisfied } from "@mui/icons-material";
import {
  CircularProgress,
  Grid,
  InputAdornment,
  TextField,
  Typography,
} from "@mui/material";
import { Box } from "@mui/system";
import axios from "axios";
import { useSnackbar } from "notistack";
import React, { useEffect, useState, useCallback } from "react";
import { config } from "../App";
import Footer from "./Footer";
import Header from "./Header";
import ProductCard from "./ProductCard";
import "./Products.css";

/**
 * @typedef {Object} Product
 * @property {string} name
 * @property {string} category
 * @property {number} cost
 * @property {number} rating
 * @property {string} image
 * @property {string} _id
 */

const Products = () => {
  const { enqueueSnackbar } = useSnackbar();

  const [products, setProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [debounceTimeout, setDebounceTimeout] = useState(0);
  const [searchText, setSearchText] = useState("");

  /**
   * Make API call to get the products list and store it to display the products
   *
   * @returns {Promise<Array.<Product>>}
   *
   * API endpoint - "GET /products"
   */
  const performAPICall = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${config.endpoint}/products`);
      setProducts(response.data);
      setAllProducts(response.data);
      return response.data;
    } catch (err) {
      if (err.response?.data?.message) {
        enqueueSnackbar(err.response.data.message, { variant: "error" });
      } else {
        enqueueSnackbar(
          "Something went wrong. Check that the backend is running, reachable and returns valid JSON.",
          { variant: "error" }
        );
      }
      setProducts([]);
      setAllProducts([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, [enqueueSnackbar]);

  // Fetch products on first render
  useEffect(() => {
    performAPICall();
  }, [performAPICall]);

  /**
   * Definition for search handler
   *
   * @param {string} text
   * @returns {Promise<Array.<Product>>}
   *
   * API endpoint - "GET /products/search?value=<search-query>"
   */
  const performSearch = async (text) => {
    // If search cleared, restore full list from cache
    if (!text) {
      setProducts(allProducts);
      return allProducts;
    }

    try {
      setLoading(true);
      const response = await axios.get(
        `${config.endpoint}/products/search?value=${text}`
      );
      setProducts(response.data);
      return response.data;
    } catch (err) {
      // 404 => no matching products (not a hard error)
      if (err.response && err.response.status === 404) {
        setProducts([]);
      } else if (err.response?.data?.message) {
        enqueueSnackbar(err.response.data.message, { variant: "error" });
      } else {
        enqueueSnackbar(
          "Something went wrong. Check that the backend is running, reachable and returns valid JSON.",
          { variant: "error" }
        );
      }
      return [];
    } finally {
      setLoading(false);
    }
  };

  /**
   * Debounce handler for search input
   *
   * @param {{ target: { value: string } }} event
   * @param {NodeJS.Timeout | number} debounceTimeoutValue
   */
  const debounceSearch = (event, debounceTimeoutValue) => {
    const value = event.target.value;

    // Clear existing timer
    if (debounceTimeoutValue) {
      clearTimeout(debounceTimeoutValue);
    }

    // Set new timer (500ms)
    const timeout = setTimeout(() => {
      performSearch(value);
    }, 500);

    setDebounceTimeout(timeout);
  };

  const renderProducts = () => {
    if (loading) {
      return (
        <Box className="loading" data-testid="loader">
          <CircularProgress />
          <Typography variant="h6" sx={{ mt: 2 }}>
            Loading Products
          </Typography>
        </Box>
      );
    }

    if (!loading && products.length === 0) {
      return (
        <Box className="loading">
          <SentimentDissatisfied />
          <Typography variant="h6">No products found</Typography>
        </Box>
      );
    }

    return (
      <Grid container spacing={2} sx={{ p: 2 }}>
        {products.map((product) => (
          <Grid item xs={6} md={3} key={product._id}>
            {/* 2 per row on xs, 4 per row on md */}
            <ProductCard product={product} />
          </Grid>
        ))}
      </Grid>
    );
  };

  return (
    <div>
      <Header>
        {/* Search bar in header (desktop view) */}
        <TextField
          className="search-desktop"
          size="small"
          value={searchText}
          onChange={(e) => {
            setSearchText(e.target.value);
            debounceSearch(e, debounceTimeout);
          }}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <Search color="primary" />
              </InputAdornment>
            ),
          }}
          placeholder="Search for items/categories"
          name="search"
        />
      </Header>

      {/* Search bar for mobile view (below header) */}
      <TextField
        className="search-mobile"
        size="small"
        fullWidth
        value={searchText}
        onChange={(e) => {
          setSearchText(e.target.value);
          debounceSearch(e, debounceTimeout);
        }}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <Search color="primary" />
            </InputAdornment>
          ),
        }}
        placeholder="Search for items/categories"
        name="search"
      />

      <Grid container>
        <Grid item className="product-grid">
          <Box className="hero">
            <p className="hero-heading">
              India’s <span className="hero-highlight">FASTEST DELIVERY</span>{" "}
              to your door step
            </p>
          </Box>

          {renderProducts()}
        </Grid>
      </Grid>

      <Footer />
    </div>
  );
};

export default Products;
