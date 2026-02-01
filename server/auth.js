const jwt = require("jsonwebtoken");
const twilio = require("twilio");
const Channel=require("./models/Channel")
const User = require("./models/User");
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS, // app password
  },
});

module.exports = function (app) {
  const client = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
  );

  app.post("/request-otp", async (req, res) => {
    const { phonenumber,usercheck } = req.body;
    console.log(phonenumber)
     if (!phonenumber) {
    return res.status(400).json({ message: "Phone number is required" });
  }
   const full = phonenumber.startsWith("+") ? phonenumber : `+91${phonenumber}`;
  if(usercheck){
    const channel=await Channel.findOne({phonenumber:full});
    if(channel){
      return res.status(200).json({message:"User alerady exist in Channel"});
    }
  }

   

    await client.verify.v2.services(process.env.TWILIO_VERIFY_SID)
      .verifications.create({ to: full, channel: "sms" });

    res.json({ message: "OTP sent" });
  });

  app.post("/verify-otp", async (req, res) => {
    const { phonenumber, otp } = req.body;
    const full = phonenumber.startsWith("+") ? phonenumber : `+91${phonenumber}`;
try
   { const check = await client.verify.v2.services(process.env.TWILIO_VERIFY_SID)
      .verificationChecks.create({ to: full, code: otp });

    if (check.status !== "approved")
      return res.status(400).json({ message: "Invalid OTP",success:false });

    let channel=await Channel.findOne({phonenumber:full});
    if(channel) return res.status(400).json({message:"User already exist in Normal User account"})

    let user = await User.findOne({ phonenumber: full });
    if (!user) user = await User.create({ phonenumber: full });
  


    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET);
    res.json({ token, userId: user._id,success:true });}
    catch(err){
      
      res.status(404).json({message:"invalid",error:err.message})
    }
  });


    app.post("/channelverify-otp", async (req, res) => {
    const { phonenumber, otp } = req.body;
    const full = phonenumber.startsWith("+") ? phonenumber : `+91${phonenumber}`;

    const check = await client.verify.v2.services(process.env.TWILIO_VERIFY_SID)
      .verificationChecks.create({ to: full, code: otp });

    if (check.status !== "approved")
      return res.status(400).json({ message: "Invalid OTP",success:false });

    const user=await User.findOne({phonenumber:full})
    if(user){
      return res.status(400).json({ message: "Invalid OTP",success:false });
    }
    if (check.status == "approved")
      return res.status(200).json({ message: "valid OTP",success:true });
   
  });

app.post("/new", async (req, res) => {
  const { phonenumber } = req.body;
  const full = phonenumber.startsWith("+") ? phonenumber : `+91${phonenumber}`;
  console.log(full);

  let user = await User.findOne({ phonenumber: full });
  
  if (user) {
    // user exists, return its id
    return res.status(200).json({ message: "User exists", success: true, userId: user._id });
  } else {
    // create new user and save it to a variable
    const contact=await Channel.findOne({phonenumber:full})
    if(contact){
      return res.status(200).json({ message: "User exists created", success: false });
    }
    user = await User.create({ phonenumber: full });
    return res.status(200).json({ message: "User created", success: true, userId: user._id });
  }
});


app.post("/new1", async (req, res) => {
  const { phonenumber } = req.body;
  const full = phonenumber.startsWith("+") ? phonenumber : `+91${phonenumber}`;
  console.log(full);

  let user = await Channel.findOne({ phonenumber: full });
  
  if (user) {
    // user exists, return its id
    
    return res.status(200).json({ message: "User exists", success: true, userId: user._id });
  } else {
    // create new user and save it to a variable
    let user1= await User.findOne({phonenumber:full});
    if(user1){
      return res.status(200).json({ message: "User exists in User Account", success: false });
    }
    user = await Channel.create({ phonenumber: full });
    return res.status(200).json({ message: "User created", success: true, userId: user._id });
  }
});

app.post("/channelverify-otp1", async (req, res) => {
    const { phonenumber } = req.body;
    const full = phonenumber.startsWith("+") ? phonenumber : `+91${phonenumber}`;


    const user=await Channel.findOne({phonenumber:full})
    if(user){
      return res.status(200).json({success:true });
    }
     return res.status(200).json({ success: false });
  });


