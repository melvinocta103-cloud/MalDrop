"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('Seeding Muniki store...');
    const store = await prisma.darkStore.upsert({
        where: { id: '7929497e-1234-4567-890a-muniki-store' },
        update: {
            name: 'Muniki Central DarkStore',
            address: 'Muniki, Juba, South Sudan',
            latitude: 4.8517,
            longitude: 31.5825,
            isActive: true,
            maxRadiusKm: 10.0,
        },
        create: {
            id: '7929497e-1234-4567-890a-muniki-store',
            name: 'Muniki Central DarkStore',
            address: 'Muniki, Juba, South Sudan',
            latitude: 4.8517,
            longitude: 31.5825,
            isActive: true,
            maxRadiusKm: 10.0,
        },
    });
    console.log(`Store created: ${store.name} (${store.id})`);
    const products = await prisma.product.findMany();
    console.log(`Found ${products.length} products. Syncing inventory...`);
    for (const product of products) {
        await prisma.storeInventory.upsert({
            where: {
                storeId_productId: {
                    storeId: store.id,
                    productId: product.id,
                },
            },
            update: {
                stockQuantity: product.stockQuantity,
                isActive: product.inStock,
                sellingPrice: product.price,
            },
            create: {
                storeId: store.id,
                productId: product.id,
                stockQuantity: product.stockQuantity,
                isActive: product.inStock,
                sellingPrice: product.price,
            },
        });
    }
    console.log('Inventory sync complete ✓');
}
main()
    .catch((e) => {
    console.error('Error seeding store:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed-store.js.map