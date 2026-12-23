import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  CalendarDays,
  Clock,
  Facebook,
  Globe,
  Heart,
  Instagram,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  Search,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  Users,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { recordRecentlyViewed } from "../../utils/recentlyViewed";
import {
  fetchStoreDetails,
  fetchStorePolicies,
  fetchStoreProducts,
  fetchStoreReviews,
  fetchStoreServices,
} from "../../api/storeApi";
import { BASE_URL } from "../../api/baseApi";

const money = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

const resolveImg = (url, fallback) => {
  if (!url) return fallback;
  if (
    url.startsWith("http://") ||
    url.startsWith("https://") ||
    url.startsWith("data:")
  ) {
    return url;
  }
  return `${BASE_URL}/${url.replace(/^\/+/, "")}`;
};

const FALLBACK_LOGO =
  "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=300";
const FALLBACK_COVER =
  "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600";
const FALLBACK_PRODUCT =
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700";

export default function BusinessStoreDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [business, setBusiness] = useState(null);
  const [products, setProducts] = useState([]);
  const [services, setServices] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [policies, setPolicies] = useState([]);

  const [activeTab, setActiveTab] = useState("overview");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [isFollowing, setIsFollowing] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;

    const loadStore = async () => {
      try {
        setLoading(true);
        const [detailsRes, prodRes, servRes, revRes, polRes] =
          await Promise.allSettled([
            fetchStoreDetails(id),
            fetchStoreProducts(id, { limit: 40 }),
            fetchStoreServices(id),
            fetchStoreReviews(id),
            fetchStorePolicies(id),
          ]);

        if (!active) return;

        if (detailsRes.status === "fulfilled") {
          const raw = detailsRes.value;
          const biz = raw?.business || raw?.store || raw?.data || raw;
          const validBiz = biz && (biz._id || biz.businessName) ? biz : null;
          setBusiness(validBiz);
          if (validBiz && (validBiz._id || id)) {
            recordRecentlyViewed({
              id: validBiz._id || id,
              type: "business",
              title: validBiz.businessName || validBiz.name || "Storefront",
              subtitle:
                validBiz.businessCategory ||
                validBiz.category?.name ||
                "Verified Store",
              category:
                validBiz.businessType ||
                validBiz.businessCategory ||
                "Brand Store",
              image:
                validBiz.logo || validBiz.banner || validBiz.coverImage || "",
              rating: Number(validBiz.rating || 4.8),
              location: [validBiz.city, validBiz.state]
                .filter(Boolean)
                .join(", "),
              url: `/store/${validBiz._id || id}`,
            });
          }
        } else {
          setBusiness(null);
        }

        if (prodRes.status === "fulfilled") {
          const raw = prodRes.value;
          const list = raw?.products || raw?.data || raw;
          setProducts(Array.isArray(list) ? list : []);
        } else {
          setProducts([]);
        }

        if (servRes.status === "fulfilled") {
          const raw = servRes.value;
          const list = raw?.services || raw?.data || raw;
          setServices(Array.isArray(list) ? list : []);
        } else {
          setServices([]);
        }

        if (revRes.status === "fulfilled") {
          const raw = revRes.value;
          setReviews(Array.isArray(raw) ? raw : raw?.reviews || []);
        } else {
          setReviews([]);
        }

        if (polRes.status === "fulfilled") {
          const raw = polRes.value;
          setPolicies(Array.isArray(raw) ? raw : raw?.policies || []);
        } else {
          setPolicies([]);
        }
      } catch {
        if (active) setBusiness(null);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadStore();
    return () => {
      active = false;
    };
  }, [id]);

  const productCategories = useMemo(() => {
    const set = new Set(["All"]);
    products.forEach((p) => {
      const catName =
        typeof p.category === "object" ? p.category?.name : p.category;
      if (catName) set.add(catName);
    });
    return Array.from(set);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const catName =
        typeof p.category === "object" ? p.category?.name : p.category || "";
      const matchesCat =
        selectedCategory === "All" || catName === selectedCategory;
      const matchesSearch =
        !q ||
        (p.name || p.title || "").toLowerCase().includes(q) ||
        catName.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [products, search, selectedCategory]);

  const filteredServices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return services.filter(
      (s) =>
        !q ||
        (s.name || s.title || "").toLowerCase().includes(q) ||
        (s.description || "").toLowerCase().includes(q),
    );
  }, [services, search]);

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    toast.success("Store link copied to clipboard");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8f9fb] flex flex-col items-center justify-center py-24 gap-3 text-slate-500">
        <Loader2 size={28} className="animate-spin text-blue-600" />
        <p className="text-sm font-semibold">
          Loading business store details...
        </p>
      </div>
    );
  }

  if (!business) {
    return (
      <div className="min-h-screen bg-[#f8f9fb] flex items-center justify-center px-4 py-20">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-sm space-y-4">
          <Store size={36} className="mx-auto text-slate-400" />
          <h2 className="text-xl font-bold text-slate-900">
            Business Store Not Found
          </h2>
          <p className="text-xs text-slate-500">
            The requested store ({id}) could not be found or is currently
            inactive.
          </p>
          <button
            type="button"
            onClick={() => navigate("/store")}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
          >
            <ArrowLeft size={14} /> Back to All Stores
          </button>
        </div>
      </div>
    );
  }

  const storeName =
    business.businessName || business.tradeName || "ILUMAA Store";
  const storeCategory =
    (typeof business.businessCategory === "object"
      ? business.businessCategory?.name
      : business.businessCategory) ||
    (typeof business.businessType === "object"
      ? business.businessType?.name
      : business.businessType) ||
    "Verified Business";
  const storeCity = business.address?.city || "";
  const storeState = business.address?.state || "";
  const storeLocation =
    [storeCity, storeState, business.address?.country]
      .filter(Boolean)
      .join(", ") || "India";
  const storeAddress =
    [
      business.address?.street,
      business.address?.addressLine2,
      storeCity,
      storeState,
      business.address?.postalCode,
    ]
      .filter(Boolean)
      .join(", ") || storeLocation;
  const storeLogo = resolveImg(business.logo, FALLBACK_LOGO);
  const storeCover = resolveImg(
    business.banner || business.coverImage,
    FALLBACK_COVER,
  );
  const storePhone =
    business.businessPhone || business.customerServicePhone || "Not provided";
  const storeEmail =
    business.businessEmail || business.customerServiceEmail || "Not provided";
  const storeWebsite = business.website || "";
  const isVerified =
    business.verificationStatus === "verified" ||
    business.verificationStatus === "approved" ||
    business.status === "approved" ||
    business.status === "active";

  const avgRating =
    reviews.length > 0
      ? (
          reviews.reduce((s, r) => s + Number(r.rating || 5), 0) /
          reviews.length
        ).toFixed(1)
      : Number(business.rating || 4.8).toFixed(1);

  const showProducts = products.length > 0 || services.length === 0;
  const showServices = services.length > 0;

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-gray-900 pb-16">
      {/* Cover */}
      <div className="relative h-64 sm:h-80 lg:h-[360px] overflow-hidden">
        <img
          src={storeCover}
          alt={`${storeName} cover`}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />

        <div className="absolute top-5 left-0 right-0">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Link
              to="/store"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur text-white text-xs font-semibold transition"
            >
              <ArrowLeft size={14} /> All Stores
            </Link>
          </div>
        </div>

        <div className="absolute bottom-6 left-0 right-0">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-white">
            <p className="text-xs text-white/80 mb-1.5 uppercase tracking-wider font-semibold">
              ILUMAA Studio / Business Store
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold">{storeName}</h1>
            <p className="mt-1.5 text-sm sm:text-base text-white/90">
              {storeCategory} · {storeLocation}
            </p>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Business Profile Header Card */}
        <section className="relative -mt-6 bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-7">
          <div className="flex flex-col lg:flex-row lg:items-center gap-5">
            <img
              src={storeLogo}
              alt={storeName}
              className="w-24 h-24 rounded-2xl object-cover border-4 border-white shadow-md -mt-14 lg:mt-0 bg-white"
            />

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-2xl font-bold">{storeName}</h2>
                {isVerified && (
                  <BadgeCheck size={21} className="text-blue-600" />
                )}
                {isVerified && (
                  <span className="text-xs px-3 py-1 rounded-full bg-blue-50 text-blue-700 font-medium">
                    Verified Business
                  </span>
                )}
                {business.subdomain && (
                  <span className="text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 font-mono">
                    {business.subdomain}
                  </span>
                )}
              </div>

              <p className="text-sm text-gray-500 mt-2">
                {business.description ||
                  `Discover curated products and services directly from ${storeName} on ILumaaStudio.`}
              </p>

              <div className="flex flex-wrap gap-4 mt-4 text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  <Star size={15} className="fill-amber-400 text-amber-400" />
                  <strong className="text-gray-900">{avgRating}</strong> (
                  {reviews.length} Reviews)
                </span>
                <span className="flex items-center gap-1">
                  <Package size={16} />
                  {products.length} Products
                </span>
                <span className="flex items-center gap-1">
                  <CalendarDays size={16} />
                  {services.length} Services
                </span>
                <span className="flex items-center gap-1">
                  <MapPin size={16} />
                  {storeLocation}
                </span>
              </div>
            </div>

            <div className="flex gap-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setIsFollowing(!isFollowing);
                  toast.success(
                    isFollowing
                      ? `Unfollowed ${storeName}`
                      : `Following ${storeName}`,
                  );
                }}
                className={`flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm transition cursor-pointer ${
                  isFollowing
                    ? "bg-gray-100 text-gray-800"
                    : "bg-blue-600 text-white hover:bg-blue-700"
                }`}
              >
                <Heart size={17} fill={isFollowing ? "currentColor" : "none"} />
                {isFollowing ? "Following" : "Follow"}
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="p-3 rounded-xl border border-gray-200 hover:bg-gray-50 cursor-pointer"
                aria-label="Share business"
              >
                <Share2 size={19} />
              </button>
            </div>
          </div>
        </section>

        {/* TAB: OVERVIEW */}
        {activeTab === "overview" && (
          <div className="grid lg:grid-cols-3 gap-7 mt-8">
            <div className="lg:col-span-2 space-y-10">
              {showProducts && (
                <section>
                  <div className="flex justify-between items-center mb-5">
                    <div>
                      <h2 className="text-xl font-bold">Featured Products</h2>
                      <p className="text-sm text-gray-500 mt-1">
                        Explore products from {storeName}
                      </p>
                    </div>
                    {products.length > 0 && (
                      <Link to={`/shop?businessId=${encodeURIComponent(id)}`}>
                        <button
                          type="button"
                          className="text-blue-600 text-sm font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          View All <ArrowRight size={16} />
                        </button>{" "}
                      </Link>
                    )}
                  </div>

                  {products.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center text-sm text-gray-500">
                      No products published by this store yet.
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {products.slice(0, 4).map((product) => (
                        <ProductCard
                          key={product._id || product.id}
                          product={product}
                        />
                      ))}
                    </div>
                  )}
                </section>
              )}

              {showServices && (
                <section>
                  <div className="flex justify-between items-center mb-5">
                    <div>
                      <h2 className="text-xl font-bold">Our Services</h2>
                      <p className="text-sm text-gray-500 mt-1">
                        Services offered by {storeName}
                      </p>
                    </div>

                    <Link to={`/services?businessId=${encodeURIComponent(id)}`}>
                      <button
                        type="button"
                        className="text-blue-600 text-sm font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        View All <ArrowRight size={16} />
                      </button>
                    </Link>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    {services.slice(0, 2).map((service) => (
                      <ServiceCard
                        key={service._id || service.id}
                        service={service}
                      />
                    ))}
                  </div>
                </section>
              )}
            </div>

            <div className="md:col-span-1">
              {/* Business Information */}
              <aside className="bg-white rounded-2xl border border-gray-100 p-6 h-fit">
                <h3 className="font-bold text-lg mb-5">Business Information</h3>

                <InfoRow icon={MapPin} label="Location" value={storeAddress} />
                <InfoRow icon={Phone} label="Phone" value={storePhone} />
                <InfoRow icon={Mail} label="Email" value={storeEmail} />
                {storeWebsite && (
                  <InfoRow icon={Globe} label="Website" value={storeWebsite} />
                )}
                <InfoRow
                  icon={Clock}
                  label="Member Since"
                  value={
                    business.createdAt
                      ? new Date(business.createdAt).toLocaleDateString(
                          "en-IN",
                          {
                            month: "long",
                            year: "numeric",
                          },
                        )
                      : "Verified Partner"
                  }
                />

                <div className="border-t border-gray-100 mt-5 pt-5">
                  <h4 className="text-sm font-semibold mb-3">
                    Connect With Us
                  </h4>
                  <div className="flex gap-3">
                    {business.socialLinks?.instagram && (
                      <a
                        href={business.socialLinks.instagram}
                        target="_blank"
                        rel="noreferrer"
                        className="p-3 bg-gray-50 rounded-xl hover:bg-gray-100"
                      >
                        <Instagram size={19} />
                      </a>
                    )}
                    {business.socialLinks?.facebook && (
                      <a
                        href={business.socialLinks.facebook}
                        target="_blank"
                        rel="noreferrer"
                        className="p-3 bg-gray-50 rounded-xl hover:bg-gray-100"
                      >
                        <Facebook size={19} />
                      </a>
                    )}
                    {storePhone !== "Not provided" && (
                      <a
                        href={`https://wa.me/${storePhone.replace(/\D/g, "")}`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-3 bg-gray-50 rounded-xl hover:bg-gray-100"
                      >
                        <MessageCircle size={19} />
                      </a>
                    )}
                  </div>
                </div>
              </aside>

              {/* Business Reviews */}
              <aside className="bg-white rounded-2xl border border-gray-100 p-6 h-fit mt-10 shadow-sm">
                {/* Header */}
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">
                      Business Reviews
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">
                      Customer feedback & ratings
                    </p>
                  </div>
                  <span className="bg-green-50 text-green-700 text-xs font-semibold px-3 py-1.5 rounded-full">
                    Verified
                  </span>
                </div>

                {/* Rating Overview */}
                <div className="bg-gray-50 rounded-xl p-4 mb-6">
                  <div className="flex items-center gap-4">
                    <div>
                      <h2 className="text-4xl font-bold text-gray-900">4.8</h2>
                      <div className="flex text-yellow-400 text-sm mt-1">
                        ★★★★★
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Based on 128 reviews
                      </p>
                    </div>

                    <div className="flex-1 space-y-2">
                      {[
                        { star: 5, percent: 75 },
                        { star: 4, percent: 18 },
                        { star: 3, percent: 5 },
                        { star: 2, percent: 1 },
                        { star: 1, percent: 1 },
                      ].map((item) => (
                        <div
                          key={item.star}
                          className="flex items-center gap-2 text-xs"
                        >
                          <span className="w-3 text-gray-600">{item.star}</span>
                          <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-yellow-400 rounded-full"
                              style={{ width: `${item.percent}%` }}
                            />
                          </div>
                          <span className="w-8 text-right text-gray-500">
                            {item.percent}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Reviews Header */}
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-semibold text-gray-900">
                    Recent Reviews
                  </h4>
                  <button className="text-sm font-medium text-blue-600 hover:text-blue-700">
                    View all
                  </button>
                </div>

                {/* Review List */}
                <div className="space-y-5">
                  {[
                    {
                      name: "Rahul Sharma",
                      date: "2 days ago",
                      rating: 5,
                      comment:
                        "Excellent service and genuine products. Delivery was quick and the packaging was really good.",
                      initial: "R",
                      color: "bg-blue-100 text-blue-700",
                    },
                    {
                      name: "Priya Verma",
                      date: "5 days ago",
                      rating: 4,
                      comment:
                        "Good overall experience. Product quality was great and the seller was very responsive.",
                      initial: "P",
                      color: "bg-pink-100 text-pink-700",
                    },
                    {
                      name: "Amit Kumar",
                      date: "1 week ago",
                      rating: 5,
                      comment:
                        "Highly recommended! Smooth ordering process and great customer support.",
                      initial: "A",
                      color: "bg-green-100 text-green-700",
                    },
                  ].map((review, index) => (
                    <div
                      key={index}
                      className="border-b border-gray-100 last:border-0 pb-4 last:pb-0"
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${review.color}`}
                        >
                          {review.initial}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <h5 className="text-sm font-semibold text-gray-900 truncate">
                              {review.name}
                            </h5>
                            <span className="text-xs text-gray-400 whitespace-nowrap">
                              {review.date}
                            </span>
                          </div>

                          <div className="flex items-center gap-1 mt-1">
                            <span className="text-yellow-400 text-sm">
                              {"★".repeat(review.rating)}
                              <span className="text-gray-200">
                                {"★".repeat(5 - review.rating)}
                              </span>
                            </span>
                            <span className="text-xs text-gray-500">
                              {review.rating}.0
                            </span>
                          </div>

                          <p className="text-sm text-gray-600 leading-relaxed mt-2">
                            {review.comment}
                          </p>

                          <div className="flex items-center gap-1 mt-2 text-xs text-green-600 font-medium">
                            <span>✓</span>
                            Verified Purchase
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Footer */}
                <button className="w-full mt-5 border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-semibold py-2.5 rounded-xl transition">
                  View All Reviews →
                </button>
              </aside>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function ProductCard({ product }) {
  const prodId = product._id || product.id;
  const prodName = product.name || product.title || "Product";
  const prodImg = resolveImg(
    product.images?.[0]?.url || product.images?.[0] || product.image,
    FALLBACK_PRODUCT,
  );
  const price =
    product.salePrice ?? product.discountedPrice ?? product.price ?? 0;
  const oldPrice =
    product.price && product.price > price ? product.price : null;
  const catName =
    typeof product.category === "object"
      ? product.category?.name
      : product.category || "Store Item";

  return (
    <Link
      to={`/product/${prodId}`}
      className="group bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-lg transition block"
    >
      <div className="relative aspect-square overflow-hidden bg-gray-100">
        <img
          src={prodImg}
          alt={prodName}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
        />
        {product.isFeatured && (
          <span className="absolute top-3 left-3 bg-white text-gray-800 text-xs font-semibold px-3 py-1 rounded-full">
            Featured
          </span>
        )}
        <span className="absolute bottom-3 right-3 bg-white p-2 rounded-full shadow-md">
          <ArrowUpRight size={16} />
        </span>
      </div>

      <div className="p-3 sm:p-4">
        <p className="text-xs text-gray-400 truncate">{catName}</p>
        <h3 className="font-semibold text-sm mt-1 line-clamp-2 min-h-10 text-gray-900">
          {prodName}
        </h3>
        <div className="flex items-center gap-1 mt-2 text-xs text-gray-600">
          <Star size={13} className="fill-amber-400 text-amber-400" />
          {Number(product.rating || 4.8).toFixed(1)}
        </div>
        <div className="flex items-center flex-wrap gap-2 mt-3">
          <span className="font-bold text-gray-900">{money(price)}</span>
          {oldPrice && (
            <span className="text-xs text-gray-400 line-through">
              {money(oldPrice)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

const formatDuration = (dur) => {
  if (!dur) return "Flexible";
  if (typeof dur === "string" || typeof dur === "number") return String(dur);
  if (typeof dur === "object") {
    const val = dur.value ?? dur.amount ?? "";
    const unit = dur.unit ?? "";
    const joined = `${val} ${unit}`.trim();
    return joined || "Flexible";
  }
  return "Flexible";
};

function ServiceCard({ service }) {
  const serviceId = service._id || service.id;
  const serviceName = service.name || service.title || "Service";
  const serviceImg = resolveImg(
    service.images?.[0]?.url || service.images?.[0] || service.image,
    FALLBACK_COVER,
  );
  const servicePrice =
    typeof service.price === "number"
      ? service.price
      : typeof service.basePrice === "number"
        ? service.basePrice
        : Number(service.price?.amount || service.basePrice?.amount || 0);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-lg transition">
      <img
        src={serviceImg}
        alt={serviceName}
        className="w-full h-48 object-cover"
      />
      <div className="p-5">
        <h3 className="font-bold text-lg">{serviceName}</h3>
        <p className="text-sm text-gray-500 mt-2 leading-6 line-clamp-2">
          {typeof service.description === "string" ? service.description : ""}
        </p>
        <div className="flex justify-between items-center mt-5 text-sm">
          <span className="font-bold text-lg">{money(servicePrice)}+</span>
          <span className="text-gray-500">
            {formatDuration(service.duration)}
          </span>
        </div>
        <Link
          to={`/service/${serviceId}`}
          className="w-full mt-4 flex justify-center items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold text-sm"
        >
          Enquire / Book Now <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex gap-3 mb-5">
      <div className="w-9 h-9 shrink-0 bg-blue-50 rounded-lg flex items-center justify-center">
        <Icon size={17} className="text-blue-600" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-gray-400">{label}</p>
        <p className="text-sm font-medium text-gray-800 mt-1 break-words">
          {value}
        </p>
      </div>
    </div>
  );
}
