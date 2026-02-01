import AsyncStorage from '@react-native-async-storage/async-storage'
import React, { useEffect, useState,useRef } from 'react'
import { Text,TextInput,View,ScrollView, TouchableOpacity,StyleSheet,Pressable } from 'react-native'
import axios from 'axios'
import { Image } from 'expo-image'
import { useRouter } from 'expo-router'
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";





interface User{
    name:string;
    about:string;
    email:string;
    profile:string;
}

export default function Firstprofile(){
    const router=useRouter();
    const api=process.env.EXPO_PUBLIC_API_URL;
    const [userid,setUserid]=useState<string|null>(null);
    const [list,setList]=useState<User|null>(null);
    const [state,setState]=useState("new")
    const [name,setName]=useState("");
    const [about,setAbout]=useState("")
    const [email,setEmail]=useState('')
    const [profile,setProfile]=useState("")
    const [state1,setState1]=useState("n")
  useEffect(() => {
  const fetchdata = async () => {
    const id = await AsyncStorage.getItem("userid");
    const res=await axios.get(`${api}/getuser/${id}`)
    setList(res.data)
  
   if (typeof res.data.name === "string" && res.data.name.trim().length > 0 && typeof res.data.email==="string" && res.data.email.trim().length>0)
     {
    setState("cexists")
    setName(res.data.name)
    setAbout(res.data.about)
    setEmail(res.data.email)
    setProfile(res.data.profile)
   }else if(typeof res.data.name==="string" && res.data.name.trim().length>0){
    setState("exists")
    setName(res.data.name)
    setAbout(res.data.about)
    setEmail(res.data.email)
    setProfile(res.data.profile)
   }else{
    setState("new")
   }
    setList(res.data)
    setUserid(id);
  };
  fetchdata();
}, []); 

const pickProfileImage = async () => {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) return alert("Permission required");

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    quality: 1,
  });

  if (result.canceled) return; 


  const asset = result.assets?.[0];
  if (!asset || !asset.uri) return alert("No image selected");


  const formData = new FormData();
  formData.append("profile", {
    uri: asset.uri,
    name: `profile.${asset.uri.split(".").pop()}`,
    type: "image/jpeg",
  } as any);


  const id = await AsyncStorage.getItem("userid");
  if (!id) return alert("User not found");


  try {
    const res=await axios.put(`${api}/userdata1/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    if(res.data.success){
    alert("Profile updated!");
    
    setProfile(asset.uri); 
  }else{
    alert("Profile Upload Error")
  }
  } catch (err) {
    console.log(err);
    alert("Upload failed");
  }
};



const upload=async()=>{
    const id=await AsyncStorage.getItem("userid")
    if(!name.trim() || !about.trim() || !email.trim() )
    {
      return alert("Enter all the feild")
    }else{
    const res=await axios.put(`${api}/userdata/${id}`,{name,profile,email,about})
    if(res.data.success){
      
              router.push(`/homepage/${id}`)
    }
    else{
      return alert("Failed to Upload")
    }


}}

  return (
    <>
    <View style={styles.container1}>
      <View style={{display:'flex', flexDirection:"row"}}>
       <TouchableOpacity
                  onPress={() => router.back()}
                  style={{ marginTop: 15, paddingRight: 1, marginLeft: -5 }}
                >
                  <Ionicons name="arrow-back" size={26} color="black"  />
                </TouchableOpacity>
       
      <Text style={{fontSize:25,fontWeight:'bold',color:'#FF4C4C',fontFamily:'San Francisco',marginTop:10,paddingLeft:10}}>Profile</Text>
       </View>
    </View>
    <View style={{display:'flex',justifyContent:'center',alignItems:'center'}} >
      <Pressable onPress={pickProfileImage}>
     <Image source={
                  profile && profile.trim().length>0
                    ? { uri: profile }
                    : require("./proimag.png")} style={styles.avatar}   />
                    </Pressable>
      </View>
    {state=="new"&&(
    <View style={styles.container}>
        <ScrollView>
          <Text style={styles.label}>Enter Your Name:</Text>
         <TextInput style={styles.textinput}keyboardType='default' placeholder='Enter Name' value={name} onChangeText={setName}/>
          <Text style={styles.label}>About</Text>
         <TextInput style={styles.textinput} keyboardType='default' placeholder='Fill About' value={about} onChangeText={setAbout}/>
        <Text style={styles.label}>E-mail</Text>
      <TextInput style={styles.textinput} keyboardType='email-address' placeholder='Enter Your Email Address' value={email} onChangeText={setEmail}/>
         <TouchableOpacity style={styles.button} onPress={upload}>
          <Text style={styles.text}>Upload and Save</Text>
         </TouchableOpacity>
         
        </ScrollView>
    </View>
    )}

     {state=="exists"&&(
    <View style={styles.container}>
        <ScrollView>
          <Text style={styles.label}>Enter Your Name:</Text>
         <TextInput style={styles.textinput}keyboardType='default' value={name} onChangeText={setName}/>
          <Text style={styles.label}>About</Text>
         <TextInput style={styles.textinput} keyboardType='default' value={about} onChangeText={setAbout}/>
        <Text style={styles.label}>E-mail</Text>
      <TextInput style={styles.textinput} keyboardType='email-address' value={email} onChangeText={setEmail}/>
       <TouchableOpacity style={styles.button} onPress={upload}>
          <Text style={styles.text}>Upload and Save</Text>
         </TouchableOpacity>
        </ScrollView>
    </View>
    )}

     {state=="cexists"&&(
    <View style={styles.container}>
        <ScrollView>
          <Text style={styles.label}>Enter Your Name:</Text>
         <TextInput style={styles.textinput}keyboardType='default' value={name} onChangeText={setName}/>
          <Text style={styles.label}>About</Text>
         <TextInput style={styles.textinput} keyboardType='default' value={about} onChangeText={setAbout}/>
        <Text style={styles.label}>email</Text>
      <TextInput style={styles.textinput} editable={state1=="email"} keyboardType='email-address' value={email} onChangeText={setEmail}/>
       <TouchableOpacity style={styles.button}>
          <Text style={styles.text}>Upload and Save</Text>
         </TouchableOpacity>
        </ScrollView>
    </View>
    )}

    
    </>
  )
}

const styles=StyleSheet.create({
    button:{
      borderWidth:1,
      padding:12,
      backgroundColor:"#FF4C4C",
      marginHorizontal:130,
      alignItems:'center',
      borderColor:"white",
      borderRadius:15,
      marginTop:12
      

    },
    text:{
      color:'white',
      fontWeight:'bold', 
    },
    container:{
      padding:20
    },
     container1:{
      paddingLeft:25,
      paddingTop:20
    },
    textinput:{
      borderWidth:1,
      borderColor:'black',
      borderRadius:20,
      paddingLeft:20
    
    },
    label:{
      padding:5,
      paddingLeft:10,
      fontWeight:'bold'
    },avatar: { width: 120, height: 120, borderRadius: 60, marginRight: 5,marginTop:10 },

})
