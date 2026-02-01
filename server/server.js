const express = require("ress");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const jwt = require("jsonwebtoken");
const otpGenerator = require("otp-generator");
const twilio = require("twilio");
const cloudinary = require("cloudinary").v2;

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

const multer = require("multer");
const storage = multer.memoryStorage();
const upload = multer({ storage });

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});


mongoose
  .connect(process.env.MONGODB_URL)
  .then(() => console.log("Database connected successfully"))
  .catch((err) => console.log(err));



const messageschema= new mongoose.Schema({
  message:String,
  message_type:String,
  userid:String,

})

const chatSchema = new mongoose.Schema({
  message: [messageschema],
  userid: String,
  chatpersonid: String,
});

const  contactSchema= new mongoose.Schema({
  contactname: String,
  chatid: String,
});

const userSchema = new mongoose.Schema({
  name: String,
  phonenumber: { type: String, unique: true },
  about: String,
  contact: [contactSchema],
  chat: [chatSchema],
  profile: String,
  moment: String,
  email: String,
});

const User = mongoose.model("userdatas", userSchema);
const channel=mongoose.model("channeldata",userSchema);


const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);


 


function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: "Token missing" });
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(403).json({ message: "Invalid or expired token" });
  }
}


app.get("/", (req, res) => {
  res.send("OTP Login Server Running");
});


app.post("/request-otp", async (req, res) => {
  const { phonenumber } = req.body;
  if (!phonenumber) return res.status(400).json({ message: "Phone number required" });

  const fullNumber = phonenumber.startsWith("+") ? phonenumber : `+91${phonenumber}`;

  try {
    await client.verify.v2.services(process.env.TWILIO_VERIFY_SID)
      .verifications.create({
        to: fullNumber,
        channel: "sms",
      });

    res.json({ message: "OTP sent successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to send OTP", error: err.message });
  }
});




app.post("/verify-otp", async (req, res) => {
  const { phonenumber, otp } = req.body;

  const fullNumber = phonenumber.startsWith("+")
    ? phonenumber
    : `+91${phonenumber}`;
try{
  const check = await client.verify.v2
    .services(process.env.TWILIO_VERIFY_SID)
    .verificationChecks.create({
      to: fullNumber,
      code: otp, 
    });

if (check.status !== "approved") {
      return res.status(400).json({ message: "Invalid OTP" });
    }
    let user = await User.findOne({ phone: fullNumber });
    if (!user) {
      user = await User.create({ phone: fullNumber });
    }
    const token = jwt.sign(
      { userId: user._id }, 
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );
    res.json({
      message: "OTP verified",
      token,
      userId: user._id,
    })}catch (err) {
    console.error(err);
    res.status(500).json({ message: "OTP verification failed", error: err.message });
  }
});

app.put("/userdata/:id",async(req,res)=>{
  const {name,email,about,profile}=req.body
  const id=req.params.id;
  try{
    const user=await User.findById(id);
    if(!user) return res.status(404).json({message:"User not found."})
    user.name=name;
    user.email=email;
    user.about=about;
    user.profile=profile;
    await user.save();
    res.status(200).json({user,message:'user add Sucessfully'});
  }catch(err){
  
    res.status(200).json({message:"Server error",error:err.message})
  }
})

app.post("/chat/:userid/:anotheruserid",upload.single("file"),async(req,res)=>{
  const {userid,anotheruserid}=req.params;
   let { message_type } = req.body;
    let message = req.body.message;
  try{
    const user=await User.findById(userid);
    if(!user){ return res.status(404).json({message:"User Not Found"})}
    if (message_type === "image" || message_type === "video") {
        if (!req.file)
          return res.status(400).json({ message: "File required" });

        const uploadResult = await new Promise((resolve, reject) => {
          cloudinary.uploader.upload_stream(
            {
              resource_type: message_type,
              folder: "chat_media",
            },
            (error, result) => {
              if (error) reject(error);
              else resolve(result);
            }
          ).end(req.file.buffer);
        });
        message = uploadResult.secure_url; 
      }
    const validchat=user.chat.find(c=>c.chatpersonid==anotheruserid);
    if(!validchat){
       user.chat.push({
        userid:userid,
        chatpersonid:anotheruserid,
        message:[
          {
            message:message,
            message_type:message_type,
            userid:userid,
          }
        ]
       });
       await user.save();
       return res.status(200).json({message:"Chat Created & message saved"})
    }else{
      validchat.message.push({
        message:message,
        message_type:message_type,
        userid:userid,
      });
      await user.save();
      return res.status(200).json({message:"message saved"})
    }
  }catch(err){
    res.status(500).json({message:"Server error",error:err.message})
  }
})





app.get("/profile", authMiddleware, async (req, res) => {
  const user = await User.findById(req.user.userId).select("-__v");
  res.json(user);
});









app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});
