
import { useEffect, useMemo, useState } from "react";
import axios from "axios";

import {
  ShoppingBag,
  ShoppingCart,
  Search,
  Heart,
  UserRound,
  Menu,
  ChevronRight,
  Truck,
  ShieldCheck,
  CreditCard,
  Headphones,
  Star,
  Plus,
  Minus,
  Trash2,
  Tag,
  ArrowRight,
  Package,
  X,
  Laptop,
  Watch,
  Shirt,
  House,
  Dumbbell,
} from "lucide-react";

import { useCart } from "./context/CartContext";

const API_URL = "http://localhost:5000/api/products";
const ORDERS_API_URL = "http://localhost:5000/api/orders";

const categories = [
  { name: "All Categories", icon: ShoppingBag },
  { name: "Electronics", icon: Laptop },
  { name: "Technology", icon: Laptop },
  { name: "Fashion", icon: Shirt },
  { name: "Watches", icon: Watch },
  { name: "Home & Living", icon: House },
  { name: "Sports", icon: Dumbbell },
  { name: "Accessories", icon: Headphones },
];

function formatPrice(price) {
  return Number(price || 0).toLocaleString("en-RW") + " RWF";
}

function getImageUrl(product) {
  const image = product.image || product.imageUrl;

  if (!image) return "";

  if (image.startsWith("http")) return image;

  return `http://localhost:5000${image.startsWith("/") ? "" : "/"}${image}`;
}

