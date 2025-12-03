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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";
import { toast } from "../../components/ui/use-toast";
import {
  Leaf,
  Edit,
  Trash2,
  DollarSign,
  Package,
  Users,
  X,
} from "lucide-react";
import { Navigate } from "react-router-dom";
import { useAuthStore } from "../../lib/store";
import { apiGet, apiPost, apiPut, apiDelete } from "../../lib/utils";

import Header from "../Header";

interface Plant {
  _id?: string;
  id?: string | number;
  name: string;
  price: number;
  category: string;
  image?: string;
  images?: string[];
  description?: string;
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
  const categories = [
    { id: 1, name: "Cây nội thất" },
    { id: 2, name: "Cây phong thủy" },
    { id: 3, name: "Cây để bàn" },
    { id: 4, name: "Cây bonsai" },
    { id: 5, name: "Cây thủy sinh" },
    { id: 6, name: "Cây ngoài trời" },
    { id: 7, name: "Cây văn phòng" },
    { id: 8, name: "Cây lọc không khí" },
  ];

  const [loading, setLoading] = useState(true);

  const [newPlant, setNewPlant] = useState<any>({
    name: "",
    price: "",
    category_id: undefined,
    description: "",
    careInstructions: "",
    images: [] as File[],
    featured: false,
  });

  if (!user || user.role !== "admin") {
    return <Navigate to="/login" replace />;
  }

