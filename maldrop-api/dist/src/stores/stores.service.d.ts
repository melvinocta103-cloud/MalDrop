import { PrismaService } from '../database/database.module';
import { ServiceabilityQueryDto } from './dto/serviceability-query.dto';
import { NotifyMeDto } from './dto/notify-me.dto';
export declare class StoresService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    checkServiceability(query: ServiceabilityQueryDto): Promise<{
        isServiceable: boolean | null;
        storeId: string | null | undefined;
        distanceKm: number | null;
        estimatedTime: string | null;
        storeName: string | null;
    }>;
    saveNotifyMe(dto: NotifyMeDto): Promise<{
        id: string;
        address: string | null;
        createdAt: Date;
        phone: string | null;
        lat: number;
        lng: number;
    }>;
    private calculateDistance;
}
