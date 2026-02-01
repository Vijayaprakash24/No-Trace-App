import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Linking,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Contacts from "expo-contacts";
import BottomNavbar from "./navbar";



type CallItem = {
  id: string;
  name: string;
  time: string;
  type: "incoming" | "outgoing" | "missed";
  avatar: string | null;
  phone: string;
};

type DBUser = {
  _id: string;
  phonenumber: string;
  profile: string;
  name: string;
};

/* ================= HELPERS ================= */

const normalizePhone = (num?: string) => {
  if (!num) return "";
  let phone = num.replace(/\s+/g, "").replace(/-/g, "");
  if (phone.length === 10) phone = "+91" + phone;
  return phone;
};

/* ================= SCREEN ================= */

export default function CallScreen() {
  const [calls, setCalls] = useState<CallItem[]>([]);
  const [loading, setLoading] = useState(true);

  const api = process.env.EXPO_PUBLIC_API_URL;

  /* ---- FETCH LOCAL CONTACTS ---- */
  const fetchContactsMap = async () => {
    const contactsMap = new Map<string, string>();
    const { status } = await Contacts.requestPermissionsAsync();

    if (status === "granted") {
      const { data } = await Contacts.getContactsAsync({
        fields: [Contacts.Fields.PhoneNumbers],
      });

      data.forEach((contact) => {
        if (!contact.phoneNumbers) return;

      contact.phoneNumbers.forEach((pn) => {
        const num = pn.number || ""; 
        let normalized = num.replace(/\s+/g, "").replace(/-/g, "");
        if (normalized.length === 10) normalized = "+91" + normalized;
        contactsMap.set(normalized, contact.name || "Unknown");
      });

      });
    }

    return contactsMap;
  };

  /* ---- LOAD CALLS ---- */
  const loadCalls = async () => {
    try {
      setLoading(true);

      // 1️⃣ Load local contacts
      const contactsMap = await fetchContactsMap();

      // 2️⃣ Fetch users from DB
      const response = await fetch(`${api}/user`);
      const users: DBUser[] = await response.json();

      // 3️⃣ Map users with local contacts and dedupe
      const callMap = new Map<string, CallItem>();

      users.forEach((u) => {
        const normalizedPhone = normalizePhone(u.phonenumber);

        // ✅ Use local contact name if exists
        const displayName = contactsMap.get(normalizedPhone) || u.name || "Unknown";

        if (!callMap.has(u._id)) {
          callMap.set(u._id, {
            id: u._id,
            name: displayName,
            phone: normalizedPhone,
            avatar: u.profile || "",
            time: "Today",
            type: "incoming",
          });
        }
      });

      setCalls(Array.from(callMap.values()));
    } catch (err) {
      console.log("Call load error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCalls();
  }, []);

  /* ---- PHONE ACTIONS ---- */
  const makePhoneCall = (phone: string) => {
    Linking.openURL(`tel:${phone}`);
  };

  /* ---- RENDER ITEM ---- */
  const renderCallItem = ({ item }: { item: CallItem }) => {
    const callIcon =
      item.type === "incoming"
        ? "call-outline"
        : item.type === "outgoing"
        ? "call"
        : "call-outline";

    const callColor = item.type === "missed" ? "#FF3B30" : "#FF4C4C";

    return (
      <View style={styles.row}>
        <Image
          source={item.avatar ? { uri: item.avatar } : require("./proimag.png")}
          style={styles.avatar}
        />

        <View style={styles.info}>
          <Text style={styles.name}>{item.name}</Text>

          <View style={styles.subRow}>
            <Ionicons
              name={callIcon}
              size={16}
              color={callColor}
              style={{ marginRight: 6 }}
            />
            <Text style={styles.time}>{item.time}</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.iconBtn}
          onPress={() => makePhoneCall(item.phone)}
        >
          <Ionicons name="call" size={22} color="#FF4C4C" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.iconBtn}
          onPress={() => alert("Video call coming soon")}
        >
          <Ionicons name="videocam" size={22} color="#FF4C4C" />
        </TouchableOpacity>
      </View>
    );
  };

  /* ================= UI ================= */

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>Loading calls...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.navtext}>
        <Text style={styles.appName}>NOTRACE</Text>
      </View>

      <Text style={styles.header}>Calls</Text>

      <FlatList
        data={calls}
        keyExtractor={(item) => item.id}
        renderItem={renderCallItem}
        contentContainerStyle={{ paddingBottom: 120 }}
        ListEmptyComponent={
          <Text style={{ textAlign: "center", marginTop: 40 }}>
            No calls found
          </Text>
        }
      />

      <BottomNavbar act="Call" onSelect={() => {}} />
    </View>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff",paddingTop:40 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  navtext: { paddingHorizontal: 20, paddingTop: 15, paddingBottom: 12 },
  appName: { fontSize: 18, color: "#FF4C4C", fontWeight: "bold" },
  header: { fontSize: 22, fontWeight: "bold", padding: 16, color: "#FF4C4C" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  avatar: { width: 52, height: 52, borderRadius: 26, marginRight: 12 },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: "600" },
  subRow: { flexDirection: "row", alignItems: "center", marginTop: 4 },
  time: { fontSize: 13, color: "#777" },
  iconBtn: { padding: 8 },
});
