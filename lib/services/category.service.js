import { prisma } from "@/lib/prisma";
import {
  toFrontendCategory,
  toPrismaCategory,
} from "@/lib/adapters/category.adapter";

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function getCategories() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
  });

  return categories.map(toFrontendCategory);
}

export async function getCategoryById(id) {
  const category = await prisma.category.findUnique({
    where: { id },
  });

  return toFrontendCategory(category);
}

export async function createCategory(data) {
  const base = slugify(data.name) || "category";
  let id = base;
  let number = 2;

  while (await prisma.category.findUnique({ where: { id } })) {
    id = `${base}-${number++}`;
  }

  const category = await prisma.category.create({
    data: {
      id,
      ...toPrismaCategory(data),
    },
  });

  return toFrontendCategory(category);
}

export async function updateCategory(id, data) {
  const category = await prisma.category.update({
    where: { id },
    data: toPrismaCategory(data),
  });

  return toFrontendCategory(category);
}

export async function deleteCategory(id) {
  const category = await prisma.category.findUnique({
    where: { id },
    include: {
      _count: { select: { products: true } },
    },
  });

  if (!category) {
    throw new Error("Category not found");
  }

  if (category._count.products > 0) {
    throw new Error("Category still contains products");
  }

  await prisma.category.delete({ where: { id } });

  return { success: true };
}