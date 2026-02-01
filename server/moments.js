const cloudinary=require("./cloudinary")
const multer=require('multer');
const User=require('./models/User');
const Channel=require('./models/Channel');
const mongoose = require("mongoose");



const upload = multer({ storage: multer.memoryStorage() });

module.exports=function (app){
app.post('/moments/:userid', upload.single("file"), async (req, res) => {
  
  const { userid } = req.params;
  const { moments_filetype, description } = req.body;
  console.log(userid, moments_filetype, description);
  try {
    const user = await User.findById(userid);
    if (!user) {//user in channel
      const user=await Channel.findById(userid)
      if(user){
          
         if (!user.moments) user.moments = [];
    let message = "";

    if (moments_filetype === "image" || moments_filetype === "video") {
      if (!req.file) {
        return res.status(400).json({ message: "File required" });
      }
      const uploadResult = await new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream(
          {
            resource_type: moments_filetype,
            folder: "moments_media",
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        ).end(req.file.buffer);
      });
      message = uploadResult.secure_url;
    }
     let viewed = [];
    if (req.body.viewed) {
      try {
        viewed = JSON.parse(req.body.viewed); 
      } catch (err) {
        viewed = [];
      }
    }
    const newMoment = {
      moments: message,
      description: description,
      moments_type: moments_filetype,
      date: new Date(),
      viewed: viewed,
      id: new mongoose.Types.ObjectId().toString(), 
    };
    user.moments.push(newMoment);
    await user.save();
    return res.status(200).json({
      message: "User Moments Saved Successfully",
      moments: user.moments,
      userid: user._id,
    });
      }else{
      return res.status(404).json({ message: "User Not Found" });}
    }//user in user
    if (!user.moments) user.moments = [];
    let message = "";

    if (moments_filetype === "image" || moments_filetype === "video") {
      if (!req.file) {
        return res.status(400).json({ message: "File required" });
      }
      const uploadResult = await new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream(
          {
            resource_type: moments_filetype,
            folder: "moments_media",
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        ).end(req.file.buffer);
      });
      message = uploadResult.secure_url;
    }
     let viewed = [];
    if (req.body.viewed) {
      try {
        viewed = JSON.parse(req.body.viewed); 
      } catch (err) {
        viewed = [];
      }
    }
    const newMoment = {
      moments: message,
      description: description || "",
      moments_type: moments_filetype,
      date: new Date(),
      viewed: viewed,
      id: new mongoose.Types.ObjectId().toString(), 
    };
    user.moments.push(newMoment);
    await user.save();
    res.status(200).json({
      message: "User Moments Saved Successfully",
      moments: user.moments,
      userid: user._id,
    });

  } catch(err) {
    console.error(err);
    res.status(500).json({
      message: "Internal Server error",
      error: err.message,
    });
  }
});


app.post("/moments/view/:userid/:momentid", async (req, res) => {
  const { userid, momentid } = req.params;
  const { viewedid, username, profilepic } = req.body;


  // Try User first
  let model = await User.findById(userid);
  let Model = User;

  if (!model) {
    model = await Channel.findById(userid);
    Model = Channel;
  }

  if (!model) {
    return res.status(404).json({ message: "User Not Found" });
  }

// 1️⃣ Remove existing view by same userId
await Model.findOneAndUpdate(
  { _id: userid, "moments._id": momentid },
  {
    $pull: {
      "moments.$.userviewed": { userId: viewedid }
    }
  },
  { runValidators: true }
);

// 2️⃣ Add / update view with full data
await Model.findOneAndUpdate(
  { _id: userid, "moments._id": momentid },
  {
    $push: {
      "moments.$.userviewed": {
        userId: viewedid,
        name: username,
        profilepic: profilepic
      }
    }
  },
  { runValidators: true }
);


  return res.json({ message: "Viewed added / updated" });
});


app.get('/getmoments/:userid/:contactid',async(req,res)=>{
  const {userid,contactid}=req.params;
  try{
      const user=await User.findById(userid);
      if(!user){//user fail check in channel
        const channeluser=await Channel.findById(userid)
        if(channeluser){//channeluser exists
        const contact=await User.findById(contactid);
        if(!contact){//contact fail in user
          const contact=await Channel.findById(contactid);
          if(contact){//contact in channel
         const moment=contact.moments.map((x)=>{
        const isview=x.viewed.some((y)=>y.toString()==userid)
        return isview;
      })
      if(isview){return res.status(200).json(moment,contactid)}
      else{
       return res.status(200).json(moment)
    }  }
        }//contact in user
      const moment=contact.moments.map((x)=>{
        const isview=x.viewed.some((y)=>y.toString()==userid)
        return isview;
      })
      if(isview){return res.status(200).json(moment,contactid)}
      else{
       return res.status(200).json(moment)
    }  
      }else{
        res.status(404).json({message:"User not found"})
      }
    
    }//both user and contact in user
      const contact=await User.findById(contactid);
      if(!contact){return res.status(404).json({message:"User Not Found"})}
      const moment=contact.moments.map((x)=>{
        const isview=x.viewed.some((y)=>y.toString()==userid)
        return isview;
      })
      if(isview){return res.status(200).json(moment,contactid)}
      else{
       return res.status(200).json(moment)
    }
  }catch(err){
    res.status(500).json({message:"Internal Server error",error:err.message})
  }
  
})

app.get("/getmoments3/:userid/:momentid",async(req,res)=>{
  try{
    const {userid,momentid}=req.params;
    const user=await User.findById(userid);
    if(!user){
      const user=await Channel.findById(userid);
      if(user){
        const mom= user.moments.id(momentid)
        if(!mom){
          return res.status(404).json({message:"Moments not found"})
        }
        return res.status(200).json(mom);
      }
      return res.status(404).json({message:"User not found"})
    }else if(user){
      const mom=user.moments.id(momentid)
      if(!mom){
        return res.status(404).json({message:"Moments not found"})
      }
      return res.status(200).json(mom)
    }
    return res.status(404).json({message:"User not found"})
  }catch(err){
     res.status(404).json({message:"Internal serverr error",error:err.message})
  }
})

app.delete("/deletemoments/:userid/:momentid",async(req,res)=>{
  const {userid,momentid}=req.params;
 
  try{
    const user=await User.findById(userid);
    if(user){
      const moment=user.moments.id(momentid);
      if (!moment) return res.status(404).json({ message: "Moment not found" });
      user.moments.pull({_id:momentid}) 
      await user.save()
      return res.status(200).json({message:"User Moment Deleted sucessfully"})
    }else if(!user){
      const user=await Channel.findById(userid);
      if(!user) return res.status(404).json({message:"user not found"});
      const moment=user.moments.id(momentid);
      if (!moment) return res.status(404).json({ message: "Moment not found" });
      user.moments.pull({_id:momentid})   
      await user.save()
      return res.status(200).json({message:"User Moment Deleted sucessfully"})
    }
  }catch(err){
    res.status(500).json({message:"Internal server error ",error:err.message})
  }
})




}