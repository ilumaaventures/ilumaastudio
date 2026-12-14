import React, { useState, useEffect, useRef, useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, Link, useLocation } from "react-router-dom";
import {
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  Tag,
  Truck,
  CheckCircle,
  ArrowLeft,
  MapPin,
  AlertTriangle,
  RefreshCw,
  CheckCircle2,
  XCircle,
  CreditCard,
  Banknote,
  ShieldCheck,
  Check,
  Sparkles,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  PackagePlus,
  Store,
  FileText,
  Download,
  Printer,
  ChevronDown,
  ChevronUp,
  Globe,
} from "lucide-react";
import {
  removeFromCart,
  updateCartQuantity,
  clearCart,
} from "../../redux/reducers/cartReducer";
import { placeOrder } from "../../api/orderService";
import { getAddresses } from "../../api/profileService";
import { validateCartItemsPincode } from "../../utils/pincodeService";
import { getProducts } from "../../api/productService";
import {
  loadRazorpayScript,
  getRazorpayKey,
  createRazorpayOrder,
  verifyRazorpayPayment,
  getStripePublishableKey,
  createStripePaymentIntent,
} from "../../api/paymentApi";
import StripeCheckoutModal from "../../Components/Payment/StripeCheckoutModal";
import baseApi from "../../api/baseApi";
import toast from "react-hot-toast";
import { playOrderConfirmedSound } from "../../utils/soundEffects";
import ProductCard from "../../Components/ProductCard";
import { ProductGridSkeleton } from "../../Components/Skeletons";
import { useCurrency } from "../../context/CurrencyContext";

