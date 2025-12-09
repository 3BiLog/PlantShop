// src/pages/admin/hooks/useDashboardData.ts
import { useState, useEffect } from "react";
import { toast } from "../../../components/ui/use-toast";
import { apiGet } from "../../../lib/utils";
import { Plant, Order } from "../types/dashboard.types";

export function useDashboardData() {
  const [products, setProducts] = useState<Plant[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        setLoading(true);
        const [prods, ordsData] = await Promise.all([
          apiGet<Plant[]>("/api/products"),
          apiGet<any>("/api/orders"),
        ]);
        
        const normalized = (prods || []).map((p: any) => ({
          ...p,
          images: p.images || (p.image ? [p.image] : []),
        }));
        
        const ordersArray = ordsData?.orders || ordsData || [];
        
        setProducts(normalized);
        setOrders(ordersArray);
      } catch (err: any) {
        toast({
          title: "Lỗi",
          description: err?.message || "Không thể tải dữ liệu",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  return { products, orders, loading, setProducts, setOrders };
}