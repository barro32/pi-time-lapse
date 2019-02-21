const fetch = require('node-fetch')

let ip
const getIP = async () => {
    const res = await fetch('http://checkip.amazonaws.com')
    const newIp = await res.text()
    if (newIp !== ip) {
        //email
        ip = newIp
        console.log(ip)
    }
}

module.exports = getIP
