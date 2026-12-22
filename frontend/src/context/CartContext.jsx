
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";

const CartContext = createContext(null);

const STORAGE_KEY = "nexora_cart";

export function CartProvider({ children }) {

  // Restore cart when the application starts
  const [cartItems, setCartItems] = useState(() => {
    try {
      const savedCart = localStorage.getItem(STORAGE_KEY);
      return savedCart ? JSON.parse(savedCart) : [];
    } catch (error) {
      console.error("Unable to restore cart:", error);
      return [];
    }
  });

  // Save cart whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(cartItems)
      );
    } catch (error) {
      console.error("Unable to save cart:", error);
    }
  }, [cartItems]);

  // Add product
  function addToCart(product) {
    const stock = Number(product.stock || 0);

    if (stock <= 0) return;

    setCartItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) => item._id === product._id
      );

      if (existingItem) {
        return currentItems.map((item) =>
          item._id === product._id
            ? {
                ...item,
                ...product,
                quantity: Math.min(
                  item.quantity + 1,
                  stock
                )
              }
            : item
        );
      }

      return [
        ...currentItems,
        {
          ...product,
          quantity: 1
        }
      ];
    });
  }

  // Increase quantity
  function increaseQuantity(productId) {
    setCartItems((items) =>
      items.map((item) =>
        item._id === productId &&
        item.quantity < Number(item.stock || 0)
          ? {
              ...item,
              quantity: item.quantity + 1
            }
          : item
      )
    );
  }

  // Decrease quantity
  function decreaseQuantity(productId) {
    setCartItems((items) =>
      items
        .map((item) =>
          item._id === productId
            ? {
                ...item,
                quantity: item.quantity - 1
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  // Remove product
  function removeFromCart(productId) {
    setCartItems((items) =>
      items.filter((item) => item._id !== productId)
    );
  }

  // Clear cart after successful order
  function clearCart() {
    setCartItems([]);
  }

  // Total number of items
  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Calculate subtotal
  const subtotal = cartItems.reduce(
    (total, item) =>
      total + Number(item.price || 0) * item.quantity,
    0
  );

  const value = useMemo(
    () => ({
      cartItems,
      cartCount,
      subtotal,
      addToCart,
      increaseQuantity,
      decreaseQuantity,
      removeFromCart,
      clearCart
    }),
    [cartItems, cartCount, subtotal]
  );

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used inside CartProvider"
    );
  }

  return context;
}
