import { MongoMemoryServer } from "mongodb-memory-server"

declare global {
  // eslint-disable-next-line no-var
  var __MONGO_MEMORY_SERVER__: MongoMemoryServer | undefined
}

export default async function mongoGlobalTeardown(): Promise<void> {
  const mongod: MongoMemoryServer | undefined = global.__MONGO_MEMORY_SERVER__

  if (mongod) {
    await mongod.stop()
    global.__MONGO_MEMORY_SERVER__ = undefined
  }
}
