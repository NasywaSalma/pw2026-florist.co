/**
 * florist.co — Product Data Adapter
 * Converts Prisma Product data into the frontend format.
 */

export function toFrontendProduct(product) {
  if (!product) return null;

  return {
    id: product.id,
    name: product.name,
    price: Number(product.price),
    category: product.categoryId,
    stock: product.stock,
    img: product.image || "",
    featured: product.featured,
    desc: product.description,
    long: product.longDescription || "",
    care: product.care || "",
  };
}

export function toPrismaProduct(data) {
  return {
    name: data.name,
    categoryId: data.category,
    price: Number(data.price),
    stock: Number(data.stock),
    image: data.img || null,
    ...(data.featured !== undefined && {
      featured: data.featured,
    }),
    description: data.desc,
    longDescription: data.long || null,
    care: data.care || null,
  };
}