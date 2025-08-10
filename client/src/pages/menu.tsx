import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Search, ShoppingCart } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { MenuItemComponent } from "@/components/menu-item";
import { CartOverlay } from "@/components/cart-overlay";
import type { MenuItem, Category, OrderItem, InsertOrder } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export default function Menu() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [orderType, setOrderType] = useState<'dine-in' | 'takeout'>('dine-in');
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [tableNumber, setTableNumber] = useState<string | null>(null);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get table number from URL params
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const table = params.get('table');
    if (table) {
      setTableNumber(table);
    }
  }, []);

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
  });

  const { data: menuItems = [] } = useQuery<(MenuItem & { category?: Category })[]>({
    queryKey: ['/api/menu-items'],
  });

  const createOrderMutation = useMutation({
    mutationFn: async (orderData: InsertOrder) => {
      return apiRequest('POST', '/api/orders', orderData);
    },
    onSuccess: () => {
      toast({
        title: "Order Placed Successfully!",
        description: "Your order has been sent to the kitchen.",
      });
      setCartItems([]);
      setIsCartOpen(false);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to place order. Please try again.",
        variant: "destructive",
      });
    },
  });

  const filteredItems = menuItems.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || 
                           item.category?.slug === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const addToCart = (item: MenuItem, quantity: number = 1) => {
    if (!item.inStock) return;

    setCartItems(current => {
      const existingItem = current.find(cartItem => cartItem.id === item.id);
      if (existingItem) {
        return current.map(cartItem =>
          cartItem.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + quantity }
            : cartItem
        );
      } else {
        return [...current, {
          id: item.id,
          name: item.name,
          price: parseFloat(item.price),
          quantity,
        }];
      }
    });

    toast({
      title: "Added to cart",
      description: `${quantity} x ${item.name} ${quantity > 1 ? 'have' : 'has'} been added to your cart.`,
    });
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      setCartItems(current => current.filter(item => item.id !== id));
    } else {
      setCartItems(current =>
        current.map(item =>
          item.id === id ? { ...item, quantity } : item
        )
      );
    }
  };

  const removeFromCart = (id: string) => {
    setCartItems(current => current.filter(item => item.id !== id));
  };

  const handleCheckout = (specialNotes: string) => {
    const orderItems: OrderItem[] = cartItems.map(item => ({
      id: item.id,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
    }));

    const totalAmount = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const orderData: InsertOrder = {
      orderType,
      tableNumber: orderType === 'dine-in' ? tableNumber : null,
      items: orderItems,
      totalAmount: totalAmount.toString(),
      specialNotes: specialNotes || null,
      status: 'received',
    };

    createOrderMutation.mutate(orderData);
  };

  const toggleOrderType = () => {
    setOrderType(current => current === 'dine-in' ? 'takeout' : 'dine-in');
  };

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-[#4F3129] text-white shadow-lg sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold" data-testid="restaurant-name">3S Lounge</h1>
              <p className="text-sm opacity-90" data-testid="table-info">
                {orderType === 'dine-in' && tableNumber ? `Table #${tableNumber} • Dine-In` : 
                 orderType === 'dine-in' ? 'Dine-In' : 'Take-Out Order'}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => setIsCartOpen(true)}
                className="relative"
                data-testid="cart-button"
              >
                <ShoppingCart className="w-6 h-6" />
                {totalItems > 0 && (
                  <span 
                    className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center"
                    data-testid="cart-count"
                  >
                    {totalItems}
                  </span>
                )}
              </button>
              <Button
                onClick={toggleOrderType}
                variant="secondary"
                className="bg-white text-[#654321] hover:bg-gray-100"
                data-testid="order-type-toggle"
              >
                {orderType === 'dine-in' ? 'Dine-In' : 'Take-Out'}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Search and Filters */}
      <div className="max-w-4xl mx-auto px-4 py-4 bg-gray-50 border-b">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Search menu items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="search-input"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto">
            <Button
              onClick={() => setSelectedCategory("all")}
              variant={selectedCategory === "all" ? "default" : "outline"}
              className={selectedCategory === "all" ? "bg-[#654321] hover:bg-[#4A2C17]" : ""}
              data-testid="filter-all"
            >
              All
            </Button>
            {categories.map((category) => (
              <Button
                key={category.id}
                onClick={() => setSelectedCategory(category.slug)}
                variant={selectedCategory === category.slug ? "default" : "outline"}
                className={selectedCategory === category.slug ? "bg-[#654321] hover:bg-[#4A2C17]" : ""}
                data-testid={`filter-${category.slug}`}
              >
                {category.name}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Menu Items */}
      <main className="max-w-4xl mx-auto px-4 py-6">
        {categories.map((category) => {
          const categoryItems = filteredItems.filter(
            item => item.category?.id === category.id
          );
          
          if (categoryItems.length === 0 && selectedCategory !== "all" && selectedCategory !== category.slug) {
            return null;
          }

          if (categoryItems.length === 0 && selectedCategory === "all") {
            return null;
          }

          return (
            <section key={category.id} className="mb-8" data-testid={`category-${category.slug}`}>
              <h2 className="text-xl font-semibold mb-4 text-[#654321] border-b border-gray-200 pb-2">
                {category.name}
              </h2>
              <div className="grid gap-4">
                {categoryItems.map((item) => (
                  <MenuItemComponent
                    key={item.id}
                    item={item}
                    onAddToCart={addToCart}
                  />
                ))}
              </div>
            </section>
          );
        })}

        {filteredItems.length === 0 && (
          <div className="text-center py-12 text-gray-500" data-testid="no-items">
            <p>No menu items found.</p>
          </div>
        )}
      </main>

      {/* Footer with discrete admin access */}
      <footer className="bg-gray-50 border-t py-8 mt-12 relative">
        <div className="max-w-4xl mx-auto px-4 text-center text-gray-600">
          <p className="mb-2">© 2025 3S Lounge. All rights reserved.</p>
          <p className="text-sm">For the best dining experience, please inform staff of any allergies.</p>
          <div className="mt-4">
            <span className="text-sm">Contact us on Viber for additional inquires</span>
            <a
              href="viber://chat?number=+9607696011"
              className="text-sm text-[#654321] transition-colors hover:underline"
              title="Contact Viber"
            >
               +9607696011
            </a>
          </div>
        </div>
        {/* Staff login in bottom corner */}
        <div className="absolute bottom-2 right-2">
          <a 
            href="/admin/login" 
            className="text-xs text-gray-300 hover:text-[#654321] transition-colors opacity-30 hover:opacity-100"
            data-testid="admin-access"
            title="Staff Access"
          >
            Staff
          </a>
        </div>
      </footer>

      {/* Cart Overlay */}
      <CartOverlay
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={updateQuantity}
        onRemoveItem={removeFromCart}
        onCheckout={handleCheckout}
      />
    </div>
  );
}
