const multer = require("multer");
const cloudinary = require("./cloudinary");
const User = require("./models/User");
const storage = multer.memoryStorage();
const upload = multer({ storage });
const Channel=require("./models/Channel")


console.log(process.env.CLOUD_NAME, process.env.API_KEY, process.env.API_SECRET_KEY);


module.exports = function (app) {
 app.post(
  "/chat/:userid/:anotheruserid",
  upload.single("file"),
  async (req, res) => {
    const { userid, anotheruserid } = req.params;

    let message_type = req.body.message_type;
    let message = req.body.message;
    let time = req.body.time; 
    let name = req.body.name1;
   

    const hasValidName = typeof name === "string" && name.trim() !== "";
    console.log(hasValidName,name)



    try {
      const user = await User.findById(userid);
      const anotheruser = await User.findById(anotheruserid);

      /* ================= MEDIA UPLOAD ================= */
      if (message_type === "image" || message_type === "video") {
        if (!req.file || !req.file.buffer) {
          return res.status(400).json({ message: "File required" });
        }

        const resourceType = message_type === "video" ? "video" : "image";

        const uploadResult = await new Promise((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            {
              folder: "chat-images",
              resource_type: resourceType,
            },
            (error, result) => {
              if (error) reject(error);
              else resolve(result);
            }
          );
          stream.end(req.file.buffer);
        });

        message = uploadResult.secure_url;
      }

      /* ================= TEXT VALIDATION ================= */
      if (message_type === "text" && (!message || message.trim() === "")) {
        return res.status(400).json({ message: "Text message required" });
      }

console.log(userid,anotheruserid)
         /* ================= SELF CHAT ================= */
      if (userid === anotheruserid) {
    
        if(user){
               const user=await User.findById(userid);
           const uservalidate=user.chat.find(c=>c.chatpersonid.toString()===anotheruserid);
      
      if(uservalidate){
          uservalidate.message.push({
            message,
            message_type,
            date: time,
            userid,
          });
        } else {
          user.chat.push({
            userid,
            chatpersonid: anotheruserid,
           
            message: [
              { message, message_type, date: time, userid },
            ],
          });


        }
       
      await user.save();
       const io = req.app.get("io");

      const socketMessage = {
        message,
        message_type,
        date: time,
        userid,
        chatpersonid: anotheruserid,
       
      };

     io.to(userid).emit("newMessage", socketMessage);
io.to(anotheruserid).emit("newMessage", socketMessage);

        return res
          .status(200)
          .json({ message: "Message saved to self chat" });

        }
         else{
       
          const user=await Channel.findById(userid);
           const uservalidate=user.chat.find(c=>c.chatpersonid.toString()===anotheruserid);
      
      if(uservalidate){
          uservalidate.message.push({
            message,
            message_type,
            date: time,
            userid,
          });
        } else {
          user.chat.push({
            userid,
            chatpersonid: anotheruserid,  
            message: [
              { message, message_type, date: time, userid },
            ],
          });
        }
       
       await user.save();
        const io = req.app.get("io");

      const socketMessage = {
        message,
        message_type,
        date: time,
        userid,
        chatpersonid: anotheruserid,
       
      };

      io.to(userid).emit("newMessage", socketMessage);
io.to(anotheruserid).emit("newMessage", socketMessage);

        return res
          .status(200)
          .json({ message: "Message saved to self chat" });
    }
  }
  



      /* ================= CHANNEL ↔ USER ================= */
    if(!user && !anotheruser){
      const user=await Channel.findById(userid);
      const channel=await Channel.findById(anotheruserid);

      const uservalidate=user.chat.find(c=>c.chatpersonid.toString()===anotheruserid);
      const channelvalidate=channel.chat.find(x=>x.chatpersonid.toString()==userid);
      if(uservalidate){
          uservalidate.message.push({
            message,
            message_type,
            date: time,
            userid,
          });
        } else {
          user.chat.push({
            userid,
            chatpersonid: anotheruserid,
           
            message: [
              { message, message_type, date: time, userid },
            ],
          });
        }
        if(channelvalidate){
          channelvalidate.message.push({
            message,
            message_type,
            date: time,
            userid,
          });
        } else {
          channel.chat.push({
            userid,
            chatpersonid: userid,
            name: hasValidName ? name : null,
            message: [
              { message, message_type, date: time, userid },
            ],
          });
        
      }
      await user.save();
      await channel.save();
       const io = req.app.get("io");

      const socketMessage = {
        message,
        message_type,
        date: time,
        userid,
        chatpersonid: anotheruserid,
        name: hasValidName ? name1 : null
      };

    io.to(userid).emit("newMessage", socketMessage);
io.to(anotheruserid).emit("newMessage", socketMessage);

        return res
          .status(200)
          .json({ message: "Message saved to self chat" });

    }else if(user && !anotheruser){
      const user =await User.findById(userid);
       const channel=await Channel.findById(anotheruserid);

      const uservalidate=user.chat.find(c=>c.chatpersonid.toString()===anotheruserid);
      const channelvalidate=channel.chat.find(x=>x.chatpersonid.toString()==userid);
      if(uservalidate){
          uservalidate.message.push({
            message,
            message_type,
            date: time,
            userid,
          });
        } else {
          user.chat.push({
            userid,
            chatpersonid: anotheruserid,
           
            message: [
              { message, message_type, date: time, userid },
            ],
          });
        }
        if(channelvalidate){
          channelvalidate.message.push({
            message,
            message_type,
            date: time,
            userid,
          });
        } else {
          channel.chat.push({
            userid,
            chatpersonid: userid,
           
            message: [
              { message, message_type, date: time, userid },
            ],
          });
        
      }
      await user.save();
      await channel.save();
       const io = req.app.get("io");

      const socketMessage = {
        message,
        message_type,
        date: time,
        userid,
        chatpersonid: anotheruserid,
        name: hasValidName ? name1 : null
      };

      io.to(userid).emit("newMessage", socketMessage);
io.to(anotheruserid).emit("newMessage", socketMessage);

        return res
          .status(200)
          .json({ message: "Message saved to self chat" });

    }else if(!user && anotheruser){
       const user =await Channel.findById(userid);
       const channel=await User.findById(anotheruserid);

      const uservalidate=user.chat.find(c=>c.chatpersonid.toString()===anotheruserid);
      const channelvalidate=channel.chat.find(x=>x.chatpersonid.toString()==userid);
      if(uservalidate){
          uservalidate.message.push({
            message,
            message_type,
            date: time,
            userid,
          });
        } else {
          user.chat.push({
            userid,
            chatpersonid: anotheruserid,
            name: hasValidName ? name : null,
            message: [
              { message, message_type, date: time, userid },
            ],
          });
        }
        if(channelvalidate){
          channelvalidate.message.push({
            message,
            message_type,
            date: time,
            userid,
          });
        } else {
          channel.chat.push({
            userid,
            chatpersonid: userid,
           
            message: [
              { message, message_type, date: time, userid },
            ],
          });
        
      }
      await user.save();
      await channel.save();
       const io = req.app.get("io");

      const socketMessage = {
        message,
        message_type,
        date: time,
        userid,
        chatpersonid: anotheruserid,
        name: hasValidName ? name1 : null
      };

     io.to(userid).emit("newMessage", socketMessage);
io.to(anotheruserid).emit("newMessage", socketMessage);

        return res
          .status(200)
          .json({ message: "Message saved to self chat" });
      
    }else if(user && anotheruser){
       const user =await User.findById(userid);
       const channel=await User.findById(anotheruserid);

      const uservalidate=user.chat.find(c=>c.chatpersonid.toString()===anotheruserid);
      const channelvalidate=channel.chat.find(x=>x.chatpersonid.toString()==userid);
      if(uservalidate){
          uservalidate.message.push({
            message,
            message_type,
            date: time,
            userid,
          });
        } else {
          user.chat.push({
            userid,
            chatpersonid: anotheruserid,
           
            message: [
              { message, message_type, date: time, userid },
            ],
          });
        }
        if(channelvalidate){
          channelvalidate.message.push({
            message,
            message_type,
            date: time,
            userid,
          });
        } else {
          channel.chat.push({
            userid,
            chatpersonid: userid,
           
            message: [
              { message, message_type, date: time, userid },
            ],
          });
        
      }
      await user.save();
      await channel.save();
       const io = req.app.get("io");

      const socketMessage = {
        message,
        message_type,
        date: time,
        userid,
        chatpersonid: anotheruserid,
    
      };

      io.to(userid).emit("newMessage", socketMessage);
        io.to(anotheruserid).emit("newMessage", socketMessage);

        return res
          .status(200)
          .json({ message: "Message saved to self chat" });

    }

    } catch (err) {
      console.error(err);
      return res.status(500).json({
        message: "Server error",
        error: err.message,
      });
    }
  }
);



