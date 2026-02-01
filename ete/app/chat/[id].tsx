import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  SafeAreaView,
  TextInput,
  TouchableOpacity,
  Keyboard,
  Platform,
  Animated,
  Modal,
  Pressable,
  ImageBackground,
  ScrollView
} from "react-native";
import { Image,Dimensions } from "react-native";
import { Video, ResizeMode } from "expo-av";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import * as ImagePicker from "expo-image-picker";
  import { useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { Image as ExpoImage } from "expo-image";
import CryptoJS from "crypto-js";
import { formatLastSeen } from "../subfunctions/time";
import { io } from "socket.io-client";


const socket = io(process.env.EXPO_PUBLIC_API_URL!, {
  transports: ["websocket"],
});



  const SECRET_KEY =process.env.EXPO_PUBLIC_Secret_Key; // 🔐 move to env in production

if (!SECRET_KEY) {
  throw new Error("SECRET_KEY is missing");
}
export const encryptText = (text: string) => {
  return CryptoJS.AES.encrypt(text, SECRET_KEY).toString();
};

export const decryptText = (cipher: string) => {
  const bytes = CryptoJS.AES.decrypt(cipher, SECRET_KEY);
  return bytes.toString(CryptoJS.enc.Utf8);
};




interface ChatMessage {
  text: string;
  sender: string;
  message_type: string;
  time: string;
  
 
}

export default function ChatScreen() {



  const router = useRouter();
  const [visible, setVisible] = useState(false);
const [imgUri, setImgUri] = useState<string | null>(null);


  const params = useLocalSearchParams<{
    id?: string;
    profile?:string;
    name?: string;
    time?: string;
     lastseen?:string;
  isonline?:string;
  }>();

  const name = params.name;
    const name1 = params.name;
    const profile=params.profile;
  

  const time = params.time;
  const id=params.id;
 const isonline =params.isonline === "true";

  const lastseen=params?.lastseen;


  const flatListRef = useRef<FlatList>(null);
const [showOption,setShowOption]=useState(false)
  const api = process.env.EXPO_PUBLIC_API_URL;
  const [list, setList] = useState<any[]>([]);
  const [visibleVideo,setVisibleVideo]=useState(false)

  const [usid, setUsid] = useState<string>("");

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");

  const keyboardHeight = useRef(new Animated.Value(0)).current;
const screenWidth = Dimensions.get("window").width;
const screenHeight = Dimensions.get("window").height;

 const pickMedia = async () => {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    alert("Permission required");
    return;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images", "videos"], // proper array
    quality: 1,
  });

  if (!result.canceled) {
    const asset = result.assets[0];
    const fileType = asset.uri.split(".").pop();
    const messageType = asset.type === "video" ? "video" : "image";
    const time = new Date().toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

    const newMessage: ChatMessage = {
      text: asset.uri,
      sender: usid,
      message_type: messageType,
      time,
    };

    const formData = new FormData();
   const mimeType =
  messageType === "video" ? "video/mp4" : "image/jpeg";

formData.append("file", {
  uri: asset.uri,
  name: `file.${fileType}`,
  type: mimeType,
} as any);

    formData.append("message_type", messageType);
    formData.append("time", time);
    formData.append("name", name ?? "");

    try {
      await axios.post(`${api}/chat/${usid}/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setMessages((prev) => [newMessage, ...prev]);
      flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
    } catch (err) {
    
      alert("Failed to upload media");
    }
  }
};



      const fetchdetails = async () => {
      const userid = await AsyncStorage.getItem("userid");
      if (!userid) return;
      setUsid(userid);
      

      const res = await axios.get(`${api}/getchat/${userid}/${id}`, {
  validateStatus: status => status === 200 || status === 404,
});


if (res.status === 404) {
  // Chat does not exist → normal case
  setList([]);
  setMessages([]);
  return;
}

      setList(res.data.chat);

      const chatArray = Array.isArray(res.data?.schema)
        ? res.data.schema
        : [];
        

      const formattedMessages: ChatMessage[] = chatArray.map((x: any) => ({
        text:x.message_type=='text'? decryptText(x.message):x.message,
        sender: x.userid,
        message_type: x.message_type,
        time: x.date,
      })).reverse();

      setMessages(formattedMessages);
    };

 


       const load=()=>{
    const showSub = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      (e) => {
        Animated.timing(keyboardHeight, {
          toValue: e.endCoordinates.height,
          duration: 250,
          useNativeDriver: false,
        }).start();
      }
    );

    const hideSub = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => {
        Animated.timing(keyboardHeight, {
          toValue: 0,
          duration: 250,
          useNativeDriver: false,
        }).start();
      }
    );

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }

 useEffect(() => {
  const setupSocket = async () => {
    const userid = await AsyncStorage.getItem("userid");
    if (!userid) return;

    setUsid(userid);

    // Join room
    socket.emit("join", userid);

    // Listen for incoming messages
    const handler = (msg: any) => {
      if (msg.userid === userid) return; // ignore own message
      if (msg.chatpersonid !== id && msg.userid !== id) return;

      const incomingMessage: ChatMessage = {
        text: msg.message_type === "text" ? decryptText(msg.message) : msg.message,
        sender: msg.userid,
        message_type: msg.message_type,
        time: msg.date,
      };

      setMessages(prev => [incomingMessage, ...prev]);
      flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
    };

    socket.on("newMessage", handler);

    return () => {
      socket.off("newMessage", handler);
    };
  };

  setupSocket();
}, [id]);





useFocusEffect(
  useCallback(() => {
    fetchdetails();
     return load();
  }, [id])
);




   
 
 

  const sendMessage = async() => {
  
    if (inputText.trim() === "") return;
const cyphertext=encryptText(inputText)
    const newMessage: ChatMessage = {
      text:inputText ,
      sender: usid,
      message_type: "text",
      time: new Date().toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }),
    };

   await axios.post(`${api}/chat/${usid}/${id}`,{message_type:"text",time:newMessage.time,message:cyphertext,name1})
   socket.emit("newMessage", {
  message: cyphertext,
  message_type: "text",
  date: newMessage.time,
  userid: usid,
  chatpersonid: id,
  name: name1
});

    setMessages((prev) => [newMessage, ...prev]);
    setInputText("");
    flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={{ padding: 2, backgroundColor: "#FF4C4C", paddingLeft: 20 }}>
        <View style={{ flexDirection: "row" }}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={{ marginTop: 15, paddingRight: 1, marginLeft: -5 }}
          >
            <Ionicons name="arrow-back" size={26} color="#faf3f3ff"  />
          </TouchableOpacity>
           <Image source={
              profile && profile.trim().length>0
                ? { uri: profile }
                : require("../proimag.png")} style={styles.avatar} />
          <Text
            style={{
              fontWeight: "bold",
              fontSize: 26,
              color: "white",
              paddingTop: 5,
            }}
          >
            {name}
          </Text>
        </View>
        <Text style={{ color: "white", paddingLeft: 80,marginTop:-15 }}>{isonline?"Online":lastseen? formatLastSeen(lastseen)
    : ""}</Text>
      </View>
   
         <ImageBackground
              source={require("../../assets/images/ion1.png")} 
              style={styles.background}
              resizeMode="cover"
            > 


<View style={styles.overlay}>
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(_, index) => index.toString()}
        inverted
        contentContainerStyle={{ padding: 10 }}
        renderItem={({ item }) => (
          <View
  style={[
    styles.message,
    item.message_type === "text"
      ? item.sender === usid
        ? styles.myMessage
        : styles.otherMessage
      : styles.mediaMessage,
  ]}
>

       {item.message_type === "text" && (
        <Pressable onLongPress={()=>{setShowOption(true)}} style={{position:"relative", alignSelf:"flex-start", paddingBottom:14}}>
  
    <Text style={styles.messageText}>{item.text}</Text>
    {item.time && (
      <Text style={{position:'absolute', bottom:-1, right:-20, fontSize:10, color:"#eee"}}>
        {item.time}
      </Text>
    )}
  
  </Pressable>
)}

     {item.message_type === "image" && (
  <View style={{position:"relative",alignSelf:item.sender===usid?"flex-end":"flex-start",marginVertical:6,marginHorizontal:8,borderWidth:2,borderColor:item.sender===usid?"#FF4C4C":"#fde8e8ff",borderRadius:12}}>
    <TouchableOpacity onPress={()=>{setImgUri(item.text);setVisible(true);}}>
      <Image source={{uri:item.text}} style={{width:200,height:200,borderRadius:10}} resizeMode="cover"/>
    </TouchableOpacity>
    {item.time && <Text style={{position:"absolute",bottom:4,right:6,fontSize:10,color:"#fff",backgroundColor:"rgba(0,0,0,0.45)",paddingHorizontal:3,borderRadius:3}}>{item.time}</Text>}
  </View>
)}




       
           {item.message_type === "video" && (
             <View style={{position:"relative",alignSelf:item.sender===usid?"flex-end":"flex-start",marginVertical:6,marginHorizontal:8,borderWidth:2,borderColor:item.sender===usid?"#FF4C4C":"#fde8e8ff",borderRadius:12}}>
 
  <TouchableOpacity >
    <Video
      source={{ uri: item.text }}
      style={{ width: 250, height: 200, borderRadius: 10,paddingBottom:100 }}
      useNativeControls
      resizeMode={ResizeMode.COVER}
    />
  </TouchableOpacity>
   {item.time && <Text style={{position:"absolute",bottom:4,right:6,fontSize:10,color:"#fff",backgroundColor:"rgba(0,0,0,0.45)",paddingHorizontal:3,borderRadius:3}}>{item.time}</Text>}
  </View>
)}

<Modal visible={visible || visibleVideo} transparent animationType="fade">
  <View style={{flex:1,backgroundColor:"rgba(0,0,0,0.9)",justifyContent:"center",alignItems:"center"}}>
    {visible && imgUri && (
  <ExpoImage
    source={{ uri: imgUri }}
    style={{ width: screenWidth * 0.9, height: screenHeight * 0.7, borderRadius: 15 }}
    contentFit="contain"
    enableLiveTextInteraction={false}
    allowDownscaling={false}
  />
)}

   

    <TouchableOpacity
      style={{ position: "absolute", top: 20, right: 20 }}
      onPress={() => { setVisible(false); setVisibleVideo(false); }}
    >
      <Ionicons name="close" size={30} color="white" />
    </TouchableOpacity>
  </View>
</Modal>





           
          </View>
        )}
      />

      <Animated.View
        style={[styles.inputBar, { marginBottom: keyboardHeight }]}
      >
        <TouchableOpacity onPress={pickMedia} style={{ marginRight: 8 }}>
          <Ionicons name="attach" size={24} color="#555" />
        </TouchableOpacity>
        <TextInput
          placeholder="Type a message"
          style={styles.input}
          value={inputText}
          onChangeText={setInputText}
        />
        <TouchableOpacity style={styles.sendBtn} onPress={sendMessage}>
          <Ionicons name="send" size={22} color="#fff" />
        </TouchableOpacity>
      </Animated.View>


<Modal visible={showOption} transparent animationType="fade">
  <TouchableOpacity
    style={{flex:1,backgroundColor:"rgba(0,0,0,0.3)"}}
    onPress={()=>setShowOption(false)}
  />
  <View
    style={{position:"absolute",bottom:0,width:"100%",backgroundColor:"white",padding:15,borderTopLeftRadius:12,borderTopRightRadius:12}}
  >
    <TouchableOpacity style={{padding:12}}>
      <Text style={{fontSize:16}}>Copy</Text>
    </TouchableOpacity>

    <TouchableOpacity style={{padding:12}}>
      <Text style={{fontSize:16,color:"red"}}>Delete</Text>
    </TouchableOpacity>
  </View>
</Modal>
</View>
</ImageBackground>


    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#ECE5DD" ,paddingTop:40},
  message: { maxWidth: "75%", padding: 10, borderRadius: 10, marginVertical: 4 },
 
  myMessage: {
  backgroundColor:  "#FF4C4C",   // WhatsApp green
  alignSelf: "flex-end",
  marginVertical: 4,
  marginRight: 8,
  paddingVertical: 5,
  paddingHorizontal: 29,
  borderRadius: 18,
  borderTopRightRadius: 1,     // WhatsApp corner style
  maxWidth: "75%",
},
  otherMessage: {
    backgroundColor: "#4b4747ff",
    alignSelf: "flex-start",
    marginLeft: 8,
     marginVertical: 4,
  paddingVertical: 5,
  paddingHorizontal: 29,
  borderRadius: 18,
  borderTopLeftRadius: 1,     // WhatsApp corner style
  maxWidth: "75%",
  },
  messageText: { fontSize: 15,color:"white" },
  inputBar: {
    flexDirection: "row",
    padding: 20,
    margin: 5,
    alignItems: "center",
    paddingBottom: 50,
    borderRadius: 35,
  },
  input: {
    flex: 1,
    backgroundColor: "#f0f0f0",
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 8,
    marginRight: 8,
  },
  sendBtn: {
    backgroundColor: "#FF4C4C",
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  timeText: {
    fontSize: 10,
    color: "#555",
    marginTop: 4,
    alignSelf: "flex-end",
  },
  modalContainer: {
  flex: 1,
  backgroundColor: "black",
  justifyContent: "center",
  alignItems: "center",
},
fullImage: {
  width: "100%",
  height: "100%",
},
closeBtn: {
  position: "absolute",
  top: 40,
  right: 20,
},
mediaMessage: {
  backgroundColor: "transparent",
  padding: 0,
  marginVertical: 6,
  alignSelf: "flex-end",
}, avatar: { width: 46, height: 46, borderRadius: 25, marginRight: 5,marginTop:10 }
,background: {
    flex: 1,
  },
  box:{
},
overlay: {
  flex: 1,
  backgroundColor: "rgba(22, 21, 21, 0.28)", 
},


});
