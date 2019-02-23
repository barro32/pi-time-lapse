require('dotenv').config()
const express = require('express')
const app = express()

const camera = require('./modules/camera')
require('./modules/ip')

app.get('/p', camera.toggleRecord)
app.get('/ex', camera.setExposure)
app.get('/photo', camera.display)

app.listen(3000)

//ffmpeg -framerate 24 -pattern_type glob -i '*.jpg' -pix_fmt yuv420p vid.mp4
