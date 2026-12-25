import { prisma } from "@/lib/prisma";
import {
  toFrontendProduct,
  toPrismaProduct,
} from "@/lib/adapters/product.adapter";

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function getProducts() {
  const products = await prisma.product.findMany({
    orderBy: [{ featured: "desc" }, { name: "asc" }],
  });

  return products.map(toFrontendProduct);
}

export async function getProductById(id) {
  const product = await prisma.product.findUnique({
    where: { id },
  });

  return toFrontendProduct(product);
}

export async function createProduct(data) {
  const base = slugify(data.name) || "product";
  let id = base;
  let number = 2;

  while (await prisma.product.findUnique({ where: { id } })) {
    id = `${base}-${number++}`;
  }

  const product = await prisma.product.create({
    data: {
      id,
      ...toPrismaProduct(data),
    },
  });

  return toFrontendProduct(product);
}

export async function updateProduct(id, data) {
  const product = await prisma.product.update({
    where: { id },
    data: toPrismaProduct(data),
  });

  return toFrontendProduct(product);
}

export async function deleteProduct(id) {
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      _count: { select: { orderItems: true } },
    },
  });

  if (!product) {
    throw new Error("Product not found");
  }

  if (product._count.orderItems > 0) {
    throw new Error("Product has order history and cannot be deleted");
  }

  await prisma.product.delete({ where: { id } });

  return { success: true };
}