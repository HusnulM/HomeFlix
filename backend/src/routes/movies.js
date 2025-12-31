import { scanMovies } from '../services/scanner.js';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export default async function (app) {
    app.get('/', async () => {
        await scanMovies();
        return prisma.movie.findMany();
    });

    app.get('/:id', async (request, reply) => {
        const { id } = request.params

        const movie = await app.prisma.movie.findUnique({
            where: { id: Number(id) }
        })

        if (!movie) {
            return reply.code(404).send({ message: 'Movie not found' })
        }

        return movie
    });
}
