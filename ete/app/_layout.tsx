import { useEffect } from "react";
import { Stack } from "expo-router";
import "react-native-get-random-values";
import axios from "axios";
import { Platform } from "react-native";
import * as NavigationBar from "expo-navigation-bar";

const api=process.env.EXPO_PUBLIC_API_URL;
export default function RootLayout() {
  useEffect(() => {
    const del=async()=>{
    await axios.get(`${api}/cleanmoments`)
  };del();
    NavigationBar.setVisibilityAsync("hidden");

    
  }, []);

  return <Stack
  screenOptions={{
    headerShown: false,
   contentStyle: {
     
      backgroundColor: "#fff",
    },
  }} 
/>
}
