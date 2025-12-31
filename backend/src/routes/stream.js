import { PrismaClient } from '@prisma/client';
import { generateHLS } from '../services/hlsGenerator.js';

const prisma = new PrismaClient();

export default async function (app) {
    app.get('/:id', async (req) => {

        const movie = await prisma.movie.findUnique({
            where: { id: Number(req.params.id) },
        });

        const hlsPath = await generateHLS(movie.id, movie.path)

        if (!movie.hlsPath) {
            // await transcode(movie);
            await prisma.movie.update({
                where: { id: movie.id },
                data: { hlsPath: hlsPath },
            });
        }

        return { streamUrl: hlsPath };
    });
}
