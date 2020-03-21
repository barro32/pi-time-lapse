// import dotenv from 'dotenv'
import express from 'express'
// dotenv.config()
const app = express()

import { toggleRecord, display } from './modules/camera.js'
// import controlPanel from './modules/control-panel'

app.get('/p', toggleRecord)
app.get('/photo', display)
// app.get('/cp', controlPanel)

app.listen(3000)

//ffmpeg -framerate 24 -pattern_type glob -i '*.jpg' -pix_fmt yuv420p vid.mp4
