import { spawn } from 'child_process'
import fs from 'fs'
import path from 'path'

const FFMPEG_PATH = 'C:\\ffmpeg\\bin\\ffmpeg.exe'

export function generateHLS(movieId, inputPath) {
    return new Promise((resolve, reject) => {
        const outputDir = path.resolve(`./hls/${movieId}`)
        const playlist = path.join(outputDir, 'index.m3u8')

        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true })
        }

        const args = [
            '-i', inputPath,
            '-profile:v', 'baseline',
            '-level', '3.0',
            '-start_number', '0',
            '-hls_time', '6',
            '-hls_list_size', '0',
            '-f', 'hls',
            playlist
        ]

        const ffmpeg = spawn(FFMPEG_PATH, args)

        ffmpeg.stderr.on('data', data => {
            console.log(`[ffmpeg] ${data}`)
        })

        ffmpeg.on('error', err => {
            reject(new Error('FFmpeg spawn failed: ' + err.message))
        })

        ffmpeg.on('close', code => {
            if (code === 0) {
                resolve(`/hls/${movieId}/index.m3u8`)
            } else {
                reject(new Error('FFmpeg exited with code ' + code))
            }
        })
    })
}
