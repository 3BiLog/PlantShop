"use client"

// src/pages/Header.tsx - ADMIN CÓ PROFILE
import { Home, ShoppingBag, Package, ShoppingCart, User, LogOut, Settings, Mail, Menu, X, LayoutDashboard } from "lucide-react"
import { Link, useNavigate, useLocation } from "react-router-dom"
import { useAuthStore } from "../lib/store"
import { Button } from "../components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "../components/ui/avatar"
import { useState, useEffect } from "react"

export default function Header() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const handleLogout = () => {
    logout()
    navigate("/login")
    setMobileMenuOpen(false)
  }

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const isLoggedIn = !!user
  const isAdmin = user?.role === "admin"
  const displayName = user?.name || user?.email?.split("@")[0] || "Guest"
  const firstLetter = displayName.charAt(0).toUpperCase()

  const navigationItems = [
    { to: "/", label: "Trang chủ", icon: Home },
    { to: "/shop", label: "Cửa hàng", icon: ShoppingBag },
    ...(isLoggedIn ? [{ to: "/orders", label: "Đơn hàng", icon: Package }] : []),
    { to: "/cart", label: "Giỏ hàng", icon: ShoppingCart },
    { to: "/contact", label: "Liên hệ", icon: Mail },
  ]

  const isActivePath = (path: string) => {
    if (path === "/") return location.pathname === "/"
    return location.pathname.startsWith(path)
  }

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled 
          ? 'glass shadow-lg border-b border-[hsl(var(--border)/0.3)]' 
          : 'bg-[hsl(var(--background)/0.95)] backdrop-blur-sm'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-3 group">
              <div className="relative p-1 rounded-xl group-hover:shadow-lg transition-all duration-300">
                <img
                  src="/logo-plantshop.jpg"
                  alt="PlantShop Logo"
                  className="h-10 w-10 object-cover rounded-lg transition-transform duration-300 group-hover:scale-105"
                  onError={(e) => {
                    e.currentTarget.style.display = "none"
                    e.currentTarget.nextElementSibling?.classList.remove("hidden")
                  }}
                />
                <div className="text-2xl hidden bg-gradient-to-br from-[hsl(var(--primary))] to-[hsl(var(--success))] rounded-lg p-2 text-white">
                  🌿
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold text-gradient">
                  PlantShop
                </span>
                <span className="text-xs text-[hsl(var(--muted-foreground))] hidden sm:block">
                  Cây xanh cho mọi nhà
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center space-x-1">
              {navigationItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                    isActivePath(item.to)
                      ? 'bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] shadow-md'
                      : 'text-[hsl(var(--foreground)/0.7)] hover:text-[hsl(var(--primary))] hover:bg-[hsl(var(--secondary)/0.5)]'
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>

            {/* User Menu & Mobile Toggle */}
            <div className="flex items-center space-x-3">
              {isLoggedIn ? (
                <div className="flex items-center space-x-4">
                  <span className="text-sm text-[hsl(var(--foreground))] hidden xl:block">
                    Xin chào, <strong className="text-[hsl(var(--primary))]">{isAdmin ? "Quản trị viên" : displayName}</strong>
                  </span>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        className="relative h-10 w-10 rounded-full p-0 hover:bg-[hsl(var(--secondary))] transition-all duration-200"
                      >
                        <Avatar className="h-10 w-10 ring-2 ring-offset-2 ring-[hsl(var(--primary))] transition-all duration-200 hover:ring-[hsl(var(--accent))]">
                          <AvatarFallback
                            className={`font-bold text-white text-sm transition-all duration-200 ${
                              isAdmin ? "bg-gradient-to-br from-red-500 to-red-600" : "gradient-primary"
                            }`}
                          >
                            {isAdmin ? "A" : firstLetter}
                          </AvatarFallback>
                        </Avatar>
                      </Button>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent
                      className="w-64 glass border border-[hsl(var(--border)/0.5)] shadow-xl rounded-xl animate-slide-in-down"
                      align="end"
                      forceMount
                    >
                      <DropdownMenuLabel className="font-medium px-4 py-3">
                        <div className="flex flex-col space-y-1">
                          <p className="text-base font-semibold text-[hsl(var(--foreground))]">
                            {isAdmin ? "Quản trị viên" : displayName}
                          </p>
                          <p className="text-xs text-[hsl(var(--muted-foreground))]">{user.email}</p>
                        </div>
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator className="bg-[hsl(var(--border))]" />

                      {/* Admin Menu */}
                      {isAdmin && (
                        <>
                          <DropdownMenuItem asChild className="hover:bg-[hsl(var(--secondary)/0.5)] cursor-pointer px-4 py-2">
                            <Link to="/profile" className="flex items-center text-[hsl(var(--foreground))] hover:text-[hsl(var(--primary))] transition-colors">
                              <User className="mr-3 h-4 w-4" />
                              Hồ sơ cá nhân
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild className="hover:bg-[hsl(var(--secondary)/0.5)] cursor-pointer px-4 py-2">
                            <Link to="/admin/dashboard" className="flex items-center text-[hsl(var(--foreground))] hover:text-[hsl(var(--primary))] transition-colors">
                              <LayoutDashboard className="mr-3 h-4 w-4" />
                              Dashboard
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild className="hover:bg-[hsl(var(--secondary)/0.5)] cursor-pointer px-4 py-2">
                            <Link to="/orders" className="flex items-center text-[hsl(var(--foreground))] hover:text-[hsl(var(--primary))] transition-colors">
                              <Package className="mr-3 h-4 w-4" />
                              Quản lý đơn hàng
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuSeparator className="bg-[hsl(var(--border))]" />
                        </>
                      )}

                      {/* User Menu */}
                      {!isAdmin && (
                        <>
                          <DropdownMenuItem asChild className="hover:bg-[hsl(var(--secondary)/0.5)] cursor-pointer px-4 py-2">
                            <Link to="/profile" className="flex items-center text-[hsl(var(--foreground))] hover:text-[hsl(var(--primary))] transition-colors">
                              <User className="mr-3 h-4 w-4" />
                              Hồ sơ cá nhân
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild className="hover:bg-[hsl(var(--secondary)/0.5)] cursor-pointer px-4 py-2">
                            <Link to="/orders" className="flex items-center text-[hsl(var(--foreground))] hover:text-[hsl(var(--primary))] transition-colors">
                              <Package className="mr-3 h-4 w-4" />
                              Đơn hàng của tôi
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuSeparator className="bg-[hsl(var(--border))]" />
                        </>
                      )}

                      <DropdownMenuItem
                        onClick={handleLogout}
                        className="text-red-600 hover:bg-red-50 cursor-pointer font-medium px-4 py-2 transition-colors"
                      >
                        <LogOut className="mr-3 h-4 w-4" />
                        Đăng xuất
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ) : (
                <div className="flex items-center space-x-3">
                  <Link
                    to="/login"
                    className="text-sm font-medium text-[hsl(var(--foreground))] hover:text-[hsl(var(--primary))] transition-colors"
                  >
                    Đăng nhập
                  </Link>
                  <Link
                    to="/register"
                    className="text-sm font-semibold px-4 py-2 btn-primary rounded-lg transition-all duration-200 hover:scale-105"
                  >
                    Đăng ký
                  </Link>
                </div>
              )}

              {/* Mobile Menu Button */}
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden h-10 w-10 hover:bg-[hsl(var(--secondary))] transition-all duration-200"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="fixed top-16 left-0 right-0 glass border-b border-[hsl(var(--border)/0.3)] animate-slide-in-down">
            <div className="px-4 py-6 space-y-2">
              {navigationItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 text-base font-medium rounded-lg transition-all duration-200 ${
                    isActivePath(item.to)
                      ? 'bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] shadow-md'
                      : 'text-[hsl(var(--foreground))] hover:bg-[hsl(var(--secondary)/0.5)]'
                  }`}
                >
                  <item.icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </Link>
              ))}
              
              {/* Mobile menu - Profile link */}
              {isLoggedIn && (
                <>
                  <div className="h-px bg-[hsl(var(--border))] my-2" />
                  <Link
                    to="/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 text-base font-medium rounded-lg text-[hsl(var(--foreground))] hover:bg-[hsl(var(--secondary)/0.5)] transition-all duration-200"
                  >
                    <User className="h-5 w-5" />
                    <span>Hồ sơ cá nhân</span>
                  </Link>
                  
                  {isAdmin && (
                    <Link
                      to="/admin/dashboard"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 text-base font-medium rounded-lg text-[hsl(var(--foreground))] hover:bg-[hsl(var(--secondary)/0.5)] transition-all duration-200"
                    >
                      <LayoutDashboard className="h-5 w-5" />
                      <span>Dashboard</span>
                    </Link>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Spacer for fixed header */}
      <div className="h-16" />
    </>
  )
}