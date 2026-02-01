import { View, TouchableOpacity, Text, StyleSheet } from "react-native";
import { useState } from "react";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";


type Tab = "Home" | "Moments" | "Call";

type Props = {
  act?: Tab; 
  onSelect?: (tab: Tab) => void;
};

const ACTIVE_COLOR = "#161616ff";
const INACTIVE_COLOR = "#0f0f0fff";

const BottomNavbar = ({ act: propAct, onSelect }: Props) => {
  const router = useRouter();
  const params = useLocalSearchParams<{ act?: Tab }>();


  const [active, setActive] = useState<Tab>(propAct || params.act || "Home");

  const handlePress = (tab: Tab) => {
    setActive(tab);

    
    if (onSelect) onSelect(tab);

   
    if (tab === "Home") router.push("/homepage/10");
    if (tab === "Moments") router.push("/status");
    if (tab === "Call") router.push("/call");
  };

  return (
    <View style={styles.container}>
      <TabItem
        label="Home"
        icon="home"
        active={active === "Home"}
        onPress={() => handlePress("Home")}
      />
      <TabItem
        label="Moments"
        icon="flash"
        active={active === "Moments"}
        onPress={() => handlePress("Moments")}
      />
      <TabItem
        label="Call"
        icon="call"
        active={active === "Call"}
        onPress={() => handlePress("Call")}
      />
    </View>
  );
};

export default BottomNavbar;


type TabItemProps = {
  label: Tab;
  icon: string;
  active: boolean;
  onPress: () => void;
};

const TabItem = ({ label, icon, active, onPress }: TabItemProps) => (
  <TouchableOpacity style={styles.item} onPress={onPress}>
    <Ionicons
      name={active ? icon : `${icon}-outline`}
      size={26}
      color={active ? ACTIVE_COLOR : INACTIVE_COLOR}
      style={{
        backgroundColor: active ? "rgba(255, 76, 76, 0.5)" : "rgba(255, 255, 255, 1)",
        width: 67,
        height: 50,
        borderRadius: 40,
        padding: 11,
        paddingLeft: 20,
      }}
    />
    <Text style={{ color: active ? ACTIVE_COLOR : INACTIVE_COLOR, fontWeight: "bold" }}>
      {label}
    </Text>
  </TouchableOpacity>
);


const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 0,
    height: 90,
    width: "100%",
    flexDirection: "row",
    backgroundColor: "#ffffff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 12,
  },
  item: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
