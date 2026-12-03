import { MongoMemoryServer } from "mongodb-memory-server"

declare global {
  var __MONGO_MEMORY_SERVER__: MongoMemoryServer | undefined
}

export default async function mongoGlobalSetup(): Promise<void> {
  if (global.__MONGO_MEMORY_SERVER__) {
    return
  }

  const mongod = await MongoMemoryServer.create()

  process.env.MONGO_TEST_URI = mongod.getUri()
  global.__MONGO_MEMORY_SERVER__ = mongod
}