app.post("/send-email-otp", async (req, res) => {
  const { email,phonenumber } = req.body;
   const full = phonenumber.startsWith("+") ? phonenumber : `+91${phonenumber}`;



  try {
    // 1️⃣ Find or create user 
    let user = await Channel.findOne({ phonenumber:full });

    
    if (!user ) {
      return res.status(404).json({message:"User Not found or Email Invaild"})
    }
    
if (user.email) {
  if (user.email !== email) {
    return res.status(404).json({
      message: "User not found or Email Invalid",
    });
  }
}
    



    const otp = Math.floor(100000 + Math.random() * 900000);

  
    user.emailotp = otp;
    user.otpExpiry = Date.now() + 5 * 60 * 1000;
    await user.save();

    await transporter.sendMail({
      from: `"ETE App" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Email Verification OTP",
      html: `
        <h2>Your OTP: ${otp}</h2>
        <p>ETE Login OTP Verification</p>
        <p>Valid for 5 minutes</p>
      `,
    });

    return res.json({
      success: true,
      message: "OTP sent successfully",
    });

  } catch (err) {
    console.error("SEND OTP ERROR:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to send OTP",
    });
  }
});

app.post("/emailchannelverify-otp", async (req, res) => {
  const { email, otp, phonenumber } = req.body;
  console.log("error")

  if (!phonenumber || !otp || !email) {
    return res.status(400).json({ message: "Missing fields" });
  }

  const full = phonenumber.startsWith("+")
    ? phonenumber
    : `+91${phonenumber}`;
console.log(full,otp,email)
  try {
    const user = await Channel.findOne({ phonenumber: full });

    if (!user)
      return res.status(404).json({ message: "User not found" });

    if (!user.emailotp || !user.otpExpiry)
      return res.status(400).json({ message: "OTP not generated" });

    if (user.otpExpiry < Date.now())
      return res.status(400).json({ message: "OTP expired" });

    if (user.emailotp !== Number(otp))
      return res.status(400).json({ message: "Invalid OTP" });

    user.emailotp = null;
    user.otpExpiry = null;
    user.email = email;

    await user.save();

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      success: true,
      message: "Email verified",
      token,
      userId: user._id,
    });

  } catch (err) {
    console.error("VERIFY OTP ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});



app.post("/switch-to-channel", async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    const existingChannel = await Channel.findOne({
      phonenumber: user.phonenumber
    });

    if (existingChannel) {
      return res.status(400).json({
        message: "Channel already exists for this user"
      });
    }
    const channel = new Channel({
      name: user.name,
      phonenumber: user.phonenumber,
      about: user.about,
      contact: user.contact,
      chat: user.chat,
      profile: user.profile,
      moment: user.moments,
      email: user.email
    });
    await channel.save();
    user.contact = [];
    user.chat = [];
    user.moments = [];

    await user.save();

    res.json({
      message: "Successfully switched to channel",
      channelId: channel._id
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

app.delete("/deleteuser/:userid",async(req,res)=>{
  const {userid}=req.params;
   const { phonenumber, otp } = req.body;
   console.log(userid,phonenumber,otp)
    const full = phonenumber.startsWith("+") ? phonenumber : `+91${phonenumber}`;
  try{
      const deleteuser=await User.findByIdAndDelete(userid);
       const check = await client.verify.v2.services(process.env.TWILIO_VERIFY_SID)
      .verificationChecks.create({ to: full, code: otp });
       if (check.status !== "approved")
      return res.status(400).json({ message: "Invalid OTP",success:false });
      if(deleteuser){
      return res.status(200).json({message:"User Deleted Successfully",success:true})
    }
   
      const deletechannaluser=await Channel.findByIdAndDelete(userid);
     if(deletechannaluser){
      return res.status(200).json({success:true,message:"User Deleted Successfully"})
   }
   return res.status(404).json({message:"User Not found",success:false})
    
  }catch(err){
    res.status(500).json({message:"Internal server erro ",error:err.message,success:false})
  }
})

app.delete("/deleteuser1/:userid",async(req,res)=>{
  const {userid}=req.params;
   const { phonenumber, otp } = req.body;
    const full = phonenumber.startsWith("+") ? phonenumber : `+91${phonenumber}`;
  try{
      const deleteuser=await User.findByIdAndDelete(userid);
     
       if (otp !== "123")
      return res.status(400).json({ message: "Invalid OTP",success:false });
      if(deleteuser){
      return res.status(200).json({message:"User Deleted Successfully",success:true})
    }
   
      const deletechannaluser=await Channel.findByIdAndDelete(userid);
     if(deletechannaluser){
      return res.status(200).json({success:true,message:"User Deleted Successfully"})
   }
   return res.status(404).json({message:"User Not found",success:false})
    
  }catch(err){
    res.status(500).json({message:"Internal server erro ",error:err.message,success:false})
  }
})

app.post("/request-otp1", async (req, res) => {
    const { phonenumber } = req.body;
   
   try
    { if (!phonenumber) {
    return res.status(400).json({ message: "Phone number is required",sucess:false});
  }
    const full = phonenumber.startsWith("+") ? phonenumber : `+91${phonenumber}`;

    await client.verify.v2.services(process.env.TWILIO_VERIFY_SID)
      .verifications.create({ to: full, channel: "sms" });

    res.json({ message: "OTP sent" ,success:true});
}catch(err){
  console.log(err);
}
  });

  app.delete("/delete/:userid",async(req,res)=>{
      const {userid}=req.params;
      try{
        const user1=await User.findById(userid);
        if(user1){
        const user=await User.findByIdAndDelete(userid);
        return res.status(200).json({message:"User find By id and deleted"})
        }
        const channel=await Channel.findById(userid);
        if(channel){
          const user=await Channel.findByIdAndDelete(userid)
          return res.status(200).json({message:"user find By id and Deleted"})
        }
       return res.status(404).json({message:"User Not Found"})

      }catch(err){
        res.status(500).json({message:"Internal server error",error:err.message})
      }
  })
  
};
