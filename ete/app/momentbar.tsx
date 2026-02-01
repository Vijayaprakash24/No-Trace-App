import { useRef, useState , useEffect} from "react";
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, Animated, PanResponder,Image,Modal,FlatList, TextInput } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from"expo-image-picker";
import { useRouter } from "expo-router";
import axios from "axios";
import * as Contacts from"expo-contacts";
import { Ionicons } from "@expo/vector-icons";


const { width, height } = Dimensions.get("window");
const HANDLE_HEIGHT = 80;
const SIDEBAR_WIDTH = width * 0.65;
const START_Y = height * 0.4;

interface Moment{
  moments:string;
  date:string;
  moments_type:"image"|"video";
  description:string;
  viewed:string[];
  id:string;
}
interface User{
  _id:string;
  name:string;
  profile:string;
  moments?:Moment[];
  phonenumber?:string;
}



const SmartSidebar = () => {
  const [open, setOpen] = useState(false);
  const panY = useRef(new Animated.Value(START_Y)).current;
  const slideX = useRef(new Animated.Value(SIDEBAR_WIDTH)).current;
  







{/*Another Section🚪🚪🚪🚪🚪🚪🚪🚪🚪🚪🚪🚪🚪🚪🚪🚪*/}



     const router=useRouter();
      const api=process.env.EXPO_PUBLIC_API_URL;
      const[me,setMe]=useState<User|null>(null);
      const[users,setUsers]=useState<User[]>([]);
      const[selected,setSelected]=useState<string[]>([]);
      const[picked,setPicked]=useState<any>(null);
      const[showShare,setShowShare]=useState(false);
      const [showShare1,setShowShare1]=useState(false)
      const [description1,setDescription1]=useState("")
      const isExpired = (date: string) =>
      Date.now() - new Date(date).getTime() > 24 * 60 * 60 * 1000;
    
      const normalize=(n:string)=>n.replace(/\D/g,"").replace(/^91/,"").slice(-10);
    
      useEffect(()=>{
        AsyncStorage.getItem("userid").then(id=>{
          if(!id)return;
          axios.get(`${api}/getuser/${id}`).then(r=>setMe(r.data));
    
        });
       
    
      },[]);
    
    
    
      useEffect(()=>{
        if(!me)return;
        (async()=>{
          const{status}=await Contacts.requestPermissionsAsync();
          if(status!=="granted")return;
          const{data}=await Contacts.getContactsAsync({fields:[Contacts.Fields.PhoneNumbers]});
          const phoneSet=new Set<string>();
          const phoneMap=new Map<string,string>();
          data.forEach(c=>c.phoneNumbers?.forEach(p=>{
            const n=p.number&&normalize(p.number);
            if(n){phoneSet.add(n);if(c.name)phoneMap.set(n,c.name);}
          }));
          const res=await axios.get(`${api}/user`);
          const res1=await axios.get(`${api}/channel`);
          const matchdb=[...res.data,...res1.data]
         const matched = matchdb
      .filter((u: User) =>
        u.phonenumber && phoneSet.has(normalize(u.phonenumber))
      )
      .map((u: User) => ({
        ...u,
        name:
          u.name ||
          phoneMap.get(normalize(u.phonenumber!)) ||
          "Unknown",
        moments: u.moments?.filter(
          (m) =>
            !isExpired(m.date) &&
            m.viewed?.includes(me._id) 
        ),
      }))
          setUsers(matched);
          
        })();
      },[me]);
    
  
    
    const upload = async () => {
      if (!picked || !me || selected.length === 0) return;
    
      const form = new FormData();
    
      form.append("file", {
        uri: picked.uri,
        name: picked.type === "video" ? "moment.mp4" : "moment.jpg",
        type: picked.mimeType || 
              (picked.type === "video" ? "video/mp4" : "image/jpeg"),
  
      } as any);
    
      form.append("moments_filetype", picked.type);
      form.append("description", description1);
      form.append("viewed", JSON.stringify(selected));
    
      try {
        await axios.post(
          `${api}/moments/${me._id}`,
          form,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );
      } catch (err: any) {
        console.log("STATUS:", err.response?.status);
        console.log("DATA:", err.response?.data);
        alert("Failed to Upload Moments")
      }
    
      setShowShare(false);
      setPicked(null);
      setSelected([]);
    };
    


{/*Another Section🚪🚪🚪🚪🚪🚪🚪🚪🚪🚪🚪🚪🚪🚪🚪🚪*/}











 

  const openSidebar = () => {
  
    setOpen(true);
    Animated.timing(slideX,{ toValue:0,duration:250,useNativeDriver:true }).start();
  };
  const closeSidebar = () => {
    Animated.timing(slideX,{ toValue:SIDEBAR_WIDTH,duration:250,useNativeDriver:true })
      .start(()=>setOpen(false));
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder:()=>true,
      onPanResponderMove:(_,g)=>{
        let y = Math.max(60, Math.min(height-HANDLE_HEIGHT-60, START_Y+g.dy));
        panY.setValue(y);
        if(g.dx < -50) openSidebar();
      },
    })
  ).current;

  
