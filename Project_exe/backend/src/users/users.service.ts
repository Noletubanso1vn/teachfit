import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './user.schema';

/**
 * Users Service
 * Handles user-related database operations
 */
@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  /**
   * Create a new user
   * @param name - User's name
   * @param email - User's email (unique)
   * @param hashedPassword - Already hashed password
   * @param role - User role (default: user)
   */
  async create(
    name: string,
    email: string,
    hashedPassword: string,
    role: string = 'user',
  ): Promise<UserDocument> {
    const newUser = new this.userModel({
      name,
      email,
      password: hashedPassword,
      role,
    });
    return await newUser.save();
  }

  /**
   * Find user by email
   * @param email - User's email
   */
  async findByEmail(email: string): Promise<UserDocument | null> {
    return await this.userModel.findOne({ email }).exec();
  }

  /**
   * Find user by ID
   * @param userId - User's ID
   */
  async findById(userId: string): Promise<UserDocument | null> {
    return await this.userModel.findById(userId).exec();
  }

  /**
   * Get all users (admin only)
   */
  async findAll(): Promise<UserDocument[]> {
    return await this.userModel.find().select('-password').exec();
  }
}
