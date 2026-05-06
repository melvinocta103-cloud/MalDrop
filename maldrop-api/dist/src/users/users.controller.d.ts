import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtPayload } from '../auth/decorators/current-user.decorator';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    getProfile(user: JwtPayload): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        phone: string;
        role: import(".prisma/client").$Enums.Role;
    }>;
    updateProfile(user: JwtPayload, dto: UpdateUserDto): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        phone: string;
        role: import(".prisma/client").$Enums.Role;
    }>;
    deleteAccount(user: JwtPayload): Promise<{
        message: string;
    }>;
    getAllUsers(page?: number, limit?: number): Promise<{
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
