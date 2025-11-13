import { Button } from '../components/ui/button.tsx';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '../components/ui/card.tsx';
import { Badge } from '../components/ui/badge.tsx';
import { ShoppingCart, Leaf, Heart, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { mockPlants } from '../lib/data.ts';
import { useCartStore } from '../lib/store.ts';
import ImageWithFallback from '../components/ImageWithFallback.tsx';

export default function Home() {
  const addItem = useCartStore((state) => state.addItem);
  const featuredPlants = mockPlants.filter(plant => plant.featured);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center space-x-2">
              <Leaf className="h-8 w-8 text-green-600" />
              <span className="text-2xl font-bold text-gray-900">PlantShop</span>
            </Link>
            
            <div className="flex items-center space-x-6">
              <Link to="/shop" className="text-gray-700 hover:text-green-600 transition-colors">
                Shop
              </Link>
              <Link to="/orders" className="text-gray-700 hover:text-green-600 transition-colors">
                Orders
              </Link>
              <Link to="/login" className="text-gray-700 hover:text-green-600 transition-colors">
                Login
              </Link>
              <Link to="/cart" className="relative">
                <Button variant="outline" size="sm">
                  <ShoppingCart className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative py-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Bring Nature
            <span className="text-green-600 block">Into Your Home</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Discover our curated collection of beautiful houseplants, herbs, and outdoor plants. 
            Perfect for beginners and plant enthusiasts alike.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/shop">
              <Button size="lg" className="bg-green-600 hover:bg-green-700">
                Shop Now
              </Button>
            </Link>
            <Button variant="outline" size="lg">
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Featured Plants */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Featured Plants</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Hand-picked favorites that are perfect for any home. These plants are loved by our customers 
              and perfect for both beginners and experienced plant parents.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredPlants.map((plant) => (
              <Card key={plant.id} className="group hover:shadow-lg transition-shadow duration-300">
                <CardHeader className="p-0">
                  <div className="relative overflow-hidden rounded-t-lg">
                    <ImageWithFallback
                      src={plant.image}
                      alt={plant.name}
                      className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <Badge className="absolute top-4 left-4 bg-green-600">
                      Featured
                    </Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute top-4 right-4 bg-white/80 hover:bg-white"
                    >
                      <Heart className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <CardTitle className="text-xl">{plant.name}</CardTitle>
                    <div className="flex items-center">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm text-gray-600 ml-1">4.8</span>
                    </div>
                  </div>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {plant.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold text-green-600">
                      ${plant.price}
                    </span>
                    <Badge variant="secondary">{plant.category}</Badge>
                  </div>
                </CardContent>
                
                <CardFooter className="p-6 pt-0 flex gap-2">
                  <Link to={`/product/${plant.id}`} className="flex-1">
                    <Button variant="outline" className="w-full">
                      View Details
                    </Button>
                  </Link>
                  <Button 
                    onClick={() => addItem(plant.id)}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <ShoppingCart className="h-4 w-4" />
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Shop by Category</h2>
            <p className="text-gray-600">Find the perfect plants for your space and lifestyle</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Link to="/shop?category=Indoor" className="group">
              <div className="relative overflow-hidden rounded-lg h-64 bg-gradient-to-br from-green-100 to-green-200">
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center text-white">
                    <h3 className="text-2xl font-bold mb-2">Indoor Plants</h3>
                    <p className="text-sm opacity-90">Perfect for your home</p>
                  </div>
                </div>
              </div>
            </Link>

            <Link to="/shop?category=Outdoor" className="group">
              <div className="relative overflow-hidden rounded-lg h-64 bg-gradient-to-br from-blue-100 to-blue-200">
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center text-white">
                    <h3 className="text-2xl font-bold mb-2">Outdoor Plants</h3>
                    <p className="text-sm opacity-90">For your garden</p>
                  </div>
                </div>
              </div>
            </Link>

            <Link to="/shop?category=Herbs" className="group">
              <div className="relative overflow-hidden rounded-lg h-64 bg-gradient-to-br from-purple-100 to-purple-200">
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center text-white">
                    <h3 className="text-2xl font-bold mb-2">Herbs</h3>
                    <p className="text-sm opacity-90">Fresh & aromatic</p>
                  </div>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Leaf className="h-6 w-6 text-green-500" />
                <span className="text-xl font-bold">PlantShop</span>
              </div>
              <p className="text-gray-400 text-sm">
                Your trusted partner in bringing nature into your home. 
                Quality plants, expert care advice, and exceptional service.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link to="/shop" className="hover:text-white transition-colors">Shop</Link></li>
                <li><Link to="/orders" className="hover:text-white transition-colors">Orders</Link></li>
                <li><Link to="/login" className="hover:text-white transition-colors">Account</Link></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Categories</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link to="/shop?category=Indoor" className="hover:text-white transition-colors">Indoor Plants</Link></li>
                <li><Link to="/shop?category=Outdoor" className="hover:text-white transition-colors">Outdoor Plants</Link></li>
                <li><Link to="/shop?category=Herbs" className="hover:text-white transition-colors">Herbs</Link></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Contact</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>Email: hello@plantshop.com</li>
                <li>Phone: (555) 123-4567</li>
                <li>Address: 123 Garden St, Plant City</li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2025 PlantShop</p>
          </div>
        </div>
      </footer>
    </div>
  );
}