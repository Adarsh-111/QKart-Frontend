import { CreditCard, Delete } from "@mui/icons-material";
import {
  Button,
  Divider,
  Grid,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Box } from "@mui/system";
import axios from "axios";
import { useSnackbar } from "notistack";
import React, { useEffect, useState } from "react";
import { useHistory } from "react-router-dom";
import { config } from "../App";
import Cart, { getTotalCartValue, generateCartItemsFrom } from "./Cart";
import "./Checkout.css";
import Footer from "./Footer";
import Header from "./Header";

// Component to add a new address
const AddNewAddressView = ({
  token,
  newAddress,
  handleNewAddress,
  addAddress,
}) => {
  return (
    <Box display="flex" flexDirection="column" my="1rem">
      <TextField
        multiline
        minRows={3}
        fullWidth
        placeholder="Enter your complete address"
        value={newAddress.value}
        onChange={(e) =>
          handleNewAddress((curr) => ({ ...curr, value: e.target.value }))
        }
      />
      <Stack direction="row" my="1rem" spacing={2}>
        <Button variant="contained" onClick={() => addAddress(token, newAddress)}>
          Add
        </Button>
        <Button
          variant="text"
          onClick={() =>
            handleNewAddress({ isAddingNewAddress: false, value: "" })
          }
        >
          Cancel
        </Button>
      </Stack>
    </Box>
  );
};

