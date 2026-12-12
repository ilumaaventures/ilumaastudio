import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  MapPin,
  Minus,
  Package,
  Plus,
  RefreshCw,
  ShieldCheck,
  ShoppingCart,
  Truck,
} from "lucide-react";
import baseApi from "../../api/baseApi";
import { addToCart } from "../../api/cartService";
import { fetchCart } from "../../redux/reducers/cartReducer";

const DistributorProductDetail = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { productId: paramProductId, id } = useParams();
  const productId = paramProductId || id;
  const [searchParams] = useSearchParams();

  const distributorId =
    searchParams.get("distributorId") || searchParams.get("dist") || "default";

  const [product, setProduct] = useState(null);
  const [distributor, setDistributor] = useState(null);
  const [lockOffer, setLockOffer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [actionLoading, setActionLoading] = useState(false);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    let active = true;
    const loadDetail = async () => {
      if (!productId) return;
      setLoading(true);
      setError("");
      try {
        const res = await baseApi.get(
          `/lock-inventory/public/product/${encodeURIComponent(productId)}/distributor/${encodeURIComponent(distributorId)}`,
        );
        if (!active) return;
        setProduct(res.data?.product || null);
        setDistributor(res.data?.distributor || null);
        setLockOffer(res.data?.lockOffer || null);
      } catch (err) {
        if (!active) return;
        setError(
          err?.response?.data?.message ||
            "Unable to load distributor product details.",
        );
      } finally {
        if (active) setLoading(false);
      }
    };
    loadDetail();
    return () => {
      active = false;
    };
  }, [productId, distributorId]);

  const activePrice = Number(product?.price || 0);
  const mrp = Number(product?.mrp || activePrice);
  const availableStock = Number(product?.stock || 0);
  const subtotal = activePrice * quantity;
  const savings = mrp > activePrice ? mrp - activePrice : 0;

  const increaseQuantity = () => {
    setQuantity((prev) => Math.min(prev + 1, Math.max(1, availableStock)));
  };

  const decreaseQuantity = () => {
    setQuantity((prev) => Math.max(prev - 1, 1));
  };

  const handleAddToCart = async () => {
    if (!productId || availableStock <= 0) return;
    setActionLoading(true);
    setFeedback("");
    try {
      await addToCart(productId, quantity, {
        distributorId: distributor?.id || distributorId,
        lockId: lockOffer?.lockId,
        lockReferenceId: lockOffer?.referenceId,
        selectedPrice: activePrice,
        salesChannel: "DISTRIBUTOR_RESALE",
      });
      dispatch(fetchCart());
      setFeedback("Added distributor resell offer to your cart.");
    } catch (err) {
      setFeedback(
        err?.response?.data?.message || "Unable to add item to cart.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleBuyNow = async () => {
    if (!productId || availableStock <= 0) return;
    setActionLoading(true);
    try {
      await addToCart(productId, quantity, {
        distributorId: distributor?.id || distributorId,
        lockId: lockOffer?.lockId,
        lockReferenceId: lockOffer?.referenceId,
        selectedPrice: activePrice,
        salesChannel: "DISTRIBUTOR_RESALE",
      });
      dispatch(fetchCart());
      navigate("/cart");
    } catch (err) {
      setFeedback(
        err?.response?.data?.message || "Unable to proceed to checkout.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
          <RefreshCw size={18} className="animate-spin text-blue-600" />
          Loading distributor resell details...
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-white py-16 px-4">
        <div className="max-w-lg mx-auto rounded-2xl border border-gray-200 p-8 text-center">
          <p className="text-sm font-semibold text-rose-600">
            {error || "Product not found."}
          </p>
          <Link
            to={`/product/${productId}/distributor-price`}
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:underline"
          >
            <ArrowLeft size={16} />
            Compare All Distributor Prices
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-5xl mx-auto px-4 py-6 sm:py-10">
        <div className="mb-5 flex items-center justify-between gap-3">
          <Link
            to={`/product/${productId}/distributor-price`}
            className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600"
          >
            <ArrowLeft size={16} />
            Compare Distributor Prices
          </Link>
          {lockOffer?.referenceId && (
            <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-mono font-semibold">
              Lock Ref: {lockOffer.referenceId}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          {/* Product Image */}
          <div className="bg-gray-50 rounded-2xl overflow-hidden flex items-center justify-center">
            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
                className="w-full aspect-square object-cover"
              />
            ) : (
              <Package size={64} className="text-gray-300" />
            )}
          </div>

          {/* Product Information */}
          <div className="flex flex-col">
            <span className="text-xs font-semibold uppercase tracking-wide text-blue-600">
              {product.brand || product.businessName || "ILUMAA"}
              {product.sku ? ` · SKU: ${product.sku}` : ""}
            </span>

            <Link to={`/product/${productId}`}>
              <h1 className="mt-1 text-2xl sm:text-3xl font-semibold text-gray-900 hover:text-blue-600 transition">
                {product.name}
              </h1>
            </Link>

            <div className="mt-5 flex items-baseline gap-3">
              <p className="text-3xl font-bold text-gray-900">
                ₹{activePrice.toLocaleString("en-IN")}
              </p>
              {savings > 0 && (
                <>
                  <span className="text-base text-gray-400 line-through">
                    ₹{mrp.toLocaleString("en-IN")}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-green-50 text-green-700 text-xs font-semibold">
                    Save ₹{savings.toLocaleString("en-IN")}
                  </span>
                </>
              )}
            </div>
            <p className="text-sm text-gray-500 mt-1">
              Distributor Resell Price · Inclusive of applicable taxes
            </p>

            {/* Distributor */}
            {distributor && (
              <div className="bg-gray-50 rounded-xl p-4 mt-4 border border-gray-100">
                <p className="text-xs text-gray-500 mb-2">SOLD BY AUTHORIZED DISTRIBUTOR</p>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-semibold text-gray-900">
                        {distributor.name}
                      </h3>
                      <BadgeCheck size={17} className="text-blue-600" />
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {distributor.storeName} · {distributor.code}
                    </p>
                    <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                      <MapPin size={14} />
                      {distributor.location}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Stock */}
            <div className="flex items-center justify-between mt-6">
              <span className="text-sm text-gray-600">Availability</span>
              <span
                className={`text-sm font-medium ${
                  availableStock > 0 ? "text-green-600" : "text-rose-600"
                }`}
              >
                {availableStock > 0
                  ? `In Stock (${availableStock} units available)`
                  : "Out of Stock"}
              </span>
            </div>

            {/* Quantity */}
            <div className="flex items-center justify-between mt-5">
              <span className="text-sm font-medium text-gray-700">Quantity</span>
              <div className="flex items-center gap-4 border border-gray-200 rounded-lg px-3 py-2">
                <button
                  type="button"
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
                  type="button"
                  onClick={increaseQuantity}
                  disabled={quantity >= availableStock}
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

            {feedback && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-3.5 py-2.5 text-xs font-medium text-green-700">
                <Check size={14} />
                {feedback}
              </div>
            )}

            {/* Actions */}
            <div className="grid grid-cols-2 gap-3 mt-6">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={actionLoading || availableStock <= 0}
                className="flex items-center justify-center gap-2 border border-gray-900 text-gray-900 rounded-xl py-3.5 font-medium hover:bg-gray-50 transition disabled:opacity-50"
              >
                <ShoppingCart size={18} />
                {actionLoading ? "Adding..." : "Add to Cart"}
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={actionLoading || availableStock <= 0}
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
                Verified locked inventory checkout powered by ILUMAA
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
