/**
 * florist.co — Category Data Adapter
 * Converts Prisma Category data into the frontend format.
 */

export function toFrontendCategory(category) {
  if (!category) return null;

  return {
    id: category.id,
    name: category.name,
    desc: category.description || "",
  };
}

export function toPrismaCategory(data) {
  return {
    name: data.name,
    description: data.desc || null,
  };
}