function Cart() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { formatPrice } = useCurrency();

  const { cartItems } = useSelector((state) => state.cart || { cartItems: [] });
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  // Steps: 'cart' | 'checkout' | 'success'
  const [step, setStep] = useState("cart");
  const [createdOrder, setCreatedOrder] = useState(null);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("razorpay"); // 'cod' | 'razorpay' | 'stripe'
  const [orderNotes, setOrderNotes] = useState("");

  // Stripe Modal States
  const [stripeModalOpen, setStripeModalOpen] = useState(false);
  const [stripeClientSecret, setStripeClientSecret] = useState("");
  const [stripePublishableKey, setStripePublishableKey] = useState("");
  const [stripePaymentId, setStripePaymentId] = useState(null);
  const [stripeOrder, setStripeOrder] = useState(null);

  const handleStripeSuccess = (updatedOrder, paymentIntent) => {
    setStripeModalOpen(false);
    dispatch(clearCart());
    try {
      playOrderConfirmedSound();
    } catch (_) {}
    setCreatedOrder(updatedOrder || stripeOrder);
    setStep("success");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Coupon states
  const [couponCodeInput, setCouponCodeInput] = useState("");
  const [appliedCouponCode, setAppliedCouponCode] = useState("");
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponValidating, setCouponValidating] = useState(false);

  // Saved Addresses state
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [loadingAddresses, setLoadingAddresses] = useState(false);

  // Checkout shipping address form
  const [shippingAddress, setShippingAddress] = useState({
    fullName: user?.name || "",
    street: "",
    city: "",
    state: "",
    zip: "",
    country: "India",
    phone: user?.phone || "",
  });

  // Derived cart subtotal
  const subtotal = useMemo(
    () =>
      cartItems.reduce(
        (acc, item) => acc + (item.price || 0) * (item.quantity || 1),
        0,
      ),
    [cartItems],
  );

  // Pincode validation states with Shadowfax live courier details
  const [pincodeValidation, setPincodeValidation] = useState({
    results: {},
    allAvailable: true,
    courierInfo: null,
  });
  const [validatingPincode, setValidatingPincode] = useState(false);

  // Dynamic category tax rate lookup map from backend
  const [categoriesMap, setCategoriesMap] = useState({});

  // Recommended products state
  const [recommendedProducts, setRecommendedProducts] = useState([]);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);
  const recScrollRef = useRef(null);
  const quoteSeqRef = useRef(0);

  // Fetch Recommended / Similar Products
  useEffect(() => {
    let isMounted = true;
    const fetchRecommendations = async () => {
      try {
        setLoadingRecommendations(true);
        const res = await getProducts({ limit: 12, isFeatured: true });
        const list = Array.isArray(res)
          ? res
          : res?.products || res?.data || [];

        const defaultPool = [
          {
            _id: "rec_1",
            name: "Handcrafted Terracotta Chai Cup Set",
            category: "Home & Living",
            price: 549,
            originalPrice: 899,
            rating: 4.8,
            reviewsCount: 42,
            image:
              "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=700&q=80",
            images: [
              {
                url: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=700&q=80",
              },
            ],
            countInStock: 25,
            isBestseller: true,
          },
          {
            _id: "rec_2",
            name: "Royal Kundan Meenakari Choker Necklace",
            category: "Jewellery",
            price: 1899,
            originalPrice: 2999,
            rating: 4.9,
            reviewsCount: 88,
            image:
              "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=700&q=80",
            images: [
              {
                url: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=700&q=80",
              },
            ],
            countInStock: 12,
            isTrending: true,
          },
          {
            _id: "rec_3",
            name: "Pure Handloom Indigo Dabu Cotton Saree",
            category: "Apparel",
            price: 2450,
            originalPrice: 3800,
            rating: 4.7,
            reviewsCount: 52,
            image:
              "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=700&q=80",
            images: [
              {
                url: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=700&q=80",
              },
            ],
            countInStock: 8,
            isEcoFriendly: true,
          },
          {
            _id: "rec_4",
            name: "Brass Dhokra Art Tribal Elephant Figurine",
            category: "Art & Crafts",
            price: 1290,
            originalPrice: 1999,
            rating: 4.9,
            reviewsCount: 29,
            image:
              "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=700&q=80",
            images: [
              {
                url: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=700&q=80",
              },
            ],
            countInStock: 15,
            isBestseller: true,
          },
          {
            _id: "rec_5",
            name: "Handwoven Natural Jute Floor Runner",
            category: "Home & Living",
            price: 999,
            originalPrice: 1599,
            rating: 4.6,
            reviewsCount: 41,
            image:
              "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=700&q=80",
            images: [
              {
                url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=700&q=80",
              },
            ],
            countInStock: 20,
            isTrending: true,
          },
          {
            _id: "rec_6",
            name: "Handmade Mysore Sandalwood Dhoop Cones",
            category: "Fragrance & Wellness",
            price: 399,
            originalPrice: 650,
            rating: 4.9,
            reviewsCount: 95,
            image:
              "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=700&q=80",
            images: [
              {
                url: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=700&q=80",
              },
            ],
            countInStock: 50,
            isEcoFriendly: true,
          },
        ];

        const sourceList = list && list.length > 0 ? list : defaultPool;
        const formatted = sourceList.map((p, idx) => ({
          ...p,
          _id: p._id || p.id || `rec_${idx}`,
          name: p.name || "Recommended Product",
          category:
            typeof p.category === "object"
              ? p.category?.name || p.category?.title || "Handcrafted"
              : p.category || "Handcrafted",
          price: Number(p.price) || 499,
          originalPrice:
            Number(p.originalPrice) ||
            Math.round((Number(p.price) || 499) * 1.35),
          rating: Number(p.rating) || 4.8,
          reviewsCount: Number(p.reviewsCount || p.numReviews || 24),
          image:
            p.images?.[0]?.url ||
            (typeof p.images?.[0] === "string" ? p.images[0] : null) ||
            p.image ||
            defaultPool[idx % defaultPool.length].image,
          countInStock:
            p.countInStock !== undefined ? Number(p.countInStock) : 20,
          isBestseller: p.isBestseller || idx % 3 === 0,
          isTrending: p.isTrending || idx % 3 === 1,
          isEcoFriendly: p.isEcoFriendly || idx % 3 === 2,
        }));

        if (isMounted) {
          setRecommendedProducts(formatted);
        }
      } catch (err) {
        console.warn("Recommended products fetch error:", err);
      } finally {
        if (isMounted) setLoadingRecommendations(false);
      }
    };

    fetchRecommendations();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleScrollRecommendations = (direction) => {
    if (recScrollRef.current) {
      recScrollRef.current.scrollBy({
        left: direction === "left" ? -320 : 320,
        behavior: "smooth",
      });
    }
  };

  useEffect(() => {
    const fetchCategoryTaxMap = async () => {
      try {
        const res = await baseApi.get("/categories?all=true");
        const list = Array.isArray(res.data)
          ? res.data
          : res.data?.categories || res.data?.data || [];
        const map = {};
        list.forEach((c) => {
          let taxVal =
            c.tax !== undefined && c.tax !== null
              ? Number(c.tax)
              : Number(c.taxRate || 0);

          if (!taxVal || isNaN(taxVal)) {
            const nameStr = (c.name || c.title || "").toLowerCase();
            if (
              nameStr.includes("jewel") ||
              nameStr.includes("kundan") ||
              nameStr.includes("earring") ||
              nameStr.includes("gem")
            ) {
              taxVal = 3;
            } else if (
              nameStr.includes("toy") ||
              nameStr.includes("soft") ||
              nameStr.includes("pillow") ||
              nameStr.includes("decor") ||
              nameStr.includes("home")
            ) {
              taxVal = 12;
            } else if (
              nameStr.includes("apparel") ||
              nameStr.includes("clothing") ||
              nameStr.includes("textile")
            ) {
              taxVal = 5;
            } else {
              taxVal = 5;
            }
          }

          if (c._id) map[c._id.toString()] = taxVal;
          if (c.name) map[c.name.toLowerCase().trim()] = taxVal;
          if (c.slug) map[c.slug.toLowerCase().trim()] = taxVal;
        });
        setCategoriesMap(map);
      } catch (e) {
        // ignore fetch error
      }
    };
    fetchCategoryTaxMap();
  }, []);

  // Load saved addresses for logged-in user
  useEffect(() => {
    if (isAuthenticated) {
      const fetchSavedAddresses = async () => {
        try {
          setLoadingAddresses(true);
          const addrs = await getAddresses();
          const safeAddrs = Array.isArray(addrs)
            ? addrs
            : addrs?.addresses || addrs?.data || [];
          setSavedAddresses(safeAddrs);

          const defaultAddr =
            safeAddrs.find((a) => a.isDefault) || safeAddrs[0];
          if (defaultAddr) {
            setSelectedAddressId(defaultAddr._id || "default");
            setShippingAddress({
              fullName: defaultAddr.fullName || user?.name || "",
              street: defaultAddr.street || "",
              city: defaultAddr.city || "",
              state: defaultAddr.state || "",
              zip: defaultAddr.zip || defaultAddr.pincode || "",
              country: defaultAddr.country || "India",
              phone: defaultAddr.phone || user?.phone || "",
            });
          }
        } catch (err) {
          console.error("Error fetching saved addresses:", err);
        } finally {
          setLoadingAddresses(false);
        }
      };
      fetchSavedAddresses();
    }
  }, [isAuthenticated, user?.phone, user?.name]);

  // Auto-populate orderNotes from hamper calligraphy greeting if available
  useEffect(() => {
    if (!orderNotes) {
      const hamperItem = cartItems.find(
        (it) => it.hamperNote || it.hamperRecipient,
      );
      if (hamperItem) {
        const parts = [];
        if (hamperItem.hamperRecipient)
          parts.push(`To: ${hamperItem.hamperRecipient}`);
        if (hamperItem.hamperSender)
          parts.push(`From: ${hamperItem.hamperSender}`);
        if (hamperItem.hamperNote) parts.push(`"${hamperItem.hamperNote}"`);
        setOrderNotes(parts.join(" | "));
      }
    }
  }, [cartItems]);
  const handleSelectSavedAddress = (addrId) => {
    setSelectedAddressId(addrId);
    if (addrId === "new") {
      setShippingAddress({
        fullName: user?.name || "",
        street: "",
        city: "",
        state: "",
        zip: "",
        country: "India",
        phone: user?.phone || "",
      });
    } else {
      const selected = savedAddresses.find((a) => a._id === addrId);
      if (selected) {
        setShippingAddress({
          fullName: selected.fullName || user?.name || "",
          street: selected.street || "",
          city: selected.city || "",
          state: selected.state || "",
          zip: selected.zip || selected.pincode || "",
          country: selected.country || "India",
          phone: selected.phone || user?.phone || "",
        });
      }
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setShippingAddress((prev) => ({ ...prev, [name]: value }));
  };

  // Validate pincode for every item in cart whenever cart items or shipping address zip changes
  useEffect(() => {
    let isMounted = true;
    const runValidation = async () => {
      if (cartItems.length === 0) return;

      const zip = shippingAddress.zip?.toString().trim();
      const currentSeq = ++quoteSeqRef.current;

      if (/^\d{6}$/.test(zip)) {
        setValidatingPincode(true);
        const { results, allAvailable, courierInfo } =
          await validateCartItemsPincode(cartItems, zip, {
            subtotal,
            paymentMode: paymentMethod === "cod" ? "COD" : "PREPAID",
          });
        if (isMounted && currentSeq === quoteSeqRef.current) {
          setPincodeValidation({ results, allAvailable, courierInfo });
          setValidatingPincode(false);
        }
      } else {
        const results = {};
        cartItems.forEach((item) => {
          results[item._id] = {
            available: true,
            message: "Enter 6-digit PIN code to check ILUMAA delivery",
          };
        });
        if (isMounted && currentSeq === quoteSeqRef.current) {
          setPincodeValidation({
            results,
            allAvailable: true,
            courierInfo: null,
          });
          setValidatingPincode(false);
        }
      }
    };

    runValidation();

    return () => {
      isMounted = false;
    };
  }, [cartItems, shippingAddress.zip, paymentMethod, subtotal]);

  const handleRemoveCouponQuiet = () => {
    setDiscountAmount(0);
    setAppliedCouponCode("");
    setCouponCodeInput("");
  };

  const handleRemoveCoupon = () => {
    handleRemoveCouponQuiet();
    toast.success("Coupon removed");
  };

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCodeInput.trim()) {
      toast.error("Please enter a coupon code");
      return;
    }
    const code = couponCodeInput.trim().toUpperCase();
    try {
      setCouponValidating(true);
      const response = await baseApi.post("/coupons/validate", {
        code,
        cartItems: cartItems.map((item) => ({
          product: item._id || item.product,
          quantity: item.quantity || 1,
          price: item.price || 0,
          vendor: item.vendor || item.vendorId,
          business: item.business || item.businessId,
        })),
      });

      const {
        discount,
        discountAmount: discAmt,
        message,
        coupon,
      } = response.data;
      const finalDisc = discount !== undefined ? discount : discAmt || 0;
      const returnedCode = coupon?.code || code;

      setDiscountAmount(finalDisc);
      setAppliedCouponCode(returnedCode);
      toast.success(
        message || `Coupon "${returnedCode}" applied! Saved ₹${finalDisc}`,
      );
    } catch (err) {
      console.warn("Apply coupon error:", err);
      const errMsg = err.response?.data?.message || "Failed to apply coupon";
      toast.error(errMsg);
      setDiscountAmount(0);
      setAppliedCouponCode("");
    } finally {
      setCouponValidating(false);
    }
  };

  const updateQuantity = (id, newQty) => {
    dispatch(updateCartQuantity({ productId: id, _id: id, quantity: newQty }));
    if (appliedCouponCode) {
      handleRemoveCouponQuiet();
      toast.error("Cart updated. Please re-apply coupon.");
    }
  };

  const removeItem = (id) => {
    dispatch(removeFromCart(id));
    toast.success("Item removed from cart");
    if (appliedCouponCode) {
      handleRemoveCouponQuiet();
      toast.error("Cart updated. Please re-apply coupon.");
    }
  };

  const handleRemoveUnavailableProducts = () => {
    const unavailableItems = cartItems.filter(
      (item) => !pincodeValidation.results[item._id]?.available,
    );
    unavailableItems.forEach((item) => {
      dispatch(removeFromCart(item._id));
    });
    toast.success(`Removed ${unavailableItems.length} unavailable product(s)`);
  };

  const getItemTaxRate = (item) => {
    // 1. Explicit item or populated category tax rate
    if (
      item.categoryTax !== undefined &&
      item.categoryTax !== null &&
      !isNaN(Number(item.categoryTax)) &&
      Number(item.categoryTax) > 0
    ) {
      return Number(item.categoryTax);
    }
    if (
      item.category &&
      typeof item.category === "object" &&
      item.category?.tax !== undefined &&
      item.category?.tax !== null &&
      Number(item.category.tax) > 0
    ) {
      return Number(item.category.tax);
    }
    if (
      item.taxRate !== undefined &&
      item.taxRate !== null &&
      !isNaN(Number(item.taxRate)) &&
      Number(item.taxRate) > 0
    ) {
      return Number(item.taxRate);
    }
    if (
      item.tax !== undefined &&
      item.tax !== null &&
      !isNaN(Number(item.tax)) &&
      Number(item.tax) > 0
    ) {
      return Number(item.tax);
    }

    // 2. Lookup in categoriesMap by ID or Name
    const catObj = typeof item.category === "object" ? item.category : null;
    const catId = catObj?._id
      ? catObj._id.toString()
      : typeof item.category === "string" &&
          /^[0-9a-fA-F]{24}$/.test(item.category)
        ? item.category
        : null;
    const catName =
      catObj?.name ||
      (typeof item.category === "string"
        ? item.category
        : item.categoryName || "");

    if (
      catId &&
      categoriesMap[catId] !== undefined &&
      Number(categoriesMap[catId]) > 0
    ) {
      return Number(categoriesMap[catId]);
    }
    if (
      catName &&
      categoriesMap[catName.trim().toLowerCase()] !== undefined &&
      Number(categoriesMap[catName.trim().toLowerCase()]) > 0
    ) {
      return Number(categoriesMap[catName.trim().toLowerCase()]);
    }

    // 3. Category & product name matching for GST tax rates
    const searchStr =
      `${catName} ${item.name || ""} ${item.craft || ""}`.toLowerCase();

    if (
      searchStr.includes("jewel") ||
      searchStr.includes("kundan") ||
      searchStr.includes("earring") ||
      searchStr.includes("chandbali") ||
      searchStr.includes("jadau") ||
      searchStr.includes("necklace") ||
      searchStr.includes("gem")
    ) {
      return 3; // 3% GST for Jewellery, Kundan & Gemstones
    }
    if (
      searchStr.includes("toy") ||
      searchStr.includes("soft toy") ||
      searchStr.includes("pillow") ||
      searchStr.includes("teddy") ||
      searchStr.includes("plush") ||
      searchStr.includes("decor") ||
      searchStr.includes("home") ||
      searchStr.includes("pottery")
    ) {
      return 12; // 12% GST for Soft Toys, Pillows & Home Decor
    }
    if (
      searchStr.includes("apparel") ||
      searchStr.includes("clothing") ||
      searchStr.includes("shirt") ||
      searchStr.includes("saree") ||
      searchStr.includes("textile") ||
      searchStr.includes("block print")
    ) {
      return 5; // 5% GST for Apparel & Textiles
    }
    if (
      searchStr.includes("beauty") ||
      searchStr.includes("cosmetic") ||
      searchStr.includes("electronic") ||
      searchStr.includes("gadget")
    ) {
      return 18; // 18% GST for Electronics & Cosmetics
    }

    // 4. Default fallback if category is present
    if (catName || catId || item.category) {
      return 5;
    }

    return 5;
  };

  // CompareAtPrice savings
  const productSavings = cartItems.reduce((acc, item) => {
    const comparePrice = Number(item.compareAtPrice) || 0;
    const currentPrice = Number(item.price) || 0;
    if (comparePrice > currentPrice) {
      return acc + (comparePrice - currentPrice) * (item.quantity || 1);
    }
    return acc;
  }, 0);

  const tax = cartItems.reduce((acc, item) => {
    const itemSubtotal = (item.price || 0) * (item.quantity || 1);
    const rate = getItemTaxRate(item);
    return acc + Math.round(itemSubtotal * (rate / 100));
  }, 0);

  const platformFee = 0;
  // Calculate dynamic shipping strictly based on verified Shadowfax 3PL courier rate
  const courierShippingRate =
    pincodeValidation.courierInfo?.shippingFee !== undefined
      ? Number(pincodeValidation.courierInfo.shippingFee)
      : pincodeValidation.courierInfo?.courierRate !== undefined
        ? Number(pincodeValidation.courierInfo.courierRate)
        : 0;

  const isShippingVerified =
    cartItems.length > 0 &&
    pincodeValidation.courierInfo &&
    pincodeValidation.courierInfo.serviceable === true &&
    typeof pincodeValidation.courierInfo.shippingFee === "number";

  const shipping = cartItems.length === 0 ? 0 : courierShippingRate;
  const taxableAmount = Math.max(0, subtotal - discountAmount + shipping);
  const total = Math.max(
    0,
    subtotal + tax + platformFee + shipping - discountAmount,
  );

  const handleProceedToCheckout = () => {
    if (cartItems.length === 0) {
      toast.error("Your cart is empty");
      return;
    }
    if (!isAuthenticated) {
      toast.error("Please login to proceed to checkout");
      navigate("/login?redirect=/cart", { state: { from: location } });
      return;
    }
    if (!shippingAddress.zip || !/^\d{6}$/.test(shippingAddress.zip.trim())) {
      toast.error(
        "Please enter a valid 6-digit delivery pincode to check ILUMAA serviceability",
      );
      return;
    }
    if (!isShippingVerified || !pincodeValidation.allAvailable) {
      toast.error(
        pincodeValidation.courierInfo?.message ||
          "ILUMAA delivery rate could not be verified for the entered pincode. Please update address or remove unavailable products.",
      );
      return;
    }
    if (
      pincodeValidation.courierInfo?.expiresAt &&
      new Date(pincodeValidation.courierInfo.expiresAt).getTime() < Date.now()
    ) {
      toast.error("Shipping quotation has expired. Refreshing rates...");
      return;
    }
    setStep("checkout");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Order Placement (COD & Razorpay)
  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (
      !shippingAddress.street ||
      !shippingAddress.city ||
      !shippingAddress.state ||
      !shippingAddress.zip ||
      !shippingAddress.phone
    ) {
      toast.error("Please fill in all required shipping details");
      return;
    }

    if (!pincodeValidation.allAvailable) {
      toast.error(
        "Some items cannot be delivered to your shipping pincode. Order placement blocked.",
      );
      return;
    }

    if (
      pincodeValidation.courierInfo?.expiresAt &&
      new Date(pincodeValidation.courierInfo.expiresAt).getTime() < Date.now()
    ) {
      toast.error(
        "Shipping quotation has expired. Please refresh the page to calculate current rates.",
      );
      return;
    }

    try {
      setPlacingOrder(true);

      const orderPayload = {
        items: cartItems.map((item) => ({
          product: item._id || item.product,
          name: item.name || "Product Item",
          image: item.image || "",
          quantity: item.quantity,
          price: item.price,
          isHamperItem: Boolean(item.isHamperItem),
          isPackaging: Boolean(item.isPackaging),
          hamperId: item.hamperId || null,
          hamperName: item.hamperName || null,
          hamperBasket: item.hamperBasket || null,
          hamperRecipient: item.hamperRecipient || null,
          hamperSender: item.hamperSender || null,
          hamperNote: item.hamperNote || null,
          source: item.source || (item.storeName ? "store" : "studio"),
          storeName: item.storeName || null,
          storeSlug: item.storeSlug || null,
          lockId: item.lockId || null,
          lockReferenceId: item.lockReferenceId || null,
          distributorId: item.distributorId || null,
          salesChannel: item.salesChannel || "MARKETPLACE",
        })),
        shippingAddress: {
          fullName: shippingAddress.fullName || user?.name || "Customer",
          street: shippingAddress.street,
          city: shippingAddress.city,
          state: shippingAddress.state,
          zip: shippingAddress.zip,
          country: shippingAddress.country || "India",
          phone: shippingAddress.phone,
        },
        paymentInfo: {
          type: paymentMethod === "cod" ? "COD" : "Razorpay",
          status: "Pending",
        },
        shippingQuote: pincodeValidation.courierInfo?.quoteId
          ? {
              quoteId: pincodeValidation.courierInfo.quoteId,
              quoteToken: pincodeValidation.courierInfo.quoteToken,
              expiresAt: pincodeValidation.courierInfo.expiresAt,
              totalShippingFee: shipping,
              deliveryPincode: shippingAddress.zip,
            }
          : null,
        shippingPrice: shipping,
        taxPrice: tax,
        couponCode: appliedCouponCode || undefined,
        totalPrice: total,
        orderNotes:
          orderNotes.trim() ||
          cartItems.find((it) => it.hamperNote)?.hamperNote ||
          "",
        notes:
          orderNotes.trim() ||
          cartItems.find((it) => it.hamperNote)?.hamperNote ||
          "",
      };

      if (paymentMethod === "cod") {
        const order = await placeOrder(orderPayload);
        setCreatedOrder(order);
        dispatch(clearCart());
        try {
          playOrderConfirmedSound();
        } catch (_) {}
        setStep("success");
        window.scrollTo({ top: 0, behavior: "smooth" });
        toast.success("Order placed successfully!");
      } else if (paymentMethod === "stripe") {
        // Stripe Online Flow - Card & Digital Wallets
        const pendingOrderPayload = {
          ...orderPayload,
          paymentInfo: {
            type: "Online",
            method: "Stripe",
            status: "Pending",
          },
        };

        const initialOrder = await placeOrder(pendingOrderPayload);
        setCreatedOrder(initialOrder);
        setStripeOrder(initialOrder);

        const stripeRes = await createStripePaymentIntent({
          orderId: initialOrder._id,
          amount: initialOrder.totalPrice,
          currency: "INR",
          customerEmail: shippingAddress.email || user?.email || "",
          customerName: shippingAddress.fullName || user?.name || "",
        });

        if (!stripeRes?.clientSecret) {
          throw new Error("Unable to initialize Stripe payment session.");
        }

        const pubKey = stripeRes.publishableKey || (await getStripePublishableKey());
        setStripeClientSecret(stripeRes.clientSecret);
        setStripePublishableKey(pubKey);
        setStripePaymentId(stripeRes.paymentId || null);
        setStripeModalOpen(true);
        setPlacingOrder(false);
      } else {
        // Razorpay Online Flow - Durable Checkout Lifecycle
        const isLoaded = await loadRazorpayScript();
        if (!isLoaded) {
          toast.error(
            "Razorpay SDK failed to load. Check your internet connection.",
          );
          setPlacingOrder(false);
          return;
        }

        // 1. Create internal pending order first to guarantee no unrecorded charges
        const pendingOrderPayload = {
          ...orderPayload,
          paymentInfo: {
            type: "Razorpay",
            method: "Razorpay",
            status: "Pending",
          },
        };

        const initialOrder = await placeOrder(pendingOrderPayload);
        setCreatedOrder(initialOrder);

        let rzpOrderData = initialOrder?.razorpay;
        let rzpKey = rzpOrderData?.key || (await getRazorpayKey());
        let rzpOrderId = rzpOrderData?.orderId || null;
        let paymentId = rzpOrderData?.paymentId || null;

        // If backend did not auto-return razorpay details, initialize with authoritative orderId
        if (!rzpOrderId) {
          const razorpayRes = await createRazorpayOrder({
            orderId: initialOrder._id,
            amount: initialOrder.totalPrice,
            currency: "INR",
          });
          rzpOrderData = razorpayRes?.order || razorpayRes;
          rzpKey = razorpayRes?.key || rzpKey;
          rzpOrderId = rzpOrderData?.id || null;
          paymentId = razorpayRes?.paymentId || null;
        }

        const options = {
          key: rzpKey,
          amount:
            rzpOrderData?.amount ||
            Math.round(Number(initialOrder.totalPrice) * 100),
          currency: rzpOrderData?.currency || "INR",
          name: "ILumaaStudio",
          description: `Payment for Order #${initialOrder._id.toString().slice(-6).toUpperCase()}`,
          order_id: rzpOrderId,
          handler: async (response) => {
            try {
              if (!response.razorpay_signature) {
                toast.error("Payment signature missing from gateway callback.");
                return;
              }

              const verifyRes = await verifyRazorpayPayment({
                razorpay_order_id: response.razorpay_order_id || rzpOrderId,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                orderId: initialOrder._id,
                paymentId,
              });

              if (verifyRes.success) {
                dispatch(clearCart());
                try {
                  playOrderConfirmedSound();
                } catch (_) {}
                setStep("success");
                window.scrollTo({ top: 0, behavior: "smooth" });
                toast.success("Payment successful & order placed!");
              } else {
                toast.error(
                  "Payment verification failed. Please check order status in My Orders.",
                );
              }
            } catch (err) {
              console.error("Verification error:", err);
              toast.error(
                err.response?.data?.message || "Error verifying payment.",
              );
            } finally {
              setPlacingOrder(false);
            }
          },
          modal: {
            ondismiss: () => {
              toast.info(
                "Payment window closed. Your order is saved as pending in My Orders.",
              );
              setPlacingOrder(false);
            },
          },
          prefill: {
            name: shippingAddress.fullName || user?.name || "",
            email: user?.email || "",
            contact: shippingAddress.phone || user?.phone || "",
          },
          theme: {
            color: "#2563eb",
          },
        };

        const paymentObject = new window.Razorpay(options);
        paymentObject.on("payment.failed", (failedRes) => {
          console.warn("Payment failed:", failedRes.error);
          toast.error(
            failedRes.error?.description || "Payment failed. Please retry.",
          );
          setPlacingOrder(false);
        });
        paymentObject.open();
      }
    } catch (error) {
      console.error("Error placing order:", error);
      toast.error(error.response?.data?.message || "Failed to place order.");
    } finally {
      setPlacingOrder(false);
    }
  };

  // Filter recommendations: remove products already in the cart
  const cartIds = new Set(
    cartItems.map((item) => String(item._id || item.product || item.id)),
  );
  const filteredRecommendations = recommendedProducts.filter(
    (p) => !cartIds.has(String(p._id || p.id)),
  );

  // Get unavailable items list for banner display
  const unavailableCartItems = cartItems.filter(
    (item) =>
      pincodeValidation.results[item._id] &&
      !pincodeValidation.results[item._id].available,
  );

  // Render Empty Cart Screen
  if (cartItems.length === 0 && step !== "success") {
    return (
      <div className="min-h-screen bg-slate-50 py-8 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Empty Cart Hero Card */}
          <div className="max-w-lg mx-auto bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-10 text-center shadow-2xs mb-12 sm:mb-16">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-blue-50 text-[#2563eb] flex items-center justify-center mx-auto mb-4 sm:mb-5 border border-blue-100 shadow-2xs">
              <ShoppingBag size={34} />
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mb-2">
              Your Bag is Empty
            </h2>
            <p className="text-slate-500 mb-6 sm:mb-8 text-xs sm:text-sm leading-relaxed max-w-sm mx-auto">
              Looks like you haven't added anything to your cart yet. Discover
              our handcrafted treasures, trending crafts, and festival deals!
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                to="/shop"
                onClick={() => window.scrollTo(0, 0)}
                className="w-full sm:w-auto"
              >
                <button className="w-full bg-[#2563eb] hover:bg-[#1d4ed8] active:scale-[0.98] text-white px-6 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider transition shadow-sm cursor-pointer flex items-center justify-center gap-2">
                  <PackagePlus size={16} />
                  <span>Start Shopping</span>
                </button>
              </Link>
              <Link
                to="/"
                onClick={() => window.scrollTo(0, 0)}
                className="w-full sm:w-auto"
              >
                <button className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 px-6 py-3.5 rounded-xl font-bold text-xs transition cursor-pointer">
                  Explore Home
                </button>
              </Link>
            </div>
          </div>

          {/* Recommended Products on Empty Cart */}
          {recommendedProducts.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-end justify-between border-b border-slate-200/80 pb-3">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 text-[#2563eb] text-[11px] font-bold border border-blue-100 mb-1">
                    <Sparkles size={12} />
                    <span>Trending Recommendations</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                    Popular Products You May Like
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    Handpicked customer favorites and artisanal bestsellers.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleScrollRecommendations("left")}
                    className="w-9 h-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 hidden sm:flex items-center justify-center transition shadow-2xs cursor-pointer"
                    aria-label="Scroll left"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    onClick={() => handleScrollRecommendations("right")}
                    className="w-9 h-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 hidden sm:flex items-center justify-center transition shadow-2xs cursor-pointer"
                    aria-label="Scroll right"
                  >
                    <ChevronRight size={16} />
                  </button>
                  <Link
                    to="/shop"
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl text-xs font-bold text-[#2563eb] bg-blue-50 hover:bg-blue-100 border border-blue-200 transition"
                  >
                    <span>View Shop</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </div>

              {loadingRecommendations ? (
                <ProductGridSkeleton count={4} />
              ) : (
                <div
                  ref={recScrollRef}
                  className="flex gap-4 sm:gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory scrollbar-none py-2 px-0.5"
                  style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                >
                  {recommendedProducts.map((prod) => (
                    <ProductCard
                      key={prod._id || prod.id}
                      product={prod}
                      isCarousel={true}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen bg-slate-50 py-6 sm:py-10 ${
        step === "cart" ? "pb-28 lg:pb-12" : "pb-12"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {step === "cart" && (
          <>
            {/* Header with Pincode and Shop More Action */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 sm:mb-8 border border-slate-200/80 p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-white shadow-2xs">
              <div className="flex items-center justify-between sm:justify-start gap-3 w-full md:w-auto">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-blue-50 text-[#2563eb] flex items-center justify-center shadow-2xs border border-blue-100 shrink-0">
                    <ShoppingBag size={22} />
                  </div>
                  <div>
                    <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 tracking-tight">
                      Shopping Cart
                    </h1>
                    <p className="text-xs text-slate-500 font-medium">
                      {cartItems.length}{" "}
                      {cartItems.length === 1 ? "item" : "items"} in your bag
                    </p>
                  </div>
                </div>

                {/* Mobile Shop More Quick Pill */}
                <Link
                  to="/shop"
                  className="inline-flex md:hidden items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold text-[#2563eb] bg-blue-50/80 border border-blue-200/60 shadow-2xs"
                >
                  <PackagePlus size={14} />
                  <span>Shop</span>
                </Link>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
                {/* Desktop Option to Shop More Products */}
                <Link
                  to="/shop"
                  className="hidden md:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-[#2563eb] bg-slate-50 hover:bg-blue-50/60 border border-slate-200 hover:border-blue-200 transition shadow-2xs"
                >
                  <PackagePlus size={15} className="text-[#2563eb]" />
                  <span>Add More Products</span>
                </Link>
              </div>
            </div>

            {/* Warning Banner if products unavailable on Shadowfax */}
            {!pincodeValidation.allAvailable &&
              shippingAddress.zip?.length === 6 && (
                <div className="bg-rose-50 border border-rose-200 rounded-2xl sm:rounded-3xl p-4 sm:p-5 mb-6 text-rose-800 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-2xs">
                  <div className="flex items-start gap-3">
                    <AlertTriangle
                      size={20}
                      className="text-rose-600 shrink-0 mt-0.5"
                    />
                    <div>
                      <h4 className="font-bold text-sm">
                        ILUMAA Delivery Notice
                      </h4>
                      <p className="text-xs mt-0.5 leading-relaxed">
                        {pincodeValidation.courierInfo?.message || (
                          <>
                            The following item(s) cannot be delivered to pincode{" "}
                            <span className="font-bold">
                              {shippingAddress.zip}
                            </span>
                            :{" "}
                            <span className="font-semibold">
                              {unavailableCartItems
                                .map((i) => i.name)
                                .join(", ")}
                            </span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={handleRemoveUnavailableProducts}
                      className="bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer shadow-2xs"
                    >
                      Remove Unavailable Products
                    </button>
                  </div>
                </div>
              )}

            <div className="grid lg:grid-cols-3 gap-6 sm:gap-8">
              {/* Cart Items List */}
              <div className="lg:col-span-2 space-y-4">
                {" "}
                {(() => {
                  const hamperGroups = {};
                  const standaloneItems = [];

                  cartItems.forEach((item) => {
                    if (item.isHamperItem || item.hamperId) {
                      const hId = item.hamperId || "hamper-default";
                      if (!hamperGroups[hId]) {
                        hamperGroups[hId] = {
                          id: hId,
                          name: item.hamperName || "Custom Gift Hamper",
                          basket: item.hamperBasket || "",
                          recipient: item.hamperRecipient || "",
                          sender: item.hamperSender || "",
                          note: item.hamperNote || "",
                          items: [],
                        };
                      }
                      hamperGroups[hId].items.push(item);
                    } else {
                      standaloneItems.push(item);
                    }
                  });

                  const removeEntireHamper = (hId) => {
                    const itemsToRemove = cartItems.filter(
                      (it) => (it.hamperId || "hamper-default") === hId,
                    );
                    itemsToRemove.forEach((it) => removeItem(it._id));
                    toast.success("Removed entire hamper from cart");
                  };

                  const renderItemCard = (item, isInsideHamper = false) => {
                    const valStatus = pincodeValidation.results[item._id];
                    const isItemAvailable = valStatus
                      ? valStatus.available
                      : true;
                    const itemImg =
                      item.image ||
                      item.images?.[0]?.url ||
                      (typeof item.images?.[0] === "string"
                        ? item.images[0]
                        : "");
                    const itemStock =
                      item.stock !== undefined
                        ? Number(item.stock)
                        : item.countInStock !== undefined
                          ? Number(item.countInStock)
                          : 99;
                    const itemTaxRate = getItemTaxRate(item);
                    const itemTaxAmt = Math.round(
                      (item.price || 0) *
                        (item.quantity || 1) *
                        (itemTaxRate / 100),
                    );

                    return (
                      <div
                        key={item._id}
                        className={`bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 shadow-2xs border transition-all hover:border-slate-300 ${
                          !isItemAvailable && shippingAddress.zip?.length === 6
                            ? "border-rose-300 bg-rose-50/20"
                            : isInsideHamper
                              ? "border-amber-100"
                              : "border-slate-200/80"
                        }`}
                      >
                        <div className="flex gap-3.5 sm:gap-5">
                          {/* Product Thumbnail */}
                          <div className="relative shrink-0">
                            <img
                              src={itemImg}
                              alt={item.name}
                              className="w-20 h-24 sm:w-28 sm:h-32 object-cover rounded-xl sm:rounded-2xl bg-slate-100 border border-slate-100 shadow-2xs"
                            />
                            {itemStock <= 5 && itemStock > 0 && (
                              <span className="absolute bottom-1 left-1 right-1 bg-amber-500/90 text-white text-[9px] font-bold py-0.5 rounded text-center backdrop-blur-xs">
                                Only {itemStock} left
                              </span>
                            )}
                          </div>

                          {/* Product Details & Actions */}
                          <div className="flex-1 min-w-0 flex flex-col justify-between">
                            <div>
                              {/* Header tags & delete button */}
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  {item.isPackaging && (
                                    <span className="text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-200 px-2 py-0.5 rounded-md">
                                      Keepsake Packaging
                                    </span>
                                  )}
                                  {item.isHamperItem && !item.isPackaging && (
                                    <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-md">
                                      Hamper Item
                                    </span>
                                  )}
                                  {item.source === "store" ? (
                                    <span className="text-[10px] font-bold uppercase tracking-wider bg-purple-50 text-purple-700 border border-purple-200 px-2 py-0.5 rounded-md flex items-center gap-1">
                                      <Store size={10} />
                                      {item.storeName
                                        ? `Store: ${item.storeName}`
                                        : "Store"}
                                    </span>
                                  ) : (
                                    <span className="text-[10px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-0.5 rounded-md flex items-center gap-1">
                                      <ShoppingBag size={10} />
                                      Studio
                                    </span>
                                  )}
                                  {!item.isHamperItem && item.category && (
                                    <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-[#2563eb] px-2 py-0.5 rounded-md border border-blue-100">
                                      {typeof item.category === "object"
                                        ? item.category.name
                                        : item.category}
                                    </span>
                                  )}
                                  {/* Shadowfax Pincode Availability Status */}
                                  {shippingAddress.zip?.length === 6 &&
                                    (validatingPincode ? (
                                      <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-md font-bold flex items-center gap-1">
                                        <RefreshCw
                                          size={10}
                                          className="animate-spin"
                                        />{" "}
                                        Checking ILUMAA...
                                      </span>
                                    ) : isItemAvailable ? (
                                      <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-md font-bold flex items-center gap-1">
                                        <CheckCircle2 size={11} /> ILUMAA
                                        Deliverable
                                        {valStatus?.estimatedDays
                                          ? ` (${valStatus.estimatedDays}d)`
                                          : ""}
                                      </span>
                                    ) : (
                                      <span className="text-[10px] bg-rose-50 text-rose-600 border border-rose-200 px-2 py-0.5 rounded-md font-bold flex items-center gap-1">
                                        <XCircle size={11} /> Not Deliverable
                                        via ILUMAA
                                      </span>
                                    ))}
                                </div>

                                {/* Remove button */}
                                <button
                                  onClick={() => removeItem(item._id)}
                                  className="text-slate-400 hover:text-rose-600 p-1 rounded-lg hover:bg-rose-50 transition cursor-pointer shrink-0"
                                  title="Remove item"
                                  aria-label="Remove item"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>

                              {/* Title & Variant */}
                              <h3 className="font-bold text-xs sm:text-sm text-slate-900 mt-1.5 line-clamp-2 leading-snug">
                                {item.name}
                              </h3>
                              {item.variantLabel && (
                                <p className="text-[11px] text-slate-500 mt-0.5">
                                  Variant:{" "}
                                  <span className="font-semibold text-slate-700">
                                    {item.variantLabel}
                                  </span>
                                </p>
                              )}

                              {/* Unit Price & Tax */}
                              <div className="flex flex-wrap items-center gap-2 mt-1.5">
                                <span className="text-sm sm:text-base font-black text-slate-900">
                                  {formatPrice(item.price)}
                                </span>
                                {item.originalPrice &&
                                  item.originalPrice > item.price && (
                                    <span className="text-xs text-slate-400 line-through">
                                      {formatPrice(item.originalPrice)}
                                    </span>
                                  )}
                                <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                                  Tax ({itemTaxRate}% GST): +{formatPrice(itemTaxAmt)}
                                </span>
                              </div>
                            </div>

                            {/* Bottom Stepper & Total */}
                            <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-100">
                              {/* Stepper */}
                              <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                                <button
                                  onClick={() =>
                                    item.quantity > 1 &&
                                    updateQuantity(item._id, item.quantity - 1)
                                  }
                                  className="w-8 h-8 flex items-center justify-center hover:bg-slate-200 text-slate-700 transition cursor-pointer"
                                  aria-label="Decrease quantity"
                                >
                                  <Minus size={13} />
                                </button>

                                <span className="px-2.5 text-xs font-black text-slate-900 min-w-[28px] text-center">
                                  {item.quantity}
                                </span>

                                <button
                                  onClick={() => {
                                    if (item.quantity < itemStock) {
                                      updateQuantity(
                                        item._id,
                                        item.quantity + 1,
                                      );
                                    } else {
                                      toast.error(
                                        `Only ${itemStock} unit(s) available in stock.`,
                                      );
                                    }
                                  }}
                                  className={`w-8 h-8 flex items-center justify-center hover:bg-slate-200 text-slate-700 transition ${
                                    item.quantity >= itemStock
                                      ? "opacity-40 cursor-not-allowed"
                                      : "cursor-pointer"
                                  }`}
                                  disabled={item.quantity >= itemStock}
                                  aria-label="Increase quantity"
                                >
                                  <Plus size={13} />
                                </button>
                              </div>

                              {/* Item Subtotal */}
                              <div className="text-right">
                                <span className="text-[10px] text-slate-400 block font-medium">
                                  Subtotal
                                </span>
                                <span className="text-xs sm:text-sm font-black text-slate-900">
                                  {formatPrice(item.price * item.quantity)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  };

                  return (
                    <div className="space-y-6">
                      {/* Hampers Section */}
                      {Object.values(hamperGroups).map((hamper) => {
                        const hamperSubtotal = hamper.items.reduce(
                          (acc, it) =>
                            acc + (it.price || 0) * (it.quantity || 1),
                          0,
                        );

                        return (
                          <div
                            key={hamper.id}
                            className="bg-amber-50/40 border-2 border-amber-200/80 rounded-3xl p-4 sm:p-6 space-y-4 shadow-xs"
                          >
                            {/* Hamper Header Banner */}
                            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-amber-200">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-2xl bg-amber-600 text-white flex items-center justify-center font-bold shadow-xs text-lg">
                                  🎁
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <h3 className="font-extrabold text-amber-950 text-base">
                                      {hamper.name}
                                    </h3>
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-200 text-amber-900 border border-amber-300">
                                      {hamper.items.length} component items
                                    </span>
                                  </div>
                                  {hamper.basket && (
                                    <p className="text-xs text-amber-800 font-medium mt-0.5">
                                      Keepsake Basket:{" "}
                                      <strong className="text-amber-950">
                                        {hamper.basket}
                                      </strong>
                                    </p>
                                  )}
                                </div>
                              </div>

                              <div className="flex items-center gap-4">
                                <div className="text-right">
                                  <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block">
                                    Hamper Subtotal
                                  </span>
                                  <span className="font-black text-amber-950 text-base sm:text-lg">
                                    ₹{hamperSubtotal.toLocaleString("en-IN")}
                                  </span>
                                </div>
                                <button
                                  onClick={() => removeEntireHamper(hamper.id)}
                                  className="text-xs text-rose-600 hover:text-rose-700 font-bold px-3 py-1.5 rounded-xl border border-rose-200 hover:bg-rose-50 transition cursor-pointer"
                                  title="Remove entire hamper"
                                >
                                  Remove Hamper
                                </button>
                              </div>
                            </div>

                            {/* Calligraphy Greeting Card */}
                            {(hamper.recipient ||
                              hamper.sender ||
                              hamper.note) && (
                              <div className="p-3.5 rounded-2xl bg-white/80 border border-amber-200/70 text-xs text-amber-950 space-y-1">
                                <div className="flex items-center justify-between text-[11px] font-bold text-amber-900 border-b border-amber-100 pb-1">
                                  <span>✍️ Complimentary Greeting Note</span>
                                  <div className="flex gap-3">
                                    {hamper.recipient && (
                                      <span>
                                        To: <strong>{hamper.recipient}</strong>
                                      </span>
                                    )}
                                    {hamper.sender && (
                                      <span>
                                        From: <strong>{hamper.sender}</strong>
                                      </span>
                                    )}
                                  </div>
                                </div>
                                {hamper.note && (
                                  <p className="italic font-serif text-amber-900 pt-1 text-[11px]">
                                    "{hamper.note}"
                                  </p>
                                )}
                              </div>
                            )}

                            {/* Hamper Items */}
                            <div className="space-y-3">
                              {hamper.items.map((it) =>
                                renderItemCard(it, true),
                              )}
                            </div>
                          </div>
                        );
                      })}

                      {/* Standalone Items */}
                      {standaloneItems.length > 0 && (
                        <div className="space-y-4">
                          {Object.keys(hamperGroups).length > 0 && (
                            <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5 pt-2">
                              <span>
                                Standard Products ({standaloneItems.length})
                              </span>
                            </h4>
                          )}
                          {standaloneItems.map((it) =>
                            renderItemCard(it, false),
                          )}
                        </div>
                      )}
                    </div>
                  );
                })()}
                {/* Option to add other products or browse store */}
                <div className="bg-gradient-to-r from-blue-50/80 via-indigo-50/40 to-blue-50/60 border border-blue-100 rounded-2xl sm:rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-2xs">
                  <div className="flex items-center gap-3 text-left w-full sm:w-auto">
                    <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-xs shrink-0">
                      <PackagePlus size={20} />
                    </div>
                    <div>
                      <h4 className="font-black text-xs sm:text-sm text-slate-900">
                        Want to add more items to your order?
                      </h4>
                      <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                        Explore our latest festive collections, artisanal
                        crafts, and trending arrivals.
                      </p>
                    </div>
                  </div>
                  <Link
                    to="/shop"
                    className="w-full sm:w-auto text-center shrink-0 bg-white hover:bg-blue-50/50 text-[#2563eb] border border-blue-200 px-4 py-2.5 rounded-xl text-xs font-bold transition shadow-2xs flex items-center justify-center gap-1.5"
                  >
                    <span>Browse All Collections</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>

              {/* Order Summary on Desktop */}
              <div>
                <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-2xs border border-slate-200/80 lg:sticky lg:top-24 space-y-5">
                  <h2 className="text-lg sm:text-xl font-black text-slate-900 border-b border-slate-100 pb-3 flex items-center justify-between">
                    <span>Order Summary</span>
                    <span className="text-xs font-semibold text-slate-500">
                      {cartItems.reduce((sum, i) => sum + (i.quantity || 1), 0)}{" "}
                      items
                    </span>
                  </h2>

                  {/* Detailed Price Breakdown */}
                  <div className="space-y-2.5 text-xs text-slate-600 border-b border-slate-100 pb-4">
                    <div className="flex justify-between items-center">
                      <span className="font-medium">Items Subtotal</span>
                      <span className="font-bold text-slate-900">
                        {formatPrice(subtotal)}
                      </span>
                    </div>

                    {productSavings > 0 && (
                      <div className="flex justify-between items-center text-emerald-600 font-semibold">
                        <span>Product Discount (MRP Savings)</span>
                        <span>-{formatPrice(productSavings)}</span>
                      </div>
                    )}

                    {discountAmount > 0 && (
                      <div className="flex justify-between items-center text-emerald-600 font-bold">
                        <span>Coupon Discount ({appliedCouponCode})</span>
                        <span>-{formatPrice(discountAmount)}</span>
                      </div>
                    )}

                    <div className="flex justify-between items-center">
                      <div>
                        <span className="font-medium flex items-center gap-1.5">
                          <span>Shipping Fee</span>
                          <span className="text-[10px] bg-blue-100 text-blue-800 font-extrabold px-1.5 py-0.2 rounded">
                            ILUMAA 3PL
                          </span>
                        </span>
                        <span className="text-[10px] text-slate-400 block">
                          {pincodeValidation.courierInfo?.pricing
                            ?.zoneDescription ||
                            "Express ground & air transit fee"}
                        </span>
                      </div>
                      <span className="font-bold text-slate-900">
                        {isShippingVerified ? formatPrice(shipping) : "Pending PIN"}
                      </span>
                    </div>

                    {pincodeValidation.courierInfo?.groups &&
                      pincodeValidation.courierInfo.groups.length > 1 && (
                        <div className="mt-1 bg-slate-50 border border-slate-200/60 rounded-lg p-2 space-y-1">
                          <div className="text-[10px] font-bold text-slate-700 flex justify-between">
                            <span>
                              {pincodeValidation.courierInfo.groups.length}{" "}
                              Fulfillment Packages
                            </span>
                            <span className="text-blue-600 font-medium">
                              Independent AWBs
                            </span>
                          </div>
                          {pincodeValidation.courierInfo.groups.map(
                            (grp, idx) => (
                              <div
                                key={idx}
                                className="flex justify-between items-center text-[10px] text-slate-500"
                              >
                                <span>
                                  Package {idx + 1}:{" "}
                                  {grp.warehouse?.city || "Warehouse"} (
                                  {grp.itemsCount} items)
                                </span>
                                <span className="font-semibold text-slate-700">
                                  {formatPrice(grp.shippingFee)}
                                </span>
                              </div>
                            ),
                          )}
                        </div>
                      )}

                    <div className="flex justify-between items-center pt-1 border-t border-dashed border-slate-100">
                      <span className="font-medium text-slate-500">
                        Taxable Net Amount
                      </span>
                      <span className="font-semibold text-slate-700">
                        {formatPrice(taxableAmount)}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <div>
                        <span className="font-medium block">GST / Taxes</span>
                        <span className="text-[10px] text-slate-400">
                          Estimated CGST + SGST
                        </span>
                      </div>
                      <span className="font-bold text-slate-900">
                        {formatPrice(tax)}
                      </span>
                    </div>
                  </div>

                  {/* Coupon Code Section */}
                  <div className="border-b border-slate-100 pb-4">
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                      Have a Promo or Gift Coupon?
                    </label>
                    {appliedCouponCode ? (
                      <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 px-3.5 py-2 rounded-xl text-emerald-800 text-xs font-bold">
                        <span className="uppercase tracking-wider">
                          Applied: {appliedCouponCode}
                        </span>
                        <button
                          type="button"
                          onClick={handleRemoveCoupon}
                          className="text-[11px] text-rose-500 hover:text-rose-700 font-black cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Coupon Code"
                          value={couponCodeInput}
                          onChange={(e) => setCouponCodeInput(e.target.value)}
                          className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs outline-none focus:bg-white focus:border-[#2563eb] uppercase font-bold text-slate-800 transition"
                        />
                        <button
                          type="button"
                          onClick={handleApplyCoupon}
                          disabled={couponValidating}
                          className="bg-[#2563eb] hover:bg-[#1d4ed8] text-white px-4 py-2 rounded-xl text-xs font-bold transition disabled:opacity-50 cursor-pointer shadow-2xs"
                        >
                          {couponValidating ? "..." : "Apply"}
                        </button>
                      </div>
                    )}
                  </div>
                  {/* Delivery Pincode Bar with Shadowfax Live Verification */}
                  <div className="space-y-2">
                    <div className="bg-slate-50 p-2 sm:p-2.5 rounded-2xl border border-slate-200 shadow-2xs flex items-center gap-2 max-w-full sm:max-w-xs w-full">
                      <MapPin
                        size={16}
                        className="text-[#2563eb] shrink-0 ml-1"
                      />
                      <span className="text-[11px] font-bold text-slate-600 shrink-0 hidden xs:inline">
                        Delivery PIN:
                      </span>
                      <input
                        type="text"
                        maxLength={6}
                        placeholder="Enter 6-digit Pincode"
                        value={shippingAddress.zip}
                        onChange={(e) => {
                          const zipVal = e.target.value.replace(/\D/g, "");
                          setShippingAddress((prev) => ({
                            ...prev,
                            zip: zipVal,
                          }));
                        }}
                        className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs outline-none focus:border-[#2563eb] font-bold text-slate-900"
                      />
                      {shippingAddress.zip?.length === 6 && (
                        <div className="shrink-0 pr-1">
                          {validatingPincode ? (
                            <RefreshCw
                              size={14}
                              className="animate-spin text-blue-600"
                            />
                          ) : pincodeValidation.courierInfo?.serviceable ? (
                            <CheckCircle2
                              size={15}
                              className="text-emerald-600"
                            />
                          ) : (
                            <XCircle size={15} className="text-rose-600" />
                          )}
                        </div>
                      )}
                    </div>

                    {/* Shadowfax Serviceability Status Box */}
                    {shippingAddress.zip?.length === 6 ? (
                      validatingPincode ? (
                        <div className="p-2.5 rounded-xl bg-blue-50/70 border border-blue-200/60 flex items-center gap-2 text-xs text-blue-700">
                          <RefreshCw
                            size={13}
                            className="animate-spin shrink-0 text-blue-600"
                          />
                          <span className="font-medium text-[11px]">
                            Checking ILUMAA logistics serviceability for{" "}
                            <strong>{shippingAddress.zip}</strong>...
                          </span>
                        </div>
                      ) : pincodeValidation.courierInfo?.serviceable ? (
                        <div className="p-3 rounded-2xl bg-emerald-50/90 border border-emerald-200 text-emerald-900 space-y-2 shadow-2xs">
                          {/* <div className="flex items-center justify-between gap-1.5">
                            <span className="inline-flex items-center gap-1.5 font-black text-xs text-emerald-800">
                              <Truck size={14} className="text-emerald-600" />
                              Shadowfax Express Available
                            </span>
                            <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-emerald-200 text-emerald-900 shadow-3xs">
                              ₹{shipping} Shipping Fee
                            </span>
                          </div>

                          <div className="text-[11px] text-emerald-700 leading-tight">
                            {pincodeValidation.courierInfo?.deliveryDate
                              ? `Est. Delivery by ${pincodeValidation.courierInfo.deliveryDate} (${pincodeValidation.courierInfo.estimatedDays || 3} Days)`
                              : pincodeValidation.courierInfo?.message || "Delivery available to your location"}
                          </div>

                          {/* Live 3PL Rate & Zone Breakdown */}
                          {/* <div className="flex items-center justify-between pt-1 border-t border-emerald-200/80 text-[10px] text-emerald-800 font-semibold">
                            <span>
                              Network: {pincodeValidation.courierInfo?.pricing?.zoneDescription || "All-India Express"}
                            </span>
                            <span>
                              Courier Fee: ₹{shipping}
                            </span>
                          </div> */}

                          {pincodeValidation.courierInfo?.codAvailable && (
                            <div className="text-[10px] font-semibold text-emerald-700 flex items-center gap-1 pt-0.5">
                              <Banknote size={11} /> Cash on Delivery (COD)
                              supported
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 space-y-1 shadow-2xs">
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="inline-flex items-center gap-1.5 font-bold text-[11px] text-rose-700">
                              <XCircle size={13} className="text-rose-600" />
                              Service Unavailable
                            </span>
                            <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-rose-100 text-rose-700">
                              Not Serviceable
                            </span>
                          </div>
                          <p className="text-[11px] text-rose-600 leading-tight">
                            {pincodeValidation.courierInfo?.message ||
                              ` logistics does not deliver to PIN ${shippingAddress.zip}. Please enter a serviceable pincode.`}
                          </p>
                        </div>
                      )
                    ) : shippingAddress.zip?.length > 0 ? (
                      <p className="text-[10px] text-slate-500 pl-1 font-medium">
                        Enter full 6-digit PIN to check courier delivery.
                      </p>
                    ) : (
                      <p className="text-[10px] text-slate-400 pl-1">
                        Enter delivery pincode to check delivery speed.
                      </p>
                    )}
                  </div>
                  {/* Total Amount */}
                  <div className="flex justify-between items-baseline text-base font-black text-slate-900">
                    <span>Total Amount</span>
                    <span className="text-xl text-[#2563eb]">{formatPrice(total)}</span>
                  </div>

                  {/* Desktop Checkout Button */}
                  <button
                    onClick={handleProceedToCheckout}
                    disabled={
                      validatingPincode ||
                      (shippingAddress.zip?.length === 6 &&
                        !pincodeValidation.allAvailable)
                    }
                    className="w-full bg-[#2563eb] hover:bg-[#1d4ed8] active:scale-[0.99] text-white py-3.5 rounded-2xl font-bold text-xs uppercase tracking-wider transition shadow-md disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <span>
                      {validatingPincode
                        ? "Checking  Delivery..."
                        : shippingAddress.zip?.length === 6 &&
                            !pincodeValidation.allAvailable
                          ? "Pincode Not Serviceable via"
                          : "Proceed to Checkout"}
                    </span>
                    <ArrowRight size={15} />
                  </button>

                  {/* Safe & Secure Guarantee */}
                  <div className="pt-2 flex items-center justify-center gap-2 text-[11px] font-semibold text-slate-400">
                    <ShieldCheck size={15} className="text-emerald-500" />
                    <span>100% Safe & Secure Checkout Guarantee</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Mobile Sticky Checkout Bottom Bar */}
            <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 px-4 py-3 shadow-[0_-8px_30px_rgba(0,0,0,0.08)] lg:hidden flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                    Total
                  </span>
                  <span className="text-lg font-black text-slate-900">
                    {formatPrice(total)}
                  </span>
                </div>
                <div className="text-[10px] text-slate-500 font-semibold truncate">
                  {isShippingVerified
                    ? `+ ${formatPrice(shipping)} delivery`
                    : "Shipping verified at PIN"}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  to="/shop"
                  className="px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-1 hover:bg-slate-100 transition"
                  title="Browse more products"
                >
                  <PackagePlus size={15} />
                  <span className="hidden xs:inline">Shop</span>
                </Link>
                <button
                  onClick={handleProceedToCheckout}
                  disabled={
                    validatingPincode ||
                    (shippingAddress.zip?.length === 6 &&
                      !pincodeValidation.allAvailable)
                  }
                  className="bg-[#2563eb] hover:bg-[#1d4ed8] active:scale-[0.98] text-white px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
                >
                  <span>
                    {validatingPincode
                      ? "Checking..."
                      : shippingAddress.zip?.length === 6 &&
                          !pincodeValidation.allAvailable
                        ? "Unserviceable"
                        : "Checkout"}
                  </span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>

            {/* Recommended / Similar Products Section */}
            <div className="mt-14 pt-10 border-t border-slate-200/80">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 text-[#2563eb] text-[11px] font-bold border border-blue-100 mb-2">
                    <Sparkles size={12} />
                    <span>Curated Recommendations</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                    Similar Products You May Like
                  </h2>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    Artisanal crafts and trending items frequently paired with
                    your bag selections.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="hidden sm:flex items-center gap-1.5">
                    <button
                      onClick={() => handleScrollRecommendations("left")}
                      className="w-9 h-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 flex items-center justify-center transition shadow-2xs cursor-pointer"
                      aria-label="Scroll left"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button
                      onClick={() => handleScrollRecommendations("right")}
                      className="w-9 h-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 flex items-center justify-center transition shadow-2xs cursor-pointer"
                      aria-label="Scroll right"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                  <Link
                    to="/shop"
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-bold text-[#2563eb] bg-blue-50/80 hover:bg-blue-100 border border-blue-200/60 transition shadow-2xs"
                  >
                    <span>Browse All</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </div>

              {loadingRecommendations ? (
                <ProductGridSkeleton count={4} />
              ) : filteredRecommendations.length > 0 ? (
                <div
                  ref={recScrollRef}
                  className="flex gap-4 sm:gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory scrollbar-none py-2 px-0.5"
                  style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                >
                  {filteredRecommendations.map((prod) => (
                    <ProductCard
                      key={prod._id || prod.id}
                      product={prod}
                      isCarousel={true}
                    />
                  ))}
                </div>
              ) : null}
            </div>
          </>
        )}

        {step === "checkout" && (
          <>
            {/* Back Button */}
            <button
              onClick={() => setStep("cart")}
              className="flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-6 font-bold text-xs cursor-pointer group"
            >
              <ArrowLeft
                size={16}
                className="transition-transform group-hover:-translate-x-0.5"
              />
              <span>Back to Cart</span>
            </button>

            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mb-6 sm:mb-8">
              Checkout & Shipping
            </h1>

            <div className="grid lg:grid-cols-3 gap-6 sm:gap-8">
              {/* Shipping Details */}
              <div className="lg:col-span-2 bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-2xs border border-slate-200/80 space-y-6">
                <h2 className="text-base sm:text-lg font-black text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
                  <MapPin size={18} className="text-[#2563eb]" />
                  <span>Shipping Address</span>
                </h2>

                {/* Saved Address Selection Dropdown */}
                {isAuthenticated && savedAddresses.length > 0 && (
                  <div className="bg-blue-50/50 border border-blue-200/80 p-3.5 sm:p-4 rounded-2xl space-y-2">
                    <label className="block text-[11px] font-bold text-[#2563eb] uppercase tracking-wider">
                      Select From Saved Addresses
                    </label>
                    <select
                      value={selectedAddressId}
                      onChange={(e) => handleSelectSavedAddress(e.target.value)}
                      className="w-full bg-white border border-blue-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 outline-none font-bold cursor-pointer"
                    >
                      {savedAddresses.map((addr) => (
                        <option key={addr._id} value={addr._id}>
                          {addr.isDefault ? "[DEFAULT] " : ""}
                          {addr.fullName ? `${addr.fullName} - ` : ""}
                          {addr.street}, {addr.city}, {addr.state} -{" "}
                          {addr.zip || addr.pincode}
                        </option>
                      ))}
                      <option value="new">+ Enter New Shipping Address</option>
                    </select>
                  </div>
                )}

                <form onSubmit={handlePlaceOrder} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Full Name / Recipient{" "}
                        <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="fullName"
                        value={shippingAddress.fullName}
                        onChange={handleInputChange}
                        required
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:bg-white focus:border-[#2563eb] font-semibold text-slate-900"
                        placeholder="Recipient full name"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Phone Number <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="phone"
                        value={shippingAddress.phone}
                        onChange={handleInputChange}
                        required
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:bg-white focus:border-[#2563eb] font-semibold text-slate-900"
                        placeholder="10-digit mobile number"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Street Address & Landmark{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="street"
                      value={shippingAddress.street}
                      onChange={handleInputChange}
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:bg-white focus:border-[#2563eb] font-semibold text-slate-900"
                      placeholder="House / Flat No., Building, Street Area"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        City <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="city"
                        value={shippingAddress.city}
                        onChange={handleInputChange}
                        required
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:bg-white focus:border-[#2563eb] font-semibold text-slate-900"
                        placeholder="City"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        State / Region <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="state"
                        value={shippingAddress.state}
                        onChange={handleInputChange}
                        required
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:bg-white focus:border-[#2563eb] font-semibold text-slate-900"
                        placeholder="State"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        6-Digit Pincode <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="zip"
                        value={shippingAddress.zip}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, "");
                          setShippingAddress((prev) => ({ ...prev, zip: val }));
                        }}
                        required
                        maxLength={6}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:bg-white focus:border-[#2563eb] font-black text-slate-900"
                        placeholder="e.g. 110001"
                      />
                      {shippingAddress.zip?.length === 6 && (
                        <div className="mt-1.5">
                          {validatingPincode ? (
                            <span className="text-[11px] text-blue-600 font-medium flex items-center gap-1">
                              <RefreshCw size={11} className="animate-spin" />{" "}
                              Verifying serviceability...
                            </span>
                          ) : pincodeValidation.courierInfo?.serviceable ? (
                            <span className="text-[11px] text-emerald-600 font-bold flex items-center gap-1">
                              <CheckCircle2 size={12} /> Shadowfax Express
                              Serviceable (
                              {pincodeValidation.courierInfo?.estimatedDays ||
                                3}
                              d)
                            </span>
                          ) : (
                            <span className="text-[11px] text-rose-600 font-bold flex items-center gap-1">
                              <XCircle size={12} /> Unserviceable
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Order Notes / Special Instructions / Hamper Greeting Message */}
                  <div className="pt-4 border-t border-slate-100 space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">
                      Order Notes & Gift Instructions (Optional)
                    </label>
                    <textarea
                      rows={2}
                      value={orderNotes}
                      onChange={(e) => setOrderNotes(e.target.value)}
                      placeholder="Add personalized gift message, calligraphy note, or special delivery instructions..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs outline-none focus:bg-white focus:border-[#2563eb] text-slate-800 resize-none font-medium"
                    />
                    <p className="text-[10px] text-slate-400">
                      This note will be printed on the invoice and displayed
                      directly in the merchant & admin fulfillment dashboard.
                    </p>
                  </div>

                  {/* Payment Options */}
                  <div className="pt-6 border-t border-slate-100 space-y-3">
                    <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                      <CreditCard size={16} className="text-[#2563eb]" />
                      <span>Payment Method</span>
                    </h3>

                    <div className="grid sm:grid-cols-3 gap-3 pt-1">
                      {/* Online Razorpay */}
                      <label
                        className={`flex items-center gap-2.5 p-3.5 rounded-2xl border-2 transition-all cursor-pointer ${
                          paymentMethod === "razorpay"
                            ? "border-[#2563eb] bg-blue-50/50 dark:bg-blue-950/20"
                            : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-300"
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="razorpay"
                          checked={paymentMethod === "razorpay"}
                          onChange={() => setPaymentMethod("razorpay")}
                          className="accent-[#2563eb] w-4 h-4 cursor-pointer shrink-0"
                        />
                        <div className="flex items-center gap-2">
                          <CreditCard size={18} className="text-[#2563eb] shrink-0" />
                          <div>
                            <span className="font-black text-xs text-slate-900 dark:text-white block">
                              Razorpay
                            </span>
                            <span className="text-[10px] text-slate-500 dark:text-slate-400 block leading-tight">
                              UPI, Cards, NetBanking
                            </span>
                          </div>
                        </div>
                      </label>

                      {/* Online Stripe */}
                      <label
                        className={`flex items-center gap-2.5 p-3.5 rounded-2xl border-2 transition-all cursor-pointer ${
                          paymentMethod === "stripe"
                            ? "border-[#6366f1] bg-indigo-50/50 dark:bg-indigo-950/20"
                            : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-300"
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="stripe"
                          checked={paymentMethod === "stripe"}
                          onChange={() => setPaymentMethod("stripe")}
                          className="accent-[#6366f1] w-4 h-4 cursor-pointer shrink-0"
                        />
                        <div className="flex items-center gap-2">
                          <Globe size={18} className="text-[#6366f1] shrink-0" />
                          <div>
                            <span className="font-black text-xs text-slate-900 dark:text-white block">
                              Stripe Global
                            </span>
                            <span className="text-[10px] text-slate-500 dark:text-slate-400 block leading-tight">
                              Debit/Credit Cards & Wallets
                            </span>
                          </div>
                        </div>
                      </label>

                      {/* Cash on Delivery */}
                      <label
                        className={`flex items-center gap-2.5 p-3.5 rounded-2xl border-2 transition-all cursor-pointer ${
                          paymentMethod === "cod"
                            ? "border-[#2563eb] bg-blue-50/50 dark:bg-blue-950/20"
                            : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-300"
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="cod"
                          checked={paymentMethod === "cod"}
                          onChange={() => setPaymentMethod("cod")}
                          className="accent-[#2563eb] w-4 h-4 cursor-pointer shrink-0"
                        />
                        <div className="flex items-center gap-2">
                          <Banknote size={18} className="text-emerald-600 shrink-0" />
                          <div>
                            <span className="font-black text-xs text-slate-900 dark:text-white block">
                              Cash on Delivery
                            </span>
                            <span className="text-[10px] text-slate-500 dark:text-slate-400 block leading-tight">
                              Pay cash at doorstep
                            </span>
                          </div>
                        </div>
                      </label>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={
                      placingOrder ||
                      validatingPincode ||
                      !pincodeValidation.allAvailable
                    }
                    className="w-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white py-4 rounded-2xl font-bold text-xs uppercase tracking-wider transition shadow-md disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed mt-4"
                  >
                    {placingOrder
                      ? "Processing Order..."
                      : !pincodeValidation.allAvailable
                        ? "Cannot Place Order (ILUMAA Unserviceable)"
                        : paymentMethod === "cod"
                          ? `Confirm & Place Order (${formatPrice(total)})`
                          : `Pay & Place Order (${formatPrice(total)})`}
                  </button>
                </form>
              </div>

              {/* Sidebar items list */}
              <div>
                <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-2xs border border-slate-200/80 lg:sticky lg:top-24 space-y-4">
                  <h2 className="text-base font-black text-slate-900 border-b border-slate-100 pb-3">
                    Items in Order ({cartItems.length})
                  </h2>
                  <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                    {cartItems.map((item) => {
                      const valStatus = pincodeValidation.results[item._id];
                      const isAvail = valStatus ? valStatus.available : true;
                      const itemImg =
                        item.image ||
                        item.images?.[0]?.url ||
                        (typeof item.images?.[0] === "string"
                          ? item.images[0]
                          : "");

                      return (
                        <div key={item._id} className="flex gap-3 items-center">
                          <img
                            src={itemImg}
                            alt=""
                            className="w-12 h-12 object-cover rounded-xl bg-slate-100 shrink-0 border border-slate-100"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-xs text-slate-900 truncate">
                              {item.name}
                            </h4>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <p className="text-[11px] text-slate-500">
                                Qty: {item.quantity} × {formatPrice(item.price)}
                              </p>
                              <span
                                className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                                  item.source === "store"
                                    ? "bg-purple-50 text-purple-700 border border-purple-200"
                                    : "bg-blue-50 text-blue-700 border border-blue-200"
                                }`}
                              >
                                {item.source === "store"
                                  ? item.storeName
                                    ? `Store: ${item.storeName}`
                                    : "Store"
                                  : "Studio"}
                              </span>
                            </div>
                            {!isAvail && (
                              <p className="text-[10px] text-rose-600 font-bold">
                                Not deliverable via ILUMAA to{" "}
                                {shippingAddress.zip}
                              </p>
                            )}
                          </div>
                          <span className="font-bold text-xs text-slate-900 shrink-0">
                            {formatPrice(item.price * item.quantity)}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="space-y-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
                    <div className="flex justify-between items-center">
                      <span>Subtotal</span>
                      <span className="font-bold text-slate-900">
                        {formatPrice(subtotal)}
                      </span>
                    </div>

                    {productSavings > 0 && (
                      <div className="flex justify-between items-center text-emerald-600 font-semibold">
                        <span>Product Discount</span>
                        <span>-{formatPrice(productSavings)}</span>
                      </div>
                    )}

                    {discountAmount > 0 && (
                      <div className="flex justify-between items-center text-emerald-600 font-bold">
                        <span>Coupon Discount ({appliedCouponCode})</span>
                        <span>-{formatPrice(discountAmount)}</span>
                      </div>
                    )}

                    <div className="flex justify-between items-center">
                      <span className="flex items-center gap-1.5">
                        <span>Shipping Fee</span>
                        {pincodeValidation.courierInfo?.serviceable && (
                          <span className="text-[10px] bg-blue-100 text-blue-800 font-extrabold px-1.5 py-0.2 rounded">
                            ILUMAA Express
                          </span>
                        )}
                      </span>
                      <span className="font-bold text-slate-900">
                        {formatPrice(shipping)}
                      </span>
                    </div>

                    <div className="flex justify-between items-center pt-1 border-t border-dashed border-slate-100">
                      <span className="text-slate-500">Taxable Amount</span>
                      <span className="font-semibold text-slate-700">
                        {formatPrice(taxableAmount)}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span>GST / Taxes</span>
                      <span className="font-bold text-slate-900">
                        {formatPrice(tax)}
                      </span>
                    </div>

                    <div className="flex justify-between items-baseline text-base font-black text-slate-900 border-t border-slate-200 pt-3">
                      <span>Grand Total</span>
                      <span className="text-xl text-[#2563eb]">
                        {formatPrice(total)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {step === "success" && createdOrder && (
          <div className="max-w-3xl mx-auto space-y-6 animate-fade-in py-6">
            {/* Confirmation Banner */}
            <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-sm border border-slate-200/80 text-center space-y-6">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-xs">
                <CheckCircle size={42} />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mb-2">
                  Order Confirmed!
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                  Thank you for shopping with us! Your order has been placed
                  successfully.
                </p>
              </div>

              {/* Quick Info Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 rounded-2xl p-4 border border-slate-100 text-left">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Invoice No.
                  </span>
                  <span className="font-mono font-bold text-xs text-slate-900 mt-0.5 block truncate">
                    {createdOrder.invoiceNumber ||
                      `INV-${new Date(createdOrder.createdAt || Date.now()).getFullYear()}-${createdOrder._id?.toString().slice(-4).toUpperCase()}`}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Order ID
                  </span>
                  <span className="font-mono font-bold text-xs text-slate-900 mt-0.5 block truncate">
                    ORD-
                    {new Date(
                      createdOrder.createdAt || Date.now(),
                    ).getFullYear()}
                    -{createdOrder._id?.toString().slice(-4).toUpperCase()}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Payment Status
                  </span>
                  <span className="font-bold text-xs text-emerald-600 mt-0.5 block">
                    {createdOrder.paymentInfo?.status || "Paid"}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Grand Total
                  </span>
                  <span className="font-black text-xs text-slate-900 mt-0.5 block">
                    ₹
                    {(
                      createdOrder.totalPrice ||
                      createdOrder.totalAmount ||
                      total
                    ).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              {/* Shadowfax Logistics & Tracking Card */}
              {Boolean(
                createdOrder.awbNumber ||
                createdOrder.shipments?.[0]?.awb ||
                createdOrder.trackingNumber ||
                pincodeValidation.courierInfo,
              ) && (
                <div className="bg-gradient-to-r from-blue-50/70 via-indigo-50/50 to-slate-50 rounded-2xl p-4 sm:p-5 border border-blue-200/80 text-left space-y-3 shadow-2xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-blue-200/60 pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                        <Truck size={16} />
                      </div>
                      <div>
                        <h4 className="font-bold text-xs sm:text-sm text-slate-900 flex items-center gap-1.5">
                          <span>ILUMAA Express Delivery</span>
                          <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                            AWB Allotted
                          </span>
                        </h4>
                        <p className="text-[11px] text-slate-500">
                          {pincodeValidation.courierInfo?.deliveryDate
                            ? `Estimated Delivery: ${pincodeValidation.courierInfo.deliveryDate} (${pincodeValidation.courierInfo.estimatedDays || 3} business days)`
                            : "Dispatched via ILUMAA logistics network"}
                        </p>
                      </div>
                    </div>

                    <Link
                      to={`/track-order?id=${createdOrder.awbNumber || createdOrder._id}`}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shadow-xs cursor-pointer shrink-0"
                    >
                      <Truck size={14} />
                      <span>Track Order Live</span>
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                    <div className="bg-white/80 p-2.5 rounded-xl border border-blue-100">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Courier Partner
                      </span>
                      <span className="font-bold text-slate-800 text-xs mt-0.5 block">
                        ILUMAA Logistics
                      </span>
                    </div>

                    <div className="bg-white/80 p-2.5 rounded-xl border border-blue-100">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        AWB Tracking Number
                      </span>
                      <span className="font-mono font-bold text-blue-700 text-xs mt-0.5 block truncate">
                        {createdOrder.awbNumber ||
                          createdOrder.shipments?.[0]?.awb ||
                          `SFX${createdOrder._id?.toString().slice(-9).toUpperCase()}`}
                      </span>
                    </div>

                    <div className="bg-white/80 p-2.5 rounded-xl border border-blue-100">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Delivery Destination
                      </span>
                      <span className="font-bold text-slate-800 text-xs mt-0.5 block truncate">
                        {shippingAddress.city || "India"} - PIN{" "}
                        {shippingAddress.zip}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Primary Actions */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <Link to="/shop" className="w-full sm:w-auto">
                  <button className="w-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white px-8 py-3.5 rounded-2xl font-bold text-xs uppercase tracking-wider transition shadow-sm cursor-pointer flex items-center justify-center gap-2">
                    <PackagePlus size={16} />
                    <span>Continue Shopping</span>
                  </button>
                </Link>
                <Link to="/profile" className="w-full sm:w-auto">
                  <button className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 px-6 py-3.5 rounded-2xl font-bold text-xs uppercase tracking-wider transition border border-slate-200 flex items-center justify-center gap-2 cursor-pointer">
                    <span>View My Orders</span>
                  </button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Stripe Payment Modal */}
      <StripeCheckoutModal
        isOpen={stripeModalOpen}
        onClose={() => setStripeModalOpen(false)}
        clientSecret={stripeClientSecret}
        publishableKey={stripePublishableKey}
        order={stripeOrder || createdOrder}
        paymentId={stripePaymentId}
        onSuccess={handleStripeSuccess}
      />
    </div>
  );
}

export default Cart;
