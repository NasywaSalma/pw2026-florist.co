const { randomUUID } = require("node:crypto");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

// Akun admin pertama. Email dan kata sandi dibaca dari .env, bukan ditulis di kode.
async function seedAdmin() {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;

  if (!email || !password) {
    console.log("SEED_ADMIN_EMAIL/PASSWORD kosong, akun admin dilewati.");
    return;
  }

  if (password.length < 8) {
    throw new Error("SEED_ADMIN_PASSWORD minimal 8 karakter.");
  }

  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    await prisma.user.update({
      where: { email },
      data: { role: "admin" },
    });
    console.log("Akun sudah ada, role dijadikan admin.");
    return;
  }

  const { hashPassword } = await import("better-auth/crypto");
  const id = randomUUID();

  await prisma.user.create({
    data: {
      id,
      name: "Studio Admin",
      email,
      role: "admin",
      accounts: {
        create: {
          id: randomUUID(),
          accountId: id,
          providerId: "credential",
          password: await hashPassword(password),
        },
      },
    },
  });

  console.log("Akun admin dibuat.");
}

const categories = [
  {
    id: "seasonal",
    name: "Seasonal",
    description:
    "Hand-tied daily harvests featuring peak winter and spring stems.",
  },
  {
    id: "orchids",
    name: "Orchids",
    description:
    "Long-lasting potted Phalaenopsis orchids in ceramic vessels.",
  },
  {
    id: "garden-roses",
    name: "Garden Roses",
    description:
    "Fragrant heirloom peonies and heritage garden rose bundles.",
  },
  {
    id: "dried",
    name: "Dried & Preserved",
    description:
    "Air-dried botanicals crafted for lasting indoor display.",
  },
];

const products = [
  {
    id: "meadow-sage",
    name: "Meadow & Sage",
    price: 68,
    categoryId: "seasonal",
    stock: 24,
    image: "/img/meadow-sage.jpg",
    featured: true,
    description:
    "White ranunculus, chamomile, and silver-dollar eucalyptus.",
    longDescription:
    "Airy white ranunculus and wild chamomile gathered with silver eucalyptus in our signature studio wrap.",
    care:
    "14–22 seasonal stems including white ranunculus, feverfew chamomile, and silver-dollar eucalyptus. Trim stems 1 cm at an angle and refresh cool water every two days.",
  },
  {
    id: "marigold-olive",
    name: "Marigold & Olive",
    price: 72,
    categoryId: "seasonal",
    stock: 15,
    image: "/img/marigold-olive.jpg",
    featured: true,
    description:
    "Amber marigolds, cream dahlias, and wild olive branches.",
    longDescription:
    "A warm harvest gathering of amber marigolds and cream dinner-plate dahlias, loosened with silvery wild olive.",
    care:
    "16–20 stems of marigold, café-au-lait dahlia, and olive branch. Keep away from direct heat and change water every two days.",
  },
  {
    id: "atelier-orchid",
    name: "Atelier Orchid",
    price: 88,
    categoryId: "orchids",
    stock: 9,
    image: "/img/atelier-orchid.jpg",
    featured: true,
    description:
    "Double-stem white Phalaenopsis planted in forest moss.",
    longDescription:
    "Two arching stems of white Phalaenopsis set in a hand-thrown stoneware bowl and dressed with living forest moss.",
    care:
    "Water with three ice cubes once a week. Bright, indirect light keeps blooms open for six to ten weeks.",
  },
  {
    id: "garden-peony",
    name: "Garden Peony",
    price: 78,
    categoryId: "garden-roses",
    stock: 12,
    image: "/img/garden-peony.jpg",
    featured: true,
    description:
    "Blush heirloom peonies and fragrant sweet pea stems.",
    longDescription:
    "Blush heirloom peonies wrapped loosely in linen with trailing sweet pea and garden rose buds.",
    care:
    "10–14 stems of peony, sweet pea, and spray rose. Peonies open fully within 2–3 days in a cool room.",
  },
  {
    id: "sunlit-mimosa",
    name: "Sunlit Mimosa",
    price: 64,
    categoryId: "seasonal",
    stock: 18,

    image: "/img/sunlit-mimosa.jpg",
    featured: true,
    description:
    "Golden sunflowers, white chamomile, and fresh sage leaves.",
    longDescription:
    "A bright jar of golden sunflowers and mimosa sprigs, softened with chamomile and garden sage.",
    care:
    "12–16 stems. Sunflowers drink heavily — top up water daily and trim stems every few days.",
  },
  {
    id: "lavender-oat",
    name: "Lavender & Oat",
    price: 54,
    categoryId: "dried",
    stock: 20,
    image: "/img/lavender-oat.jpg",
    featured: true,
    description:
    "Air-dried English lavender and golden oat grass bundle.",
    longDescription:
    "A generous hand-tied bundle of air-dried English lavender and golden oat grass, finished with jute twine.",
    care:
    "No water needed. Display away from humidity and direct sun; lasts 12 months or more.",
  },
];

async function main() {
  for (const category of categories) {
    await prisma.category.upsert({
      where: { id: category.id },
      update: {
        name: category.name,
        description: category.description,
      },
      create: category,
    });
  }

  for (const product of products) {
    const { price, ...data } = product;

    await prisma.product.upsert({
      where: { id: product.id },
      update: {
          ...data,
        price,
      },
      create: {

          ...data,
        price,
      },
    });
  }
  await seedAdmin();
  
  console.log("Seed berhasil!");
  console.log("4 kategori dan 6 produk sudah tersedia.");
}

main()
  .catch((error) => {
  console.error("Seed gagal:", error);
  process.exitCode = 1;
})
  .finally(async () => {
  await prisma.$disconnect();
});