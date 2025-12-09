// src/pages/admin/utils/index.ts
export * from "./constants";
export * from "./orderHelpers";
export * from "./productHelpers";

// Re-export các helper functions chính
export { 
  getOrderId, 
  getTotalPrice, 
  getOrderItems, 
  getUserName, 
  getCreatedDate, 
  getPaymentMethod, 
  getPaymentStatus, 
  getShippingAddress, 
  getPhone,
  calculateOrderStats 
} from "./orderHelpers";

export {
  validateProduct,
  prepareProductFormData,
  showProductError,
  normalizeProduct
} from "./productHelpers";