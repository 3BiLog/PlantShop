import { useEffect, useState } from 'react';
import { Button } from '../components/ui/button.tsx';
import { Card, CardContent } from '../components/ui/card.tsx';
import { Badge } from '../components/ui/badge.tsx';
import { Separator } from '../components/ui/separator.tsx';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs.tsx';
import { ShoppingCart, Leaf, Heart, Star, Minus, Plus, ArrowLeft } from 'lucide-react';
import { Link, useParams, Navigate } from 'react-router-dom';
import { mockPlants, type Plant } from '../lib/data.ts';
import { apiGet } from '../lib/utils.ts';
import { useAuthStore } from '../lib/store.ts';
import { useCartStore } from '../lib/store.ts';

export default function ProductDetail() {
  const { id } = useParams();
  const [quantity, setQuantity] = useState(1);
  
  const addItem = useCartStore((state) => state.addItem);
  const getTotalItems = useCartStore((state) => state.getTotalItems);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  
  const [plant, setPlant] = useState<Plant | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const load = async () => {
      if (!id) {
        setLoading(false);
        return;
      }
      setError(null);
      setLoading(true);
      try {
        const p = await apiGet<any>(`/api/products/${id}`);
        const mapped: Plant = {
          id: String(p._id || p.id),
          name: p.name,
          price: Number(p.price || 0),
          category: p.category || 'Indoor',
          image: p.image || '',
          description: p.description || '',
          careInstructions: 'Bright, indirect light. Water when top inch of soil is dry.',
          featured: false,
          inStock: (p.stock ?? 0) > 0,
        };
        setPlant(mapped);
      } catch (e: any) {
        // fallback to mock data when backend is unavailable
        console.warn('Backend unavailable, using mock data:', e?.message);
        const fallback = mockPlants.find(p => p.id === id) || null;
        setPlant(fallback);
        if (!fallback) {
          setError('Product not found');
        } else {
          setError(null); // Clear error if fallback found
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);
  
  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading product...</p>
        </div>
      </div>
    );
  }
  
  // Only redirect if loading is complete and plant is still null
  if (!plant) {
    return <Navigate to="/shop" replace />;
  }

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addItem(plant.id);
    }
    setQuantity(1);
  };

  const relatedPlants = mockPlants
    .filter(p => p.id !== plant.id && p.category === plant.category)
    .slice(0, 3);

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
              <Link to="/cart" className="relative">
                <Button variant="outline" size="sm">
                  <ShoppingCart className="h-4 w-4" />
                  {getTotalItems() > 0 && (
                    <Badge className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs">
                      {getTotalItems()}
                    </Badge>
                  )}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-4 p-3 rounded border border-red-200 bg-red-50 text-red-700 text-sm">{error}</div>
        )}
        {/* Breadcrumb */}
        <div className="flex items-center space-x-2 text-sm text-gray-600 mb-8">
          <Link to="/" className="hover:text-green-600">Home</Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-green-600">Shop</Link>
          <span>/</span>
          <span className="text-gray-900">{plant.name}</span>
        </div>

        {/* Back Button */}
        <Link to="/shop" className="inline-flex items-center space-x-2 text-green-600 hover:text-green-700 mb-6">
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Shop</span>
        </Link>

        {/* Product Details */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          {/* Product Image */}
          <div className="space-y-4">
            <div className="relative overflow-hidden rounded-lg">
              <img
                src={plant.image}
                alt={plant.name}
                className="w-full h-96 lg:h-[500px] object-cover"
              />
              {plant.featured && (
                <Badge className="absolute top-4 left-4 bg-green-600">
                  Featured
                </Badge>
              )}
            </div>
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <h1 className="text-3xl font-bold text-gray-900">{plant.name}</h1>
                <Button variant="ghost" size="sm">
                  <Heart className="h-5 w-5" />
                </Button>
              </div>
              
              <div className="flex items-center space-x-4 mb-4">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                  <span className="text-sm text-gray-600 ml-2">(4.8) 124 reviews</span>
                </div>
                <Badge variant="secondary">{plant.category}</Badge>
              </div>

              <p className="text-gray-600 text-lg leading-relaxed">
                {plant.description}
              </p>
            </div>

            <Separator />

            {/* Price and Stock */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-3xl font-bold text-green-600">
                  ${plant.price}
                </span>
                <Badge variant={plant.inStock ? "default" : "destructive"}>
                  {plant.inStock ? "In Stock" : "Out of Stock"}
                </Badge>
              </div>

              {/* Quantity Selector */}
              <div className="flex items-center space-x-4">
                <span className="text-sm font-medium text-gray-700">Quantity:</span>
                <div className="flex items-center border rounded-md">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="px-4 py-2 text-center min-w-[60px]">{quantity}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Add to Cart */}
              <div className="flex space-x-4">
                <Button
                  onClick={handleAddToCart}
                  disabled={!plant.inStock}
                  className="flex-1 bg-green-600 hover:bg-green-700"
                  size="lg"
                >
                  <ShoppingCart className="h-5 w-5 mr-2" />
                  Add to Cart
                </Button>
                <Button variant="outline" size="lg">
                  Buy Now
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Product Details Tabs */}
        <Card className="mb-16">
          <CardContent className="p-6">
            <Tabs defaultValue="care" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="care">Care Instructions</TabsTrigger>
                <TabsTrigger value="details">Details</TabsTrigger>
                <TabsTrigger value="reviews">Reviews</TabsTrigger>
              </TabsList>
              
              <TabsContent value="care" className="mt-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">How to Care for Your {plant.name}</h3>
                  <p className="text-gray-600 leading-relaxed">
                    {plant.careInstructions}
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <div className="text-green-600 font-semibold">Light</div>
                      <div className="text-sm text-gray-600">Bright, indirect</div>
                    </div>
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <div className="text-blue-600 font-semibold">Water</div>
                      <div className="text-sm text-gray-600">Weekly</div>
                    </div>
                    <div className="text-center p-4 bg-purple-50 rounded-lg">
                      <div className="text-purple-600 font-semibold">Humidity</div>
                      <div className="text-sm text-gray-600">Medium</div>
                    </div>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="details" className="mt-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Product Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <span className="font-medium">Category:</span> {plant.category}
                    </div>
                    <div>
                      <span className="font-medium">Price:</span> ${plant.price}
                    </div>
                    <div>
                      <span className="font-medium">Availability:</span> {plant.inStock ? 'In Stock' : 'Out of Stock'}
                    </div>
                    <div>
                      <span className="font-medium">Featured:</span> {plant.featured ? 'Yes' : 'No'}
                    </div>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="reviews" className="mt-6">
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold">Customer Reviews</h3>
                  <div className="space-y-4">
                    <div className="border-b pb-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <div className="flex">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          ))}
                        </div>
                        <span className="font-medium">Sarah M.</span>
                        <span className="text-sm text-gray-500">2 days ago</span>
                      </div>
                      <p className="text-gray-600">
                        Beautiful plant! Arrived in perfect condition and has been thriving in my living room.
                      </p>
                    </div>
                    <div className="border-b pb-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <div className="flex">
                          {[...Array(4)].map((_, i) => (
                            <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          ))}
                          <Star className="h-4 w-4 text-gray-300" />
                        </div>
                        <span className="font-medium">Mike R.</span>
                        <span className="text-sm text-gray-500">1 week ago</span>
                      </div>
                      <p className="text-gray-600">
                        Great quality plant. The care instructions were very helpful for a beginner like me.
                      </p>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Related Products */}
        {relatedPlants.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Related Plants</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedPlants.map((relatedPlant) => (
                <Card key={relatedPlant.id} className="group hover:shadow-lg transition-shadow duration-300">
                  <CardContent className="p-4">
                    <div className="relative overflow-hidden rounded-lg mb-4">
                      <img
                        src={relatedPlant.image}
                        alt={relatedPlant.name}
                        className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <h3 className="font-semibold text-lg mb-2">{relatedPlant.name}</h3>
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                      {relatedPlant.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-xl font-bold text-green-600">
                        ${relatedPlant.price}
                      </span>
                      <Link to={`/product/${relatedPlant.id}`}>
                        <Button variant="outline" size="sm">
                          View Details
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}