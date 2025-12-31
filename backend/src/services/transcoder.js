import ffmpeg from 'fluent-ffmpeg';
import fs from 'fs';

export function transcode(movie) {
    const outputDir = `./hls/${movie.id}`;
    if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

    return new Promise((resolve, reject) => {
        ffmpeg(movie.path)
            .addOptions([
                '-profile:v baseline',
                '-level 3.0',
                '-start_number 0',
                '-hls_time 6',
                '-hls_list_size 0',
                '-f hls',
            ])
            .output(`${outputDir}/index.m3u8`)
            .on('end', () => resolve())
            .on('error', reject)
            .run();
    });
}
