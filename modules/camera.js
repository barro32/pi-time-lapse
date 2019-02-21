const moment = require('moment')
const fs = require('fs').promises
const { exec } = require('child_process')

const interval = 7000
const rotation = 0
const width = 1024
const height = 768
const quality = 6

let record = false
let exposure = '-ex auto'
const imageDir = '/home/pi/node/images'
let dir
let name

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
    display: async (req, res) => {
        const data = await fs.readFile(`${dir}/${name}.jpg`)
        const img64 = Buffer.from(data).toString('base64')
        res.send(`<img src="data:image/jpeg;base64,${img64}">`)
    },
    takePicture: async () => {
        if (record) {
            try {
                dir = imageDir + moment().format('YYYY-MM-DD')
                const dirExists = await fs.stat(dir)
                console.log(dirExists);
                if (!dirExists) await fs.mkdir(dir)

                name = moment().format('HH-mm-ss')
                exec(`raspistill -n -o ${dir}/${name}.jpg -q ${quality} -w ${width} -h ${height} -rot ${rotation} ${exposure}`)
            } catch (error) {
                console.log(error)
            }
        }
    }
}

setInterval(camera.takePicture, interval)

module.exports = camera
