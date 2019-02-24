const moment = require('moment')
const fs = require('fs')
const { exec } = require('child_process')

const interval = 7000
const rotation = 0
const width = 1024
const height = 768
const quality = 6

let record = false
let exposure = '-ex auto'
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
        if (exposure === '-ex auto') {
            exposure = '-ex night -ISO 800 -ss 2000000'
        } else {
            exposure = '-ex auto'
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
            prevImage = image
            image = moment().format('HH-mm-ss')
            exec(`raspistill -n -o ${dir}/${image}.jpg -q ${quality} -w ${width} -h ${height} -rot ${rotation} ${exposure}`)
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
    checkExposure: () => {
        exec('convert <image> -colorspace Gray -format "%[fx:image.mean]" info:')
    }
}

setInterval(camera.takePicture, interval)

module.exports = camera
