import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js'; // adjust the path to your file

@Controller('health')
export class HealthController {
    constructor(private readonly prisma:PrismaService) {}


    @Get()
    async check(){
        let database = 'up';

        try{
            await this.prisma.$queryRaw`SELECT 1`
        } catch{
            database = 'down';
        }


        return{
            status: "ok",
            message: "EduManage API is running",
            database
        }
    }
}
