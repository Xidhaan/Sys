import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Order, OrderItem } from "@shared/schema";

interface OrderCardProps {
  order: Order;
  onUpdateStatus: (orderId: string, status: string) => void;
}

export function OrderCard({ order, onUpdateStatus }: OrderCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'received':
        return 'border-l-red-500 bg-red-50';
      case 'in-progress':
        return 'border-l-yellow-500 bg-yellow-50';
      case 'completed':
        return 'border-l-green-500 bg-green-50';
      default:
        return 'border-l-gray-500 bg-gray-50';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'received':
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-200">Received</Badge>;
      case 'in-progress':
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200">In Progress</Badge>;
      case 'completed':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-200">Completed</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const items = order.items as OrderItem[];
  const orderTime = new Date(order.createdAt!).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div 
      className={`bg-white rounded-xl border-l-4 p-4 shadow-sm ${getStatusColor(order.status!)}`}
      data-testid={`order-card-${order.id}`}
    >
      <div className="flex items-center justify-between mb-3">
        <div>
          <span className="font-bold text-lg" data-testid={`order-number-${order.id}`}>
            #{order.orderNumber}
          </span>
          <div className="text-sm text-gray-600" data-testid={`order-location-${order.id}`}>
            {order.orderType === 'dine-in' ? `Table ${order.tableNumber}` : 'Take-Out'} • {order.orderType}
          </div>
        </div>
        <div data-testid={`order-status-${order.id}`}>
          {getStatusBadge(order.status!)}
        </div>
      </div>
      
      <div className="mb-3">
        <div className="text-sm space-y-1" data-testid={`order-items-${order.id}`}>
          {items.map((item, index) => (
            <div key={index} className="flex justify-between">
              <span>{item.name} × {item.quantity}</span>
              <span className="text-[#654321]">MVR {item.price * item.quantity}</span>
            </div>
          ))}
        </div>
        {order.specialNotes && (
          <div className="text-xs text-gray-500 mt-2" data-testid={`order-notes-${order.id}`}>
            Special: {order.specialNotes}
          </div>
        )}
      </div>
      
      <div className="flex items-center justify-between text-sm mb-3">
        <span className="font-semibold" data-testid={`order-total-${order.id}`}>
          Total: MVR {order.totalAmount}
        </span>
        <span className="text-gray-500" data-testid={`order-time-${order.id}`}>
          {orderTime}
        </span>
      </div>
      
      {order.status === 'received' && (
        <Button 
          onClick={() => onUpdateStatus(order.id, 'in-progress')}
          className="w-full bg-yellow-500 text-white hover:bg-yellow-600 transition-colors"
          data-testid={`start-order-${order.id}`}
        >
          Start Preparing
        </Button>
      )}
      
      {order.status === 'in-progress' && (
        <Button 
          onClick={() => onUpdateStatus(order.id, 'completed')}
          className="w-full bg-green-500 text-white hover:bg-green-600 transition-colors"
          data-testid={`complete-order-${order.id}`}
        >
          Mark Complete
        </Button>
      )}
    </div>
  );
}
