import React from "react";
import { X } from "lucide-react";
import { Button } from "../../../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../../../components/ui/card";
import { Input } from "../../../../components/ui/input";
import { Label } from "../../../../components/ui/label";
import { Textarea } from "../../../../components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../../components/ui/select";
import { CATEGORIES } from "../../utils/constants"; // ĐÃ SỬA
interface ProductFormProps {
  formData: any;
  onSubmit: (e: React.FormEvent) => Promise<void>;
  onChange: (data: any) => void;
  loading: boolean;
  title?: string;
  submitText?: string;
}

export function ProductForm({ 
  formData, 
  onSubmit, 
  onChange, 
  loading, 
  title = "Thêm sản phẩm mới",
  submitText = "Thêm sản phẩm"
}: ProductFormProps) {
  
  const handleChange = (key: string, value: any) => {
    onChange({ ...formData, [key]: value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    handleChange('images', [...formData.images, ...files]);
  };

  const removeImage = (index: number) => {
    const updatedImages = [...formData.images];
    updatedImages.splice(index, 1);
    handleChange('images', updatedImages);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <Label>Tên *</Label>
            <Input
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              required
              placeholder="Nhập tên sản phẩm"
            />
          </div>
          
          <div>
            <Label>Giá *</Label>
            <Input
              type="number"
              value={formData.price}
              onChange={(e) => handleChange('price', Number(e.target.value))}
              required
              min="0"
              placeholder="0"
            />
          </div>
          
          <div>
            <Label>Số lượng *</Label>
            <Input
              type="number"
              value={formData.stock || ""}
              onChange={(e) => handleChange('stock', Number(e.target.value))}
              required
              min="0"
              placeholder="0"
            />
          </div>

          <div>
            <Label>Danh mục *</Label>
            <Select
              value={formData.category_id !== undefined ? String(formData.category_id) : ""}
              onValueChange={(v) => handleChange('category_id', v === "" ? undefined : Number(v))}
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
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              rows={3}
              placeholder="Mô tả sản phẩm..."
            />
          </div>

          <div>
            <Label>Ảnh (chọn nhiều) *</Label>
            <Input
              type="file"
              multiple
              accept="image/*"
              onChange={handleFileChange}
              required={formData.images.length === 0}
            />
            <div className="mt-2 flex gap-2 flex-wrap">
              {formData.images.slice(0, 6).map((file: File, i: number) => (
                <div
                  key={i}
                  className="w-16 h-16 overflow-hidden rounded relative border"
                >
                  <img
                    src={URL.createObjectURL(file)}
                    alt={file.name}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    className="absolute top-0 right-0 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
            {formData.images.length > 0 && (
              <p className="text-xs text-gray-500 mt-1">
                Đã chọn {formData.images.length} ảnh
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="featured"
              checked={formData.featured}
              onChange={(e) => handleChange('featured', e.target.checked)}
              className="rounded border-gray-300"
            />
            <Label htmlFor="featured" className="cursor-pointer">Nổi bật</Label>
          </div>
          
          <Button
            type="submit"
            className="w-full bg-green-600 hover:bg-green-700"
            disabled={loading}
          >
            {loading ? "Đang xử lý..." : submitText}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}