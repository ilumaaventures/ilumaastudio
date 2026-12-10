import React, { useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import {
  ShoppingCart,
  MapPin,
  BadgeCheck,
  Minus,
  Plus,
  Truck,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router-dom";

const DistributorProductDetail = () => {
  const { productId: paramProductId, id } = useParams();
  const productId = paramProductId || id;
  const [searchParams] = useSearchParams();

  const distributorId =
    searchParams.get("distributorId") || searchParams.get("dist");

  // Replace with API data
  const product = {
    name: "Premium Handmade Gift Box",
    image: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=900",
    brand: "Starling Tales",
    price: 950,
    stock: 10,
  };

  const distributor = {
    name: "Aditya Enterprises",
    location: "Gurugram, Haryana",
  };

  const [quantity, setQuantity] = useState(1);

  const subtotal = product.price * quantity;

  const increaseQuantity = () => {
    setQuantity((prev) => Math.min(prev + 1, product.stock));
  };

  const decreaseQuantity = () => {
    setQuantity((prev) => Math.max(prev - 1, 1));
  };

  const handleAddToCart = () => {
    // Integrate distributor cart API
    console.log({ productId, distributorId, quantity });
  };

  const handleBuyNow = () => {
    // Integrate distributor checkout flow
    console.log({ productId, distributorId, quantity });
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-5xl mx-auto px-4 py-6 sm:py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          {/* Product Image */}
          <div className="bg-gray-50 rounded-2xl overflow-hidden">
            <img
              src={product.image}
              alt={product.name}
              className="w-full aspect-square object-cover"
            />
          </div>

          {/* Product Information */}
          <div className="flex flex-col">
            <Link to={`/product/${productId}`}>
              <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900">
                {product.name}
              </h1>
            </Link>

            <div className="mt-5">
              <p className="text-3xl font-bold text-gray-900">
                ₹{product.price.toLocaleString("en-IN")}
              </p>
              <p className="text-sm text-gray-500 mt-1">
                Inclusive of applicable taxes
              </p>
            </div>

            {/* Distributor */}
            <div className="bg-gray-50 rounded-xl p-4 mt-2">
              <p className="text-xs text-gray-500 mb-2">SOLD BY</p>

              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-semibold text-gray-900">
                      {distributor.name}
                    </h3>
                    <BadgeCheck size={17} className="text-blue-600" />
                  </div>

                  <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                    <MapPin size={14} />
                    {distributor.location}
                  </p>
                </div>
              </div>
            </div>

            {/* Stock */}
            <div className="flex items-center justify-between mt-6">
              <span className="text-sm text-gray-600">Availability</span>
              <span className="text-sm font-medium text-green-600">
                {product.stock > 0
                  ? `In Stock (${product.stock} available)`
                  : "Out of Stock"}
              </span>
            </div>

            {/* Quantity */}
            <div className="flex items-center justify-between mt-5">
              <span className="text-sm font-medium text-gray-700">
                Quantity
              </span>

              <div className="flex items-center gap-4 border border-gray-200 rounded-lg px-3 py-2">
                <button
                  onClick={decreaseQuantity}
                  disabled={quantity <= 1}
                  className="text-gray-500 hover:text-black disabled:opacity-30"
                >
                  <Minus size={16} />
                </button>

                <span className="text-sm font-semibold min-w-4 text-center">
                  {quantity}
                </span>

                <button
                  onClick={increaseQuantity}
                  disabled={quantity >= product.stock}
                  className="text-gray-500 hover:text-black disabled:opacity-30"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            {/* Subtotal */}
            <div className="border-t border-gray-100 mt-6 pt-5 flex justify-between items-center">
              <span className="font-medium text-gray-700">Subtotal</span>
              <span className="text-xl font-bold text-gray-900">
                ₹{subtotal.toLocaleString("en-IN")}
              </span>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-2 gap-3 mt-6">
              <button
                onClick={handleAddToCart}
                disabled={!product.stock}
                className="flex items-center justify-center gap-2 border border-gray-900 text-gray-900 rounded-xl py-3.5 font-medium hover:bg-gray-50 transition disabled:opacity-50"
              >
                <ShoppingCart size={18} />
                Add to Cart
              </button>

              <button
                onClick={handleBuyNow}
                disabled={!product.stock}
                className="bg-gray-900 text-white rounded-xl py-3.5 font-medium hover:bg-gray-800 transition disabled:opacity-50"
              >
                Buy Now
              </button>
            </div>

            {/* Delivery & Security */}
            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-3 text-sm text-gray-500">
                <Truck size={18} />
                Delivery details available at checkout
              </div>

              <div className="flex items-center gap-3 text-sm text-gray-500">
                <ShieldCheck size={18} />
                Secure checkout powered by ILUMAA
              </div>
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <div className="border-t border-gray-100 mt-12 pt-6 text-center">
          <p className="text-xs text-gray-400">
            Discover products from trusted ILUMAA distributors.
          </p>
        </div>
      </div>
    </div>
  );
};

export default DistributorProductDetail;
