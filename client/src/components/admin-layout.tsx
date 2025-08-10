import { Button } from "@/components/ui/button";
import { LogOut, Bell } from "lucide-react";

interface AdminLayoutProps {
  children: React.ReactNode;
  activeSection: string;
  onSectionChange: (section: string) => void;
  onLogout: () => void;
  hasNewOrders?: boolean;
}

export function AdminLayout({ 
  children, 
  activeSection, 
  onSectionChange, 
  onLogout, 
  hasNewOrders = false 
}: AdminLayoutProps) {
  const navItems = [
    { id: 'orders', label: 'Orders' },
    { id: 'menu', label: 'Menu' },
    { id: 'reports', label: 'Reports' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Admin Header */}
      <header className="bg-[#654321] text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold" data-testid="admin-title">3S Lounge Admin</h1>
              <nav className="hidden md:flex space-x-6">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => onSectionChange(item.id)}
                    className={`hover:text-gray-200 transition-colors ${
                      activeSection === item.id ? 'font-bold text-gray-200' : ''
                    }`}
                    data-testid={`nav-${item.id}`}
                  >
                    {item.label}
                  </button>
                ))}
              </nav>
            </div>
            <div className="flex items-center space-x-4">
              {hasNewOrders && (
                <div className="animate-pulse" data-testid="order-notification">
                  <Bell className="w-5 h-5" />
                </div>
              )}
              <Button
                onClick={onLogout}
                variant="secondary"
                className="bg-[#4A2C17] hover:bg-opacity-80 transition-colors"
                data-testid="logout-button"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main>{children}</main>
    </div>
  );
}
