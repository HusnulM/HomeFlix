import fs from 'fs'
import path from 'path'

const VIDEO_EXT = ['.mp4', '.mkv', '.avi']

export async function scanMovies(prisma) {
    const moviesDir = path.resolve('./movies')

    if (!fs.existsSync(moviesDir)) {
        console.log('📂 movies folder not found')
        return
    }

    const folders = fs.readdirSync(moviesDir)

    for (const folder of folders) {
        const fullPath = path.join(moviesDir, folder)
        if (!fs.statSync(fullPath).isDirectory()) continue

        const files = fs.readdirSync(fullPath)
        const video = files.find(f =>
            VIDEO_EXT.includes(path.extname(f).toLowerCase())
        )

        if (!video) continue

        // extract title + year (Interstellar (2014))
        const match = folder.match(/(.+?)(?:\((\d{4})\))?$/)
        const title = match?.[1]?.trim()
        const year = match?.[2] ? Number(match[2]) : null

        const filePath = path.join(fullPath, video)

        // prevent duplicate
        const exists = await prisma.movie.findFirst({
            where: { filePath }
        })

        if (exists) continue

        await prisma.movie.create({
            data: {
                title,
                year,
                filePath,
                poster: null
            }
        })

        console.log(`✅ Added: ${title}`)
    }
}
