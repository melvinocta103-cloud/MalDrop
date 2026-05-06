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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StoresController = void 0;
const common_1 = require("@nestjs/common");
const stores_service_1 = require("./stores.service");
const serviceability_query_dto_1 = require("./dto/serviceability-query.dto");
const notify_me_dto_1 = require("./dto/notify-me.dto");
const swagger_1 = require("@nestjs/swagger");
let StoresController = class StoresController {
    constructor(storesService) {
        this.storesService = storesService;
    }
    checkServiceability(query) {
        return this.storesService.checkServiceability(query);
    }
    notifyMe(dto) {
        return this.storesService.saveNotifyMe(dto);
    }
};
exports.StoresController = StoresController;
__decorate([
    (0, common_1.Get)('serviceability'),
    (0, swagger_1.ApiOperation)({ summary: 'Check if a location is serviceable by any dark store' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [serviceability_query_dto_1.ServiceabilityQueryDto]),
    __metadata("design:returntype", void 0)
], StoresController.prototype, "checkServiceability", null);
__decorate([
    (0, common_1.Post)('notify-me'),
    (0, swagger_1.ApiOperation)({ summary: 'Request to be notified when service becomes available' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [notify_me_dto_1.NotifyMeDto]),
    __metadata("design:returntype", void 0)
], StoresController.prototype, "notifyMe", null);
exports.StoresController = StoresController = __decorate([
    (0, swagger_1.ApiTags)('stores'),
    (0, common_1.Controller)('stores'),
    __metadata("design:paramtypes", [stores_service_1.StoresService])
], StoresController);
//# sourceMappingURL=stores.controller.js.map