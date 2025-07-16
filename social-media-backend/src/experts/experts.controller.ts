import { Controller, Post, UploadedFiles, UseInterceptors, Body, Get, Delete, Param, BadRequestException } from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { CreateExpertDto } from './dto/create-expert.dto';
import { ExpertsService } from './experts.service';
import { extname } from 'path';

@Controller('experts')
export class ExpertsController {
  constructor(private readonly expertsService: ExpertsService) {}

  @Post()
  @UseInterceptors(FileFieldsInterceptor([
    { name: 'certifications', maxCount: 5 }, // Allow multiple certification files
    { name: 'passportPhoto', maxCount: 1 },
  ], {
    storage: diskStorage({
      destination: './uploads/experts',
      filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, uniqueSuffix + extname(file.originalname));
      },
    }),
    fileFilter: (req, file, cb) => {
      const allowedExtensions = ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png'];
      const allowedMimeTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'image/jpeg',
        'image/png',
      ];
      const ext = extname(file.originalname).toLowerCase();
      if (allowedExtensions.includes(ext) && allowedMimeTypes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error('Invalid file type'), false);
      }
    },
  }))
  async createExpert(
    @Body() body: Record<string, any>,
    @UploadedFiles() files: { certifications?: Express.Multer.File[], passportPhoto?: Express.Multer.File[] }
  ) {
    try {
      console.log('Received body:', body);
      console.log('Received files:', files);
      
      // Parse expertise areas from JSON string
      let expertiseAreas: string[] = [];
      if (body.expertiseAreas) {
        try {
          expertiseAreas = JSON.parse(body.expertiseAreas);
        } catch (e) {
          expertiseAreas = [body.expertiseAreas as string];
        }
      }
      
      // Convert currentlyEmployed to boolean
      const currentlyEmployed = body.currentlyEmployed === 'yes';
      
      // Handle file URLs
      const certificationsUrl = files.certifications?.map(file => file.path).join(',') || null;
    const passportPhotoUrl = files.passportPhoto?.[0]?.path || null;
      
      const expertData = {
        name: body.name,
        phoneNumber: body.phoneNumber,
        email: body.email,
        gender: body.gender,
        currentlyEmployed,
        contractType: body.contractType || null,
        expertiseAreas: JSON.stringify(expertiseAreas),
        experience: body.experience,
        certificationsUrl,
        passportPhotoUrl,
      };
      
      console.log('Processed expert data:', expertData);
      
      await this.expertsService.createExpert(expertData);
      return { success: true, message: 'Expert registered successfully' };
    } catch (error) {
      console.error('Error creating expert:', error);
      throw new BadRequestException('Failed to create expert: ' + error.message);
    }
  }

  @Get()
  async getAllExperts() {
    try {
    const experts = await this.expertsService.getAllExperts();
    return { experts };
    } catch (error) {
      console.error('Error fetching experts:', error);
      throw new BadRequestException('Failed to fetch experts');
    }
  }

  @Delete(':id')
  async deleteExpert(@Param('id') id: number) {
    try {
    await this.expertsService.deleteExpert(id);
    return { success: true };
    } catch (error) {
      console.error('Error deleting expert:', error);
      throw new BadRequestException('Failed to delete expert');
    }
  }
} 