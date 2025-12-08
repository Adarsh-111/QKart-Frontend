import {
  AddOutlined,
  RemoveOutlined,
  ShoppingCart,
  ShoppingCartOutlined,
} from "@mui/icons-material";
import { Button, IconButton, Stack } from "@mui/material";
import { Box } from "@mui/system";
import React from "react";
import { useHistory } from "react-router-dom";
import "./Cart.css";

// Definition of Data Structures used
/**
 * @typedef {Object} Product - Data on product available to buy
 *
 * @property {string} name
 * @property {string} category
 * @property {number} cost
 * @property {number} rating
 * @property {string} image
 * @property {string} _id
 */

/**
 * @typedef {Object} CartItem - Data on product added to cart
 *
 * @property {string} name
 * @property {string} qty
 * @property {string} category
 * @property {number} cost
 * @property {number} rating
 * @property {string} image
 * @property {string} productId
 */

/**
 * Returns the complete data on all products in cartData by searching in productsData
 *
 * @param { Array.<{ productId: String, qty: Number }> } cartData
 * @param { Array.<Product> } productsData
 *
 * @returns { Array.<CartItem> }
 */
export const generateCartItemsFrom = (cartData, productsData) => {
  if (!cartData || !productsData) return [];

  return cartData
    .map((cartItem) => {
      const product = productsData.find(
        (prod) => prod._id === cartItem.productId
      );

      if (!product) return null;

      return {
        ...product,
        qty: cartItem.qty,
        productId: cartItem.productId,
      };
    })
    .filter(Boolean);
};

/**
 * Get the total value of all products added to the cart
 *
 * @param { Array.<CartItem> } items
 * @returns { Number }
 */
export const getTotalCartValue = (items = []) => {
  return items.reduce((total, item) => {
    const qty = Number(item.qty) || 0;
    const cost = Number(item.cost) || 0;
    return total + qty * cost;
  }, 0);
};

/**
 * Return the sum of quantities of all products added to the cart
 *
 * @param { Array.<CartItem> } items
 * @returns { Number }
 */
export const getTotalItems = (items = []) => {
  return items.reduce((sum, item) => {
    const qty = Number(item.qty) || 0;
    return sum + qty;
  }, 0);
};

/**
 * Component to display the current quantity for a product and + and - buttons
 */
const ItemQuantity = ({
  value,
  handleAdd,
  handleDelete,
  isReadOnly = false,
}) => {
  if (isReadOnly) {
    return (
      <Box padding="0.5rem" data-testid="item-qty">
        Qty: {value}
      </Box>
    );
  }

  return (
    <Stack direction="row" alignItems="center">
      <IconButton size="small" color="primary" onClick={handleDelete}>
        <RemoveOutlined />
      </IconButton>
      <Box padding="0.5rem" data-testid="item-qty">
        {value}
      </Box>
      <IconButton size="small" color="primary" onClick={handleAdd}>
        <AddOutlined />
      </IconButton>
    </Stack>
  );
};

/**
 * Component to display the Cart view
 */
const Cart = ({
  products,
  items = [],
  handleQuantity,
  isReadOnly = false,
}) => {
  const history = useHistory();

  if (!items.length) {
    return (
      <Box className="cart empty">
        <ShoppingCartOutlined className="empty-cart-icon" />
        <Box color="#aaa" textAlign="center">
          Cart is empty. Add more items to the cart to checkout.
        </Box>
      </Box>
    );
  }

  const totalValue = getTotalCartValue(items);
  const totalItems = getTotalItems(items);

  return (
    <>
      <Box className="cart">
        {items.map((item) => (
          <Box
            key={item.productId}
            display="flex"
            alignItems="flex-start"
            padding="1rem"
          >
            <Box className="image-container">
              <img
                src={item.image}
                alt={item.name}
                width="100%"
                height="100%"
              />
            </Box>
            <Box
              display="flex"
              flexDirection="column"
              justifyContent="space-between"
              height="6rem"
              paddingX="1rem"
            >
              <div>{item.name}</div>
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
              >
                <ItemQuantity
                  value={item.qty}
                  handleAdd={() =>
                    !isReadOnly &&
                    handleQuantity &&
                    handleQuantity(item.productId, item.qty + 1)
                  }
                  handleDelete={() =>
                    !isReadOnly &&
                    handleQuantity &&
                    handleQuantity(
                      item.productId,
                      Math.max(0, item.qty - 1)
                    )
                  }
                  isReadOnly={isReadOnly}
                />
                <Box padding="0.5rem" fontWeight="700">
                  ${item.cost}
                </Box>
              </Box>
            </Box>
          </Box>
        ))}

        <Box
          padding="1rem"
          display="flex"
          justifyContent="space-between"
          alignItems="center"
        >
          <Box color="#3C3C3C" alignSelf="center">
            Order total
          </Box>
          <Box
            color="#3C3C3C"
            fontWeight="700"
            fontSize="1.5rem"
            alignSelf="center"
            data-testid="cart-total"
          >
            ${totalValue}
          </Box>
        </Box>

        {!isReadOnly && (
          <Box display="flex" justifyContent="flex-end" className="cart-footer">
            <Button
              color="primary"
              variant="contained"
              startIcon={<ShoppingCart />}
              className="checkout-btn"
              onClick={() => history.push("/checkout")}
            >
              Checkout
            </Button>
          </Box>
        )}
      </Box>

      {isReadOnly && (
        <Box className="cart" mt={2}>
          <Box padding="1rem">
            <Box
              marginBottom="1rem"
              fontWeight="700"
              fontSize="1.1rem"
              color="#3C3C3C"
            >
              Order Details
            </Box>

            <Box
              display="flex"
              justifyContent="space-between"
              marginBottom="0.5rem"
            >
              <Box>Products</Box>
              <Box>{totalItems}</Box>
            </Box>

            <Box
              display="flex"
              justifyContent="space-between"
              marginBottom="0.5rem"
            >
              <Box>Subtotal</Box>
              <Box>${totalValue}</Box>
            </Box>

            <Box
              display="flex"
              justifyContent="space-between"
              marginBottom="0.5rem"
            >
              <Box>Shipping</Box>
              <Box>Free</Box>
            </Box>

            <Box
              display="flex"
              justifyContent="space-between"
              marginTop="1rem"
              fontWeight="700"
            >
              <Box>Total</Box>
              <Box>${totalValue}</Box>
            </Box>
          </Box>
        </Box>
      )}
    </>
  );
};

export default Cart;
