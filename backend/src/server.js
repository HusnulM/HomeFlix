import Fastify from 'fastify'
import jwt from '@fastify/jwt'
import staticPlugin from '@fastify/static'
import prismaPlugin from './plugins/prisma.js'
import cors from '@fastify/cors'
import path from 'path'

import movies from './routes/movies.js'
import stream from './routes/stream.js'
// import { scanMovies } from './scanner/scanMovies.js'
import { scanMovies } from './services/scanner.js'

scanMovies()


const app = Fastify({ logger: true })



app.register(jwt, { secret: 'SUPER_SECRET_LOCAL' })

app.register(staticPlugin, {
    root: path.resolve('./hls'),
    prefix: '/hls/',
})

await app.register(prismaPlugin) // 🔥 INI YANG HILANG

// 🔥 AUTO SCAN SAAT BOOT
// await scanMovies(app.prisma)

await app.register(cors, {
    // origin: 'http://localhost:3000',
    // credentials: true
    origin: '*',
})

app.register(movies, { prefix: '/movies' })
app.register(stream, { prefix: '/stream' })

app.listen({ port: 4000, host: '0.0.0.0' })


process.on('SIGINT', async () => {
    console.log('Shutting down...')
    process.exit(0)
})
