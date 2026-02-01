const mongoose = require("mongoose");

const messageschema= new mongoose.Schema({
  message:String,
  message_type:String,
  userid:String,
  date:String,

})

const chatSchema = new mongoose.Schema({
  message: [messageschema],
  userid: String,
  name:String,
  chatpersonid: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "Channel"
},
});

const  contactSchema= new mongoose.Schema({
  contactname: String,
  chatid: String,
});



const momentsschema=new mongoose.Schema({
    moments:String,
    date:String,
    moments_type:String,
    description:String,
    viewed:[String],
    userviewed:[
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "channeldatas" },
    name: String,
     profilepic:String
  }
]

})

const channelschema = new mongoose.Schema({
  name: String,
  phonenumber: { type: String, unique: true },
  about: String,
  contact: [contactSchema],
  chat: [chatSchema],
  profile: String,
  moments: [momentsschema],
  email: String,
  lastOnline: { type: Date, default: Date.now },
  isOnline: { type: Boolean, default: false },
  emailotp: Number,
otpExpiry: Date,

});
 
module.exports = mongoose.model("channeldatas", channelschema);

