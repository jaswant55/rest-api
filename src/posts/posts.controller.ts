import { Controller, Post as PostMethod, Body, UseGuards, Req, Get, Param } from '@nestjs/common';
import { PostsService } from './posts.service';
import { JwtCookieGuard } from 'src/common/guard/jwt-auth.guard';

class CreatePostDto {
  title: string;
  content?: string;
}

@Controller('posts')
export class PostsController {
  constructor(private postsService: PostsService) {}

  @UseGuards(JwtCookieGuard)
  @PostMethod()
  async create(@Body() dto: CreatePostDto, @Req() req: any) {
    const payload = req.user;
    const author = { id: payload.sub, email: payload.email } as any;
    return this.postsService.create(dto.title, dto.content, author);
  }

  @Get()
  async list() {
    return this.postsService.findAll();
  }

  @Get(':id')
  async get(@Param('id') id: string) {
    return this.postsService.findOne(+id);
  }
}
