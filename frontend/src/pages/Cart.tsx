import { Button } from '../components/ui/button.tsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card.tsx';
import { Separator } from '../components/ui/separator.tsx';
import { ShoppingCart, Leaf, Minus, Plus, Trash2, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { mockPlants } from '../lib/data.ts';
import { useAuthStore, useCartStore } from '../lib/store.ts';
import { apiPost } from '../lib/utils.ts';

export default function Cart() {
  const { items, updateQuantity, removeItem, clearCart, getTotalPrice } = useCartStore();
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  
  const cartItems = items.map(item => {
    const plant = mockPlants.find(p => p.id === item.id);
    return plant ? { ...plant, quantity: item.quantity } : null;
  }).filter((item): item is NonNullable<typeof item> => item !== null);

  const totalPrice = getTotalPrice();
  const tax = totalPrice * 0.08; // 8% tax
  const shipping = totalPrice > 50 ? 0 : 9.99;
  const finalTotal = totalPrice + tax + shipping;

  const handleCheckout = async () => {
    if (!token) {
      alert('Please login to checkout');
      return;
    }
    const payload = {
      items: cartItems.map((p) => ({
        product: p.id,
        name: p.name,
        image: p.image,
        price: p.price,
        quantity: p.quantity,
      })),
      shippingAddress: { fullName: 'Guest', phone: '', address: 'N/A', city: '' },
      paymentMethod: 'COD',
    };
    try {
      await apiPost('/api/orders', payload, token || undefined);
      clearCart();
      alert('Order placed successfully');
    } catch (e: any) {
      alert(e?.message || 'Failed to place order');
    }
  };

  if (cartItems.length === 0) {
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
                <Link to="/orders" className="text-gray-700 hover:text-green-600 transition-colors">
                  Orders
                </Link>
                <Link to="/login" className="text-gray-700 hover:text-green-600 transition-colors">
                  Login
                </Link>
                <Link to="/cart" className="text-green-600 font-medium">
                  Cart
                </Link>
              </div>
            </div>
          </div>
        </nav>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <ShoppingCart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
            <p className="text-gray-600 mb-8">
              Looks like you haven't added any plants to your cart yet.
            </p>
            <Link to="/shop">
              <Button className="bg-green-600 hover:bg-green-700">
                Continue Shopping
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
              <Link to="/orders" className="text-gray-700 hover:text-green-600 transition-colors">
                Orders
              </Link>
              {user ? (
                <div className="flex items-center gap-3">
                  <span className="text-gray-700">Hi, {user.name}</span>
                  <Button variant="outline" size="sm" onClick={logout}>Logout</Button>
                </div>
              ) : (
                <Link to="/login" className="text-gray-700 hover:text-green-600 transition-colors">
                  Login
                </Link>
              )}
              <Link to="/cart" className="text-green-600 font-medium">
                Cart ({items.length})
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <Link to="/shop" className="inline-flex items-center space-x-2 text-green-600 hover:text-green-700 mb-6">
          <ArrowLeft className="h-4 w-4" />
          <span>Continue Shopping</span>
        </Link>

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Shopping Cart</h1>
          <Button 
            variant="outline" 
            onClick={clearCart}
            className="text-red-600 border-red-600 hover:bg-red-50"
          >
            Clear Cart
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => (
              <Card key={item.id}>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-20 h-20 object-cover rounded-lg"
                    />
                    
                    <div className="flex-1">
                      <Link to={`/product/${item.id}`} className="hover:text-green-600">
                        <h3 className="font-semibold text-lg">{item.name}</h3>
                      </Link>
                      <p className="text-gray-600 text-sm mb-2">{item.category}</p>
                      <p className="text-green-600 font-bold">${item.price}</p>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="px-3 py-1 text-center min-w-[40px]">
                        {item.quantity}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="text-right">
                      <p className="font-semibold text-lg">
                        ${(item.price * item.quantity).toFixed(2)}
                      </p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeItem(item.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span>Subtotal ({items.reduce((sum, item) => sum + item.quantity, 0)} items)</span>
                  <span>${totalPrice.toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between">
                  <span>Tax</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span>{shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span>
                </div>
                
                {shipping > 0 && (
                  <p className="text-sm text-gray-600">
                    Free shipping on orders over $50
                  </p>
                )}
                
                <Separator />
                
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span>${finalTotal.toFixed(2)}</span>
                </div>
                
                <Button onClick={handleCheckout} className="w-full bg-green-600 hover:bg-green-700" size="lg">
                  Proceed to Checkout
                </Button>
                
                <div className="text-center">
                  <Link to="/shop" className="text-green-600 hover:text-green-700 text-sm">
                    Continue Shopping
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}