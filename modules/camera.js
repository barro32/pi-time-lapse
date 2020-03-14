import { readFileSync, mkdirSync, existsSync } from 'fs'
import { exec } from 'child_process'
import fns from 'date-fns'

const interval = 7000
const width = 1024
const height = 768
const quality = 6

let record = true
let shutterSpeed = 50000
let iso = 800
const baseDir = '/home/pi/node/images/'
let dir
let image
let prevImage

let exTimeout = 0

export function toggleRecord(req, res) {
    record = !record
    res.send(record)
}
export function display(req, res) {
    const data = readFileSync(`${dir}/${prevImage}.jpg`)
    const img64 = Buffer.from(data).toString('base64')
    res.send(`<img src="data:image/jpeg;base64,${img64}">`)
}
function takePicture() {
    if (record) {
        checkDir()
        image = fns.format(new Date(), 'HH-mm-ss')
        console.log('iso', iso, 'ss', shutterSpeed)
        const command = `raspistill -n -o ${dir}/${image}.jpg -q ${quality} -w ${width} -h ${height} -ISO ${iso} -ss ${shutterSpeed} && echo ${image}`
        exec(command, (error, stdout, stderr) => {
            if (error) {
                console.log('Image Error:', error)
            } else {
                prevImage = stdout.replace(/\s/g, "")
                checkExposure(prevImage)
            }
        })
    }
    console.log('interval', (shutterSpeed / 1000) + interval)
    setTimeout(takePicture, (shutterSpeed / 1000) + interval)
}
function checkDir() {
    const newDir = baseDir + fns.format(new Date(), 'yyyy-MM-dd')

    const createNewDir = dirName => {
        mkdirSync(dirName)
        dir = dirName
    }

    if (!dir || dir !== newDir) {
        if (existsSync(newDir)) {
            dir = newDir
        } else {
            createNewDir(newDir)
        }
    }
}
function checkExposure(img) {
    console.log('t', exTimeout, 'img', img)
    if (exTimeout-- <= 0) {
        const command = `convert ${dir}/${img}.jpg -colorspace Gray -format "%[fx:image.mean]" info:`
        exec(command, (error, stdout, stderr) => {
            if (error) {
                console.log('Exposure Error:', error)
            } else {
                adjustExposure(stdout)
            }
        })
    }
}
function adjustExposure(value = 0.9) {
    const brightness = Number(value)
    console.log('brightness', value)
    const factor = (brightness - 1.5) * -1
    console.log('factor', factor)
    shutterSpeed = Math.floor(shutterSpeed * factor)
}

takePicture()
