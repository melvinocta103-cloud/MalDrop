import { StoresService } from './stores.service';
import { ServiceabilityQueryDto } from './dto/serviceability-query.dto';
import { NotifyMeDto } from './dto/notify-me.dto';
export declare class StoresController {
    private readonly storesService;
    constructor(storesService: StoresService);
    checkServiceability(query: ServiceabilityQueryDto): Promise<{
        isServiceable: boolean | null;
        storeId: string | null | undefined;
        distanceKm: number | null;
        estimatedTime: string | null;
        storeName: string | null;
    }>;
    notifyMe(dto: NotifyMeDto): Promise<{
        id: string;
        address: string | null;
        createdAt: Date;
        phone: string | null;
        lat: number;
        lng: number;
    }>;
}
