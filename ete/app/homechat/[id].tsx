import React, { useEffect,useState } from "react";
import { View, Text, FlatList, TouchableOpacity, Image, StyleSheet, SafeAreaView,TextInput } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Feather from '@expo/vector-icons/Feather';
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "expo-router";
import { useCallback } from "react";
import CryptoJS from "crypto-js"
import * as Contacts from "expo-contacts";

const SECRET_KEY=process.env.EXPO_PUBLIC_Secret_Key;
export const decryptText = (cipher?: string) => {
  const bytes = CryptoJS.AES.decrypt(cipher, SECRET_KEY);
  return bytes.toString(CryptoJS.enc.Utf8);
};

export default function HomePage({id}:{id:string}) {
const router=useRouter();
const api=process.env.EXPO_PUBLIC_API_URL;
const [chats, setChats] = useState<any[]>([]);

useFocusEffect(
  useCallback(() => {
    fetchfunction();
  }, [])
);

const fetchContactsMap = async () => {
  const contactsMap = new Map<string, string>();
  const { status } = await Contacts.requestPermissionsAsync();
  if (status === "granted") {
    const { data } = await Contacts.getContactsAsync({
      fields: [Contacts.Fields.PhoneNumbers],
    });

    const normalizePhone = (num?: string) =>
      num?.replace(/\s+/g, "").replace(/-/g, "").replace(/\+91/, "") || "";

    data.forEach(contact => {
      if (contact.phoneNumbers) {
        contact.phoneNumbers.forEach(pn => {
          const normalized = normalizePhone(pn.number);
          contactsMap.set(normalized, contact.name || "");
        });
      }
    });
  }
  return contactsMap;
};


  const fetchfunction = async () => {
    try {
      const userid = await AsyncStorage.getItem("userid");

      if (!userid) return;
      const res = await fetch(`${api}/getfullchat/${userid}`);
    
      const data = await res.json();
        const contactsMap = await fetchContactsMap();
        const mappedChats = data.map((item: any) => {
          const phone = item.name || item.phonenumber;
          const normalizedPhone = phone.replace(/\s+/g, "").replace(/-/g, "").replace(/\+91/, "");
          return {
            ...item,
            displayName: contactsMap.get(normalizedPhone) || phone,
          };
        });

        setChats(mappedChats);

   
    
    } catch (err) {
      console.log("Chat fetch error:", err);
    }
  }




  const renderChatItem = ({ item }: any) => (
    <TouchableOpacity
  style={styles.chatItem}
  onPress={() =>
 
    { 
   
      router.push({
    pathname: "/chat/[id]",
    params: { id: item.chatpersonid ,name: item.displayName,lastseen: item.lastseen ?? "",isonline:item.isonline,time:item.time,profile:item.profile},
  })}
}

>
      <Image source={
    item.profile && item.profile.trim().length>0
      ? { uri: item.profile }
      : require("../proimag.png")} style={styles.avatar} />
      <View style={styles.chatText}>
        <View style={styles.chatHeader}>
       
 <Text style={styles.chatName}>
 {item.displayName}
</Text>




          <View style={{display:'flex',justifyContent:'center',paddingTop:5}}>
          <Text style={styles.chatTime}>{item.time}</Text>
          </View>
        </View>
       <Text style={styles.chatMessage}>
  {item.lastmessage ? decryptText(item.lastmessage) : ""}
</Text>

      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
 <FlatList
    data={chats}
    keyExtractor={(item) => item.chatpersonid}
    renderItem={renderChatItem}

    ListHeaderComponent={() => (
      <TouchableOpacity style={styles.search}>
        <Feather
          name="search"
          size={20}
          color="#999"
          style={{ marginRight: 10 }}
        />
        <TextInput
          placeholder="Search by Number or Name"
          placeholderTextColor="#999"
          style={{
            flex: 1,
            fontSize: 15,
            color: "rgba(17, 16, 16, 1)",
          }}
        />
      </TouchableOpacity>
    )}

    contentContainerStyle={{ paddingBottom: 20 }}
    showsVerticalScrollIndicator={false}
  />
     
 
  <TouchableOpacity style={styles.messagebut} onPress={()=>router.push({pathname:'/contact/[id]', params:{id:id}

  })}>
            <Feather name="message-circle" size={45} color="#faa9a9ff" />
          </TouchableOpacity>
   
    </SafeAreaView>
   
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#128C7E", padding: 15 },
  headerText: { color: "#fff", fontSize: 20, fontWeight: "bold" },
  chatItem: { flexDirection: "row",paddingTop:15 ,paddingLeft:15,paddingBottom:5,paddingRight:10, borderBottomColor: "#ccc" },
  avatar: { width: 46, height: 46, borderRadius: 25, marginRight: 15 },
  chatText: { flex: 1, justifyContent: "center" },
  chatHeader: { flexDirection: "row", justifyContent: "space-between" },
  chatName: { fontWeight: "bold", fontSize: 16 },
  chatTime: { color: "#999", fontSize: 12 },
  chatMessage: { color: "#555", marginTop: 3 },
  fab: { position: "absolute", bottom: 0, right: 20, backgroundColor: "#25D366", width: 60, height: 60, borderRadius: 30, justifyContent: "center", alignItems: "center", elevation: 5 },
  messagebut: {
  position: "absolute",     
  bottom: 110,              
  right: 20,               
  width: 56,
  height: 56,
  borderRadius: 28,
  backgroundColor: "#FF4C4C",
  justifyContent: "center",
  alignItems: "center",

  // shadow
  elevation: 6,             // Android
  shadowColor: "#000",      // iOS
  shadowOffset: { width: 0, height: 3 },
  shadowOpacity: 0.3,
  shadowRadius: 4,
},search:{
        flexDirection: "row",
        alignItems: "center",
        borderRadius: 40,
        backgroundColor: "rgba(73, 69, 69, 0.1)",
        paddingHorizontal: 15,
        height: 45,
        marginHorizontal: 20,
        minHeight:50
      }

});
