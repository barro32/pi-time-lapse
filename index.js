const express = require('express')
const app = express()
const moment = require('moment')
const fs = require('fs')
const fetch = require('node-fetch')

const {exec} = require('child_process')

const interval = 7000
const rotation = 0
const width = 1024
const height = 768
const quality = 6
let exposure = '-ex auto'

let record = false
const root = '/home/pi/node/'
let dir
let name
let prev
let prev2

app.get('/p', (req, res) => {
	record = !record
	res.send(record)
})
app.get('/ex', (req, res) => {
	if (exposure === '-ex auto') {
		exposure = '-ex night -ISO 800 -ss 2000000'
		//exposure = '-ex night'
	} else {
		exposure = '-ex auto'
	}
	res.send(exposure)
})
app.get('/photo', (req, res) => {
	const data = fs.readFileSync(`${dir}/${prev2}.jpg`)
	const img64 = Buffer.from(data).toString('base64')
	res.send(`<img src="data:image/jpeg;base64,${img64}">`)
})
app.listen(3000)

const takePic = () => {
	if (record) {
		dir = root + moment().format('YYYY-MM-DD')
		if (!fs.existsSync(dir)){
			fs.mkdirSync(dir);
		}
		prev2 = prev
		prev = name
		name = moment().format('HH-mm-ss')
		exec(`raspistill -n -o ${dir}/${name}.jpg -q ${quality} -w ${width} -h ${height} -rot ${rotation} ${exposure}`)
	}
}
setInterval(takePic, interval)

let ip
const asyncIP = async () => {
    const res = await fetch('http://checkip.amazonaws.com')
    const newIp = await res.text()
    if(newIp !== ip) {
        //email
        ip = newIp
        console.log(ip)
    }
}

asyncIP()
//ffmpeg -framerate 24 -pattern_type glob -i '*.jpg' -pix_fmt yuv420p vid.mp4
