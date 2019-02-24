const moment = require('moment')
const fs = require('fs')
const { exec } = require('child_process')

const interval = 7000
const rotation = 0
const width = 1024
const height = 768
const quality = 6

let record = true
let shutterSpeed = '1000000'
let exposureOpts = { day: 'auto', night: `night -ISO 800` }
let exposure = exposureOpts.night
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
            console.log(`raspistill -n -o ${dir}/${image}.jpg -q ${quality} -w ${width} -h ${height} -rot ${rotation} -ex ${exposure} -ss ${shutterSpeed}`)
            exec(`raspistill -n -o ${dir}/${image}.jpg -q ${quality} -w ${width} -h ${height} -rot ${rotation} -ex ${exposure} -ss ${shutterSpeed}`).stderr.on('data', console.log)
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
        console.log(image)
        exec(`convert ${dir}/${image}.jpg -colorspace Gray -format "%[fx:image.mean]" info:`).stdout.on('data', camera.adjustExposure);
    },
    adjustExposure: (value) => {
        console.log(value)
        if (Number(value <= 0.4)) {
            shutterSpeed = Number(shutterSpeed) * 0.9
        } else if (Number(value) >= 0.6) {
            shutterSpeed = Number(shutterSpeed) * 1.1
        }
    }
}

setInterval(camera.takePicture, interval)

module.exports = camera
