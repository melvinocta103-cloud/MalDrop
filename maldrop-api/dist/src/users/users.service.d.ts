import { PrismaService } from '../database/database.module';
import { UpdateUserDto } from './dto/update-user.dto';
export declare class UsersService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getProfile(userId: string): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        phone: string;
        role: import(".prisma/client").$Enums.Role;
    }>;
    updateProfile(userId: string, dto: UpdateUserDto): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        phone: string;
        role: import(".prisma/client").$Enums.Role;
    }>;
    deleteAccount(userId: string): Promise<void>;
    getAllUsers(page: number, limit: number): Promise<{
        data: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            phone: string;
            role: import(".prisma/client").$Enums.Role;
        }[];
        total: number;
        page: number;
        totalPages: number;
        hasNextPage: boolean;
    }>;
}
