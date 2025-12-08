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
import React, { useEffect, useState } from "react";
import { config } from "../App";
import Footer from "./Footer";
import Header from "./Header";
<<<<<<< ours
import ProductCard from "./ProductCard";
import Cart, { generateCartItemsFrom } from "./Cart";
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

/**
 * @typedef {Object} CartItem -  - Data on product added to cart
 *
 * @property {string} name
 * @property {string} qty
 * @property {string} category
 * @property {number} cost
 * @property {number} rating
 * @property {string} image
 * @property {string} productId
 */

const Products = () => {
  const { enqueueSnackbar } = useSnackbar();

  const [products, setProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [debounceTimeout, setDebounceTimeout] = useState(0);
  const [searchText, setSearchText] = useState("");

  // raw cart data from backend: [{ productId, qty }]
  const [cartItems, setCartItems] = useState([]);

  const token = localStorage.getItem("token");
  const isLoggedIn = Boolean(token);
=======
import "./Products.css";


/**
 * @typedef {Object} CartItem -  - Data on product added to cart
 * 
 * @property {string} name - The name or title of the product in cart
 * @property {string} qty - The quantity of product added to cart
 * @property {string} category - The category that the product belongs to
 * @property {number} cost - The price to buy the product
 * @property {number} rating - The aggregate rating of the product (integer out of five)
 * @property {string} image - Contains URL for the product image
 * @property {string} productId - Unique ID for the product
 */

const Products = () => {
>>>>>>> theirs

  /**
   * Make API call to get the products list and store it to display the products
   *
<<<<<<< ours
   * API endpoint - "GET /products"
   */
  const performAPICall = async () => {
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
  };

  useEffect(() => {
    performAPICall();
  }, []);

  /**
   * Definition for search handler
   *
   * API endpoint - "GET /products/search?value=<search-query>"
   */
  const performSearch = async (text) => {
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
   * Debounce handler for search bar
   */
  const debounceSearch = (event, debounceTimeoutValue) => {
    const value = event.target.value;

    if (debounceTimeoutValue) {
      clearTimeout(debounceTimeoutValue);
    }

    const timeoutId = setTimeout(() => {
      performSearch(value);
    }, 500);

    setDebounceTimeout(timeoutId);
  };

  /**
   * Perform the API call to fetch the user's cart and return the response
   *
   * API endpoint - "GET /cart"
   */
  const fetchCart = async (token) => {
    if (!token) return null;

    try {
      const response = await axios.get(`${config.endpoint}/cart`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // response.data: [{ productId, qty }, ...]
      setCartItems(response.data);
      return response.data;
    } catch (e) {
      if (e.response && e.response.status === 400) {
        enqueueSnackbar(e.response.data.message, { variant: "error" });
      } else {
        enqueueSnackbar(
          "Could not fetch cart details. Check that the backend is running, reachable and returns valid JSON.",
          {
            variant: "error",
          }
        );
      }
      return null;
    }
  };

  // Fetch cart once on page load (if logged in)
  useEffect(() => {
    if (isLoggedIn) {
      fetchCart(token);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn, token]);

  /**
   * Return if a product already is present in the cart
   */
  const isItemInCart = (items, productId) => {
    if (!items || !items.length) return false;
    return items.some((item) => item.productId === productId);
  };

  /**
   * Perform the API call to add or update items in the user's cart and update local cart data
   *
   * API endpoint - "POST /cart"
   */
  const addToCart = async (
    token,
    items,
    products,
    productId,
    qty,
    options = { preventDuplicate: false }
  ) => {
    // 1. Not logged in
    if (!token) {
      enqueueSnackbar("Login to add an item to the cart", {
        variant: "warning",
      });
      return;
    }

    // 2. Prevent duplicates when called from "ADD TO CART"
    if (options.preventDuplicate && isItemInCart(items, productId)) {
      enqueueSnackbar(
        "Item already in cart. Use the cart sidebar to update quantity or remove item.",
        {
          variant: "warning",
        }
      );
      return;
    }

    try {
      const response = await axios.post(
        `${config.endpoint}/cart`,
        { productId, qty },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // response.data = updated cart array [{ productId, qty }, ...]
      setCartItems(response.data);
      return response.data;
    } catch (e) {
      if (e.response && (e.response.status === 400 || e.response.status === 404)) {
        enqueueSnackbar(e.response.data.message, { variant: "error" });
      } else {
        enqueueSnackbar(
          "Could not update cart. Check that the backend is running, reachable and returns valid JSON.",
          { variant: "error" }
        );
      }
      return null;
    }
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
            <ProductCard
              product={product}
              handleAddToCart={async () =>
                addToCart(
                  token,
                  cartItems,
                  products,
                  product._id,
                  1,
                  { preventDuplicate: true } // from product card
                )
              }
            />
          </Grid>
        ))}
      </Grid>
    );
  };

  // Expand raw cart items into full product details
  const fullCartItems = generateCartItemsFrom(cartItems, products);
=======
   * @returns { Array.<Product> }
   *      Array of objects with complete data on all available products
   *
   * API endpoint - "GET /products"
   *
   * Example for successful response from backend:
   * HTTP 200
   * [
   *      {
   *          "name": "iPhone XR",
   *          "category": "Phones",
   *          "cost": 100,
   *          "rating": 4,
   *          "image": "https://i.imgur.com/lulqWzW.jpg",
   *          "_id": "v4sLtEcMpzabRyfx"
   *      },
   *      {
   *          "name": "Basketball",
   *          "category": "Sports",
   *          "cost": 100,
   *          "rating": 5,
   *          "image": "https://i.imgur.com/lulqWzW.jpg",
   *          "_id": "upLK9JbQ4rMhTwt4"
   *      }
   * ]
   *
   * Example for failed response from backend:
   * HTTP 500
   * {
   *      "success": false,
   *      "message": "Something went wrong. Check the backend console for more details"
   * }
   */
  const performAPICall = async () => {
  };

  /**
   * Definition for search handler
   * This is the function that is called on adding new search keys
   *
   * @param {string} text
   *    Text user types in the search bar. To filter the displayed products based on this text.
   *
   * @returns { Array.<Product> }
   *      Array of objects with complete data on filtered set of products
   *
   * API endpoint - "GET /products/search?value=<search-query>"
   *
   */
  const performSearch = async (text) => {
  };

  /**
   * Definition for debounce handler
   * With debounce, this is the function to be called whenever the user types text in the searchbar field
   *
   * @param {{ target: { value: string } }} event
   *    JS event object emitted from the search input field
   *
   * @param {NodeJS.Timeout} debounceTimeout
   *    Timer id set for the previous debounce call
   *
   */
  const debounceSearch = (event, debounceTimeout) => {
  };






>>>>>>> theirs

  return (
    <div>
      <Header>
<<<<<<< ours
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
=======

      </Header>

>>>>>>> theirs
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
        {/* Products area */}
        <Grid item xs={12} md={isLoggedIn ? 9 : 12} className="product-grid">
          <Box className="hero">
            <p className="hero-heading">
              India’s <span className="hero-highlight">FASTEST DELIVERY</span>{" "}
              to your door step
            </p>
          </Box>

          {renderProducts()}
        </Grid>

        {/* Cart area: only when logged in */}
        {isLoggedIn && (
          <Grid item xs={12} md={3}>
            <Cart
              products={products}
              items={fullCartItems}
              handleQuantity={(productId, qty) =>
                addToCart(token, cartItems, products, productId, qty)
              }
            />
          </Grid>
        )}
      </Grid>

      <Footer />
    </div>
  );
};

export default Products;
