"use client"

import { useEffect, useState } from "react"
import { Button } from "../components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "../components/ui/card"
import { Badge } from "../components/ui/badge"
import { ShoppingCart, Heart, Star, Leaf, ArrowRight, Sparkles, Shield, Truck, HeadphonesIcon } from "lucide-react"
import { Link } from "react-router-dom"
import { useCartStore, useAuthStore } from "../lib/store"
import ImageWithFallback from "../components/ImageWithFallback"
import { apiGet } from "../lib/utils"
import { getImageUrl } from "../lib/utils"
import Header from "./Header"

interface Plant {
  id: string
  name: string
  price: number
  description: string
  image: string
  category: string
  featured: boolean
  inStock: boolean
}

const categories = [
  { id: 1, name: "Cây nội thất", icon: "🏠" },
  { id: 2, name: "Cây phong thủy", icon: "🍀" },
  { id: 3, name: "Cây để bàn", icon: "💼" },
  { id: 4, name: "Cây bonsai", icon: "🌳" },
  { id: 5, name: "Cây thủy sinh", icon: "🐠" },
  { id: 6, name: "Cây ngoài trời", icon: "🌞" },
  { id: 7, name: "Cây văn phòng", icon: "🏢" },
  { id: 8, name: "Cây lọc không khí", icon: "💨" },
]

