import React, { useState, useEffect } from "react";
import { Edit, Trash2, X } from "lucide-react";
import { Button } from "../../../../components/ui/button";
import { Card, CardContent } from "../../../../components/ui/card";
import { Badge } from "../../../../components/ui/badge";
import { Input } from "../../../../components/ui/input";
import { Label } from "../../../../components/ui/label";
import { Textarea } from "../../../../components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../../components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../../../../components/ui/dialog";
import { toast } from "../../../../components/ui/use-toast";
import { Plant } from "../../types/dashboard.types"; // ĐÃ SỬA
import { CATEGORIES } from "../../utils/constants"; // ĐÃ SỬA
interface ProductItemProps {
  plant: Plant;
  onUpdate: (id: string | number, data: any) => Promise<void>;
  onDelete: (id: string | number) => Promise<void>;
}

export function ProductItem({ plant, onUpdate, onDelete }: ProductItemProps) {
  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [loading, setLoading] = useState(false);
  const [editingLocal, setEditingLocal] = useState<any>({
    ...plant,
    newImages: [] as File[],
  });

  useEffect(() => {
    setEditingLocal({ ...plant, newImages: [] });
  }, [plant]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!editingLocal.name?.trim()) {
      toast({
        title: "Lỗi",
        description: "Tên sản phẩm không được để trống",
        variant: "destructive",
      });
      return;
    }

    if (!editingLocal.price || Number(editingLocal.price) <= 0) {
      toast({
        title: "Lỗi",
        description: "Giá phải lớn hơn 0",
        variant: "destructive",
      });
      return;
    }

    if (editingLocal.stock === undefined || editingLocal.stock === "" || Number(editingLocal.stock) < 0) {
      toast({
        title: "Lỗi",
        description: "Số lượng không hợp lệ",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);
      await onUpdate(plant._id || plant.id!, editingLocal);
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
      await onDelete(plant._id || plant.id!);
      setOpenDelete(false);
    } catch (err: any) {
      toast({
        title: "Lỗi",
        description: err?.message || "Xóa thất bại",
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
                  ? `http://localhost:5000${plant.images[0]}`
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
                  <p className="text-sm text-gray-600">
                    {CATEGORIES.find(c => c.id === plant.category_id)?.name || plant.category}
                  </p>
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

      {/* Edit Dialog */}
      <Dialog open={openEdit} onOpenChange={setOpenEdit}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Sửa sản phẩm</DialogTitle>
            <DialogDescription>Cập nhật thông tin sản phẩm</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleUpdate} className="space-y-4">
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
                min="0"
              />
            </div>

            <div>
              <Label>Số lượng *</Label>
              <Input
                type="number"
                value={editingLocal.stock ?? ""}
                onChange={(e) =>
                  setEditingLocal({
                    ...editingLocal,
                    stock: e.target.value === "" ? undefined : Number(e.target.value),
                  })
                }
                required
                min="0"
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
                <SelectContent className="z-[99999] bg-white/95 backdrop-blur-sm">
                  {CATEGORIES.map((c) => (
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
                value={editingLocal.description || ""}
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
                id="featured-edit"
              />
              <Label htmlFor="featured-edit">Nổi bật</Label>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpenEdit(false)}
                disabled={loading}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                className="bg-green-600 hover:bg-green-700"
                disabled={loading}
              >
                {loading ? "Đang cập nhật..." : "Cập nhật"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={openDelete} onOpenChange={setOpenDelete}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xác nhận xóa</DialogTitle>
            <DialogDescription>
              Bạn có chắc muốn xóa "{plant.name}"? Hành động này không thể hoàn tác.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setOpenDelete(false)}
              disabled={loading}
            >
              Hủy
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleDelete}
              disabled={loading}
            >
              {loading ? "Đang xóa..." : "Xóa"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}