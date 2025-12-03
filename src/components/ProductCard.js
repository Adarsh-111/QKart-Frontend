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
 * @param {{ product: {
 *   name: string,
 *   category: string,
 *   cost: number,
 *   rating: number,
 *   image: string,
 *   _id: string
 * }}} props
 */
const ProductCard = ({ product }) => {
  const { name, cost, rating, image } = product;

  return (
    <Card className="card" sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      {/* Image */}
      <CardMedia
        component="img"
        image={image}
        alt={name}
        sx={{ objectFit: "contain", maxHeight: 200, p: 1 }}
      />

      <CardContent sx={{ pb: 1 }}>
        {/* Name */}
        <Typography variant="subtitle2" component="h3" gutterBottom noWrap title={name}>
          {name}
        </Typography>

        {/* Price + Rating */}
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            ₹{cost}
          </Typography>

          {/* Rating – tests look for label /stars/i */}
          <Rating
            name="product-rating"
            value={rating}
            precision={0.5}
            readOnly
            size="small"
          />
        </Box>
      </CardContent>

      {/* Add to cart button */}
      <CardActions sx={{ mt: "auto" }}>
        <Button variant="contained" color="primary" fullWidth>
          ADD TO CART
        </Button>
      </CardActions>
    </Card>
  );
};

export default ProductCard;

