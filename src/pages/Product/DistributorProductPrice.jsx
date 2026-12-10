import React, { useMemo, useState } from "react";
import {
  ArrowDownWideNarrow,
  ArrowLeft,
  BadgeCheck,
  Check,
  ChevronDown,
  MapPin,
  Package,
  ShoppingCart,
  Store,
  Truck,
} from "lucide-react";
import { Link } from "react-router-dom";

const distributors = [
  {
    id: "dist-001",
    name: "Starling Tales",
    storeName: "Starling Tales Store",
    location: "Sector 45, Gurugram",
    pincode: "122003",
    price: 899,
    mrp: 1299,
    stock: 5,
    rating: 4.8,
    reviews: 124,
    delivery: "1-2 days",
    verified: true,
  },
  {
    id: "dist-002",
    name: "KraftyBling",
    storeName: "KraftyBling Store",
    location: "South Delhi, Delhi",
    pincode: "110001",
    price: 950,
    mrp: 1299,
    stock: 12,
    rating: 4.6,
    reviews: 89,
    delivery: "2-3 days",
    verified: true,
  },
  {
    id: "dist-003",
    name: "Distributor C",
    storeName: "Distributor C Store",
    location: "Hazratganj, Lucknow",
    pincode: "226001",
    price: 999,
    mrp: 1299,
    stock: 3,
    rating: 4.5,
    reviews: 56,
    delivery: "3-4 days",
    verified: true,
  },
  {
    id: "dist-004",
    name: "Distributor D",
    storeName: "Distributor D Store",
    location: "Noida, Uttar Pradesh",
    pincode: "201301",
    price: 925,
    mrp: 1299,
    stock: 8,
    rating: 4.7,
    reviews: 72,
    delivery: "2-3 days",
    verified: true,
  },
];

