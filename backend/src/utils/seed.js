import bcrypt from "bcrypt";
import Product from "../models/productModel.js";
import User from "../models/userModel.js";

export async function seedAll() {
  // Seed products if none
  const count = await Product.countDocuments();
  if (count === 0) {
    const sample = [
      {
        name: "Monstera Deliciosa",
        description: "Tropical houseplant with split leaves",
        price: 250000,
        category: "Indoor",
        image:
          "https://images.unsplash.com/photo-1614597347036-221ab3b0fb70?w=1200&q=80&auto=format&fit=crop",
        stock: 20,
      },
      {
        name: "Snake Plant",
        description: "Low maintenance plant, great for air purification",
        price: 180000,
        category: "Indoor",
        image:
          "https://images.unsplash.com/photo-1592394704612-08f2e9d8a7f5?w=1200&q=80&auto=format&fit=crop",
        stock: 35,
      },
      {
        name: "Peace Lily",
        description: "Elegant white flowers, shade loving",
        price: 220000,
        category: "Flowering",
        image:
          "https://images.unsplash.com/photo-1598899134739-24b8e0c6f2c2?w=1200&q=80&auto=format&fit=crop",
        stock: 15,
      },
    ];
    await Product.insertMany(sample);
    console.log("✅ Seeded products");
  }

  // Seed admin if missing
  const email = process.env.ADMIN_EMAIL || "admin@plantshop.com";
  const exists = await User.findOne({ email });
  if (!exists) {
    const password = process.env.ADMIN_PASSWORD || "admin123";
    const name = process.env.ADMIN_NAME || "Admin User";
    const passwordHash = await bcrypt.hash(password, 10);
    await User.create({ name, email, passwordHash, isAdmin: true });
    console.log(`✅ Seeded admin account: ${email}`);
  }
}