const pickMedia = async () => {

 
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== "granted") return;

  const r = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.All, 
    quality: 1,
  });

  if (!r.canceled) {
    setPicked(r.assets[0]);
    setShowShare1(true);
   
   
  }
  
};
const upload1=()=>{
   setShowShare1(false);
   setShowShare(true);
 
}

  return (
    <>
      {open && <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={closeSidebar} />}
      <Animated.View style={[styles.sidebar,{ transform:[{ translateX:slideX }] }]}>
        <TouchableOpacity style={styles.exitBtn} onPress={closeSidebar}>
          <Text style={styles.exitText}>✕</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={pickMedia}>
        <Text style={styles.title}>Set Moments</Text>
        </TouchableOpacity>
      
      </Animated.View>
      {!open && (
        <Animated.View {...panResponder.panHandlers} style={[styles.handle,{ top:panY }]}>
          <TouchableOpacity onPress={openSidebar}>
            <Text style={styles.handleText}>❯</Text>
          </TouchableOpacity>
        </Animated.View>
      )}
       <Modal visible={showShare1}animationType="slide">
   <View style={styles.modal}>
                           <View style={styles.topview}>
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={26} color="black" />
            </TouchableOpacity>
  </View>
            
                      
                <Text style={styles.share}>Share Description</Text>
                <TouchableOpacity style={{borderColor:'black',borderWidth:1,margin:30,borderRadius:10}}>
                <TextInput placeholder="Enter the Description for Moments"  value={description1}  onChangeText={setDescription1}></TextInput>
                </TouchableOpacity>
                <TouchableOpacity style={styles.send}onPress={upload1}>
                  <Text style={{color:"#fff"}}>Send Description</Text>
                </TouchableOpacity>
              </View>
            </Modal>
      <Modal visible={showShare}animationType="slide">
                <View style={styles.modal}>
                         <View style={styles.topview}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={26} color="black" />
          </TouchableOpacity>
</View>
                <Text style={styles.share}>Share With</Text>
                <FlatList
                  data={users}
                  keyExtractor={i=>i._id}
                  renderItem={({item})=>{
                    const s=selected.includes(item._id);
                    return(
                      <TouchableOpacity style={styles.row}onPress={()=>
                        setSelected(p=>s?p.filter(i=>i!==item._id):[...p,item._id])
                      }>
                        <Image  source={
    item.profile && item.profile.trim() !== "" && item.profile==undefined
      ? { uri: item.profile }
      : require("./proimag.png")
  } style={styles.avatar}/>
                        <Text style={{fontWeight:'bold'}}>{item.name}{s?" ✔":""}</Text>
                      </TouchableOpacity>
                    );
                  }}
                />
               
                <TouchableOpacity style={styles.send}onPress={upload}>
                  <Text style={{color:"#fff"}}>Share</Text>
                </TouchableOpacity>
              </View>
            </Modal>
    </>
  );
};

export default SmartSidebar;

const styles = StyleSheet.create({
  overlay:{ position:"absolute",width:"100%",height:"100%",backgroundColor:"rgba(0,0,0,0.3)",zIndex:1 },
  sidebar:{ position:"absolute",right:0,top:height*0.25,width:SIDEBAR_WIDTH,height:height*0.6,
    backgroundColor:"#111827",borderTopLeftRadius:18,borderBottomLeftRadius:18,padding:20,zIndex:2 },
  exitBtn:{ position:"absolute",top:12,right:12,width:32,height:32,borderRadius:16,
    backgroundColor:"#FF4C4C",justifyContent:"center",alignItems:"center" },
  exitText:{ color:"#fff",fontSize:18,fontWeight:"bold" },
  title:{ color:"#fff",fontSize:20,fontWeight:"bold",marginBottom:16,marginTop:8 },
  item:{ color:"#fff",fontSize:16,marginVertical:10 },
  handle:{ position:"absolute",right:0,width:30,height:HANDLE_HEIGHT,backgroundColor:"#FF4C4C",
    borderTopLeftRadius:14,borderBottomLeftRadius:14,justifyContent:"center",alignItems:"center",zIndex:3 },
  handleText:{ color:"#fff",fontSize:22 },
    modal:{flex:1,paddingTop:40},
  share:{fontSize:20,fontWeight:"bold",padding:16},
  send:{backgroundColor:"#FF4C4C",padding:15,alignItems:"center",margin:20,borderRadius:8},
   row:{flexDirection:"row",alignItems:"center",padding:16},
  avatar:{width:55,height:55,borderRadius:30,marginRight:15},
     topview: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,

    position: "absolute",
    top: 0,
    left: 0,
    right: 0,

  },
});
