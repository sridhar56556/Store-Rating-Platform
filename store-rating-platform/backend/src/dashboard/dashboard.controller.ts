import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../users/user.entity';

@Controller('dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DashboardController {
  constructor(private dashboardService: DashboardService) {}

  @Get('admin')
  @Roles(UserRole.ADMIN)
  async getAdminStats() {
    return this.dashboardService.getAdminStats();
  }

  @Get('store-owner')
  @Roles(UserRole.STORE_OWNER)
  async getStoreOwnerStats(@Request() req) {
    return this.dashboardService.getStoreOwnerStats(req.user.id);
  }
}
