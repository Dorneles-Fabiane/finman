import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { IUserRepository } from "./users.repository.interface.js";
import { User, UserAuthCredentials } from "../entities/user.entity.js";
import { UserDocument, UserModel } from '../models/user.model.js'

@Injectable()
export class UsersRepository implements IUserRepository {
    constructor(
        @InjectModel(UserModel.name)
        private readonly userModel: Model<UserModel>,
) {}

async create(userData: Omit<User, 'id' | 'createdAt'>): Promise<User> {
    const created = new this.userModel(userData);
    const saved = await created.save();
    return this.toDomain(saved);
}

async findByEmail(email: string): Promise<User | null> {
    const doc = await this.userModel.findOne({ email }).exec();

    if (!doc) {
    return null;
  }

    return this.toDomain(doc);
}

async findById(id: string): Promise<User | null> {
    const doc = await this.userModel.findById(id).exec();
    return doc ? this.toDomain(doc) : null
}

async findAllByCompany(companyId: string): Promise<User[]> {
    const docs = await this.userModel.find({ companyId }).exec();
    return docs.map((doc) => this.toDomain(doc));
}

async getPasswordHash(id: string): Promise<UserAuthCredentials | null>  {
  const doc = await this.userModel
    .findById(id)
    .select('+passwordHash')
    .lean()

  if (!doc || !doc.passwordHash) {
    return null
  }

  return {
    id: doc._id.toString(),
    email: doc.email,
    passwordHash: doc.passwordHash,
    role: doc.role,
    companyId: doc.companyId,
    active: doc.active
  }
}

private toDomain(doc: UserDocument): User {
    return new User({
        id: doc._id.toString(),
        name: doc.name,
        email: doc.email,
        role: doc.role,
        companyId: doc.companyId,
        active: doc.active,
        createdAt: doc.createdAt,

    });
}
}
