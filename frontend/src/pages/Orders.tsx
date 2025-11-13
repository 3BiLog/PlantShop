import { Button } from '../components/ui/button.tsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card.tsx';
import { Badge } from '../components/ui/badge.tsx';
import { Separator } from '../components/ui/separator.tsx';
import { Leaf, Package, Calendar, DollarSign } from 'lucide-react';
import { Link } from 'react-router-dom';
import { mockPlants } from '../lib/data.ts';
import { useAuthStore } from '../lib/store.ts';
import { useEffect, useState } from 'react';
import { apiGet } from '../lib/utils.ts';

export default function Orders() {
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      if (!token) return;
      setLoading(true);
      setError(null);
      try {
        const res = await apiGet<any[]>("/api/orders/mine", token);
        setOrders(res);
      } catch (e: any) {
        setError(e?.message || 'Failed to load orders');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'shipped':
        return 'bg-blue-100 text-blue-800';
      case 'processing':
        return 'bg-yellow-100 text-yellow-800';
      case 'pending':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Navigation */}
        <nav className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <Link to="/" className="flex items-center space-x-2">
                <Leaf className="h-8 w-8 text-green-600" />
                <span className="text-2xl font-bold text-gray-900">PlantShop</span>
              </Link>
              
              <div className="flex items-center space-x-6">
                <Link to="/" className="text-gray-700 hover:text-green-600 transition-colors">
                  Home
                </Link>
                <Link to="/shop" className="text-gray-700 hover:text-green-600 transition-colors">
                  Shop
                </Link>
                <Link to="/login" className="text-gray-700 hover:text-green-600 transition-colors">
                  Login
                </Link>
              </div>
            </div>
          </div>
        </nav>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Please log in</h2>
            <p className="text-gray-600 mb-8">
              You need to be logged in to view your order history.
            </p>
            <Link to="/login">
              <Button className="bg-green-600 hover:bg-green-700">
                Login to Your Account
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center space-x-2">
              <Leaf className="h-8 w-8 text-green-600" />
              <span className="text-2xl font-bold text-gray-900">PlantShop</span>
            </Link>
            
            <div className="flex items-center space-x-6">
              <Link to="/" className="text-gray-700 hover:text-green-600 transition-colors">
                Home
              </Link>
              <Link to="/shop" className="text-gray-700 hover:text-green-600 transition-colors">
                Shop
              </Link>
              <Link to="/orders" className="text-green-600 font-medium">
                Orders
              </Link>
              <Link to="/cart" className="text-gray-700 hover:text-green-600 transition-colors">
                Cart
              </Link>
              <span className="text-gray-700">Welcome, {user.name}</span>
              {user.isAdmin && (
                <Link to="/admin/dashboard" className="text-gray-700 hover:text-green-600 transition-colors">
                  Admin
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Order History</h1>
          <p className="text-gray-600">Track your plant purchases and deliveries</p>
        </div>

        {error && (
          <div className="mb-6 p-3 rounded border border-red-200 bg-red-50 text-red-700 text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-16">Loading...</div>
        ) : orders.length === 0 ? (
          <div className="text-center py-16">
            <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-gray-900 mb-2">No orders yet</h3>
            <p className="text-gray-600 mb-8">
              You haven't placed any orders yet. Start shopping to see your orders here.
            </p>
            <Link to="/shop">
              <Button className="bg-green-600 hover:bg-green-700">
                Start Shopping
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {(orders || []).map((order: any) => (
              <Card key={order._id} className="overflow-hidden">
                <CardHeader className="bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">Order #{order._id}</CardTitle>
                      <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-1" />
                          {new Date(order.createdAt).toLocaleDateString()}
                        </div>
                        <div className="flex items-center">
                          <DollarSign className="h-4 w-4 mr-1" />
                          ${Number(order.totalPrice || 0).toFixed(2)}
                        </div>
                      </div>
                    </div>
                    <Badge className={getStatusColor(order.status || 'processing')}>
                      {(order.status || 'processing').charAt(0).toUpperCase() + (order.status || 'processing').slice(1)}
                    </Badge>
                  </div>
                </CardHeader>
                
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {order.items.map((item: any, index: number) => {
                      const plant = mockPlants.find(p => p.id === String(item.product)) ||
                        mockPlants.find(p => p.name === item.name);
                      if (!plant) return null;
                      
                      return (
                        <div key={index} className="flex items-center space-x-4">
                          <img
                            src={plant.image}
                            alt={plant.name}
                            className="w-16 h-16 object-cover rounded-lg"
                          />
                          <div className="flex-1">
                            <h4 className="font-medium">{plant.name}</h4>
                            <p className="text-sm text-gray-600">
                              Quantity: {item.quantity} × ${Number(item.price).toFixed(2)}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">
                              ${(item.quantity * Number(item.price)).toFixed(2)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  
                  <Separator className="my-4" />
                  
                  <div className="flex justify-between items-center">
                    <div className="text-sm text-gray-600">
                      <p>Payment: {order.paymentMethod}</p>
                      <p>Status: {order.paymentStatus}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold">Total: ${Number(order.totalPrice || 0).toFixed(2)}</p>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center mt-4">
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">
                        View Details
                      </Button>
                      {order.status === 'delivered' && (
                        <Button variant="outline" size="sm">
                          Reorder
                        </Button>
                      )}
                    </div>
                    
                    {order.status === 'shipped' && (
                      <Button variant="outline" size="sm">
                        Track Package
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}