import React from "react";
import Container from "./Container";

const Footer = () => {
  return (
    <footer className="mt-12 border-t bg-gray-50">
      <Container>
        <div className="py-6 text-sm text-gray-600 flex flex-col sm:flex-row items-center justify-between">
          <p>© {new Date().getFullYear()} PlantShop. All rights reserved.</p>
          <div className="flex gap-4 mt-3 sm:mt-0">
            <a href="#" className="hover:text-green-700">Giới thiệu</a>
            <a href="#" className="hover:text-green-700">Liên hệ</a>
            <a href="#" className="hover:text-green-700">Chính sách</a>
          </div>
        </div>
      </Container>
    </footer>
  );
};

export default Footer;

