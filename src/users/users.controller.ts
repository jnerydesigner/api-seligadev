import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { UsersService } from './users.service';
import { UserRequestDTO } from './users.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly userService: UsersService) {}

  @Post()
  createUser(@Body() user: UserRequestDTO) {
    return this.userService.createUser(user);
  }

  @Get()
  findAll() {
    return this.userService.findAll();
  }

  @Get('/:userId')
  findUser(@Param('userid') userId: string) {
    return this.userService.findOne(userId);
  }
}
