import React from 'react'
import { ScrollView, Text, TouchableOpacity,View ,StyleSheet, TextInput} from 'react-native'
import Sidebar from '../sidebar'
import { router, useLocalSearchParams } from 'expo-router'
import Navbar from '../navbar'
import Feather from '@expo/vector-icons/Feather';
import Homechat from '../homechat/[id]'
import { AppState } from "react-native";
import axios from "axios";
import AsyncStorage from '@react-native-async-storage/async-storage'
import { useEffect } from 'react'

export default function()  {
   
  const {id}=useLocalSearchParams<{id:string}>();
  const api = process.env.EXPO_PUBLIC_API_URL;


  useEffect(() => {
    let userid: string | null = null;

    const getUser = async () => {
      userid = await AsyncStorage.getItem("userid");
    
      if (userid) {
        axios.post(`${api}/user/online`, { userid });
      }
    };
    getUser();

    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (!userid) return;
      if (nextAppState === "background") {
        axios.post(`${api}/user/offline`, { userid });
      } else if (nextAppState === "active") {
        axios.post(`${api}/user/online`, { userid });
      }
    });

    return () => {
      subscription.remove();
      if (userid) {
        axios.post(`${api}/user/offline`, { userid });
      }
    };
  }, []);


  return (
        <View style={{ flex: 1 ,backgroundColor:'white',paddingTop:40}}>
      <Sidebar/>
     
      <View style={styles.navtext}>
      <Text style={{fontFamily:'San Francisco',fontSize:18,color:'#FF4C4C',fontWeight:'bold'}}>NOTRACE</Text>
           
      </View>




  
 

      <Homechat id={id}/>
      <Navbar act="Home"/>
      </View>
  )
}

const styles=StyleSheet.create({
  navtext:{
   backgroundColor:"rgba(255, 255, 255, 1)", 
   paddingHorizontal:20,
   paddingTop:15,
   paddingBottom:12,
  
  }
  
  ,
   messagebut:{
    width: 50,
  height: 50,
  borderRadius: 25,
  backgroundColor: "#FF4C4C", 
  justifyContent: "center",
  alignItems: "center",
  elevation: 4,
  marginLeft:370,
  marginTop:0
   }
})