"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
const categories = [
    { slug: 'food', label: 'Food', emoji: '🍔' },
    { slug: 'groceries', label: 'Groceries', emoji: '🛒' },
    { slug: 'drinks', label: 'Drinks', emoji: '🥤' },
    { slug: 'pharmacy', label: 'Pharmacy', emoji: '💊' },
    { slug: 'desserts', label: 'Desserts', emoji: '🍰' },
    { slug: 'essentials', label: 'Essentials', emoji: '⚡' },
];
const products = [
    {
        name: 'Grilled Tilapia Platter',
        category: 'food',
        price: 3500,
        rating: 4.7,
        reviewCount: 234,
        deliveryTime: 30,
        image: 'https://picsum.photos/seed/grilled/400/300',
        description: 'Freshly grilled Nile tilapia served with ugali and sukuma wiki.',
        inStock: true,
        isPopular: true,
        stockQuantity: 50,
    },
    {
        name: 'Beef Chapati Wrap',
        category: 'food',
        price: 2800,
        rating: 4.5,
        reviewCount: 189,
        deliveryTime: 25,
        image: 'https://picsum.photos/seed/stew/400/300',
        description: 'Tender beef strips wrapped in a freshly made chapati with vegetables.',
        inStock: true,
        isPopular: false,
        stockQuantity: 80,
    },
    {
        name: 'Chicken Biryani Bowl',
        category: 'food',
        price: 4200,
        rating: 4.8,
        reviewCount: 312,
        deliveryTime: 35,
        image: 'https://picsum.photos/seed/chicken/400/300',
        description: 'Aromatic spiced rice with tender chicken pieces and fresh salad.',
        inStock: true,
        isPopular: true,
        stockQuantity: 60,
    },
    {
        name: 'Premium Basmati Rice 5kg',
        category: 'groceries',
        price: 5500,
        rating: 4.6,
        reviewCount: 456,
        deliveryTime: 20,
        image: 'https://picsum.photos/seed/grain/400/300',
        description: 'Long-grain premium basmati rice imported from Pakistan.',
        inStock: true,
        isPopular: true,
        stockQuantity: 200,
    },
    {
        name: 'Fresh Vegetable Bundle',
        category: 'groceries',
        price: 1800,
        rating: 4.3,
        reviewCount: 178,
        deliveryTime: 15,
        image: 'https://picsum.photos/seed/tomato/400/300',
        description: 'Assorted fresh vegetables including tomatoes, onions, and greens.',
        inStock: true,
        isPopular: false,
        stockQuantity: 120,
    },
    {
        name: 'Cooking Oil 3L',
        category: 'groceries',
        price: 4800,
        rating: 4.4,
        reviewCount: 320,
        deliveryTime: 20,
        image: 'https://picsum.photos/seed/onion/400/300',
        description: 'Pure refined vegetable cooking oil for everyday meals.',
        inStock: true,
        isPopular: false,
        stockQuantity: 150,
    },
    {
        name: 'Tropical Mango Juice Pack',
        category: 'drinks',
        price: 1200,
        rating: 4.5,
        reviewCount: 267,
        deliveryTime: 15,
        image: 'https://picsum.photos/seed/juice/400/300',
        description: 'Natural mango juice made from locally sourced mangoes.',
        inStock: true,
        isPopular: true,
        stockQuantity: 300,
    },
    {
        name: 'Bottled Water Case (12pk)',
        category: 'drinks',
        price: 2400,
        rating: 4.2,
        reviewCount: 850,
        deliveryTime: 15,
        image: 'https://picsum.photos/seed/water/400/300',
        description: 'Purified drinking water, 12-pack of 500ml bottles.',
        inStock: true,
        isPopular: false,
        stockQuantity: 500,
    },
    {
        name: 'Kenyan Premium Tea 250g',
        category: 'drinks',
        price: 1500,
        rating: 4.6,
        reviewCount: 198,
        deliveryTime: 20,
        image: 'https://picsum.photos/seed/tea/400/300',
        description: 'Rich Kenyan black tea leaves for the perfect cup of chai.',
        inStock: false,
        isPopular: false,
        stockQuantity: 0,
    },
    {
        name: 'First Aid Kit Essential',
        category: 'pharmacy',
        price: 3200,
        rating: 4.7,
        reviewCount: 145,
        deliveryTime: 25,
        image: 'https://picsum.photos/seed/medicine/400/300',
        description: 'Complete first aid kit with bandages, antiseptic, and basic medicines.',
        inStock: true,
        isPopular: true,
        stockQuantity: 75,
    },
    {
        name: 'Paracetamol Tablets (20pk)',
        category: 'pharmacy',
        price: 800,
        rating: 4.3,
        reviewCount: 523,
        deliveryTime: 15,
        image: 'https://picsum.photos/seed/tablet/400/300',
        description: 'Pain relief tablets for headaches, fever, and body aches.',
        inStock: true,
        isPopular: false,
        stockQuantity: 400,
    },
    {
        name: 'Mosquito Repellent Spray',
        category: 'pharmacy',
        price: 1800,
        rating: 4.1,
        reviewCount: 89,
        deliveryTime: 20,
        image: 'https://picsum.photos/seed/vitamin/400/300',
        description: 'Long-lasting mosquito repellent spray for outdoor protection.',
        inStock: true,
        isPopular: false,
        stockQuantity: 90,
    },
    {
        name: 'Chocolate Layered Cake',
        category: 'desserts',
        price: 6500,
        rating: 4.9,
        reviewCount: 167,
        deliveryTime: 40,
        image: 'https://picsum.photos/seed/cake/400/300',
        description: 'Rich three-layer chocolate cake with Belgian chocolate ganache.',
        inStock: true,
        isPopular: true,
        stockQuantity: 20,
    },
    {
        name: 'Fresh Fruit Salad Bowl',
        category: 'desserts',
        price: 1500,
        rating: 4.4,
        reviewCount: 134,
        deliveryTime: 20,
        image: 'https://picsum.photos/seed/fruit/400/300',
        description: 'Seasonal tropical fruits served with honey and lime dressing.',
        inStock: true,
        isPopular: false,
        stockQuantity: 40,
    },
    {
        name: 'Vanilla Ice Cream Tub',
        category: 'desserts',
        price: 2200,
        rating: 4.5,
        reviewCount: 210,
        deliveryTime: 15,
        image: 'https://picsum.photos/seed/sweet/400/300',
        description: 'Creamy premium vanilla ice cream, 1 litre family tub.',
        inStock: false,
        isPopular: false,
        stockQuantity: 0,
    },
    {
        name: 'Laundry Detergent 2kg',
        category: 'essentials',
        price: 3800,
        rating: 4.3,
        reviewCount: 278,
        deliveryTime: 25,
        image: 'https://picsum.photos/seed/soap/400/300',
        description: 'Powerful cleaning detergent for all fabric types.',
        inStock: true,
        isPopular: false,
        stockQuantity: 100,
    },
    {
        name: 'Rechargeable LED Torch',
        category: 'essentials',
        price: 2500,
        rating: 4.6,
        reviewCount: 356,
        deliveryTime: 20,
        image: 'https://picsum.photos/seed/candle/400/300',
        description: 'High-power rechargeable LED torch with 12-hour battery life.',
        inStock: true,
        isPopular: true,
        stockQuantity: 65,
    },
    {
        name: 'Toilet Paper (12 Rolls)',
        category: 'essentials',
        price: 2800,
        rating: 3.9,
        reviewCount: 412,
        deliveryTime: 15,
        image: 'https://picsum.photos/seed/match/400/300',
        description: 'Soft 2-ply toilet paper, 12-roll economy pack.',
        inStock: true,
        isPopular: false,
        stockQuantity: 250,
    },
];
async function main() {
    const adminPhone = process.env.ADMIN_PHONE || '+211900000000';
    for (const cat of categories) {
        await prisma.category.upsert({
            where: { slug: cat.slug },
            update: { label: cat.label, emoji: cat.emoji },
            create: cat,
        });
    }
    for (const product of products) {
        const existing = await prisma.product.findFirst({
            where: { name: product.name },
        });
        if (existing) {
            await prisma.product.update({
                where: { id: existing.id },
                data: product,
            });
        }
        else {
            await prisma.product.create({ data: product });
        }
    }
    await prisma.user.upsert({
        where: { phone: adminPhone },
        update: {
            name: 'MalDrop Admin',
            role: client_1.Role.ADMIN,
        },
        create: {
            phone: adminPhone,
            name: 'MalDrop Admin',
            role: client_1.Role.ADMIN,
        },
    });
    console.log('Seed complete ✓');
}
main()
    .catch((e) => {
    process.stderr.write(`Seed error: ${String(e)}\n`);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map