import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const NavBar = () => {
  const [cartTotal, setCartTotal] = useState(0);
  const [isDropdownOpen, setIsDropdownOpen] = useState(null);
  
  const user = (() => {
    try { return JSON.parse(localStorage.getItem("user") || "null"); } catch { return null; }
  })();

  useEffect(() => {
    const updateCartTotal = () => {
      const cart = JSON.parse(localStorage.getItem("cart") || "[]");
      const total = cart.reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 0), 0);
      setCartTotal(total);
    };
    updateCartTotal();
    window.addEventListener('storage', updateCartTotal);
    return () => window.removeEventListener('storage', updateCartTotal);
  }, []);

  const doLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/";
  };

  const menuItems = [
    { label: "Cây trong nhà", href: "/?category=indoor" },
    { label: "Cây ngoài trời", href: "/?category=outdoor" },
    { label: "Chậu cây", href: "/?category=pots" },
    { label: "Phụ kiện", href: "/?category=accessories" },
    { label: "Hướng dẫn", href: "/guide" }
  ];

  return (
    <>
      {/* Top border line */}
      <div className="h-0.5 bg-green-800"></div>
      
      <nav className="bg-stone-50 border-b border-green-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-16 flex items-center justify-between">
            {/* Logo */}
            <Link to="/" className="flex items-center">
              <span className="text-2xl font-bold text-green-800 relative">
                mau
                <span className="absolute -right-1 -top-1 text-green-800">
                  🍃
                </span>
              </span>
            </Link>

            {/* Navigation Menu */}
            <div className="hidden md:flex items-center space-x-8">
              {menuItems.map((item, index) => (
                <div key={index} className="relative group">
                  <Link 
                    to={item.href}
                    className="flex items-center text-green-800 hover:text-green-600 transition-colors"
                    onMouseEnter={() => setIsDropdownOpen(index)}
                    onMouseLeave={() => setIsDropdownOpen(null)}
                  >
                    {item.label}
                    <svg className="w-3 h-3 ml-1" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </Link>
                  
                  {/* Dropdown */}
                  {isDropdownOpen === index && (
                    <div className="absolute top-full left-0 mt-1 w-48 bg-white rounded-md shadow-lg border border-green-100 z-50">
                      <div className="py-1">
                        <Link to={`${item.href}&sort=price-asc`} className="block px-4 py-2 text-sm text-gray-700 hover:bg-green-50">Giá thấp đến cao</Link>
                        <Link to={`${item.href}&sort=price-desc`} className="block px-4 py-2 text-sm text-gray-700 hover:bg-green-50">Giá cao đến thấp</Link>
                        <Link to={`${item.href}&sort=newest`} className="block px-4 py-2 text-sm text-gray-700 hover:bg-green-50">Mới nhất</Link>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Right side - Cart and Search */}
            <div className="flex items-center space-x-4">
              {/* Cart */}
              <Link to="/cart" className="flex items-center text-green-800 hover:text-green-600 transition-colors">
                <span className="text-sm font-medium mr-1">{cartTotal.toLocaleString()}₫</span>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m6-5v6a2 2 0 01-2 2H9a2 2 0 01-2-2v-6m8 0V9a2 2 0 00-2-2H9a2 2 0 00-2 2v4.01" />
                </svg>
              </Link>

              {/* Search */}
              <button className="text-green-800 hover:text-green-600 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>

              {/* Auth buttons */}
              <div className="hidden sm:flex items-center space-x-2">
                {!user ? (
                  <>
                    <Link to="/login" className="text-sm text-green-800 hover:text-green-600 transition-colors">Đăng nhập</Link>
                    <span className="text-green-300">|</span>
                    <Link to="/register" className="text-sm text-green-800 hover:text-green-600 transition-colors">Đăng ký</Link>
                  </>
                ) : (
                  <button onClick={doLogout} className="text-sm text-green-800 hover:text-green-600 transition-colors">Đăng xuất</button>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>
    </>
  );
};

export default NavBar;

