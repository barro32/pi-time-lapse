const moment = require('moment')
const fs = require('fs')
const { exec } = require('child_process')

const interval = 8000
const width = 1024
const height = 768
const quality = 6

let record = true
let shutterSpeed = 500000
let ISO = 100
const baseDir = '/home/pi/node/images/'
let dir
let image
let prevImage

const camera = {
    toggleRecord: (req, res) => {
        record = !record
        res.send(record)
    },
    setExposure: (req, res) => {
        if (exposure === exposureOpts.day) {
            exposure = exposureOpts.night
        } else {
            exposure = exposureOpts.day
        }
        res.send(exposure)
    },
    display: (req, res) => {
        const data = fs.readFileSync(`${dir}/${image}.jpg`)
        const img64 = Buffer.from(data).toString('base64')
        res.send(`<img src="data:image/jpeg;base64,${img64}">`)
    },
    takePicture: () => {
        if (record) {
            camera.checkDir()
            if (prevImage) camera.checkExposure(prevImage)
            prevImage = image
            image = moment().format('HH-mm-ss')
            console.log(`raspistill -n -o ${dir}/${image}.jpg -q ${quality} -w ${width} -h ${height} -ISO ${ISO} -ss ${shutterSpeed}`)
            exec(`raspistill -n -o ${dir}/${image}.jpg -q ${quality} -w ${width} -h ${height} -ISO ${ISO} -ss ${shutterSpeed}`).stderr.on('data', console.log)
        }
    },
    checkDir: () => {
        const newDir = baseDir + moment().format('YYYY-MM-DD')

        const createNewDir = dirName => {
            fs.mkdirSync(dirName)
            dir = dirName
        }

        if (!dir || dir !== newDir) {
            if (!fs.existsSync(newDir)) {
                createNewDir(newDir)
            } else {
                dir = newDir
            }
        }
    },
    checkExposure: (image) => {
        exec(`convert ${dir}/${image}.jpg -colorspace Gray -format "%[fx:image.mean]" info:`).stdout.on('data', camera.adjustExposure);
    },
    adjustExposure: (value) => {
        console.log(value, typeof value)
        if (Number(value) <= 0.1) {
            if (ISO < 800) ISO *= 2
        } else if (Number(value) >= 0.9) {
            if (ISO > 100) ISO /= 2
        } else if (Number(value <= 0.4)) {
            shutterSpeed = Math.floor(shutterSpeed * 1.1)
        } else if (Number(value) >= 0.5) {
            shutterSpeed = Math.floor(shutterSpeed * 0.9)
        }
    }
}

setInterval(camera.takePicture, interval)

module.exports = camera
