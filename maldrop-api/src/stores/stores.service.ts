import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/database.module';
import { ServiceabilityQueryDto } from './dto/serviceability-query.dto';
import { NotifyMeDto } from './dto/notify-me.dto';

@Injectable()
export class StoresService {
  constructor(private readonly prisma: PrismaService) {}

  async checkServiceability(query: ServiceabilityQueryDto) {
    const { lat, lng } = query;
    const stores = await this.prisma.darkStore.findMany({
      where: { isActive: true },
    });

    let nearestStore = null;
    let minDistance = Infinity;

    for (const store of stores) {
      const distance = this.calculateDistance(lat, lng, store.latitude, store.longitude);
      if (distance < minDistance) {
        minDistance = distance;
        nearestStore = store;
      }
    }

    const isServiceable = nearestStore && minDistance <= nearestStore.maxRadiusKm;

    return {
      isServiceable,
      storeId: isServiceable ? nearestStore?.id : null,
      distanceKm: minDistance === Infinity ? null : parseFloat(minDistance.toFixed(2)),
      estimatedTime: isServiceable ? '25-35 mins' : null,
      storeName: nearestStore?.name || null,
    };
  }

  async saveNotifyMe(dto: NotifyMeDto) {
    return this.prisma.serviceRequest.create({
      data: {
        lat: dto.lat,
        lng: dto.lng,
        phone: dto.phone,
        address: dto.address,
      },
    });
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) *
        Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }
}
