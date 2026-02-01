import React,{useEffect,useState}from"react";
import Navbar from"./navbar";
import{View,Text,FlatList,StyleSheet,Image,TouchableOpacity,Modal}from"react-native";
import{useRouter}from"expo-router";
import AsyncStorage from"@react-native-async-storage/async-storage";
import axios from"axios";
import * as Contacts from"expo-contacts";
import * as ImagePicker from"expo-image-picker";
import Momentbar from './momentbar'
import { Ionicons } from "@expo/vector-icons";
import { TextInput } from "react-native";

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
interface UserWithMoments extends User{
  moments: Moment[];
}


export default function StatusPage(){
  const router=useRouter();

  const api=process.env.EXPO_PUBLIC_API_URL;
  const[me,setMe]=useState<User|null>(null);
  const[users,setUsers]=useState<User[]>([]);
  const[momentuser,setMomentuser]=useState<User[]>([])
  const[selected,setSelected]=useState<string[]>([]);
  const[picked,setPicked]=useState<any>(null);
  const[showShare,setShowShare]=useState(false);
  const [status1,setStatus1]=useState<boolean>(false);
  const [showShare1,setShowShare1]=useState(false)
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
      const res1=await axios.get(`${api}/channel`)
      const matchdb=[...res.data,...res1.data];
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
        !m.viewed?.includes(me._id) 
    ),
  }))
      setUsers(matched);
      
const matched1 = matchdb
  .filter(
    (u: User) =>
      u.phonenumber &&
      phoneSet.has(normalize(u.phonenumber)) &&
      u._id !== me._id
  )
  .map((u: User): UserWithMoments => {
    const validMoments = (u.moments ?? []).filter((m: Moment) =>
      !isExpired(m.date) &&
      m.viewed?.some(v => v.toString() === me._id.toString())
    );

    return {
      ...u,
      name: u.name || phoneMap.get(normalize(u.phonenumber!)) || "Unknown",
      moments: validMoments
    };
  })
  .filter((u: UserWithMoments) => u.moments.length > 0);


setMomentuser(matched1);






    })();
  },[me]);

const pickMedia = async () => {

   if ((me?.moments && me.moments.length > 0 )) {
    router.push(`/moments/${me?._id}`);
    return;
  }
 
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
    const [description1,setDescription1]=useState<string>("");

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
      form.append("description",description1);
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
    

const upload1=()=>{
   setShowShare1(false);
   setShowShare(true);

}

  return(
    <View style={styles.container}>
      <Text style={styles.header}>Moments</Text>

      {me&&(
        <TouchableOpacity style={styles.row1}onPress={pickMedia}>
          <Image source={
    me.profile && me.profile.trim().length>0
      ? { uri: me.profile }
      : require("./proimag.png")
  } style={styles.avatar}/>
          <Text>{me.moments?.length?"My Profile":"Add your first moment"}</Text>
        </TouchableOpacity>
      )}
<Text style={{paddingTop:20,paddingLeft:15,fontWeight:'bold'}}>Your Friends Moments</Text>
      <FlatList
        data={momentuser}
        keyExtractor={i=>i._id}
        renderItem={({item})=>(
          <TouchableOpacity style={styles.row}onPress={()=>router.push(`/moments/${item._id}`)}>
            <Image source={
    item.profile && item.profile.trim() !== "" && item.profile==undefined
      ? { uri: item.profile }
      : require("./proimag.png")
  } style={styles.avatar}/>
            <Text style={{fontWeight:'bold'}}>{item.name}</Text>
          </TouchableOpacity>
        )}
      />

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
                  <Image source={
    item.profile && item.profile.trim() !== "" && item.profile==undefined
      ? { uri: item.profile }
      : require("./proimag.png")
  }   style={styles.avatar}/>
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
      
      <Momentbar />
      <Navbar act="Moments"/>
    </View>
  );
}

const styles=StyleSheet.create({
  container:{flex:1,backgroundColor:"#fff",paddingTop:40},
  header:{fontSize:22,fontWeight:"bold",padding:16,color:"#FF4C4C"},
  row:{flexDirection:"row",alignItems:"center",padding:16},
   row1:{flexDirection:"row",alignItems:"center",padding:16,borderBottomColor:'#cecece',borderBottomWidth:0.21},
  avatar:{width:45,height:45,borderRadius:30,marginRight:15},
  modal:{flex:1,paddingTop:40},
  share:{fontSize:20,fontWeight:"bold",padding:16},
  send:{backgroundColor:"#FF4C4C",padding:15,alignItems:"center",margin:20,borderRadius:8},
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
