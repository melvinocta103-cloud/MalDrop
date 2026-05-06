"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StoresService = void 0;
const common_1 = require("@nestjs/common");
const database_module_1 = require("../database/database.module");
let StoresService = class StoresService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async checkServiceability(query) {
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
    async saveNotifyMe(dto) {
        return this.prisma.serviceRequest.create({
            data: {
                lat: dto.lat,
                lng: dto.lng,
                phone: dto.phone,
                address: dto.address,
            },
        });
    }
    calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371;
        const dLat = (lat2 - lat1) * (Math.PI / 180);
        const dLon = (lon2 - lon1) * (Math.PI / 180);
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * (Math.PI / 180)) *
                Math.cos(lat2 * (Math.PI / 180)) *
                Math.sin(dLon / 2) *
                Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }
};
exports.StoresService = StoresService;
exports.StoresService = StoresService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_module_1.PrismaService])
], StoresService);
//# sourceMappingURL=stores.service.js.map