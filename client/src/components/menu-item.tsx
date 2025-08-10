import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, Plus, Minus } from "lucide-react";
import type { MenuItem } from "@shared/schema";

interface MenuItemProps {
  item: MenuItem & { category?: { name: string } };
  onAddToCart: (item: MenuItem, quantity: number) => void;
}

export function MenuItemComponent({ item, onAddToCart }: MenuItemProps) {
  const [quantity, setQuantity] = useState(1);

  const handleQuantityChange = (delta: number) => {
    setQuantity(prev => Math.max(1, prev + delta));
  };

  const handleAddToCart = () => {
    onAddToCart(item, quantity);
    setQuantity(1); // Reset quantity after adding
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow" data-testid={`menu-item-${item.id}`}>
      <div className="flex gap-4">
        {item.imageUrl && (
          <img 
            src={item.imageUrl} 
            alt={item.name}
            className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
          />
        )}
        <div className="flex-1">
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-semibold text-lg" data-testid={`item-name-${item.id}`}>
              {item.name}
            </h3>
            <span className="text-[#654321] font-bold text-lg" data-testid={`item-price-${item.id}`}>
              MVR {item.price}
            </span>
          </div>
          <p className="text-gray-600 text-sm mb-3" data-testid={`item-description-${item.id}`}>
            {item.description}
          </p>
          <div className="flex items-center justify-between">
            <Badge 
              variant={item.inStock ? "default" : "destructive"} 
              className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${
                item.inStock 
                  ? "bg-green-100 text-green-800 hover:bg-green-200" 
                  : "bg-red-100 text-red-800 hover:bg-red-200"
              }`}
              data-testid={`item-stock-${item.id}`}
            >
              {item.inStock ? (
                <>
                  <CheckCircle className="w-3 h-3 mr-1" />
                  In Stock
                </>
              ) : (
                <>
                  <XCircle className="w-3 h-3 mr-1" />
                  Out of Stock
                </>
              )}
            </Badge>
            {item.inStock ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center border border-gray-300 rounded-lg">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleQuantityChange(-1)}
                    disabled={quantity <= 1}
                    className="px-2 py-1 h-8 rounded-l-lg border-r"
                    data-testid={`quantity-decrease-${item.id}`}
                  >
                    <Minus className="w-3 h-3" />
                  </Button>
                  <span className="px-3 py-1 text-sm font-medium min-w-[2rem] text-center" data-testid={`quantity-${item.id}`}>
                    {quantity}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleQuantityChange(1)}
                    className="px-2 py-1 h-8 rounded-r-lg border-l"
                    data-testid={`quantity-increase-${item.id}`}
                  >
                    <Plus className="w-3 h-3" />
                  </Button>
                </div>
                <Button 
                  onClick={handleAddToCart}
                  className="bg-[#654321] text-white hover:bg-[#4A2C17] px-4 py-2 rounded-lg text-sm font-medium"
                  data-testid={`add-to-cart-${item.id}`}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add to Cart
                </Button>
              </div>
            ) : (
              <Button 
                disabled
                className="bg-gray-300 text-gray-500 cursor-not-allowed px-4 py-2 rounded-lg text-sm font-medium"
                data-testid={`add-to-cart-${item.id}`}
              >
                Unavailable
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
