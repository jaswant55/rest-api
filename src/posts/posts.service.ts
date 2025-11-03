import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Post } from './entities/post.entity';
import { User } from '../auth/entities/user.entity';
import { SocketGateway } from '../websocket/socket.gateway';

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(Post,'PostgresConnection') private repo: Repository<Post>,
    private socketGateway: SocketGateway,
  ) {}

  async create(title: string, content: string | undefined, author: User) {
    const p = this.repo.create({ title, content, author });
    const saved = await this.repo.save(p);
    this.socketGateway.broadcastNewPost({
      id: saved.id,
      title: saved.title,
      content: saved.content,
      author: { id: author.id, email: author.email, name: author.name },
      createdAt: saved.createdAt,
    });
    return saved;
  }

  async findAll() {
    return this.repo.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: number) {
    return this.repo.findOne({ where: { id } });
  }
}
