import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { DatabaseModule } from './database/databse.module.js';
import { UserModule } from './modules/users/users.module.js';
import { ExerciseModule } from './modules/exercise/exercise.module.js';

@Module({
  imports: [
    DatabaseModule, 
    UserModule,
    ExerciseModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
