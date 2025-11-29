import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  private users = [];

  async create(data) {
    const hashed = await bcrypt.hash(data.password, 10);
    const user = { id: Date.now(), ...data, password: hashed };
    this.users.push(user);
    return user;
  }

  async findByEmail(email: string) {
    return this.users.find(u => u.email === email);
  }

  async findById(id: number) {
    return this.users.find(u => u.id === id);
  }

  async update(id: number, data) {
    const user = await this.findById(id);
    if (!user) return null;
    Object.assign(user, data);
    return user;
  }

  async delete(id: number) {
    this.users = this.users.filter(u => u.id !== id);
    return { deleted: true };
  }
}
