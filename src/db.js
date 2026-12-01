import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from "../generated/prisma/client.js";
// app starts  →  create ONE prisma client (singleton)
// The singleton covers the start
// the signal handler covers the end, so you need both.(SIGINT/SIGTERM inside the server.js file and singleton pattern inside the db.js file)

// Load environment variables from a .env file into process.env
import 'dotenv/config';

// Create a new PrismaPg adapter instance with the connection string from environment variables
// why - because PrismaPg is a PostgreSQL adapter for Prisma,
//  and it requires a connection string to connect to the database.
//  The connection string is typically stored in environment variables for security and flexibility, 
// allowing different environments (development, testing, production) to use different databases without changing the code.
// fail fast at startup instead of on the first request if the DB url is missing
if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set");
}
const adapter = new PrismaPg({connectionString:process.env.DATABASE_URL})



// Create a new PrismaClient instance with the adapter
// why - because PrismaClient is the main interface for interacting with the database in a Prisma application.
export const prisma = new PrismaClient({adapter})
// With a singleton, the whole app shares one line. ✅
// Without it, every file that calls new PrismaClient() opens a new line, and Postgres eventually runs out of lines. ❌


// Why one shared file? (singleton pattern)

// Every route imports the same prisma object from here. bcz module caching in Node.js ensures that the same instance of the Prisma client is used across the entire application.
//  This is important for maintaining a single connection pool and avoiding unnecessary overhead from creating multiple instances of the Prisma client.
// thats the reason we have a single shared file for the Prisma client instance, which is imported by all routes that need to interact with the database.
// it is called singleton pattern, which is a design pattern that restricts the instantiation of a class to a single instance and provides a global point of access to that instance.

// Having a single shared file for the Prisma client instance is a common practice in applications that use Prisma.
// It allows for a single point of configuration and management of the database connection,
// which can help prevent issues such as multiple connections being opened unnecessarily.
// It also makes it easier to manage the lifecycle of the Prisma client, ensuring that it is properly instantiated and closed when the application starts and stops.

// Closing the connection when the server stops is handled ONLY in server.js (shutdown function).
// A second SIGINT handler here would call process.exit(0) immediately and kill in-flight requests
// before server.close() lets them finish - so don't add one here.

// so what to choose? singleton pattern or multiple instances?
// In general, it is recommended to use the singleton pattern for the Prisma client instance in a Node.js application.
// This is because creating multiple instances of the Prisma client can lead to unnecessary overhead and potential issues with connection pooling.
