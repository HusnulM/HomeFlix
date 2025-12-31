// import fs from 'fs';
// import path from 'path';
// import { PrismaClient } from '@prisma/client';
// import { generateHLS } from './hlsGenerator'; // contoh fungsi generate HLS

// const prisma = new PrismaClient();
// const MEDIA_DIR = './media';

// export async function scanMovies() {
//     const files = fs.readdirSync(MEDIA_DIR);

//     for (const file of files) {
//         const exist = await prisma.movie.findFirst({
//             where: { filename: file },
//         });

//         if (!exist) {
//             await prisma.movie.create({
//                 data: {
//                     title: path.parse(file).name,
//                     filename: file,
//                     path: `${MEDIA_DIR}/${file}`,
//                 },
//             });
//         }
//     }
// }

import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';
// import { generateHLS } from './hlsGenerator'; // contoh fungsi generate HLS
import { generateHLS } from './hlsGenerator.js';

const prisma = new PrismaClient();
const MEDIA_DIR = './media';

export async function scanMovies() {
    const files = fs.readdirSync(MEDIA_DIR);

    for (const file of files) {
        const fullPath = path.join(MEDIA_DIR, file);
        if (fs.statSync(fullPath).isDirectory()) continue;

        let movie = await prisma.movie.findFirst({
            where: { filename: file },
        });

        if (!movie) {
            movie = await prisma.movie.create({
                data: {
                    title: path.parse(file).name,
                    filename: file,
                    path: fullPath,
                },
            });
        }

        // ✅ Generate HLS otomatis setelah movie tersimpan
        if (!movie.hlsPath) {
            const hlsPath = await generateHLS(movie.id, movie.path);

            // update movie dengan hlsPath
            await prisma.movie.update({
                where: { id: movie.id },
                data: { hlsPath },
            });
        }
    }
}