app.delete("/deletechat/:userid/:chatid",async(req,res)=>{
     const {userid,chatid}=req.params;
     try{
      const result = await User.updateOne(
      { _id: userid },
      { $pull: { chat: { _id: chatid } } }
    );
    if (result.matchedCount === 0) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ message: "Chat deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
})

app.get("/getchat/:userid/:contactid",async(req,res)=>{
  const {userid,contactid}=req.params;
  console.log(userid,contactid)
  try{
     const user=await User.findById(userid);
     if(!user){
      const channeluser=await Channel.findById(userid);
      if(!channeluser){
        return res.status(404).json({message:"User Not exists"})
      }
      const contactuser1=await Channel.findById(userid);
      if(contactuser1){
        const validchat1=contactuser1.chat.find(x=>x.chatpersonid.toString()==contactid&&x.userid.toString()==userid);
        if(!validchat1){return res.status(404).json({message:"chat Doesn't exists"})}
        const schema=validchat1.message.slice().sort((a,b)=>new Date(b.date)-new Date(a.date));
        return res.status(200).json({message:"Message get sucessfully",schema})
      }else{
           const contactuser2=await User.findById(contactid);
           if(contactuser2){
        const validchat1=contactuser2.chat.find(x=>x.chatpersonid.toString()==contactid&&x.userid.toString()==userid);
        if(!validchat1){return res.status(404).json({message:"chat Doesn't exists"})}
        const schema=validchat1.message.slice().sort((a,b)=>new Date(b.date)-new Date(a.date));
        return res.status(200).json({message:"Message get sucessfully",schema})
      }
      }
     }

     const contactuser=await User.findById(contactid);
     if(!contactuser){
      const contactuser7=await Channel.findById(contactid);
           if(contactuser7){
        const validchat1=user.chat.find(x=>x.chatpersonid.toString()==contactid&&x.userid.toString()==contactid);
        if(!validchat1){return res.status(404).json({message:"chat Doesn't exists"})}
        const schema=validchat1.message.slice().sort((a,b)=>new Date(b.date)-new Date(a.date));
        return res.status(200).json({message:"Message get sucessfully",schema}) 
    }
  }
     const validchat=user.chat.find(c=>c.chatpersonid.toString()==contactid && c.userid.toString()==contactid);
     if(!validchat){
      
       const validchat=user.chat.find(c=>c.chatpersonid.toString()==contactid && c.userid.toString()==userid);
     if(!validchat){
      return res.status(404).json({message:"Chat doesn't exist"})
     }
    const schema = validchat.message.slice().sort((a, b) => new Date(b.date) - new Date(a.date));
    return res.status(200).json({message:"Message get sucessfully",schema})
    
    }
     const schema = validchat.message.slice().sort((a, b) => new Date(b.date) - new Date(a.date));
     res.status(200).json({message:"Message get sucessfully",schema})

  }catch(err){
    console.log(err)
    res.status(500).json({message:"Server error",error:err.message})
  }
})

app.get("/getfullchat/:userid", async (req, res) => {
  const { userid } = req.params;

  try {
    const user = await User.findById(userid);
    if (!user) {
      const user=await Channel.findById(userid);
      if(!user){
        return res.status(404).json({message:"User not Found"})
      }
    const chatData = await Channel.aggregate([
      { $match: { _id: user._id } },
      { $unwind: "$chat" },
      {
        $addFields: {
          chatpersonObjectId: {
            $toObjectId: "$chat.chatpersonid"
          }
        }
      },
      {
        $lookup: {
          from: Channel.collection.name,
          localField: "chatpersonObjectId",
          foreignField: "_id",
          as: "chatperson"
        }
      },
      {
        $unwind: {
          path: "$chatperson",
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $addFields: {
          lastmessage: { $arrayElemAt: ["$chat.message", -1] }
        }
      },
      {
        $project: {
          _id: 0,
          chatpersonid: "$chat.chatpersonid",
          name: {
            $ifNull: ["$chat.name", "$chatperson.phonenumber"]
          },
          profile: "$chatperson.profile",
          lastmessage: "$lastmessage.message",
          time: "$lastmessage.date",
          phonenumber: "$chatperson.phonenumber",
          isonline: { $ifNull: ["$chatperson.isOnline", false] },
         lastseen: {
        $ifNull: [
          { $toString: { $ifNull: ["$chatperson.lastOnline", ""] } },
          ""
        ]
      }
        }
      },
      { $sort: { time: -1 } }
    ]);

    return res.status(200).json(chatData);
    }
const chatData = await User.aggregate([
  { $match: { _id: user._id } },
  { $unwind: "$chat" },
  {
    $addFields: {
      chatpersonObjectId: { $toObjectId: "$chat.chatpersonid" }
    }
  },

  
  {
    $lookup: {
      from: User.collection.name,
      localField: "chatpersonObjectId",
      foreignField: "_id",
      as: "userperson"
    }
  },
  { $unwind: { path: "$userperson", preserveNullAndEmptyArrays: true } },

 
  {
    $lookup: {
      from: Channel.collection.name,
      localField: "chatpersonObjectId",
      foreignField: "_id",
      as: "channelperson"
    }
  },
  { $unwind: { path: "$channelperson", preserveNullAndEmptyArrays: true } },

  { $addFields: { lastmessage: { $arrayElemAt: ["$chat.message", -1] } } },

{
  $project: {
    _id: 0,
    chatpersonid: "$chat.chatpersonid",

    
    name: {
      $cond: [
        { $gt: [{ $strLenCP: { $ifNull: ["$chat.name", ""] } }, 0] },
        "$chat.name",
        { $ifNull: ["$userperson.phonenumber", "$channelperson.phonenumber"] }
      ]
    },

    lastmessage: "$lastmessage.message",
    time: "$lastmessage.date",

     profile: { $ifNull: ["$userperson.profile", "$channelperson.profile"] },
    phonenumber: { $ifNull: ["$userperson.phonenumber", "$channelperson.phonenumber"] },

  
    isonline: { $ifNull: ["$userperson.isOnline", "$channelperson.isOnline", false] },

    lastseen: { $ifNull: ["$userperson.lastOnline", "$channelperson.lastOnline"] }
  }
}
,

  { $sort: { time: -1 } }
]);



 
    res.status(200).json(chatData);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
});

app.delete("/deletemessage",async(req,res)=>{
  const {userid,chatpersonid,messageid}=req.body;
  try{
    const user=await User.updateOne(
      {_id:userid,
        "chat.chatpersonid":chatpersonid
      },
      {$pull:{
            "chat.$.message":{_id:messageid}
      }}
    );
    if(user.modifiedCount==0){
      res.status(404).json({message:"Message Not Found"})
    }
    res.status(200).json({message:"Message Deleted Successfully",user})
  }catch(err){
    res.status(500).json({message:"Internal Server Error",error:err.message})
  }
})


}