// src/components/ProductCard.js
import React from "react";
import {
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Typography,
  Button,
  Rating,
  Box,
} from "@mui/material";
import "./ProductCard.css";

/**
 * @param {{
 *   product: {
 *     name: string,
 *     category: string,
 *     cost: number,
 *     rating: number,
 *     image: string,
 *     _id: string
 *   },
 *   handleAddToCart?: Function
 * }} props
 */
const ProductCard = ({ product, handleAddToCart }) => {
  const { name, cost, rating, image } = product;

  return (
    <Card
      className="card"
      sx={{ height: "100%", display: "flex", flexDirection: "column" }}
    >
      <CardMedia
        component="img"
        image={image}
        alt={name}
        sx={{ objectFit: "contain", maxHeight: 200, p: 1 }}
      />

      <CardContent sx={{ pb: 1 }}>
        <Typography
          variant="subtitle2"
          component="h3"
          gutterBottom
          noWrap
          title={name}
        >
          {name}
        </Typography>

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          {/* 👇 Use $ here so tests find "$150" in both card and cart */}
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            ${cost}
          </Typography>

          <Rating
            name="product-rating"
            value={rating}
            precision={0.5}
            readOnly
            size="small"
          />
        </Box>
      </CardContent>

      <CardActions sx={{ mt: "auto" }}>
        <Button
          variant="contained"
          color="primary"
          fullWidth
          onClick={handleAddToCart}
        >
          ADD TO CART
        </Button>
      </CardActions>
    </Card>
  );
};

export default ProductCard;