function DistributorProductPrice() {
  const [sortBy, setSortBy] = useState("price-low");
  const [quantities, setQuantities] = useState({});
  const [cartLoading, setCartLoading] = useState(null);
  const [cartMessage, setCartMessage] = useState("");

  const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);

  const sortedDistributors = useMemo(() => {
    const result = [...distributors];

    switch (sortBy) {
      case "price-high":
        return result.sort((a, b) => b.price - a.price);
      case "stock":
        return result.sort((a, b) => b.stock - a.stock);
      default:
        return result.sort((a, b) => a.price - b.price);
    }
  }, [sortBy]);

  const lowestPrice = Math.min(...distributors.map((item) => item.price));

  const averagePrice = Math.round(
    distributors.reduce((sum, item) => sum + item.price, 0) /
      distributors.length,
  );

  const totalStock = distributors.reduce((sum, item) => sum + item.stock, 0);

  const handleQuantity = (id, value, stock) => {
    const quantity = Math.max(1, Math.min(Number(value) || 1, stock));

    setQuantities((prev) => ({
      ...prev,
      [id]: quantity,
    }));
  };

  const handleAddToCart = async (distributor) => {
    const quantity = quantities[distributor.id] || 1;

    setCartLoading(distributor.id);
    setCartMessage("");

    try {
      // Connect this with your existing Redux cart action.
      // Store the selected distributor and inventory references.
      const cartItem = {
        productId: "PRODUCT_ID",
        distributorId: distributor.id,
        quantity,
        selectedPrice: distributor.price,
        salesChannel: "DISTRIBUTOR_RESALE",
      };

      console.log("Add distributor offer to cart:", cartItem);

      setCartMessage(`${distributor.name} offer selected successfully.`);
    } finally {
      setCartLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-6 sm:py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-5">
          <Link
            to={-1}
            className="inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-blue-600"
          >
            <ArrowLeft size={16} />
            Back to Product
          </Link>
        </div>

        {/* Page Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 text-blue-600">
            <Store size={20} />
            <span className="text-sm font-semibold">
              ILUMAA Distributor Marketplace
            </span>
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Compare Distributor Prices
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">
            Find the best available price from verified distributors holding
            this product in their inventory.
          </p>
        </div>

        {/* Product Summary */}
        <div className="mb-6 overflow-hidden rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl bg-gray-100">
              <Package size={36} className="text-gray-400" />
            </div>

            <div className="flex-1">
              <span className="text-xs font-medium uppercase tracking-wide text-gray-400">
                Selected Product
              </span>

              <h2 className="mt-1 text-lg font-bold text-gray-900">
                Premium Product Name
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Product SKU: ILM-PRD-001
              </p>

              <p className="mt-2 text-sm text-gray-600">
                Original Marketplace Price:{" "}
                <span className="font-semibold text-gray-900">
                  {formatPrice(1299)}
                </span>
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-4 sm:min-w-44">
              <p className="text-xs font-medium text-blue-600">
                Distributor starting price
              </p>
              <p className="mt-1 text-2xl font-bold text-blue-700">
                {formatPrice(lowestPrice)}
              </p>
              <p className="mt-1 text-xs text-blue-600">
                Save {formatPrice(1299 - lowestPrice)}
              </p>
            </div>
          </div>
        </div>

        {/* Price Overview */}
        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <p className="text-sm text-gray-500">Available Distributors</p>
            <p className="mt-1 text-2xl font-bold text-gray-900">
              {distributors.length}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <p className="text-sm text-gray-500">Lowest Available Price</p>
            <p className="mt-1 text-2xl font-bold text-green-600">
              {formatPrice(lowestPrice)}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <p className="text-sm text-gray-500">Total Available Stock</p>
            <p className="mt-1 text-2xl font-bold text-gray-900">
              {totalStock} Units
            </p>
          </div>
        </div>

        {/* Distributor Listing Header */}
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Available Distributor Offers
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {distributors.length} distributors have this product in stock.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2">
            <ArrowDownWideNarrow size={16} className="text-gray-500" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full bg-transparent text-sm text-gray-700 outline-none"
            >
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="stock">Stock Available</option>
            </select>
            <ChevronDown size={14} className="text-gray-400" />
          </div>
        </div>

        {/* Distributor Cards */}
        <div className="space-y-4">
          {sortedDistributors.map((distributor) => {
            const isLowest = distributor.price === lowestPrice;
            const quantity = quantities[distributor.id] || 1;

            return (
              <div
                key={distributor.id}
                className="relative overflow-hidden rounded-xl border border-gray-200 bg-white p-4 transition hover:border-blue-200 hover:shadow-sm sm:p-5"
              >
                {isLowest && (
                  <div className="mb-3 inline-flex items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                    <Check size={13} />
                    Lowest Price
                  </div>
                )}

                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  {/* Distributor Information */}
                  <div className="flex flex-1 gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                      <Store size={22} />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`distributor-detail?distributorId=${distributor.id}`}
                          className="min-w-0"
                        >
                          <h3 className="font-semibold text-gray-900">
                            {distributor.name}
                          </h3>
                        </Link>
                        {distributor.verified && (
                          <BadgeCheck size={17} className="text-blue-600" />
                        )}
                      </div>

                      <p className="mt-1 text-xs text-gray-500">
                        {distributor.storeName}
                      </p>

                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <MapPin size={13} />
                          {distributor.location}
                        </span>

                        <span className="flex items-center gap-1">
                          <Package size={13} />
                          {distributor.stock} units available
                        </span>

                        <span className="flex items-center gap-1">
                          <Truck size={13} />
                          {distributor.delivery}
                        </span>
                      </div>

                      <div className="mt-2 text-xs text-gray-500">
                        Rating:{" "}
                        <span className="font-semibold text-gray-700">
                          {distributor.rating} / 5
                        </span>{" "}
                        ({distributor.reviews} reviews)
                      </div>
                    </div>
                  </div>

                  {/* Price and Quantity */}
                  <div className="flex flex-col gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:items-center sm:justify-between lg:min-w-[370px] lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
                    <div>
                      <p className="text-xs text-gray-500">
                        Distributor Selling Price
                      </p>

                      <p className="mt-1 text-xl font-bold text-gray-900">
                        {formatPrice(distributor.price)}
                      </p>

                      <p className="text-xs text-gray-400">
                        MRP:{" "}
                        <span className="line-through">
                          {formatPrice(distributor.mrp)}
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={quantity}
                        onChange={(e) =>
                          handleQuantity(
                            distributor.id,
                            e.target.value,
                            distributor.stock,
                          )
                        }
                        className="h-10 rounded-lg border border-gray-200 bg-white px-2 text-sm outline-none focus:border-blue-500"
                        aria-label="Select quantity"
                      >
                        {Array.from(
                          { length: distributor.stock },
                          (_, index) => index + 1,
                        ).map((qty) => (
                          <option key={qty} value={qty}>
                            Qty: {qty}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        disabled={cartLoading === distributor.id}
                        onClick={() => handleAddToCart(distributor)}
                        className="flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <ShoppingCart size={16} />
                        {cartLoading === distributor.id
                          ? "Adding..."
                          : "Add to Cart"}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Selected Quantity Total */}
                {quantity > 1 && (
                  <div className="mt-3 border-t border-gray-100 pt-3 text-right text-sm text-gray-500">
                    Total for {quantity} units:{" "}
                    <span className="font-semibold text-gray-900">
                      {formatPrice(distributor.price * quantity)}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Cart Feedback */}
        {cartMessage && (
          <div className="mt-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            {cartMessage}
          </div>
        )}

        {/* Information Footer */}
        <div className="mt-6 rounded-xl border border-gray-200 bg-white p-4">
          <div className="flex items-start gap-3">
            <BadgeCheck size={20} className="mt-0.5 shrink-0 text-green-600" />

            <div>
              <h3 className="text-sm font-semibold text-gray-900">
                Shop with confidence
              </h3>
              <p className="mt-1 text-xs leading-5 text-gray-500">
                Distributor offers are subject to stock availability, delivery
                serviceability and final price verification at checkout. Seller
                and return information will be displayed before placing your
                order.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DistributorProductPrice;
