const express = require('express')
const createApp = require('./src/app')

module.exports = createApp(express())
