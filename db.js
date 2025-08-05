const mongoose = require('mongoose')
const mongooseURL = "mongodb://localhost:27017/inotebook"

const connectToMongoose = async () => {
    await mongoose.connect(mongooseURL);
    console.log("Connected to mongoose");
}
module.exports = connectToMongoose;
