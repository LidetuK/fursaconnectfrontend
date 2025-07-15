import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'dev_secret_12345',
      signOptions: { expiresIn: '1d' },
    }),
    TypeOrmModule, // Import TypeOrmModule to provide DataSource
  ],
  controllers: [AuthController],
  providers: [],
})
export class AuthModule {} 