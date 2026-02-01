const jwt = require("jsonwebtoken");
const User = require("./models/User");
const Channel=require("./models/Channel")
const multer = require("multer");
const storage = multer.memoryStorage();
const upload = multer({ storage });
const cloudinary = require("./cloudinary");



function auth(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token" });
  req.user = jwt.verify(token, process.env.JWT_SECRET);
  next();
}  

module.exports = function (app) {

app.put("/userdata1/:id", upload.single("profile"), async (req, res) => {
  const { id } = req.params;
  let profileUrl = "";

  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ success: false, message: "File required" });
    }
    const uploadResult = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "profile-images",
          resource_type: "image",
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      stream.end(req.file.buffer);
    });

    profileUrl = uploadResult.secure_url;
    

    const user=await User.findById(id);
    if(!user){
      const channel=await Channel.findById(id);
      if(!channel){
        return res.status(404).json({message:"User Not found",success:false})
      }
      channel.profile=profileUrl;
      await channel.save();
      return res.status(201).json({message:"User update profile successfully",success:true})
    }else{
      const user=await User.findById(id);
      if(!user){
        return res.status(404).json({message:"User Not Found",success:false})
      }
      user.profile=profileUrl;
      await user.save();
      return res.status(201).json({message:"User update profile successfully",success:true})
    }

  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: "Upload failed", error: err.message });
  }
});



  app.put("/userdata/:id", upload.single("file"), async (req, res) => {
    const user = await User.findById(req.params.id);
    try{
    if(!user){
      const channel= await Channel.findById(req.params.id);
      if(!channel){
        return res.status(404).json({message:"User Not Found",success:false})
      }
      object.assign(channel,req.body)
      await channel.save();
      return res.status(201).json({message:"User updated",success:true})
    }
    else{
    Object.assign(user, req.body);
    await user.save();
    return res.status(201).json({ message: "User updated" ,success:true});
    }
    
  }catch(err){
    res.status(500).json({message:"Internal Server Error",error:err.message})
  }
  });

  app.get("/profile", auth, async (req, res) => {
    const user = await User.findById(req.user.userId);
    if(!user){
      const channel=await Channel.findById(req.channel.userID)
      return res.json(channel)
    }
    res.json(user);
  }); 

  app.get("/getuser/:userid",async(req,res)=>{
    const userid=req.params.userid;
    try{
      const user=await User.findById(userid)
      if(user){
        const user=await User.findById(userid)
       return res.status(200).json(user)
      }
      else{
    
     const channel=await Channel.findById(userid)
        if(!channel) return res.status(404).json({message:"User Not found"})
        return res.status(200).json(channel)
      }
  }catch(err){
    res.status(500).json({message:"Internal Server Error",error:err.message})
  }

  })
  
 app.get('/user',async(req,res)=>{
    try{
        const list=await User.find();
        res.status(200).json(list)
    }catch(err){
        console.error(err)
    }
})

 app.get('/channel',async(req,res)=>{
    try{
        const list=await Channel.find();
        res.status(200).json(list)
    }catch(err){
        console.error(err)
    }
})


app.post("/user/offline", async (req, res) => {
 await User.findByIdAndUpdate(req.body.userid, {
    isOnline: false,
    lastOnline: new Date(),
  });
  await Channel.findByIdAndUpdate(req.body.userid,{
    isOnline:false,
    lastOnline:new Date(),
  })
  res.sendStatus(200);
});

app.post("/user/online", async (req, res) => {
  await User.findByIdAndUpdate(req.body.userid, {
    isOnline: true,
  });
  await Channel.findByIdAndUpdate(req.body.userid,{
    isOnline:true,
  });
  res.sendStatus(200);
});


};
