import { PrismaService } from '../database/database.module';
export declare class CategoriesService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getAllCategories(): Promise<{
        id: string;
        createdAt: Date;
        slug: string;
        label: string;
        emoji: string;
        taxPercentage: number;
    }[]>;
    getCategoryBySlug(slug: string): Promise<{
        id: string;
        createdAt: Date;
        slug: string;
        label: string;
        emoji: string;
        taxPercentage: number;
    }>;
}
