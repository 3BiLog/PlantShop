// src/pages/admin/Dashboard.tsx
import { useState, useEffect } from "react";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../components/ui/tabs";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Textarea } from "../../components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import { toast } from "../../components/ui/use-toast";
import { Leaf, Edit, Trash2, DollarSign, Package, Users } from "lucide-react";
import { Navigate } from "react-router-dom";
import { useAuthStore } from "../../lib/store";
import { apiGet, apiPost, apiPut, apiDelete } from "../../lib/utils";

// DÙNG HEADER CHUNG – ĐÃ XÓA HẾT PHẦN NAV CŨ
import Header from "../Header";

interface Plant {
  _id?: string;
  id?: string;
  name: string;
  price: number;
  category: string;
  image: string;
  description: string;
  careInstructions?: string;
  featured?: boolean;
  stock?: number;
}

interface Order {
  _id: string;
  totalPrice: number;
  status: string;
  user: { name: string };
  createdAt: string;
}

export default function Dashboard() {
  const { user } = useAuthStore();
  const [products, setProducts] = useState<Plant[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const [newPlant, setNewPlant] = useState({
    name: "",
    price: "",
    category: "",
    description: "",
    careInstructions: "",
    image: "",
    featured: false,
  });
  const [imagePreview, setImagePreview] = useState<string>("");

  // Helper function để chuyển file thành base64
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Kiểm tra loại file
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Lỗi",
        description: "Vui lòng chọn file ảnh hợp lệ!",
        variant: "destructive",
      });
      return;
    }

    // Kiểm tra kích thước file (tối đa 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Lỗi",
        description: "Kích thước ảnh không được vượt quá 5MB!",
        variant: "destructive",
      });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setNewPlant({ ...newPlant, image: base64String });
      setImagePreview(base64String);
    };
    reader.onerror = () => {
      toast({
        title: "Lỗi",
        description: "Không thể đọc file ảnh!",
        variant: "destructive",
      });
    };
    reader.readAsDataURL(file);
  };

  // Bảo vệ route admin
  if (!user || user.role !== "admin") {
    return <Navigate to="/login" replace />;
  }

  useEffect(() => {
    const fetchAll = async () => {
      try {
        setLoading(true);
        const [prods, ords, cats] = await Promise.all([
          apiGet<Plant[]>("/api/products"),
          apiGet<Order[]>("/api/orders"),
          apiGet<string[]>("/api/products/categories"),
        ]);
        setProducts(prods);
        setOrders(ords);
        setCategories(cats.filter(Boolean));
      } catch (err: any) {
        toast({
          title: "Lỗi",
          description: err.message || "Không thể tải dữ liệu",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      name: newPlant.name.trim(),
      price: Number(newPlant.price),
      category: newPlant.category,
      description: newPlant.description.trim(),
      careInstructions: newPlant.careInstructions.trim(),
      image: newPlant.image.trim(),
      featured: newPlant.featured,
      stock: 10,
    };

    if (!data.name || !data.price || !data.category || !data.image) {
      toast({
        title: "Lỗi",
        description: "Điền đầy đủ các trường bắt buộc!",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);
      const created = await apiPost<Plant>("/api/products", data);
      setProducts((prev) => [...prev, created]);
      toast({
        title: "Thành công!",
        description: `"${created.name}" đã được thêm vào kho!`,
      });
      setNewPlant({
        name: "",
        price: "",
        category: "",
        description: "",
        careInstructions: "",
        image: "",
        featured: false,
      });
      setImagePreview("");
    } catch (err: any) {
      toast({
        title: "Lỗi",
        description: err.message || "Thêm sản phẩm thất bại",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const ProductItem = ({ plant }: { plant: Plant }) => {
    const [openEdit, setOpenEdit] = useState(false);
    const [openDelete, setOpenDelete] = useState(false);
    const [editing, setEditing] = useState(plant);
    const [editImagePreview, setEditImagePreview] = useState<string>("");

    // Helper function để chuyển file thành base64 cho form sửa
    const handleEditImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      // Kiểm tra loại file
      if (!file.type.startsWith("image/")) {
        toast({
          title: "Lỗi",
          description: "Vui lòng chọn file ảnh hợp lệ!",
          variant: "destructive",
        });
        return;
      }

      // Kiểm tra kích thước file (tối đa 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "Lỗi",
          description: "Kích thước ảnh không được vượt quá 5MB!",
          variant: "destructive",
        });
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setEditing({ ...editing, image: base64String });
        setEditImagePreview(base64String);
      };
      reader.onerror = () => {
        toast({
          title: "Lỗi",
          description: "Không thể đọc file ảnh!",
          variant: "destructive",
        });
      };
      reader.readAsDataURL(file);
    };

    const handleUpdate = async (e: React.FormEvent) => {
      e.preventDefault();
      try {
        const updated = await apiPut<Plant>(
          `/api/products/${plant._id || plant.id}`,
          editing
        );
        setProducts((prev) =>
          prev.map((p) =>
            (p._id || p.id) === (plant._id || plant.id) ? updated : p
          )
        );
        toast({ title: "Cập nhật thành công!", description: updated.name });
        setOpenEdit(false);
        setEditImagePreview("");
      } catch {
        toast({
          title: "Lỗi",
          description: "Cập nhật thất bại",
          variant: "destructive",
        });
      }
    };

    const handleDelete = async () => {
      try {
        await apiDelete(`/api/products/${plant._id || plant.id}`);
        setProducts((prev) =>
          prev.filter((p) => (p._id || p.id) !== (plant._id || plant.id))
        );
        toast({
          title: "Đã xoá!",
          description: `${plant.name} đã bị xoá vĩnh viễn`,
        });
        setOpenDelete(false);
      } catch {
        toast({
          title: "Lỗi",
          description: "Xoá thất bại",
          variant: "destructive",
        });
      }
    };

    return (
      <>
        <Card>
          <CardContent className="p-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img
                src={plant.image}
                alt={plant.name}
                className="w-20 h-20 object-cover rounded-lg"
              />
              <div>
                <h3 className="font-semibold text-lg">{plant.name}</h3>
                <p className="text-sm text-gray-600">
                  {plant.category} • {plant.price.toLocaleString()}đ
                </p>
                {plant.featured && (
                  <Badge className="mt-1 bg-emerald-100 text-emerald-800">
                    Nổi bật
                  </Badge>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setEditing(plant);
                  setEditImagePreview("");
                  setOpenEdit(true);
                }}
              >
                <Edit className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="text-red-600 hover:text-red-700"
                onClick={() => setOpenDelete(true)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Modal Sửa */}
        {openEdit && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-2xl">
              <CardHeader>
                <CardTitle>Chỉnh sửa sản phẩm</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleUpdate} className="space-y-4">
                  <Input
                    placeholder="Tên sản phẩm"
                    value={editing.name}
                    onChange={(e) =>
                      setEditing({ ...editing, name: e.target.value })
                    }
                  />
                  <Input
                    type="number"
                    placeholder="Giá"
                    value={editing.price}
                    onChange={(e) =>
                      setEditing({ ...editing, price: Number(e.target.value) })
                    }
                  />
                  <Input
                    placeholder="Danh mục"
                    value={editing.category}
                    onChange={(e) =>
                      setEditing({ ...editing, category: e.target.value })
                    }
                  />
                  <Textarea
                    placeholder="Mô tả"
                    value={editing.description}
                    onChange={(e) =>
                      setEditing({ ...editing, description: e.target.value })
                    }
                  />
                  <div>
                    <Label>Ảnh sản phẩm</Label>
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={handleEditImageUpload}
                      className="cursor-pointer"
                    />
                    {editImagePreview && (
                      <div className="mt-3">
                        <img
                          src={editImagePreview}
                          alt="Preview"
                          className="w-full h-48 object-cover rounded-lg border-2 border-gray-200"
                        />
                      </div>
                    )}
                    {editing.image && !editImagePreview && (
                      <div className="mt-3">
                        <img
                          src={editing.image}
                          alt="Current"
                          className="w-full h-48 object-cover rounded-lg border-2 border-gray-200"
                        />
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={editing.featured}
                      onChange={(e) =>
                        setEditing({ ...editing, featured: e.target.checked })
                      }
                    />
                    <label>Nổi bật</label>
                  </div>
                  <div className="flex justify-end gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setOpenEdit(false);
                        setEditImagePreview("");
                      }}
                    >
                      Huỷ
                    </Button>
                    <Button
                      type="submit"
                      className="bg-green-600 hover:bg-green-700"
                    >
                      Lưu thay đổi
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Modal Xoá */}
        {openDelete && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-96">
              <CardHeader>
                <CardTitle className="text-red-600">Xoá sản phẩm?</CardTitle>
              </CardHeader>
              <CardContent>
                <p>
                  Bạn có chắc chắn muốn xoá <strong>{plant.name}</strong>?
                </p>
                <p className="text-sm text-gray-500 mt-2">
                  Hành động này không thể hoàn tác.
                </p>
                <div className="flex justify-end gap-3 mt-6">
                  <Button
                    variant="outline"
                    onClick={() => setOpenDelete(false)}
                  >
                    Huỷ
                  </Button>
                  <Button
                    className="bg-red-600 hover:bg-red-700"
                    onClick={handleDelete}
                  >
                    Xoá vĩnh viễn
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </>
    );
  };

  const totalRevenue = orders.reduce((sum, o) => sum + o.totalPrice, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* DÙNG HEADER CHUNG – ĐÃ XÓA HẾT PHẦN NAV CŨ */}
      <Header />

      {/* Nội dung Dashboard */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Admin Dashboard
          </h1>
          <p className="text-gray-600">Quản lý cửa hàng cây cảnh của bạn</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Doanh thu</CardTitle>
              <DollarSign className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {totalRevenue.toLocaleString()}đ
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Đơn hàng</CardTitle>
              <Package className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{orders.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Sản phẩm</CardTitle>
              <Leaf className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{products.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Khách hàng</CardTitle>
              <Users className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">156</div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs Sản phẩm & Đơn hàng */}
        <Tabs defaultValue="products" className="space-y-6">
          <TabsList>
            <TabsTrigger value="products">Sản phẩm</TabsTrigger>
            <TabsTrigger value="orders">Đơn hàng</TabsTrigger>
          </TabsList>

          <TabsContent value="products" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Form thêm sản phẩm */}
              <Card>
                <CardHeader>
                  <CardTitle>Thêm sản phẩm mới</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleAddProduct} className="space-y-4">
                    <div>
                      <Label>Tên *</Label>
                      <Input
                        value={newPlant.name}
                        onChange={(e) =>
                          setNewPlant({ ...newPlant, name: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div>
                      <Label>Giá *</Label>
                      <Input
                        type="number"
                        value={newPlant.price}
                        onChange={(e) =>
                          setNewPlant({ ...newPlant, price: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div>
                      <Label>Danh mục *</Label>
                      <Select
                        value={newPlant.category}
                        onValueChange={(v) =>
                          setNewPlant({ ...newPlant, category: v })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Chọn danh mục" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((c) => (
                            <SelectItem key={c} value={c}>
                              {c}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Mô tả</Label>
                      <Textarea
                        value={newPlant.description}
                        onChange={(e) =>
                          setNewPlant({
                            ...newPlant,
                            description: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div>
                      <Label>Ảnh sản phẩm</Label>
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="cursor-pointer"
                      />
                      {imagePreview && (
                        <div className="mt-3">
                          <img
                            src={imagePreview}
                            alt="Preview"
                            className="w-full h-48 object-cover rounded-lg border-2 border-gray-200"
                          />
                        </div>
                      )}
                      {newPlant.image && !imagePreview && (
                        <div className="mt-3">
                          <img
                            src={newPlant.image}
                            alt="Current"
                            className="w-full h-48 object-cover rounded-lg border-2 border-gray-200"
                          />
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={newPlant.featured}
                        onChange={(e) =>
                          setNewPlant({
                            ...newPlant,
                            featured: e.target.checked,
                          })
                        }
                      />
                      <Label>Nổi bật</Label>
                    </div>
                    <Button
                      type="submit"
                      className="w-full bg-green-600 hover:bg-green-700"
                      disabled={loading}
                    >
                      {loading ? "Đang thêm..." : "Thêm sản phẩm"}
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Danh sách sản phẩm */}
              <div className="lg:col-span-2 space-y-4">
                {loading ? (
                  <p className="text-center py-8">Đang tải sản phẩm...</p>
                ) : products.length === 0 ? (
                  <p className="text-center py-8">Chưa có sản phẩm nào</p>
                ) : (
                  products.map((plant) => (
                    <ProductItem key={plant._id || plant.id} plant={plant} />
                  ))
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="orders">
            <div className="space-y-4">
              {orders.length === 0 ? (
                <p className="text-center py-8 text-gray-500">
                  Chưa có đơn hàng nào
                </p>
              ) : (
                orders.map((order) => (
                  <Card key={order._id}>
                    <CardContent className="p-6">
                      <div className="flex justify-between items-center">
                        <div>
                          <h3 className="font-semibold">
                            Order #{order._id.slice(-6)}
                          </h3>
                          <p className="text-sm text-gray-600">
                            {order.user?.name || "Khách vãng lai"}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-lg">
                            {order.totalPrice.toLocaleString()}đ
                          </p>
                          <Badge
                            variant={
                              order.status === "delivered"
                                ? "default"
                                : "secondary"
                            }
                          >
                            {order.status}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