const Checkout = () => {
  const token = localStorage.getItem("token");
  const history = useHistory();
  const { enqueueSnackbar } = useSnackbar();

  const [items, setItems] = useState([]);
  const [products, setProducts] = useState([]);
  const [addresses, setAddresses] = useState({ all: [], selected: "" });
  const [newAddress, setNewAddress] = useState({
    isAddingNewAddress: false,
    value: "",
  });

  // Fetch products
  const getProducts = async () => {
    try {
      const response = await axios.get(`${config.endpoint}/products`);
      setProducts(response.data);
      return response.data;
    } catch {
      enqueueSnackbar(
        "Could not fetch products. Check backend connection.",
        { variant: "error" }
      );
      return null;
    }
  };

  // Fetch cart
  const fetchCart = async (token) => {
    if (!token) return null;
    try {
      const response = await axios.get(`${config.endpoint}/cart`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    } catch {
      enqueueSnackbar(
        "Could not fetch cart details. Check backend connection.",
        { variant: "error" }
      );
      return null;
    }
  };

  // Fetch addresses
  const getAddresses = async (token) => {
    if (!token) return null;
    try {
      const response = await axios.get(`${config.endpoint}/user/addresses`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAddresses({ ...addresses, all: response.data });
      return response.data;
    } catch {
      enqueueSnackbar(
        "Could not fetch addresses. Check backend connection.",
        { variant: "error" }
      );
      return null;
    }
  };

  // Add new address
  const addAddress = async (token, newAddress) => {
    try {
      const addr = newAddress.value.trim();
      if (!addr) {
        enqueueSnackbar("Please enter a valid address to add.", {
          variant: "warning",
        });
        return;
      }
      const response = await axios.post(
        `${config.endpoint}/user/addresses`,
        { address: addr },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setAddresses((curr) => ({
        ...curr,
        all: response.data,
      }));

      setNewAddress({ isAddingNewAddress: false, value: "" });
      enqueueSnackbar("Address added successfully", { variant: "success" });
    } catch {
      enqueueSnackbar("Could not add this address.", { variant: "error" });
    }
  };

  // Delete address
  const deleteAddress = async (token, addressId) => {
    try {
      const response = await axios.delete(
        `${config.endpoint}/user/addresses/${addressId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setAddresses((curr) => ({
        selected: curr.selected === addressId ? "" : curr.selected,
        all: response.data,
      }));
      enqueueSnackbar("Address deleted successfully", { variant: "info" });
    } catch {
      enqueueSnackbar("Could not delete this address.", { variant: "error" });
    }
  };

  // Validate checkout
  const validateRequest = (items, addresses) => {
    const total = getTotalCartValue(items);
    const balance = Number(localStorage.getItem("balance")) || 0;

    if (total > balance) {
      enqueueSnackbar(
        "You do not have enough balance in your wallet for this purchase",
        { variant: "warning" }
      );
      return false;
    }

    if (!addresses.all.length) {
      enqueueSnackbar("Please add a new address before proceeding.", {
        variant: "warning",
      });
      return false;
    }

    if (!addresses.selected) {
      enqueueSnackbar("Please select one shipping address to proceed.", {
        variant: "warning",
      });
      return false;
    }

    return true;
  };

  // Perform checkout
  const performCheckout = async () => {
    if (!validateRequest(items, addresses)) return;

    try {
      await axios.post(
        `${config.endpoint}/cart/checkout`,
        { addressId: addresses.selected },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const total = getTotalCartValue(items);
      const balance = Number(localStorage.getItem("balance"));
      localStorage.setItem("balance", balance - total);

      enqueueSnackbar("Order placed successfully", { variant: "success" });
      history.push("/thanks");
    } catch {
      enqueueSnackbar("Could not place the order.", { variant: "error" });
    }
  };

  useEffect(() => {
    const load = async () => {
      if (!token) {
        enqueueSnackbar("You must be logged in to access checkout page", {
          variant: "info",
        });
        history.push("/login");
        return;
      }

      const productsData = await getProducts();
      const cartData = await fetchCart(token);
      await getAddresses(token);

      if (productsData && cartData) {
        const cartItems = generateCartItemsFrom(cartData, productsData);
        setItems(cartItems);
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <Header />
      <Grid container>
        <Grid item xs={12} md={9}>
          <Box className="shipping-container" minHeight="100vh">
            <Typography color="#3C3C3C" variant="h4" my="1rem">
              Shipping
            </Typography>
            <Divider />

            {/* Show addresses */}
            <Box>
              {addresses.all.length ? (
                <Box my="1rem">
                  {addresses.all.map((addr) => (
                    <Box
                      key={addr._id}
                      className={`address-item ${
                        addresses.selected === addr._id
                          ? "selected"
                          : "not-selected"
                      }`}
                      onClick={() =>
                        setAddresses((curr) => ({
                          ...curr,
                          selected: addr._id,
                        }))
                      }
                    >
                      <Typography whiteSpace="pre-line">{addr.address}</Typography>
                      <Button
                        variant="text"
                        startIcon={<Delete />}
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteAddress(token, addr._id);
                        }}
                      >
                        Delete
                      </Button>
                    </Box>
                  ))}
                </Box>
              ) : (
                <Typography my="1rem">
                  No addresses found for this account. Please add one to proceed
                </Typography>
              )}
            </Box>

            {/* Add new address section */}
            {!newAddress.isAddingNewAddress ? (
              <Button
                color="primary"
                variant="contained"
                id="add-new-btn"
                onClick={() =>
                  setNewAddress({ ...newAddress, isAddingNewAddress: true })
                }
              >
                Add new address
              </Button>
            ) : (
              <AddNewAddressView
                token={token}
                newAddress={newAddress}
                handleNewAddress={setNewAddress}
                addAddress={addAddress}
              />
            )}

            {/* Payment */}
            <Typography color="#3C3C3C" variant="h4" my="1rem">
              Payment
            </Typography>
            <Divider />

            <Box my="1rem">
              <Typography>Wallet</Typography>
              <Typography>
                Pay ₹{getTotalCartValue(items)} of available ₹
                {localStorage.getItem("balance")}
              </Typography>
            </Box>

            <Button
              startIcon={<CreditCard />}
              variant="contained"
              onClick={() => performCheckout()}
            >
              PLACE ORDER
            </Button>
          </Box>
        </Grid>

        {/* Cart display */}
        <Grid item xs={12} md={3} bgcolor="#E9F5E1">
          <Cart isReadOnly products={products} items={items} />
        </Grid>
      </Grid>
      <Footer />
    </>
  );
};

export default Checkout;
