import { CategoriesService } from './categories.service';
export declare class CategoriesController {
    private readonly categoriesService;
    constructor(categoriesService: CategoriesService);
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
