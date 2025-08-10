import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { X, ShoppingCart, Minus, Plus } from "lucide-react";
import type { OrderItem } from "@shared/schema";

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

interface CartOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemoveItem: (id: string) => void;
  onCheckout: (notes: string) => void;
}

export function CartOverlay({ 
  isOpen, 
  onClose, 
  cartItems, 
  onUpdateQuantity, 
  onRemoveItem,
  onCheckout 
}: CartOverlayProps) {
  const [specialNotes, setSpecialNotes] = useState("");

  if (!isOpen) return null;

  const totalAmount = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleCheckout = () => {
    onCheckout(specialNotes);
    setSpecialNotes("");
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50" data-testid="cart-overlay">
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-xl flex flex-col">
        <div className="p-4 border-b bg-[#654321] text-white flex-shrink-0">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold" data-testid="cart-title">Your Order</h2>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={onClose}
              className="text-white hover:text-gray-200 hover:bg-[#4A2C17]"
              data-testid="close-cart"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>
        
        <div className="flex flex-col flex-1 min-h-0">
          <div className="flex-1 overflow-y-auto p-4">
            {cartItems.length === 0 ? (
              <div className="text-center text-gray-500 py-8" data-testid="empty-cart">
                <ShoppingCart className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p>Your cart is empty</p>
              </div>
            ) : (
              <div className="space-y-4" data-testid="cart-items">
                {cartItems.map((item) => (
                  <div 
                    key={item.id} 
                    className="flex items-center justify-between p-3 border-b border-gray-100"
                    data-testid={`cart-item-${item.id}`}
                  >
                    <div className="flex-1">
                      <h4 className="font-medium" data-testid={`cart-item-name-${item.id}`}>
                        {item.name}
                      </h4>
                      <p className="text-sm text-gray-600" data-testid={`cart-item-price-${item.id}`}>
                        MVR {item.price} each
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                        className="w-8 h-8 rounded-full p-0"
                        data-testid={`decrease-quantity-${item.id}`}
                      >
                        <Minus className="w-3 h-3" />
                      </Button>
                      <span className="w-8 text-center font-medium" data-testid={`item-quantity-${item.id}`}>
                        {item.quantity}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                        className="w-8 h-8 rounded-full p-0"
                        data-testid={`increase-quantity-${item.id}`}
                      >
                        <Plus className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {cartItems.length > 0 && (
            <div className="border-t p-4 bg-gray-50 flex-shrink-0">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Special Instructions
                </label>
                <Textarea
                  value={specialNotes}
                  onChange={(e) => setSpecialNotes(e.target.value)}
                  rows={2}
                  placeholder="Any special requests..."
                  className="w-full resize-none"
                  data-testid="special-notes"
                />
              </div>
              <div className="flex items-center justify-between mb-4 text-lg font-bold">
                <span>Total ({totalItems} items):</span>
                <span className="text-[#654321]" data-testid="cart-total">
                  MVR {totalAmount.toFixed(2)}
                </span>
              </div>
              <Button 
                onClick={handleCheckout}
                className="w-full bg-[#654321] text-white py-3 rounded-lg font-bold hover:bg-[#4A2C17] transition-colors text-base shadow-lg"
                data-testid="checkout-button"
                disabled={cartItems.length === 0}
              >
                Place Order • MVR {totalAmount.toFixed(2)}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