  useEffect(() => {
    const fetchAll = async () => {
      try {
        setLoading(true);
        const [prods, ords] = await Promise.all([
          apiGet<Plant[]>("/api/products"),
          apiGet<Order[]>("/api/orders"),
        ]);
        const normalized = (prods || []).map((p: any) => ({
          ...p,
          images: p.images || (p.image ? [p.image] : []),
        }));
        setProducts(normalized);
        setOrders(ords || []);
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

  const resetNewPlant = () =>
    setNewPlant({
      name: "",
      price: "",
      category_id: undefined,
      description: "",
      careInstructions: "",
      images: [] as File[],
      featured: false,
    });

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = (newPlant.name || "").trim();
    const price = Number(newPlant.price || 0);
    const category = newPlant.category;

    if (
      !name ||
      !price ||
      !newPlant.category_id ||
      !newPlant.images ||
      newPlant.images.length === 0
    ) {
      toast({
        title: "Lỗi",
        description: "Điền đầy đủ các trường bắt buộc!",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("name", name);
      formData.append("price", String(price));
      formData.append("category_id", String(newPlant.category_id)); // gửi đúng id
      formData.append("description", newPlant.description || "");
      formData.append("careInstructions", newPlant.careInstructions || "");
      formData.append("stock", String(newPlant.stock || 0));

      formData.append("featured", newPlant.featured ? "true" : "false");
      (newPlant.images as File[]).forEach((f: File) =>
        formData.append("images", f)
      );

      const created = await apiPost<any>("/api/products", formData);

      const createdNormalized: Plant = {
        ...created,
        images: created.images || (created.image ? [created.image] : []),
      };

      setProducts((prev) => [...prev, createdNormalized]);

      toast({
        title: "Thành công!",
        description: `"${created.name}" đã được thêm vào kho!`,
      });
      resetNewPlant();
    } catch (err: any) {
      toast({
        title: "Lỗi",
        description: err?.message || "Thêm sản phẩm thất bại",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const ProductItem = ({ plant }: { plant: Plant }) => {
    const [openEdit, setOpenEdit] = useState(false);
    const [openDelete, setOpenDelete] = useState(false);
    const [editingLocal, setEditingLocal] = useState<any>({
      ...plant,
      newImages: [] as File[],
    });

    useEffect(() => {
      setEditingLocal({ ...plant, newImages: [] });
    }, [plant]);

    const handleUpdate = async (e: React.FormEvent) => {
      e.preventDefault();
      try {
        setLoading(true);

        if (editingLocal.newImages && editingLocal.newImages.length > 0) {
          const formData = new FormData();
          formData.append("name", editingLocal.name);
          formData.append("price", String(editingLocal.price));
          formData.append("category", editingLocal.category);
          formData.append("description", editingLocal.description || "");
          formData.append(
            "careInstructions",
            editingLocal.careInstructions || ""
          );
          formData.append("featured", editingLocal.featured ? "true" : "false");
          editingLocal.newImages.forEach((f: File) =>
            formData.append("images", f)
          );

          const updated = await apiPut<any>(
            `/api/products/${plant._id || plant.id}`,
            formData
          );
          const updatedNormalized: Plant = {
            ...updated,
            images: updated.images || (updated.image ? [updated.image] : []),
          };
          setProducts((prev) =>
            prev.map((p) =>
              (p._id || p.id) === (plant._id || plant.id)
                ? updatedNormalized
                : p
            )
          );
          toast({ title: "Cập nhật thành công!", description: updated.name });
        } else {
          const payload = {
            name: editingLocal.name,
            price: Number(editingLocal.price),
            category_id: editingLocal.category_id,
            description: editingLocal.description,
            careInstructions: editingLocal.careInstructions,
            featured: !!editingLocal.featured, // gửi luôn boolean
            stock: Number(editingLocal.stock || 0),
          };

          const updated = await apiPut<any>(
            `/api/products/${plant._id || plant.id}`,
            payload
          );
          const updatedNormalized: Plant = {
            ...updated,
            images: updated.images || (updated.image ? [updated.image] : []),
          };
          setProducts((prev) =>
            prev.map((p) =>
              (p._id || p.id) === (plant._id || plant.id)
                ? updatedNormalized
                : p
            )
          );
          toast({ title: "Cập nhật thành công!", description: updated.name });
        }

        setOpenEdit(false);
      } catch (err: any) {
        toast({
          title: "Lỗi",
          description: err?.message || "Cập nhật thất bại",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    const handleDelete = async () => {
      try {
        setLoading(true);
        await apiDelete(`/api/products/${plant._id || plant.id}`);
        setProducts((prev) =>
          prev.filter((p) => (p._id || p.id) !== (plant._id || plant.id))
        );
        toast({
          title: "Đã xoá!",
          description: `${plant.name} đã bị xoá vĩnh viễn`,
        });
        setOpenDelete(false);
      } catch (err: any) {
        toast({
          title: "Lỗi",
          description: err?.message || "Xoá thất bại",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    return (
      <>
        <Card>
          <CardContent className="p-6">
            <div className="flex gap-4">
              <img
                src={
                  plant.images?.[0]
                    ? `http://localhost:5000${plant.images[0]}` // chỉ nối host
                    : plant.image
                    ? `http://localhost:5000${plant.image}`
                    : "/placeholder.jpg"
                }
                alt={plant.name}
                className="w-24 h-24 object-cover rounded-lg"
              />

              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-lg">{plant.name}</h3>
                    {plant.stock !== undefined && plant.stock !== null && (
                      <p className="text-sm text-gray-600 mt-1">
                        Số lượng: {plant.stock}
                      </p>
                    )}

                    <p className="text-sm text-gray-600">{plant.category}</p>
                    <p className="text-green-600 font-bold mt-2">
                      {plant.price.toLocaleString()}đ
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {Boolean(plant.featured) && (
                      <Badge variant="default" className="bg-yellow-500">
                        Nổi bật
                      </Badge>
                    )}
                  </div>
                </div>
                {plant.description && (
                  <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                    {plant.description}
                  </p>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setOpenEdit(true)}
                >
                  <Edit className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setOpenDelete(true)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Dialog Sửa */}
        <Dialog open={openEdit} onOpenChange={setOpenEdit}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-6 bg-white rounded-2xl shadow-xl">
            <DialogHeader>
              <DialogTitle>Sửa sản phẩm</DialogTitle>
              <DialogDescription>Cập nhật thông tin sản phẩm</DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div>
                <Label>Tên *</Label>
                <Input
                  value={editingLocal.name}
                  onChange={(e) =>
                    setEditingLocal({ ...editingLocal, name: e.target.value })
                  }
                  required
                />
              </div>

              <div>
                <Label>Giá *</Label>
                <Input
                  type="number"
                  value={editingLocal.price}
                  onChange={(e) =>
                    setEditingLocal({ ...editingLocal, price: e.target.value })
                  }
                  required
                />
              </div>

              <div>
                <Label>Số lượng *</Label>
                <Input
                  type="number"
                  value={editingLocal.stock ?? ""} // nếu undefined/null thì để rỗng
                  onChange={(e) =>
                    setEditingLocal({
                      ...editingLocal,
                      stock:
                        e.target.value === ""
                          ? undefined
                          : Number(e.target.value),
                    })
                  }
                />
              </div>

              <div>
                <Label>Danh mục *</Label>
                <Select
                  value={
                    editingLocal.category_id !== undefined
                      ? String(editingLocal.category_id)
                      : ""
                  }
                  onValueChange={(v) =>
                    setEditingLocal({
                      ...editingLocal,
                      category_id: v === "" ? undefined : Number(v),
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn danh mục" />
                  </SelectTrigger>
                  <SelectContent
                    sideOffset={5} // để dropdown không dính trigger
                    className="z-[99999] bg-white/95 backdrop-blur-sm border border-gray-200 rounded-lg shadow-lg"
                  >
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={String(c.id)}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Mô tả</Label>
                <Textarea
                  value={editingLocal.description}
                  onChange={(e) =>
                    setEditingLocal({
                      ...editingLocal,
                      description: e.target.value,
                    })
                  }
                  rows={3}
                />
              </div>

              <div>
                <Label>Ảnh mới (nếu muốn thay)</Label>
                <Input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) =>
                    setEditingLocal({
                      ...editingLocal,
                      newImages: [
                        ...editingLocal.newImages,
                        ...Array.from(e.target.files || []),
                      ],
                    })
                  }
                />
                <div className="mt-2 flex gap-2 flex-wrap">
                  {(editingLocal.newImages || []).map((f: File, i: number) => (
                    <div
                      key={i}
                      className="w-16 h-16 overflow-hidden rounded relative"
                    >
                      <img
                        src={URL.createObjectURL(f)}
                        alt={f.name}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const updated = [...editingLocal.newImages];
                          updated.splice(i, 1);
                          setEditingLocal({
                            ...editingLocal,
                            newImages: updated,
                          });
                        }}
                        className="absolute top-0 right-0 bg-red-500 text-white rounded-full p-1"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editingLocal.featured}
                  onChange={(e) =>
                    setEditingLocal({
                      ...editingLocal,
                      featured: e.target.checked,
                    })
                  }
                />
                <Label>Nổi bật</Label>
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpenEdit(false)}
              >
                Huỷ
              </Button>
              <Button
                onClick={(e) => handleUpdate(e)}
                className="bg-green-600 hover:bg-green-700"
              >
                Cập nhật
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Dialog Xoá */}
        <Dialog open={openDelete} onOpenChange={setOpenDelete}>
          <DialogContent className="bg-white/95 backdrop-blur-sm border border-gray-200 rounded-lg shadow-lg">
            <DialogHeader>
              <DialogTitle>Xác nhận xoá</DialogTitle>
              <DialogDescription>
                Bạn có chắc muốn xoá "{plant.name}"? Hành động này không thể
                hoàn tác.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpenDelete(false)}>
                Huỷ
              </Button>
              <Button variant="destructive" onClick={handleDelete}>
                Xoá
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </>
    );
  };

  const totalRevenue = orders.reduce((sum, o) => sum + o.totalPrice, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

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

        {/* Tabs */}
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
                  <div className="space-y-4">
                    <div>
                      <Label>Tên *</Label>
                      <Input
                        value={newPlant.name}
                        onChange={(e) =>
                          setNewPlant({ ...newPlant, name: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <Label>Giá *</Label>
                      <Input
                        type="number"
                        value={newPlant.price}
                        onChange={(e) =>
                          setNewPlant({
                            ...newPlant,
                            price: Number(e.target.value),
                          })
                        }
                      />
                    </div>
                    <div>
                      <Label>Số lượng *</Label>
                      <Input
                        type="number"
                        value={newPlant.stock || ""}
                        onChange={(e) =>
                          setNewPlant({
                            ...newPlant,
                            stock: Number(e.target.value),
                          })
                        }
                      />
                    </div>

                    <div>
                      <Label>Danh mục *</Label>
                      <Select
                        value={
                          newPlant.category_id !== undefined
                            ? String(newPlant.category_id)
                            : ""
                        }
                        onValueChange={(v) =>
                          setNewPlant({
                            ...newPlant,
                            category_id: v === "" ? undefined : Number(v),
                          })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Chọn danh mục" />
                        </SelectTrigger>
                        <SelectContent
                          position="popper"
                          sideOffset={5}
                          className="z-[99999] bg-white/95 backdrop-blur-sm border border-gray-200 rounded-lg shadow-lg"
                        >
                          {categories.map((c) => (
                            <SelectItem key={c.id} value={String(c.id)}>
                              {c.name}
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
                      <Label>Ảnh (chọn nhiều) *</Label>
                      <Input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={(e) =>
                          setNewPlant({
                            ...newPlant,
                            images: [
                              ...newPlant.images,
                              ...Array.from(e.target.files || []),
                            ],
                          })
                        }
                      />
                      <div className="mt-2 flex gap-2 flex-wrap">
                        {(newPlant.images || [])
                          .slice(0, 6)
                          .map((f: File, i: number) => (
                            <div
                              key={i}
                              className="w-16 h-16 overflow-hidden rounded relative"
                            >
                              <img
                                src={URL.createObjectURL(f)}
                                alt={f.name}
                                className="w-full h-full object-cover"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = [...newPlant.images];
                                  updated.splice(i, 1);
                                  setNewPlant({ ...newPlant, images: updated });
                                }}
                                className="absolute top-0 right-0 bg-red-500 text-white rounded-full p-1"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ))}
                      </div>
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
                      onClick={(e) => handleAddProduct(e)}
                      className="w-full bg-green-600 hover:bg-green-700"
                      disabled={loading}
                    >
                      {loading ? "Đang thêm..." : "Thêm sản phẩm"}
                    </Button>
                  </div>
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
                    <ProductItem
                      key={(plant._id || plant.id) as any}
                      plant={plant}
                    />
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
