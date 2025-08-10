import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { AdminLayout } from "@/components/admin-layout";
import { OrderCard } from "@/components/order-card";
import { MenuItemForm } from "@/components/menu-item-form";
import { QRCodeGenerator } from "@/components/qr-code-generator";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Order, MenuItem, Category } from "@shared/schema";
import { DollarSign, ShoppingCart, Utensils, Clock, Plus, Edit, Trash2, QrCode } from "lucide-react";

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const [activeSection, setActiveSection] = useState('orders');
  const [orderFilter, setOrderFilter] = useState('all');
  const [isMenuFormOpen, setIsMenuFormOpen] = useState(false);
  const [isQRGeneratorOpen, setIsQRGeneratorOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<(MenuItem & { category?: Category }) | undefined>();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Check authentication
  const { data: adminUser, isLoading: isAuthLoading, error: authError } = useQuery({
    queryKey: ['/api/admin/me'],
    retry: false,
  });

  useEffect(() => {
    if (!isAuthLoading && (!adminUser || authError)) {
      setLocation('/admin/login');
    }
  }, [adminUser, isAuthLoading, authError, setLocation]);

  const { data: orders = [] } = useQuery<Order[]>({
    queryKey: ['/api/admin/orders'],
    enabled: !!adminUser,
  });

  const { data: menuItems = [] } = useQuery<(MenuItem & { category?: Category })[]>({
    queryKey: ['/api/menu-items'],
    enabled: !!adminUser && activeSection === 'menu',
  });

  const updateOrderMutation = useMutation({
    mutationFn: async ({ orderId, status }: { orderId: string; status: string }) => {
      return apiRequest('PATCH', `/api/admin/orders/${orderId}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/orders'] });
      toast({
        title: "Order Updated",
        description: "Order status has been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update order status.",
        variant: "destructive",
      });
    },
  });

  const toggleStockMutation = useMutation({
    mutationFn: async (itemId: string) => {
      return apiRequest('PATCH', `/api/admin/menu-items/${itemId}/toggle-stock`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/menu-items'] });
      toast({
        title: "Stock Updated",
        description: "Item stock status has been updated.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update stock status.",
        variant: "destructive",
      });
    },
  });

  const deleteItemMutation = useMutation({
    mutationFn: async (itemId: string) => {
      return apiRequest('DELETE', `/api/admin/menu-items/${itemId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/menu-items'] });
      toast({
        title: "Item Deleted",
        description: "Menu item has been deleted successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete menu item.",
        variant: "destructive",
      });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      return apiRequest('POST', '/api/admin/logout');
    },
    onSuccess: () => {
      queryClient.clear();
      setLocation('/admin/login');
    },
  });

  if (isAuthLoading) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center">Loading...</div>;
  }

  if (!adminUser) {
    return null;
  }

  const handleUpdateOrderStatus = (orderId: string, status: string) => {
    updateOrderMutation.mutate({ orderId, status });
  };

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const handleToggleStock = (itemId: string) => {
    toggleStockMutation.mutate(itemId);
  };

  const handleEditItem = (item: MenuItem & { category?: Category }) => {
    setEditingItem(item);
    setIsMenuFormOpen(true);
  };

  const handleAddItem = () => {
    setEditingItem(undefined);
    setIsMenuFormOpen(true);
  };

  const handleDeleteItem = (itemId: string) => {
    if (confirm('Are you sure you want to delete this menu item?')) {
      deleteItemMutation.mutate(itemId);
    }
  };

  const handleCloseMenuForm = () => {
    setIsMenuFormOpen(false);
    setEditingItem(undefined);
  };

  const filteredOrders = orderFilter === 'all' 
    ? orders 
    : orders.filter(order => order.status === orderFilter);

  // Calculate stats
  const todayOrders = orders.filter(order => {
    const orderDate = new Date(order.createdAt!);
    const today = new Date();
    return orderDate.toDateString() === today.toDateString();
  });

  const todaySales = todayOrders
    .filter(order => order.status === 'completed')
    .reduce((sum, order) => sum + parseFloat(order.totalAmount), 0);

  const avgOrderValue = todayOrders.length > 0 
    ? todaySales / todayOrders.filter(order => order.status === 'completed').length || 0
    : 0;

  const hasNewOrders = orders.some(order => order.status === 'received');

  return (
    <AdminLayout
      activeSection={activeSection}
      onSectionChange={setActiveSection}
      onLogout={handleLogout}
      hasNewOrders={hasNewOrders}
    >
      {/* Orders Section */}
      {activeSection === 'orders' && (
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800" data-testid="orders-title">
              Order Management
            </h2>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">Auto-refresh: ON</span>
              <div className="flex space-x-2">
                {['all', 'received', 'in-progress', 'completed'].map((status) => (
                  <Button
                    key={status}
                    variant={orderFilter === status ? "default" : "outline"}
                    size="sm"
                    onClick={() => setOrderFilter(status)}
                    className={orderFilter === status ? "bg-[#654321] hover:bg-[#4A2C17]" : ""}
                    data-testid={`filter-${status}`}
                  >
                    {status.charAt(0).toUpperCase() + status.slice(1).replace('-', ' ')}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3" data-testid="orders-grid">
            {filteredOrders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                onUpdateStatus={handleUpdateOrderStatus}
              />
            ))}
          </div>

          {filteredOrders.length === 0 && (
            <div className="text-center py-12 text-gray-500" data-testid="no-orders">
              <p>No orders found for the selected filter.</p>
            </div>
          )}
        </div>
      )}

      {/* Menu Management Section */}
      {activeSection === 'menu' && (
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800" data-testid="menu-title">
              Menu Management
            </h2>
            <div className="flex gap-2">
              <Button 
                onClick={handleAddItem}
                className="bg-[#654321] hover:bg-[#4A2C17]"
                data-testid="add-item-button"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add New Item
              </Button>
              <Button 
                onClick={() => setIsQRGeneratorOpen(true)}
                variant="outline"
                data-testid="qr-generator-button"
              >
                <QrCode className="w-4 h-4 mr-2" />
                Generate QR Codes
              </Button>
            </div>
          </div>

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {menuItems.map((item) => (
                    <TableRow key={item.id} data-testid={`menu-item-row-${item.id}`}>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          {item.imageUrl && (
                            <img 
                              src={item.imageUrl}
                              alt={item.name}
                              className="w-12 h-12 rounded-lg object-cover"
                            />
                          )}
                          <div>
                            <div className="font-medium" data-testid={`item-name-${item.id}`}>
                              {item.name}
                            </div>
                            <div className="text-sm text-gray-500 truncate max-w-xs">
                              {item.description}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell data-testid={`item-category-${item.id}`}>
                        {item.category?.name || 'Uncategorized'}
                      </TableCell>
                      <TableCell className="font-medium text-[#654321]" data-testid={`item-price-${item.id}`}>
                        MVR {item.price}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleToggleStock(item.id)}
                          className={`${
                            item.inStock 
                              ? "bg-green-50 text-green-800 hover:bg-green-100" 
                              : "bg-red-50 text-red-800 hover:bg-red-100"
                          }`}
                          data-testid={`toggle-stock-${item.id}`}
                        >
                          {item.inStock ? 'In Stock' : 'Out of Stock'}
                        </Button>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditItem(item)}
                            className="text-[#654321] hover:text-[#4A2C17]"
                            data-testid={`edit-item-${item.id}`}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteItem(item.id)}
                            className="text-red-500 hover:text-red-600"
                            data-testid={`delete-item-${item.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Reports Section */}
      {activeSection === 'reports' && (
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6" data-testid="reports-title">
            Reports & Analytics
          </h2>
          
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <DollarSign className="w-6 h-6 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Today's Sales</p>
                    <p className="text-2xl font-bold text-gray-900" data-testid="today-sales">
                      MVR {todaySales.toFixed(2)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-[#8B4513] bg-opacity-20 rounded-lg">
                    <ShoppingCart className="w-6 h-6 text-[#8B4513]" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Orders Today</p>
                    <p className="text-2xl font-bold text-gray-900" data-testid="today-orders">
                      {todayOrders.length}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Utensils className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Avg Order Value</p>
                    <p className="text-2xl font-bold text-gray-900" data-testid="avg-order-value">
                      MVR {avgOrderValue.toFixed(2)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-yellow-100 rounded-lg">
                    <Clock className="w-6 h-6 text-yellow-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Avg Prep Time</p>
                    <p className="text-2xl font-bold text-gray-900">18 min</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Orders Table */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order #</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.slice(0, 10).map((order) => {
                    const items = order.items as any[];
                    const orderTime = new Date(order.createdAt!).toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit',
                    });
                    
                    return (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium">#{order.orderNumber}</TableCell>
                        <TableCell>{orderTime}</TableCell>
                        <TableCell>
                          {order.orderType === 'dine-in' 
                            ? `Dine-In (Table ${order.tableNumber})` 
                            : 'Take-Out'}
                        </TableCell>
                        <TableCell>{items.length} items</TableCell>
                        <TableCell className="text-[#8B4513] font-medium">
                          MVR {order.totalAmount}
                        </TableCell>
                        <TableCell>
                          <Badge 
                            className={
                              order.status === 'completed' ? "bg-green-100 text-green-800" :
                              order.status === 'in-progress' ? "bg-yellow-100 text-yellow-800" :
                              "bg-red-100 text-red-800"
                            }
                          >
                            {order.status?.replace('-', ' ')}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Modals */}
      <MenuItemForm
        isOpen={isMenuFormOpen}
        onClose={handleCloseMenuForm}
        item={editingItem}
        mode={editingItem ? 'edit' : 'add'}
      />
      
      <QRCodeGenerator
        isOpen={isQRGeneratorOpen}
        onClose={() => setIsQRGeneratorOpen(false)}
      />
    </AdminLayout>
  );
}
