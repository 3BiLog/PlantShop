const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: String,
    price: { type: Number, required: true },
    category: String,
    image: String,
    stock: { type: Number, default: 0 },
  },
  { timestamps: true } // tạo createdAt và updatedAt tự động
);

const Product = mongoose.model("Product", productSchema);
export default Product;
