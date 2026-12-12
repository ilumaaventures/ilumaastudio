import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowDownWideNarrow,
  ArrowLeft,
  BadgeCheck,
  Check,
  ExternalLink,
  MapPin,
  Package,
  RefreshCw,
  ShoppingCart,
  Store,
  Truck,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import baseApi from "../../api/baseApi";
import { addToCart } from "../../api/cartService";
import { fetchCart } from "../../redux/reducers/cartReducer";

function DistributorProductPrice() {
  const { id: productId } = useParams();
  const dispatch = useDispatch();

  const [product, setProduct] = useState(null);
  const [distributors, setDistributors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sortBy, setSortBy] = useState("price-low");
  const [quantities, setQuantities] = useState({});
  const [cartLoading, setCartLoading] = useState(null);
  const [cartMessage, setCartMessage] = useState("");

  useEffect(() => {
    let active = true;
    const loadOffers = async () => {
      if (!productId) return;
      setLoading(true);
      setError("");
      try {
        const res = await baseApi.get(
          `/lock-inventory/public/product/${encodeURIComponent(productId)}`,
        );
        if (!active) return;
        setProduct(res.data?.product || null);
        setDistributors(res.data?.offers || []);
      } catch (err) {
        if (!active) return;
        setError(
          err?.response?.data?.message ||
            "Unable to load distributor offers for this product.",
        );
      } finally {
        if (active) setLoading(false);
      }
    };
    loadOffers();
    return () => {
      active = false;
    };
  }, [productId]);

  const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(price || 0));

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
  }, [distributors, sortBy]);

  const lowestPrice =
    distributors.length > 0
      ? Math.min(...distributors.map((item) => item.price))
      : product?.price || 0;

  const totalStock = distributors.reduce(
    (sum, item) => sum + (item.stock || 0),
    0,
  );
  const marketplacePrice = Number(product?.mrp || product?.price || 0);

  const handleQuantity = (id, value, stock) => {
    const quantity = Math.max(
      1,
      Math.min(Number(value) || 1, Math.max(1, stock)),
    );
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
      await addToCart(productId, quantity, {
        distributorId: distributor.distributorId,
        lockId: distributor.lockId,
        lockReferenceId: distributor.referenceId,
        selectedPrice: distributor.price,
        salesChannel: "DISTRIBUTOR_RESALE",
      });
      dispatch(fetchCart());
      setCartMessage(
        `${distributor.name} offer (${quantity} unit${quantity > 1 ? "s" : ""}) added to cart.`,
      );
    } catch (err) {
      setCartMessage(
        err?.response?.data?.message ||
          "Could not add distributor offer to cart.",
      );
    } finally {
      setCartLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
          <RefreshCw size={18} className="animate-spin text-blue-600" />
          Loading distributor resell offers...
        </div>
      </div>
    );
  }

  if (error && !product) {
    return (
      <div className="min-h-screen bg-gray-50 py-16 px-4">
        <div className="max-w-xl mx-auto rounded-2xl border border-gray-200 bg-white p-8 text-center">
          <p className="text-sm font-semibold text-rose-600">{error}</p>
          <Link
            to={`/shop`}
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:underline"
          >
            <ArrowLeft size={16} />
            Back to Product
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-6 sm:py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-5">
          <Link
            to={`/shop`}
            className="inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-blue-600"
          >
            <ArrowLeft size={16} />
            Back to Product
          </Link>
        </div>

        {/* Product Summary */}
        <div className="mb-6 overflow-hidden rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl bg-gray-100 overflow-hidden">
              {product?.image ? (
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Package size={36} className="text-gray-400" />
              )}
            </div>

            <div className="flex-1">
              <span className="text-xs font-medium uppercase tracking-wide text-gray-400">
                Selected Product
              </span>

              <h2 className="mt-1 text-lg font-bold text-gray-900">
                {product?.name || "Product"}
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Product SKU: {product?.sku || "N/A"}
              </p>

              <p className="mt-2 text-sm text-gray-600">
                Original Marketplace Price:{" "}
                <span className="font-semibold text-gray-900">
                  {formatPrice(marketplacePrice)}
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
              {marketplacePrice > lowestPrice && (
                <p className="mt-1 text-xs text-blue-600">
                  Save {formatPrice(marketplacePrice - lowestPrice)}
                </p>
              )}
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
            <p className="text-sm text-gray-500">Total Locked Stock</p>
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
              {distributors.length} distributor
              {distributors.length === 1 ? "" : "s"} holding locked stock for
              this product.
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
              <option value="stock">Stock: High to Low</option>
            </select>
          </div>
        </div>

        {cartMessage && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
            <Check size={16} />
            {cartMessage}
          </div>
        )}

        {/* Distributor Cards */}
        {sortedDistributors.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center">
            <Package size={36} className="mx-auto text-gray-300" />
            <p className="mt-3 text-base font-semibold text-gray-800">
              No active distributor locked inventory offers yet
            </p>
            <p className="mt-1 text-sm text-gray-500">
              You can purchase this product directly from the main marketplace
              listing.
            </p>
            <Link
              to={`/shop`}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              View Marketplace Product
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedDistributors.map((distributor, index) => {
              const quantity = quantities[distributor.id] || 1;
              const isBestPrice = index === 0 && sortBy === "price-low";

              return (
                <div
                  key={distributor.lockId || distributor.id}
                  className="rounded-2xl border border-gray-200 bg-white p-4 transition hover:border-blue-300 sm:p-5"
                >
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                    {/* Distributor Details */}
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-base font-bold text-blue-600">
                        {distributor.name.charAt(0)}
                      </div>

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            to={`/product/${productId}/distributor-price/distributor-detail?distributorId=${distributor.distributorId}`}
                            className="text-base font-bold text-gray-900 hover:text-blue-600 inline-flex items-center gap-1"
                          >
                            {distributor.name}
                            <ExternalLink size={13} />
                          </Link>

                          {distributor.verified && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">
                              <BadgeCheck size={13} />
                              Verified
                            </span>
                          )}

                          {isBestPrice && (
                            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                              Lowest Price
                            </span>
                          )}

                          {distributor.referenceId && (
                            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-mono text-gray-600">
                              Ref: {distributor.referenceId}
                            </span>
                          )}
                        </div>

                        <p className="mt-1 text-sm text-gray-500">
                          {distributor.storeName} ·{" "}
                          {distributor.distributorCode}
                        </p>

                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <MapPin size={13} />
                            {distributor.location}
                          </span>

                          <span className="flex items-center gap-1">
                            <Package size={13} />
                            {distributor.stock} units locked &amp; available
                          </span>

                          <span className="flex items-center gap-1">
                            <Truck size={13} />
                            {distributor.delivery}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Price and Quantity */}
                    <div className="flex flex-col gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:items-center sm:justify-between lg:min-w-[400px] lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
                      <div>
                        <p className="text-xs text-gray-500">
                          Distributor Resell Price
                        </p>

                        <p className="mt-1 text-xl font-bold text-gray-900">
                          {formatPrice(distributor.price)}
                        </p>

                        {distributor.mrp > distributor.price && (
                          <p className="text-xs text-gray-400">
                            MRP:{" "}
                            <span className="line-through">
                              {formatPrice(distributor.mrp)}
                            </span>
                          </p>
                        )}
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
                            {
                              length: Math.min(
                                20,
                                Math.max(1, distributor.stock),
                              ),
                            },
                            (_, index) => index + 1,
                          ).map((qty) => (
                            <option key={qty} value={qty}>
                              Qty: {qty}
                            </option>
                          ))}
                        </select>

                        <Link
                          to={`/product/${productId}/distributor-price/distributor-detail?distributorId=${distributor.distributorId}`}
                          className="flex h-10 items-center justify-center rounded-lg border border-gray-200 px-3 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                        >
                          Details
                        </Link>

                        <button
                          type="button"
                          disabled={
                            cartLoading === distributor.id ||
                            distributor.stock <= 0
                          }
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
        )}
      </div>
    </div>
  );
}

export default DistributorProductPrice;
