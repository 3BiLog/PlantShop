import Product from "../models/productModel.js";

export const getProducts = async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const addProduct = async (req, res) => {
  try {
    const newProduct = new Product(req.body);
    await newProduct.save();
    res.status(201).json(newProduct);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const updated = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const seedProducts = async (_req, res) => {
  try {
    const count = await Product.countDocuments();
    if (count > 0) {
      return res.json({ message: "Already seeded", count });
    }
    const sample = [
      {
        name: "Monstera Deliciosa",
        description: "Tropical houseplant with split leaves",
        price: 250000,
        category: "Indoor",
        image: "https://images.unsplash.com/photo-1614597347036-221ab3b0fb70?w=1200&q=80&auto=format&fit=crop",
        stock: 20
      },
      {
        name: "Snake Plant",
        description: "Low maintenance plant, great for air purification",
        price: 180000,
        category: "Indoor",
        image: "https://images.unsplash.com/photo-1592394704612-08f2e9d8a7f5?w=1200&q=80&auto=format&fit=crop",
        stock: 35
      },
      {
        name: "Peace Lily",
        description: "Elegant white flowers, shade loving",
        price: 220000,
        category: "Flowering",
        image: "https://images.unsplash.com/photo-1598899134739-24b8e0c6f2c2?w=1200&q=80&auto=format&fit=crop",
        stock: 15
      }
    ];
    const inserted = await Product.insertMany(sample);
    res.json({ message: "Seeded", count: inserted.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