export default function Home() {
  const addItem = useCartStore((state) => state.addItem)
  const token = useAuthStore((state) => state.token)

  const [featuredPlants, setFeaturedPlants] = useState<Plant[]>([])
  const [loading, setLoading] = useState(true)
  const [categoryPage, setCategoryPage] = useState(0)
  const categoriesPerPage = 4

  useEffect(() => {
    const loadFeatured = async () => {
      setLoading(true)
      try {
        const data = await apiGet<any[]>("/api/products/featured")
        const mapped: Plant[] = data.map((p) => ({
          id: String(p._id || p.id),
          name: p.name || "Cây không tên",
          price: Number(p.price) || 0,
          description: p.description || "Cây cảnh đẹp, dễ chăm sóc",
          image: p.images && p.images.length > 0 ? getImageUrl(p.images[0]) : "/images/photo1765034170.jpg",
          category: categories.find((c) => c.id === p.category_id)?.name || "Chưa xác định",
          featured: p.featured === 1 || p.featured === true,
          inStock: (p.stock ?? 10) > 0,
        }))
        setFeaturedPlants(mapped)
      } catch (err) {
        console.error("Lỗi tải sản phẩm nổi bật:", err)
        setFeaturedPlants([])
      } finally {
        setLoading(false)
      }
    }

    loadFeatured()
  }, [])

  const paginatedCategories = categories.slice(categoryPage * categoriesPerPage, (categoryPage + 1) * categoriesPerPage)
  const totalPages = Math.ceil(categories.length / categoriesPerPage)
  const canGoNext = categoryPage < totalPages - 1
  const canGoPrev = categoryPage > 0

  const handleNextCategory = () => {
    if (canGoNext) setCategoryPage(categoryPage + 1)
  }

  const handlePrevCategory = () => {
    if (canGoPrev) setCategoryPage(categoryPage - 1)
  }

  return (
    <>
      <Header />
      <div className="min-h-screen bg-[hsl(var(--background))]">
        {/* Enhanced Hero Section */}
        <section className="relative overflow-hidden pt-8 pb-20 px-4 gradient-secondary">
          <div className="absolute inset-0 opacity-30" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23059669' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
          }}></div>
          
          <div className="max-w-7xl mx-auto relative">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              {/* Left: Enhanced Text Content */}
              <div className="space-y-8 animate-fade-in-up">
                <div className="space-y-6">
                  
                  <h1 className="text-5xl lg:text-7xl font-bold text-[hsl(var(--foreground))] leading-tight tracking-tight">
                    Mang Thiên Nhiên
                    <span className="block text-gradient font-light">Vào Ngôi Nhà Bạn</span>
                  </h1>
                </div>

                <p className="text-xl text-[hsl(var(--muted-foreground))] max-w-lg leading-relaxed">
                  Bộ sưu tập cây cảnh được tuyển chọn kỹ lưỡng. Từ những loại cây truyền thống đến các giống hiếm, 
                  tìm người bạn xanh hoàn hảo cho không gian của bạn.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 pt-6">
                  <Link to="/shop">
                    <Button
                      size="lg"
                      className="btn-primary px-8 h-14 text-lg shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 group"
                    >
                      Khám Phá Bộ Sưu Tập
                      <ArrowRight className="ml-3 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    size="lg"
                    className="border-2 border-[hsl(var(--primary))] text-[hsl(var(--primary))] hover:bg-[hsl(var(--primary))]/5 px-8 h-14 text-lg bg-transparent hover:scale-105 transition-all duration-300"
                  >
                    Tìm Hiểu Thêm
                  </Button>
                </div>

                <div className="grid grid-cols-3 gap-6 pt-8 border-t border-[hsl(var(--border))]">
                  {[
                    { number: "2,500+", label: "Khách Hàng Hài Lòng", icon: Heart },
                    { number: "100%", label: "Cam Kết Chất Lượng", icon: Shield },
                    { number: "24/7", label: "Hỗ Trợ Tận Tình", icon: HeadphonesIcon },
                  ].map((stat) => (
                    <div key={stat.label} className="text-center group">
                      <div className="flex items-center justify-center mb-2">
                        <stat.icon className="h-6 w-6 text-[hsl(var(--primary))] group-hover:scale-110 transition-transform" />
                      </div>
                      <p className="text-2xl font-bold text-[hsl(var(--primary))] group-hover:text-[hsl(var(--accent))] transition-colors">{stat.number}</p>
                      <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Enhanced Hero Visual */}
              <div className="relative hidden lg:block">
                <div className="relative h-[500px] w-full">
                  {/* Background decorative elements */}
                  <div className="absolute top-10 right-10 w-32 h-32 bg-[hsl(var(--accent))]/20 rounded-full blur-3xl animate-pulse-gentle"></div>
                  <div className="absolute bottom-10 left-10 w-24 h-24 bg-[hsl(var(--primary))]/20 rounded-full blur-2xl animate-bounce-gentle"></div>
                  
                 {/* Main visual container với hover effect */}
<div className="absolute inset-0 rounded-3xl border border-[hsl(var(--border))] overflow-hidden group cursor-pointer">
  <img 
    src="/public/imgHome.jpg" 
    alt="Cây xanh chất lượng cao"
    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
  />
  
  {/* Hover overlay */}
  <div className="absolute inset-0 bg-gradient-to-br from-[hsl(var(--primary))]/0 to-[hsl(var(--accent))]/0 group-hover:from-[hsl(var(--primary))]/20 group-hover:to-[hsl(var(--accent))]/20 transition-all duration-300 flex items-center justify-center">
    <div className="text-center space-y-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-white/90 dark:bg-black/90 p-6 rounded-2xl backdrop-blur-sm">
      <div className="space-y-2">
        <p className="text-lg font-semibold text-[hsl(var(--primary))]">🌿 Cây Xanh Chất Lượng Cao</p>
        <p className="text-sm text-[hsl(var(--muted-foreground))]">Được chăm sóc tận tình từ vườn ươm</p>
      </div>
    </div>
  </div>
</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Enhanced Featured Products */}
        <section className="py-20 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <div className="flex items-center justify-center gap-3 mb-6">
                <div className="h-1 w-12 bg-[hsl(var(--primary))] rounded-full"></div>
                <span className="text-sm font-bold text-[hsl(var(--primary))] tracking-widest uppercase flex items-center gap-2">
                  <Star className="h-4 w-4" />
                  Sản Phẩm Nổi Bật
                </span>
                <div className="h-1 w-12 bg-[hsl(var(--primary))] rounded-full"></div>
              </div>
              <h2 className="text-4xl lg:text-5xl font-bold text-[hsl(var(--foreground))] mb-6">
                Được Yêu Thích Nhất
              </h2>
              <p className="text-xl text-[hsl(var(--muted-foreground))] max-w-2xl mx-auto">
                Những cây cảnh được khách hàng lựa chọn và đánh giá cao nhất
              </p>
            </div>

            {loading && (
              <div className="flex items-center justify-center py-20">
                <div className="relative">
                  <div className="w-16 h-16 border-4 border-[hsl(var(--primary))]/20 border-t-[hsl(var(--primary))] rounded-full animate-spin"></div>
                  <Leaf className="absolute inset-0 m-auto h-6 w-6 text-[hsl(var(--primary))] animate-pulse" />
                </div>
              </div>
            )}

            {!loading && featuredPlants.length === 0 && (
              <div className="text-center py-16 glass rounded-2xl">
                <Leaf className="h-16 w-16 text-[hsl(var(--muted-foreground))] mx-auto mb-4" />
                <p className="text-[hsl(var(--muted-foreground))] text-lg">Chưa có sản phẩm nổi bật</p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {featuredPlants.map((plant, idx) => (
                <div key={plant.id} className="animate-fade-in-up" style={{ animationDelay: `${idx * 100}ms` }}>
                  <Card className="group h-full overflow-hidden border-0 shadow-lg hover:shadow-2xl hover:-translate-y-3 transition-all duration-500 bg-[hsl(var(--card))] card-hover">
                    <CardHeader className="p-0 relative overflow-hidden h-64">
                      <div className="absolute inset-0 gradient-secondary opacity-50"></div>
                      <ImageWithFallback
                        src={plant.image || "/images/photo1765034170.jpg"}
                        alt={plant.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                      <Badge className="absolute top-4 left-4 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] shadow-lg font-bold px-3 py-1">
                        <Sparkles className="h-3 w-3 mr-1" />
                        Nổi Bật
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 glass hover:bg-white/90 shadow-lg rounded-full h-10 w-10 transition-all duration-300 hover:scale-110"
                      >
                        <Heart className="h-4 w-4 text-[hsl(var(--accent))] hover:fill-current transition-all" />
                      </Button>
                    </CardHeader>

                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-3 gap-2">
                        <CardTitle className="text-lg font-bold line-clamp-2 text-[hsl(var(--foreground))] group-hover:text-[hsl(var(--primary))] transition-colors">
                          {plant.name}
                        </CardTitle>
                        <div className="flex items-center gap-1 bg-yellow-50 px-2.5 py-1 rounded-lg flex-shrink-0">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span className="text-xs font-semibold text-yellow-700">4.8</span>
                        </div>
                      </div>

                      <p className="text-sm text-[hsl(var(--muted-foreground))] line-clamp-2 mb-5">
                        {plant.description || "Cây cảnh đẹp, dễ chăm sóc"}
                      </p>

                      <div className="flex items-center justify-between">
                        <span className="text-2xl font-bold text-[hsl(var(--primary))]">
                          {plant.price.toLocaleString()}đ
                        </span>
                        <Badge variant="secondary" className="text-xs bg-[hsl(var(--secondary))] px-3 py-1">
                          {plant.category}
                        </Badge>
                      </div>
                    </CardContent>

                    <CardFooter className="p-6 pt-0 flex gap-3">
                      <Link to={`/product/${plant.id}`} className="flex-1">
                        <Button
                          variant="outline"
                          className="w-full border-[hsl(var(--primary))] text-[hsl(var(--primary))] hover:bg-[hsl(var(--primary))]/5 bg-transparent transition-all duration-300 hover:scale-105"
                        >
                          Xem Chi Tiết
                        </Button>
                      </Link>
                      <Button
                        onClick={() => addItem(plant.id)}
                        disabled={!plant.inStock}
                        size="icon"
                        className="btn-primary disabled:opacity-50 hover:scale-110 transition-all duration-300"
                      >
                        <ShoppingCart className="h-5 w-5" />
                      </Button>
                    </CardFooter>
                  </Card>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Enhanced Testimonials Section */}
        <section className="py-20 px-4 gradient-secondary">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl lg:text-5xl font-bold text-[hsl(var(--foreground))] mb-6">
                Khách Hàng Nói Gì Về Chúng Tôi
              </h2>
              <p className="text-xl text-[hsl(var(--muted-foreground))]">
                Những phản hồi chân thực từ cộng đồng yêu cây
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { name: "Chị Lan Anh", text: "Cây đẹp, chất lượng tuyệt vời và giao hàng nhanh chóng!", avatar: "L" },
                { name: "Anh Minh Tuấn", text: "Căn hộ của tôi giờ như một khu vườn nhỏ. Rất hài lòng!", avatar: "M" },
                { name: "Cô Hương", text: "Dịch vụ chăm sóc khách hàng tận tình, hướng dẫn chi tiết.", avatar: "H" },
              ].map((testimonial, idx) => (
                <Card key={testimonial.name} className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 card-hover-gentle animate-fade-in-up" style={{ animationDelay: `${idx * 200}ms` }}>
                  <CardContent className="pt-6 p-6">
                    <div className="flex gap-1 mb-4">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                    <p className="text-[hsl(var(--muted-foreground))] mb-6 text-lg leading-relaxed">
                      "{testimonial.text}"
                    </p>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-[hsl(var(--primary))] text-white rounded-full flex items-center justify-center font-bold">
                        {testimonial.avatar}
                      </div>
                      <p className="font-bold text-[hsl(var(--primary))]">{testimonial.name}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Enhanced Shop by Category */}
        <section className="py-20 px-4 bg-[hsl(var(--background))]">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl lg:text-5xl font-bold text-[hsl(var(--foreground))] mb-6">
                Mua Sắm Theo Danh Mục
              </h2>
              <p className="text-xl text-[hsl(var(--muted-foreground))]">
                Tìm loại cây phù hợp với không gian của bạn
              </p>
            </div>

            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {paginatedCategories.map((cat, idx) => (
                  <Link key={cat.id} to={`/shop?category=${cat.name}`}>
                    <div className="group relative overflow-hidden rounded-2xl h-48 gradient-secondary border border-[hsl(var(--border))] hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 card-hover animate-fade-in-up" style={{ animationDelay: `${idx * 100}ms` }}>
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6">
                        <div className="text-4xl mb-3 group-hover:scale-110 transition-transform duration-300">
                          {cat.icon}
                        </div>
                        <h3 className="text-xl font-bold text-[hsl(var(--foreground))] mb-2 group-hover:text-[hsl(var(--primary))] transition-colors">
                          {cat.name}
                        </h3>
                        <p className="text-sm text-[hsl(var(--muted-foreground))] flex items-center justify-center gap-2 group-hover:text-[hsl(var(--primary))] transition-colors">
                          Khám phá ngay 
                          <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-6 mt-12">
                  <Button
                    onClick={handlePrevCategory}
                    disabled={!canGoPrev}
                    variant="outline"
                    className="border-[hsl(var(--primary))] text-[hsl(var(--primary))] hover:bg-[hsl(var(--primary))]/5 disabled:opacity-50 disabled:cursor-not-allowed bg-transparent transition-all duration-300"
                  >
                    Trước
                  </Button>

                  <div className="flex gap-2">
                    {Array.from({ length: totalPages }).map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setCategoryPage(idx)}
                        className={`w-10 h-10 rounded-lg font-semibold transition-all duration-300 ${
                          categoryPage === idx
                            ? "btn-primary shadow-lg scale-110"
                            : "border border-[hsl(var(--border))] text-[hsl(var(--foreground))] hover:border-[hsl(var(--primary))] hover:scale-105"
                        }`}
                      >
                        {idx + 1}
                      </button>
                    ))}
                  </div>

                  <Button
                    onClick={handleNextCategory}
                    disabled={!canGoNext}
                    className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
                  >
                    Tiếp
                  </Button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Enhanced Footer */}
        <footer className="bg-[hsl(var(--foreground))] text-[hsl(var(--background))] py-16 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
              <div className="space-y-4">
                <div className="flex items-center gap-3 mb-6">
                  <Leaf className="h-8 w-8 text-[hsl(var(--accent))]" />
                  <span className="text-2xl font-bold">PlantShop</span>
                </div>
                <p className="text-white/70 text-sm leading-relaxed">
                  Mang thiên nhiên vào ngôi nhà bạn với những cây cảnh chất lượng cao, 
                  được chăm sóc tận tình từ vườn ươm.
                </p>
                <div className="flex gap-3 pt-4">
                  <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer">
                    📱
                  </div>
                  <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer">
                    📧
                  </div>
                  <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer">
                    🌐
                  </div>
                </div>
              </div>
              {[
                { title: "Cửa Hàng", links: ["Tất Cả Cây", "Cây Nội Thất", "Cây Ngoài Trời", "Phụ Kiện"] },
                { title: "Về Chúng Tôi", links: ["Câu Chuyện", "Bền Vững", "Liên Hệ", "Tuyển Dụng"] },
                { title: "Hỗ Trợ", links: ["FAQ", "Vận Chuyển", "Đổi Trả", "Chăm Sóc Cây"] },
              ].map((col) => (
                <div key={col.title} className="space-y-4">
                  <h4 className="font-bold text-lg text-[hsl(var(--accent))]">{col.title}</h4>
                  <ul className="space-y-3">
                    {col.links.map((link) => (
                      <li key={link}>
                        <a href="#" className="text-white/70 hover:text-white transition-colors hover:translate-x-1 inline-block duration-300">
                          {link}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-white/60 text-sm">
                &copy; 2025 PlantShop. Tất cả quyền được bảo lưu.
              </p>
              <div className="flex items-center gap-6 text-sm text-white/60">
                <a href="#" className="hover:text-white transition-colors">Chính Sách Bảo Mật</a>
                <a href="#" className="hover:text-white transition-colors">Điều Khoản</a>
                <a href="#" className="hover:text-white transition-colors">Cookie</a>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </>
  )
}