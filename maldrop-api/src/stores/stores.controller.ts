import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { StoresService } from './stores.service';
import { ServiceabilityQueryDto } from './dto/serviceability-query.dto';
import { NotifyMeDto } from './dto/notify-me.dto';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('stores')
@Controller('stores')
export class StoresController {
  constructor(private readonly storesService: StoresService) {}

  @Get('serviceability')
  @ApiOperation({ summary: 'Check if a location is serviceable by any dark store' })
  checkServiceability(@Query() query: ServiceabilityQueryDto) {
    return this.storesService.checkServiceability(query);
  }

  @Post('notify-me')
  @ApiOperation({ summary: 'Request to be notified when service becomes available' })
  notifyMe(@Body() dto: NotifyMeDto) {
    return this.storesService.saveNotifyMe(dto);
  }
}
