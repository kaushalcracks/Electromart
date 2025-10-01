import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import "./ProductList.css";
import { BsHeart } from "react-icons/bs";
import { CiShoppingCart } from "react-icons/ci";
// import { FaStar } from "react-icons/fa";
// import { FaTrash } from "react-icons/fa";
import { MdCompare } from "react-icons/md";
import { toast } from "react-toastify";

const ProductList = ({ category, limit }) => {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.get(
          "https://electromart-n-backend.onrender.com/api/products"
        );
        setProducts(response.data);
        setLoading(false);
      } catch (error) {
        setError("An error occurred while fetching products.");
        console.error("Fetch Products Error:", error);
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const filteredProducts = category
    ? products.filter((product) => product.category === category)
    : products;

  // Limit products based on the provided limit prop
  const limitedProducts = limit
    ? filteredProducts.slice(0, limit)
    : filteredProducts;

  const handleAddToCart = async (productId) => {
    if (!token) {
      alert("Please login to add products to cart.");
      navigate("/login");
      return;
    }

    try {
      const response = await axios.post(
        "https://electromart-n-backend.onrender.com/api/cart/add",
        {
          productId,
          quantity: 1, // Default quantity
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("Add to Cart Response:", response.data);

      if (response.status === 200 && response.data) {
        // alert("Item added to cart successfully!");
        toast.success("Item added to cart successfully!");
        navigate("/cart");
      } else {
        toast.error("Failed to add item to the cart.");
      }
    } catch (error) {
      console.error("Error adding to cart:", error);
      // alert("An error occurred while adding the item to the cart.");
      toast.error("Error while adding to the cart");
    }
  };

  const handleAddToCartt = async (productId) => {
    if (!token) {
      alert("Please login to add products to cart.");
      navigate("/login");
      return;
    }

    try {
      const response = await axios.post(
        "https://electromart-n-backend.onrender.com/api/cart/add",
        {
          productId,
          quantity: 1, // Default quantity
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("Add to Cart Response:", response.data);

      if (response.status === 200 && response.data) {
        // alert("Item added to wishlist successfully!");
        toast.success("Item added to wishlist successfully!");
        navigate("/wishlist");
      } else {
        // alert("Failed to add item to the wishlist.");
        toast.error("Failed to add item to the wishlist.");
      }
    } catch (error) {
      console.error("Error adding to cart:", error);
      toast.error("Error while adding to the wishlist");
    }
  };

  const handleAddToCompare = async (productId) => {
    try {
      const response = await axios.post(
        "https://electromart-n-backend.onrender.com/api/compare/add",
        { productId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("Add to Compare Response:", response.data);

      if (response.status === 200 && response.data) {
        // alert("Item added successfully to compare!");
        toast.success("Item added successfully to compare!");
        // Wait for a short time to ensure the item is added to the backend before navigation
        setTimeout(() => {
          navigate("/compare"); // Navigate after adding the product
        }, 500); // Delay to ensure the backend update is complete before navigation
      } else {
        // alert("Failed to add item to compare.");
        toast.error("Failed to add item to compare.");
      }
    } catch (error) {
      console.error("Error adding to compare:", error.response?.data || error);
      toast.error("Error while adding to compare");
    }
  };

  return (
    <div className="product-list">
      {loading && <p>Loading products...</p>}
      {error && <p className="error-message">{error}</p>}
      {limitedProducts.length > 0 && !loading
        ? limitedProducts.map((product) => (
            <div className="product-card" key={product._id}>
              {/* <Link to={`/products/${product._id}`} className="product-link"> */}
              <div className="topcard">
                <img
                  src={product.image}
                  alt={product.name}
                  className="product-image w-full h-48 object-contain mb-4"
                  loading="lazy"
                />
                <button className="absolute top-16 right-4 bg-black text-white rounded-full p-3 hover:bg-red-700 transition-colors">
                  <BsHeart
                    size={14}
                    onClick={() => handleAddToCartt(product._id)}
                  />
                </button>
                <button className="absolute top-4 right-4 bg-black text-white rounded-full p-3 hover:bg-red-700 transition-colors">
                  <MdCompare
                    size={14}
                    onClick={() => handleAddToCompare(product._id)}
                  />
                </button>
              </div>
              <Link to={`/products/${product._id}`} className="product-link">
                <p className="product-name">
                  {product.name.length > 10
                    ? product.name.substring(0, 49) + "..."
                    : product.name}
                </p>
                <div className="flex justify-between items-center text-lg text-gray-600">
                  {/* Left side: Price and discount */}
                  <div className=" items-center space-x-2">
                    <div className="space-y-1">
                      {/* Original Price and Discount */}
                      <div className="flex justify-between items-center">
                        <span className="line-through text-sm text-gray-400 addspace">
                          {product.originalprice}
                        </span>

                        <span className="text-green-500 text-sm spacedis">
                          {product.discount} off
                        </span>
                      </div>

                      {/* Offer Price */}
                      <div className="text-lg font-bold text-gray-800 offer">
                        {product.offerprice}
                      </div>
                      <div className="flex items-center">
                        <span className="text-green-500 text-sm mr-2">
                          Rating:
                        </span>
                        <span className="text-black text-sm">
                          {product.rating}⭐
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right side: Rating */}
                  {/* <div className="flex items-center">
                    <span className="text-green-500 text-sm mr-2">Rating:</span>
                    <span className="text-black text-sm">{product.rating}</span>
                  </div> */}
                </div>
              </Link>
              <CiShoppingCart
                className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-2 rounded-lg ml-[10.5rem] cart"
                onClick={() => handleAddToCart(product._id)}
              />

              {/* <button
                className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded ml-[5px]"
                onClick={() => handleAddToCompare(product._id)}
              >
                Compare
              </button> */}
            </div>
          ))
        : !loading && <p>No products available.</p>}
    </div>
  );
};

export default ProductList;
