// src/pages/Header.tsx
import {
  Leaf,
  Home,
  ShoppingBag,
  Package,
  ShoppingCart,
  User,
  LogOut,
  Settings,
  Mail,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../lib/store";
import { Button } from "../components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "../components/ui/avatar";

export default function Header() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isLoggedIn = !!user;
  const isAdmin = user?.role === "admin";
  const displayName = user?.name || user?.email?.split("@")[0] || "Guest";
  const firstLetter = displayName.charAt(0).toUpperCase();

  return (
    <nav className="bg-white shadow-sm border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3">
            <Leaf className="h-8 w-8 text-green-600" />
            <span className="text-2xl font-bold text-gray-900">PlantShop</span>
          </Link>

          {/* Menu chính */}
          <div className="hidden md:flex items-center space-x-8">
            <Link
              to="/"
              className="flex items-center gap-2 text-gray-700 hover:text-green-600 transition"
            >
              <Home className="h-5 w-5" /> Home
            </Link>
            <Link
              to="/shop"
              className="flex items-center gap-2 text-gray-700 hover:text-green-600 transition"
            >
              <ShoppingBag className="h-5 w-5" /> Shop
            </Link>
            {isLoggedIn && (
              <Link
                to="/orders"
                className="flex items-center gap-2 text-gray-700 hover:text-green-600 transition"
              >
                <Package className="h-5 w-5" /> Orders
              </Link>
            )}
            <Link
              to="/cart"
              className="flex items-center gap-2 text-gray-700 hover:text-green-600 transition"
            >
              <ShoppingCart className="h-5 w-5" /> Cart
            </Link>
            <Link
              to="/contact"
              className="flex items-center gap-2 text-gray-700 hover:text-green-600 transition"
            >
              <Mail className="h-5 w-5" /> Contact
            </Link>
          </div>

          {/* Bên phải – Avatar dropdown / Login/Register */}
          {isLoggedIn ? (
            <div className="flex items-center space-x-6">
              <span className="text-gray-700 hidden lg:block">
                Xin chào,{" "}
                <strong className="text-green-600">
                  {isAdmin ? "Quản trị viên" : displayName}
                </strong>
              </span>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="relative h-10 w-10 rounded-full p-0"
                  >
                    <Avatar className="h-10 w-10 ring-2 ring-offset-2 ring-green-500">
                      <AvatarFallback
                        className={`font-bold text-white ${
                          isAdmin ? "bg-red-600" : "bg-green-600"
                        }`}
                      >
                        {isAdmin ? "A" : firstLetter}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent className="w-60" align="end" forceMount>
                  <DropdownMenuLabel className="font-medium">
                    <div className="flex flex-col space-y-1">
                      <p className="text-base font-semibold">
                        {isAdmin ? "Quản trị viên" : displayName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />

                  {/* Menu cho Admin */}
                  {isAdmin && (
                    <>
                      <DropdownMenuItem asChild>
                        <Link
                          to="/admin/dashboard"
                          className="flex items-center"
                        >
                          <Settings className="mr-2 h-4 w-4" />
                          Quản lý Dashboard
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link to="/orders" className="flex items-center">
                          <Package className="mr-2 h-4 w-4" />
                          Xem đơn hàng
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                    </>
                  )}

                  {/* Menu chung User */}
                  {!isAdmin && (
                    <>
                      <DropdownMenuItem asChild>
                        <Link to="/profile">
                          <User className="mr-2 h-4 w-4" /> Hồ sơ
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link to="/orders">
                          <Package className="mr-2 h-4 w-4" /> Đơn hàng
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                    </>
                  )}

                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="text-red-600 focus:text-red-600 focus:bg-red-50 cursor-pointer font-medium"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Đăng xuất
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            <div className="flex items-center space-x-4">
              <Link
                to="/login"
                className="text-gray-700 hover:text-green-600 font-medium"
              >
                Đăng nhập
              </Link>
              <Link
                to="/register"
                className="text-green-600 hover:text-green-700 font-medium"
              >
                Đăng ký
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
