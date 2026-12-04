import "dotenv/config";
import dns from "node:dns";
import net from "node:net";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
    throw new Error("DATABASE_URL is required to connect to the database.");
}

if (new URL(connectionString).hostname.endsWith(".neon.tech")) {
    // This runtime has no IPv6 route, so avoid Node's address-family racing for Neon.
    dns.setDefaultResultOrder("ipv4first");
    net.setDefaultAutoSelectFamily(false);
}

const pool = new Pool({
    connectionString,
    max: 20, // Maximum number of connections in the pool
    idleTimeoutMillis: 30000, // Close idle connections after 30 seconds
    connectionTimeoutMillis: 30000, // Allow time for Neon to wake an idle compute.
});
const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({
    adapter,
    log: [
        {
            emit: 'event',
            level: 'query',
        },
        {
            emit: 'event',
            level: 'error',
        },
        {
            emit: 'event',
            level: 'info',
        },
        {
            emit: 'event',
            level: 'warn',
        },
    ],
})

// prisma.$on('query', (e) => {
//     // console.log("-------------------------------------------")
//     // console.log('Query: ' + e.query);
//     // console.log("-------------------------------------------")
//     // console.log('Params: ' + e.params)
//     // console.log("-------------------------------------------")
//     // console.log('Duration: ' + e.duration + 'ms')
//     // console.log("-------------------------------------------")
// })

// prisma.$on('warn', (e) => {
//     console.log(e)
// })

// prisma.$on('info', (e) => {
//     console.log(e)
// })

// prisma.$on('error', (e) => {
//     console.log(e)
// })

export default prisma;