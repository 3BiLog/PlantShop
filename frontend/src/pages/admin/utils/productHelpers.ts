// src/pages/admin/utils/productHelpers.ts
import { toast } from "../../../components/ui/use-toast";

export const validateProduct = (product: any): string[] => {
  const errors: string[] = [];
  
  if (!product.name?.trim()) {
    errors.push("Tên sản phẩm không được để trống");
  }
  
  if (!product.price || Number(product.price) <= 0) {
    errors.push("Giá phải lớn hơn 0");
  }
  
  if (product.stock === undefined || product.stock === "" || Number(product.stock) < 0) {
    errors.push("Số lượng không hợp lệ");
  }
  
  if (!product.category_id && product.category_id !== 0) {
    errors.push("Vui lòng chọn danh mục");
  }
  
  return errors;
};

export const prepareProductFormData = (product: any): FormData => {
  const formData = new FormData();
  
  formData.append("name", product.name);
  formData.append("price", String(product.price));
  formData.append("category_id", String(product.category_id));
  formData.append("description", product.description || "");
  formData.append("careInstructions", product.careInstructions || "");
  formData.append("stock", String(product.stock || 0));
  formData.append("featured", product.featured ? "true" : "false");
  
  if (product.images && product.images.length > 0) {
    product.images.forEach((file: File) => {
      formData.append("images", file);
    });
  }
  
  return formData;
};

export const showProductError = (errors: string[]) => {
  if (errors.length > 0) {
    toast({
      title: "Lỗi",
      description: errors.join(", "),
      variant: "destructive",
    });
    return true;
  }
  return false;
};

export const normalizeProduct = (product: any) => ({
  ...product,
  images: product.images || (product.image ? [product.image] : []),
});