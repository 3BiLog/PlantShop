import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../../../components/ui/card";
import { Order, Plant } from "../../types/dashboard.types"; // ĐÃ SỬA
import { getOrderId, getTotalPrice, getOrderItems } from "../../utils/orderHelpers"; // ĐÃ SỬA
interface DebugComponentProps {
  orders: Order[];
  products: Plant[];
}

export function DebugComponent({ orders, products }: DebugComponentProps) {
  return (
    <Card className="mt-4 bg-yellow-50 border-yellow-200">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-sm font-semibold">Debug Information</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4 text-xs">
          <div>
            <h3 className="font-semibold mb-2">📦 Orders Data ({orders.length})</h3>
            {orders.slice(0, 3).map((order, idx) => (
              <div key={idx} className="border border-gray-300 p-2 mb-2 rounded bg-white">
                <p><strong>Order ID:</strong> {getOrderId(order)}</p>
                <p><strong>Status:</strong> {order.status}</p>
                <p><strong>Items type:</strong> {typeof order.items}</p>
                <p><strong>Items raw:</strong> {JSON.stringify(order.items).substring(0, 150)}...</p>
                <p><strong>Items parsed:</strong> {JSON.stringify(getOrderItems(order))}</p>
                <p><strong>Total Price:</strong> {getTotalPrice(order)}</p>
              </div>
            ))}
            {orders.length === 0 && <p className="text-gray-500 italic">Không có đơn hàng</p>}
          </div>
          
          <div>
            <h3 className="font-semibold mb-2">🌿 Products Data ({products.length})</h3>
            {products.slice(0, 3).map((product, idx) => (
              <div key={idx} className="border border-gray-300 p-2 mb-2 rounded bg-white">
                <p><strong>Product ID:</strong> {product.id || product._id}</p>
                <p><strong>Name:</strong> {product.name}</p>
                <p><strong>Price:</strong> {product.price}</p>
                <p><strong>Stock:</strong> {product.stock}</p>
                <p><strong>Category ID:</strong> {product.category_id}</p>
              </div>
            ))}
            {products.length === 0 && <p className="text-gray-500 italic">Không có sản phẩm</p>}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}