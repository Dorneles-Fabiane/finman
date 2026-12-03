import { Model, Types } from "mongoose";
import { faker } from "@faker-js/faker";
import { Test, TestingModule } from "@nestjs/testing";
import { getModelToken, MongooseModule } from "@nestjs/mongoose";
import { AuthRepository } from "./auth.repository.js";
import {
  RefreshTokenDocument,
  RefreshTokenModel,
  RefreshTokenSchema,
} from "../models/refresh-token.model.js";

describe("AuthRepository", () => {
  let moduleRef: TestingModule;
  let authRepository: AuthRepository;
  let refreshTokenModel: Model<RefreshTokenDocument>;

  const buildRefreshTokenData = () => ({
    userId: faker.database.mongodbObjectId(),
    refreshToken: faker.string.alphanumeric(64),
    expiresIn: faker.date.future(),
  });

  beforeAll(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(process.env.MONGO_TEST_URI!),
        MongooseModule.forFeature([
          { name: RefreshTokenModel.name, schema: RefreshTokenSchema },
        ]),
      ],
      providers: [AuthRepository],
    }).compile();

    authRepository = moduleRef.get<AuthRepository>(AuthRepository);
    refreshTokenModel = moduleRef.get<Model<RefreshTokenDocument>>(
      getModelToken(RefreshTokenModel.name),
    );

    await refreshTokenModel.syncIndexes();
  });

  afterEach(async () => {
    await refreshTokenModel.deleteMany({});
  });

  afterAll(async () => {
    await moduleRef.close();
  });

  describe("saveRefreshToken", () => {
    it("should save refresh token", async () => {
      const refreshTokenData = buildRefreshTokenData();

      const createdToken = await authRepository.saveRefreshToken(
        refreshTokenData.userId,
        refreshTokenData.refreshToken,
        refreshTokenData.expiresIn,
      );

      expect(createdToken._id).toBeDefined();
      expect(createdToken.userId).toEqual(
        new Types.ObjectId(refreshTokenData.userId),
      );
      expect(createdToken.refreshToken).toBe(refreshTokenData.refreshToken);
      expect(createdToken.expiresIn).toEqual(refreshTokenData.expiresIn);
    });

    it("should throw when saving a duplicated refresh token", async () => {
      const refreshTokenData = buildRefreshTokenData();

      await authRepository.saveRefreshToken(
        refreshTokenData.userId,
        refreshTokenData.refreshToken,
        refreshTokenData.expiresIn,
      );

      await expect(
        authRepository.saveRefreshToken(
          refreshTokenData.userId,
          refreshTokenData.refreshToken,
          refreshTokenData.expiresIn,
        ),
      ).rejects.toMatchObject({ code: 11000 });
    });
  });

  describe("findByToken", () => {
    it("should find a refresh token by its value", async () => {
      const refreshTokenData = buildRefreshTokenData();

      const refreshTokenDoc = await authRepository.saveRefreshToken(
        refreshTokenData.userId,
        refreshTokenData.refreshToken,
        refreshTokenData.expiresIn,
      );

      const foundToken = await authRepository.findByToken(
        refreshTokenDoc.refreshToken,
      );

      expect(foundToken).not.toBeNull();
      expect(foundToken?.refreshToken).toBe(refreshTokenData.refreshToken);
      expect(foundToken?.userId.toString()).toBe(refreshTokenData.userId);
      expect(foundToken?._id?.toString()).toBe(refreshTokenDoc._id?.toString());
    });

    it("should return null for non-existent token", async () => {
      const foundToken = await authRepository.findByToken(
        faker.string.alphanumeric(64),
      );

      expect(foundToken).toBeNull();
    });
  });

  describe("deleteByRefreshToken", () => {
    it("should delete the token by its value", async () => {
      const refreshTokenData = buildRefreshTokenData();

      const refreshTokenDoc = await authRepository.saveRefreshToken(
        refreshTokenData.userId,
        refreshTokenData.refreshToken,
        refreshTokenData.expiresIn,
      );

      const deletedResult = await authRepository.deleteByRefreshToken(
        refreshTokenDoc.refreshToken,
      );

      expect(deletedResult.deletedCount).toBe(1);

      const tokenAfterDeleted = await authRepository.findByToken(
        refreshTokenDoc.refreshToken,
      );

      expect(tokenAfterDeleted).toBeNull();
    });

    it("should return deletedCount 0 when token does not exist", async () => {
      const deletedResult = await authRepository.deleteByRefreshToken(
        faker.string.alphanumeric(64),
      );

      expect(deletedResult.deletedCount).toBe(0);
    });
  });
});