function App() {
  const {
    cartItems,
    cartCount,
    subtotal,
    addToCart,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  // PRODUCTS
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // SEARCH AND CATEGORY
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] =
    useState("All Categories");

  // CART
  const [showCart, setShowCart] = useState(false);

  // WISHLIST
  const [wishlistIds, setWishlistIds] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("nexora_wishlist") || "[]"
      );

      return Array.isArray(saved) ? saved.map(String) : [];
    } catch {
      return [];
    }
  });

  const [showWishlist, setShowWishlist] = useState(false);

  // CHECKOUT
  const [showCheckout, setShowCheckout] = useState(false);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [orderSuccess, setOrderSuccess] = useState(null);

  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    address: "",
  });

  // SAVE WISHLIST
  useEffect(() => {
    localStorage.setItem(
      "nexora_wishlist",
      JSON.stringify(wishlistIds)
    );
  }, [wishlistIds]);

  // FETCH PRODUCTS
  useEffect(() => {
    async function fetchProducts() {
      try {
        setLoading(true);

        const response = await axios.get(API_URL);

        const productData = Array.isArray(response.data)
          ? response.data
          : response.data.products || [];

        setProducts(productData);
        setError("");
      } catch (err) {
        console.error("Product loading error:", err);

        setError(
          "Unable to load products. Please check your backend server."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  // WISHLIST FUNCTIONS
  function isWishlisted(productId) {
    return wishlistIds.includes(String(productId));
  }

  function toggleWishlist(product) {
    const productId = String(product._id);

    setWishlistIds((previous) => {
      if (previous.includes(productId)) {
        return previous.filter((id) => id !== productId);
      }

      return [...previous, productId];
    });
  }

  function toggleWishlistView() {
    setShowWishlist((previous) => !previous);
    setShowCart(false);
    setShowCheckout(false);
    setSearch("");
    setActiveCategory("All Categories");

    document.getElementById("products")?.scrollIntoView({
      behavior: "smooth",
    });
  }

  // CATEGORY SELECTION
  function selectCategory(category) {
    setShowWishlist(false);
    setActiveCategory(category);

    document.getElementById("products")?.scrollIntoView({
      behavior: "smooth",
    });
  }

  // FILTER PRODUCTS
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        product.name?.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        activeCategory === "All Categories" ||
        product.category?.toLowerCase() ===
          activeCategory.toLowerCase();

      const matchesWishlist =
        !showWishlist ||
        wishlistIds.includes(String(product._id));

      return (
        matchesSearch &&
        matchesCategory &&
        matchesWishlist
      );
    });
  }, [
    products,
    search,
    activeCategory,
    showWishlist,
    wishlistIds,
  ]);

  // CHECKOUT FUNCTION
  async function handleCheckout(event) {
    event.preventDefault();

    if (cartItems.length === 0) {
      setCheckoutError("Your shopping cart is empty.");
      return;
    }

    if (
      !customer.name.trim() ||
      !customer.phone.trim() ||
      !customer.address.trim()
    ) {
      setCheckoutError("Please complete all delivery details.");
      return;
    }

    try {
      setSubmittingOrder(true);
      setCheckoutError("");

      const orderData = {
        customer: {
          name: customer.name.trim(),
          phone: customer.phone.trim(),
          address: customer.address.trim(),
        },

        items: cartItems.map((item) => ({
          productId: item._id,
          quantity: item.quantity,
        })),

        paymentMethod: "cash_on_delivery",
      };

      const response = await axios.post(
        ORDERS_API_URL,
        orderData
      );

      const order = response.data.order || response.data;

      // CLEAR CART AFTER SUCCESS
      clearCart();

      setShowCheckout(false);
      setShowCart(false);

      setOrderSuccess({
        id: order._id || order.id || "Confirmed",
        total: subtotal,
      });

      setCustomer({
        name: "",
        phone: "",
        address: "",
      });

    } catch (err) {
      console.error("Checkout error:", err);

      setCheckoutError(
        err.response?.data?.message ||
          "Unable to place your order. Please try again."
      );
    } finally {
      setSubmittingOrder(false);
    }
  }

  // PRODUCT CARD
  function ProductCard({ product }) {
    const stock = Number(product.stock ?? 0);
    const imageUrl = getImageUrl(product);
    const favorite = isWishlisted(product._id);

    return (
      <article className="group overflow-hidden rounded-xl border border-gray-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-lg">

        {/* IMAGE */}
        <div className="relative flex h-52 items-center justify-center overflow-hidden bg-gray-50 p-5">

          {imageUrl ? (
            <img
              src={imageUrl}
              alt={product.name}
              className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          ) : (
            <Package
              size={75}
              strokeWidth={1}
              className="text-gray-300"
            />
          )}

          {stock > 0 && stock <= 5 && (
            <span className="absolute left-3 top-3 rounded bg-red-100 px-2 py-1 text-xs font-bold text-red-600">
              Low Stock
            </span>
          )}

          {stock <= 0 && (
            <span className="absolute left-3 top-3 rounded bg-gray-800 px-2 py-1 text-xs font-bold text-white">
              Out of Stock
            </span>
          )}

          {/* WISHLIST BUTTON */}
          <button
            type="button"
            onClick={() => toggleWishlist(product)}
            className={`absolute right-3 top-3 rounded-full bg-white p-2 shadow transition hover:scale-110 ${
              favorite
                ? "text-orange-500"
                : "text-gray-500 hover:text-orange-500"
            }`}
            aria-label={
              favorite
                ? "Remove from wishlist"
                : "Add to wishlist"
            }
          >
            <Heart
              size={18}
              fill={favorite ? "currentColor" : "none"}
            />
          </button>

        </div>

        {/* DETAILS */}
        <div className="p-4">

          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">
            {product.category || "General"}
          </p>

          <h3 className="line-clamp-2 min-h-12 font-bold text-gray-800">
            {product.name}
          </h3>

          {/* RATING */}
          <div className="my-3 flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((number) => (
              <Star
                key={number}
                size={14}
                fill={
                  number <= Math.round(Number(product.rating || 0))
                    ? "#F59E0B"
                    : "none"
                }
                className={
                  number <= Math.round(Number(product.rating || 0))
                    ? "text-yellow-500"
                    : "text-gray-300"
                }
              />
            ))}

            <span className="ml-1 text-xs text-gray-500">
              {product.rating || "New"}
            </span>
          </div>

          {/* PRICE */}
          <div className="mb-3 flex items-center justify-between">
            <span className="text-lg font-extrabold text-orange-600">
              {formatPrice(product.price)}
            </span>

            <span className="text-xs text-gray-500">
              Stock: {stock}
            </span>
          </div>

          {/* ADD TO CART */}
          <button
            type="button"
            onClick={() => addToCart(product)}
            disabled={stock <= 0}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#172333] py-3 text-sm font-bold text-white transition hover:bg-orange-500 disabled:cursor-not-allowed disabled:bg-gray-400"
          >
            <ShoppingCart size={17} />
            {stock > 0 ? "Add to Cart" : "Out of Stock"}
          </button>

        </div>
      </article>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F6F7]">

      {/* HEADER */}
      <header className="sticky top-0 z-40 bg-white shadow-sm">

        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-4 px-4 py-3 lg:px-6">

          {/* LOGO */}
          <a href="#" className="flex items-center gap-2">
            <div className="rounded-lg bg-orange-500 p-2 text-white">
              <ShoppingBag size={27} />
            </div>

            <div>
              <h1 className="text-2xl font-black tracking-tight text-[#172333]">
                NEXORA<span className="text-orange-500">.</span>
              </h1>

              <p className="text-[10px] font-bold tracking-[4px] text-gray-400">
                SMART MARKETPLACE
              </p>
            </div>
          </a>

          {/* SEARCH */}
          <div className="flex min-w-[220px] flex-1 overflow-hidden rounded-lg border border-gray-300 lg:mx-10">

            <select
              className="hidden max-w-36 border-r bg-gray-50 px-3 text-sm outline-none sm:block"
              aria-label="Search category"
              value={activeCategory}
              onChange={(e) => selectCategory(e.target.value)}
            >
              {categories.map((category) => (
                <option key={category.name} value={category.name}>
                  {category.name}
                </option>
              ))}
            </select>

            <input
              type="search"
              placeholder="Search products, brands and more..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="min-w-0 flex-1 px-4 py-3 text-sm outline-none"
            />

            <button
              type="button"
              className="bg-orange-500 px-4 text-white hover:bg-orange-600"
              aria-label="Search products"
            >
              <Search size={22} />
            </button>

          </div>

          {/* HEADER ACTIONS */}
          <div className="flex items-center gap-4 sm:gap-6">

            <button
              type="button"
              className="hidden flex-col items-center text-gray-600 hover:text-orange-500 sm:flex"
            >
              <UserRound size={22} />
              <span className="text-xs">Account</span>
            </button>

            {/* WISHLIST */}
            <button
              type="button"
              onClick={toggleWishlistView}
              className={`relative hidden flex-col items-center hover:text-orange-500 sm:flex ${
                showWishlist
                  ? "text-orange-500"
                  : "text-gray-600"
              }`}
            >
              <Heart
                size={22}
                fill={showWishlist ? "currentColor" : "none"}
              />

              <span className="text-xs">
                {showWishlist ? "All Products" : "Wishlist"}
              </span>

              <span className="absolute -right-3 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1 text-xs font-bold text-white">
                {wishlistIds.length}
              </span>
            </button>

            {/* CART */}
            <button
              type="button"
              onClick={() => {
                setShowCart(!showCart);
                setShowCheckout(false);
              }}
              className="relative flex flex-col items-center text-gray-700 hover:text-orange-500"
            >
              <ShoppingCart size={25} />

              <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1 text-xs font-bold text-white">
                {cartCount}
              </span>

              <span className="text-xs">Cart</span>
            </button>

          </div>
        </div>

        {/* NAVIGATION */}
        <nav className="bg-[#172333] text-white">
          <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-6 px-4 py-3 text-sm font-semibold lg:px-6">

            <button
              onClick={() => selectCategory("All Categories")}
              className="flex items-center gap-2 hover:text-orange-400"
            >
              <Menu size={19} />
              All Categories
            </button>

            <a
              href="#products"
              onClick={() => setShowWishlist(false)}
              className="hover:text-orange-400"
            >
              Products
            </a>

            <a href="#deals" className="hover:text-orange-400">
              Today's Deals
            </a>

            <a href="#footer" className="hover:text-orange-400">
              About Us
            </a>

            <span className="ml-auto hidden items-center gap-2 text-orange-300 md:flex">
              <Truck size={20} />
              Shopping across Rwanda
            </span>

          </div>
        </nav>

      </header>

      <main className="mx-auto max-w-[1500px] space-y-8 px-4 py-6 lg:px-6">

        {/* ORDER SUCCESS */}
        {orderSuccess && (
          <section className="rounded-xl border border-green-200 bg-white p-8 text-center shadow-sm">

            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
              <ShieldCheck size={35} className="text-green-600" />
            </div>

            <h2 className="text-2xl font-black text-gray-800">
              Order Placed Successfully!
            </h2>

            <p className="mt-3 text-gray-600">
              Thank you for shopping with Nexora.
            </p>

            <p className="mt-3 font-bold text-gray-700">
              Order ID: {orderSuccess.id}
            </p>

            <p className="mt-2 text-lg font-black text-orange-600">
              Total: {formatPrice(orderSuccess.total)}
            </p>

            <p className="mt-2 text-sm text-gray-500">
              Payment method: Cash on Delivery
            </p>

            <button
              type="button"
              onClick={() => setOrderSuccess(null)}
              className="mt-6 rounded-lg bg-[#172333] px-7 py-3 font-bold text-white hover:bg-orange-500"
            >
              Continue Shopping
            </button>

          </section>
        )}

        {/* HERO */}
        <section className="grid grid-cols-1 gap-5 lg:grid-cols-[240px_minmax(0,1fr)_240px]">

          {/* CATEGORIES */}
          <aside className="hidden rounded-xl border bg-white p-4 lg:block">

            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold">
              <Menu size={20} />
              Categories
            </h2>

            {categories.map((category) => {
              const Icon = category.icon;

              return (
                <button
                  key={category.name}
                  onClick={() => selectCategory(category.name)}
                  className={`flex w-full items-center justify-between rounded-lg px-2 py-3 text-sm transition ${
                    activeCategory === category.name && !showWishlist
                      ? "bg-orange-50 font-bold text-orange-600"
                      : "text-gray-600 hover:bg-gray-50 hover:text-orange-500"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon size={19} />
                    {category.name}
                  </span>

                  <ChevronRight size={16} />
                </button>
              );
            })}

            <p className="mt-4 border-t pt-4 text-xs text-gray-400">
              Discover something new every day.
            </p>
          </aside>

          {/* BANNER */}
          <div className="relative flex min-h-[380px] items-center overflow-hidden rounded-xl bg-[#172333] px-6 py-12 text-white sm:px-10 lg:px-12">

            <div className="relative z-10 max-w-2xl">

              <span className="inline-block rounded-full bg-orange-500/20 px-4 py-2 text-xs font-bold uppercase tracking-widest text-orange-300">
                Welcome to Nexora
              </span>

              <h2 className="mt-6 text-3xl font-black leading-tight sm:text-4xl lg:text-5xl">
                Everything You Need.
                <span className="mt-2 block text-orange-400">
                  All in One Place.
                </span>
              </h2>

              <p className="mt-5 max-w-lg text-sm leading-7 text-gray-300 sm:text-base">
                Explore quality products, discover amazing
                collections and enjoy a smarter shopping
                experience.
              </p>

              <a
                href="#products"
                onClick={() => setShowWishlist(false)}
                className="mt-8 inline-flex items-center gap-3 rounded-lg bg-orange-500 px-7 py-4 font-bold text-white transition hover:bg-orange-600"
              >
                Explore Products
                <ArrowRight size={19} />
              </a>

            </div>

            <div className="pointer-events-none absolute -right-10 bottom-0 hidden opacity-20 md:block lg:right-5">
              <ShoppingBag size={270} strokeWidth={1.2} />
            </div>

          </div>

          {/* PROMOTIONS */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-1">

            <div
              id="deals"
              className="flex min-h-[180px] flex-col justify-center rounded-xl bg-orange-100 p-5"
            >
              <Tag size={28} className="mb-4 text-orange-600" />

              <p className="text-xs font-bold uppercase text-orange-700">
                Special Offers
              </p>

              <h3 className="mt-2 text-xl font-black text-gray-900">
                Amazing Deals
              </h3>

              <a
                href="#products"
                onClick={() => setShowWishlist(false)}
                className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-orange-700"
              >
                Shop Deals <ArrowRight size={16} />
              </a>
            </div>

            <div className="flex min-h-[180px] flex-col justify-center rounded-xl bg-blue-100 p-5">

              <Truck size={28} className="mb-4 text-blue-600" />

              <p className="text-xs font-bold uppercase text-blue-700">
                Shopping
              </p>

              <h3 className="mt-2 text-xl font-black text-gray-900">
                Convenient Shopping
              </h3>

              <p className="mt-3 text-sm text-gray-600">
                Discover products in one place.
              </p>

            </div>
          </div>

        </section>

        {/* BENEFITS */}
        <section className="grid grid-cols-2 gap-4 rounded-xl border bg-white p-5 md:grid-cols-4">

          {[
            {
              icon: Truck,
              title: "Convenient Shopping",
              description: "Explore products easily",
            },
            {
              icon: ShieldCheck,
              title: "Secure Experience",
              description: "Protected shopping",
            },
            {
              icon: CreditCard,
              title: "Easy Payments",
              description: "Checkout convenience",
            },
            {
              icon: Headphones,
              title: "Customer Support",
              description: "We're here to help",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div key={item.title} className="flex items-center gap-3">
                <Icon size={30} className="shrink-0 text-orange-500" />

                <div>
                  <h3 className="text-sm font-bold sm:text-base">
                    {item.title}
                  </h3>

                  <p className="text-xs text-gray-500">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}

        </section>

        {/* POPULAR CATEGORIES */}
        <section>

          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-black text-[#172333]">
                Popular Categories
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Explore our shopping collections.
              </p>
            </div>

            <button
              onClick={() => selectCategory("All Categories")}
              className="flex items-center gap-1 text-sm font-bold text-orange-600"
            >
              View All <ChevronRight size={18} />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">

            {categories.slice(1).map((category) => {
              const Icon = category.icon;

              return (
                <button
                  key={category.name}
                  onClick={() => selectCategory(category.name)}
                  className="flex flex-col items-center gap-2 rounded-xl border bg-white p-5 transition hover:border-orange-500 hover:shadow-md"
                >
                  <Icon size={30} className="text-orange-500" />

                  <span className="text-center text-sm font-bold text-gray-700">
                    {category.name}
                  </span>
                </button>
              );
            })}

          </div>
        </section>

        {/* SHOPPING CART */}
        {showCart && (
          <section className="rounded-xl border bg-white p-5 shadow-md sm:p-6">

            <div className="mb-5 flex items-center justify-between">

              <h2 className="text-xl font-black text-[#172333]">
                <ShoppingCart className="mr-2 inline text-orange-500" />
                Your Shopping Cart ({cartCount})
              </h2>

              <button
                onClick={() => {
                  setShowCart(false);
                  setShowCheckout(false);
                }}
                className="text-gray-500 hover:text-red-500"
              >
                <X size={22} />
              </button>

            </div>

            {cartItems.length === 0 ? (
              <div className="py-10 text-center">
                <ShoppingBag
                  size={55}
                  className="mx-auto mb-4 text-gray-300"
                />

                <p className="font-semibold text-gray-600">
                  Your cart is empty.
                </p>

                <p className="mt-2 text-sm text-gray-400">
                  Add some products to start shopping.
                </p>
              </div>
            ) : (
              <>

                {cartItems.map((item) => (
                  <div
                    key={item._id}
                    className="flex flex-wrap items-center justify-between gap-4 border-b py-4"
                  >

                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-gray-800">
                        {item.name}
                      </h3>

                      <p className="text-sm text-gray-500">
                        {formatPrice(item.price)}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">

                      <button
                        type="button"
                        onClick={() => decreaseQuantity(item._id)}
                        className="rounded-lg bg-gray-100 p-2 hover:bg-gray-200"
                      >
                        <Minus size={15} />
                      </button>

                      <span className="min-w-5 text-center font-bold">
                        {item.quantity}
                      </span>

                      <button
                        type="button"
                        onClick={() => increaseQuantity(item._id)}
                        disabled={item.quantity >= item.stock}
                        className="rounded-lg bg-gray-100 p-2 hover:bg-gray-200 disabled:opacity-40"
                      >
                        <Plus size={15} />
                      </button>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item._id)}
                        className="ml-2 text-red-500 hover:text-red-700"
                      >
                        <Trash2 size={19} />
                      </button>

                    </div>

                    <strong className="text-orange-600">
                      {formatPrice(item.price * item.quantity)}
                    </strong>

                  </div>
                ))}

                {/* SUBTOTAL */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4">

                  <p className="text-xl font-black text-[#172333]">
                    Subtotal: {formatPrice(subtotal)}
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setCheckoutError("");
                      setShowCheckout(true);
                    }}
                    className="rounded-lg bg-orange-500 px-7 py-3 font-bold text-white hover:bg-orange-600"
                  >
                    Proceed to Checkout
                  </button>

                </div>

                {/* CHECKOUT FORM */}
                {showCheckout && (
                  <div className="mt-8 rounded-xl border border-gray-200 bg-gray-50 p-5 sm:p-7">

                    <div className="mb-6 flex items-center justify-between">
                      <div>
                        <h3 className="text-xl font-black text-[#172333]">
                          Delivery Information
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                          Enter your details to complete your order.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setShowCheckout(false);
                          setCheckoutError("");
                        }}
                        className="text-gray-500 hover:text-red-500"
                        aria-label="Close checkout"
                      >
                        <X size={22} />
                      </button>
                    </div>

                    <form
                      onSubmit={handleCheckout}
                      className="space-y-5"
                    >

                      {/* NAME */}
                      <div>
                        <label className="mb-2 block text-sm font-bold text-gray-700">
                          Full Name
                        </label>

                        <input
                          type="text"
                          required
                          maxLength={100}
                          value={customer.name}
                          onChange={(e) =>
                            setCustomer({
                              ...customer,
                              name: e.target.value,
                            })
                          }
                          placeholder="Enter your full name"
                          className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-orange-500"
                        />
                      </div>

                      {/* PHONE */}
                      <div>
                        <label className="mb-2 block text-sm font-bold text-gray-700">
                          Phone Number
                        </label>

                        <input
                          type="tel"
                          required
                          maxLength={25}
                          value={customer.phone}
                          onChange={(e) =>
                            setCustomer({
                              ...customer,
                              phone: e.target.value,
                            })
                          }
                          placeholder="Enter your phone number"
                          className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-orange-500"
                        />
                      </div>

                      {/* ADDRESS */}
                      <div>
                        <label className="mb-2 block text-sm font-bold text-gray-700">
                          Delivery Address
                        </label>

                        <textarea
                          required
                          maxLength={500}
                          rows={4}
                          value={customer.address}
                          onChange={(e) =>
                            setCustomer({
                              ...customer,
                              address: e.target.value,
                            })
                          }
                          placeholder="Enter your district, sector, cell, village and other delivery details"
                          className="w-full resize-y rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-orange-500"
                        />
                      </div>

                      {/* PAYMENT */}
                      <div className="rounded-lg border border-orange-200 bg-orange-50 p-4">
                        <div className="flex items-center gap-3">
                          <CreditCard
                            className="text-orange-600"
                            size={24}
                          />

                          <div>
                            <p className="font-bold text-gray-800">
                              Cash on Delivery
                            </p>

                            <p className="text-sm text-gray-600">
                              Pay when your order is delivered.
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* TOTAL */}
                      <div className="flex items-center justify-between border-t pt-4">
                        <span className="font-bold text-gray-700">
                          Total to Pay
                        </span>

                        <span className="text-xl font-black text-orange-600">
                          {formatPrice(subtotal)}
                        </span>
                      </div>

                      {/* ERROR */}
                      {checkoutError && (
                        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                          {checkoutError}
                        </div>
                      )}

                      {/* CONFIRM ORDER */}
                      <button
                        type="submit"
                        disabled={submittingOrder}
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-500 px-6 py-4 font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {submittingOrder
                          ? "Placing Your Order..."
                          : "Confirm Order"}

                        {!submittingOrder && (
                          <ArrowRight size={19} />
                        )}
                      </button>

                    </form>
                  </div>
                )}

              </>
            )}

          </section>
        )}

        {/* PRODUCTS */}
        <section id="products" className="scroll-mt-36">

          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

            <div>
              <h2 className="text-2xl font-black text-[#172333]">
                {showWishlist
                  ? "My Wishlist"
                  : activeCategory === "All Categories"
                    ? "Featured Products"
                    : activeCategory}
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                {showWishlist
                  ? "Your saved favorite products."
                  : "Discover quality products at great prices."}
              </p>
            </div>

            <span className="rounded-full bg-orange-100 px-4 py-2 text-sm font-bold text-orange-600">
              {filteredProducts.length} Products
            </span>

          </div>

          {loading ? (
            <div className="py-20 text-center">
              <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />

              <p className="text-gray-500">
                Loading Nexora products...
              </p>
            </div>
          ) : error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center">
              <p className="font-semibold text-red-600">
                {error}
              </p>

              <button
                onClick={() => window.location.reload()}
                className="mt-4 rounded-lg bg-red-500 px-5 py-2 text-white"
              >
                Try Again
              </button>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="rounded-xl border bg-white py-16 text-center">

              <Heart
                size={55}
                className="mx-auto mb-4 text-gray-300"
              />

              <h3 className="text-lg font-bold text-gray-700">
                {showWishlist
                  ? "Your wishlist is empty"
                  : "No products found"}
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                {showWishlist
                  ? "Click the heart on a product to save it here."
                  : "Try another search or category."}
              </p>

              {showWishlist ? (
                <button
                  onClick={toggleWishlistView}
                  className="mt-5 rounded-lg bg-orange-500 px-5 py-2 font-bold text-white hover:bg-orange-600"
                >
                  Browse Products
                </button>
              ) : (
                <button
                  onClick={() => {
                    setSearch("");
                    setActiveCategory("All Categories");
                  }}
                  className="mt-5 rounded-lg bg-orange-500 px-5 py-2 font-bold text-white"
                >
                  Clear Filters
                </button>
              )}

            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

              {filteredProducts.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                />
              ))}

            </div>
          )}

        </section>

      </main>

      {/* FOOTER */}
      <footer id="footer" className="mt-12 bg-[#172333] text-white">

        <div className="mx-auto grid max-w-[1500px] grid-cols-1 gap-8 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4">

          <div>
            <h2 className="text-2xl font-black">
              NEXORA<span className="text-orange-500">.</span>
            </h2>

            <p className="mt-4 text-sm leading-7 text-gray-400">
              Your smart marketplace. Discover quality products
              and enjoy convenient shopping across Rwanda.
            </p>
          </div>

          <div>
            <h3 className="mb-4 font-bold">Quick Links</h3>

            <ul className="space-y-3 text-sm text-gray-400">
              <li>
                <a href="#" className="hover:text-orange-400">
                  Home
                </a>
              </li>

              <li>
                <a
                  href="#products"
                  onClick={() => setShowWishlist(false)}
                  className="hover:text-orange-400"
                >
                  Products
                </a>
              </li>

              <li>
                <a href="#deals" className="hover:text-orange-400">
                  Today's Deals
                </a>
              </li>

              <li>
                <a href="#footer" className="hover:text-orange-400">
                  About Us
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 font-bold">Customer Service</h3>

            <ul className="space-y-3 text-sm text-gray-400">
              <li>Help Center</li>
              <li>Shipping Information</li>
              <li>Returns and Refunds</li>
              <li>Contact Us</li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 font-bold">Shopping in Rwanda</h3>

            <p className="text-sm leading-7 text-gray-400">
              Discover products from different categories
              in one convenient marketplace.
            </p>
          </div>

        </div>

        <div className="border-t border-gray-700 px-6 py-5 text-center text-xs text-gray-400">
          © 2026 Nexora Store. All rights reserved.
        </div>

      </footer>

    </div>
  );
}

export default App;
