import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import * as Contacts from "expo-contacts";
import { useEffect, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";



interface DeviceContact {
  
  name1: string;
  phone: string;
  id:string;
}

interface DBUser {
   _id: string; 
  phonenumber: string;
  profile: string;
  about: string;
  id:string;
}

interface MatchedContact {
  name: string;
  phone: string; // UNIQUE after normalization
  profilePic: string;
  description: string;
  id:string;

}



export default function ContactScreen() {
  const {id1}=useLocalSearchParams();
  const router=useRouter();
  const [loading, setLoading] = useState(true);
  const [matchedContacts, setMatchedContacts] = useState<MatchedContact[]>([]);


  // Normalize phone number (India-friendly)
const normalizePhone = (num?: string) => {
  if (!num) return ""; // or throw an error if you want strict handling
  let phone = num.replace(/\s+/g, "").replace(/-/g, "");
  if (phone.length === 10) {
    phone = "+91" + phone;
  }
  return phone;
};




  const loadAndCompareContacts = async () => {
    try {
    
      const { status } = await Contacts.requestPermissionsAsync();
      if (status !== "granted") {
        alert("Contact permission denied");
        return;
      }

    
      const { data } = await Contacts.getContactsAsync({
        fields: [Contacts.Fields.PhoneNumbers],
      });

      const deviceContacts: DeviceContact[] = [];

      data.forEach((c) => {
        if (c.phoneNumbers && c.phoneNumbers.length > 0) {
          deviceContacts.push({
            id: c.id,
            name1: c.name ?? "Unknown",
            phone: normalizePhone(c.phoneNumbers[0].number ?? ""),
          });
        }
      });
const api=process.env.EXPO_PUBLIC_API_URL;
      
       const response = await fetch(`${api}/user`);
       const response1=await fetch(`${api}/channel`)
const dbUsers: DBUser[] = await response.json();
const dbChannels: DBUser[] = await response1.json();

dbUsers.push(...dbChannels);   
      const matchedRaw: MatchedContact[] = [];

      deviceContacts.forEach((contact) => {
        const match = dbUsers.find(
          (user) => normalizePhone(user.phonenumber) === contact.phone
        );

        if (match) {
        
          matchedRaw.push({
            name: contact.name1, 
            phone: contact.phone, 
            profilePic: match.profile,
            description: match.about,
            id:match._id,
          });
        }
      });

     
      const uniqueMap = new Map<string, MatchedContact>();

      matchedRaw.forEach((item) => {
        if (!uniqueMap.has(item.phone)) {
          uniqueMap.set(item.phone, item);
        }
      });

      const finalMatchedContacts = Array.from(uniqueMap.values());

      setMatchedContacts(finalMatchedContacts);
    } catch (error) {
      console.log("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAndCompareContacts();
  }, []);



  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>Loading contacts...</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={matchedContacts}
      keyExtractor={(item) => item.phone}
      renderItem={({ item }) => (
        <TouchableOpacity style={styles.card}   onPress={() =>
{
  router.push({
   pathname: "/chat/[id]",
    params: { id:item.id,name:item.name},
  })}
}>
          <Image source={
              item.profilePic && item.profilePic.trim().length>0
                ? { uri: item.profilePic }
                : require("../proimag.png")}  style={styles.avatar} />
          <View style={{ marginLeft: 12 }}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.desc}>{item.description}</Text>
          </View>
        </TouchableOpacity>
      )}
      ListEmptyComponent={
        <Text style={{ textAlign: "center", marginTop: 40 }}>
          No contacts on ETE
        </Text>
      }
    />
  );
}

/* ===================== STYLES ===================== */

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderBottomWidth: 0.5,
    borderColor: "#ccc",
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#eee",
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
  },
  desc: {
    color: "#666",
    marginTop: 2,
  },
});
