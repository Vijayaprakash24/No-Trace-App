import { useEffect, useState } from "react";
import { View, StyleSheet, Dimensions } from "react-native";
import { Video,ResizeMode } from "expo-av";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SplashScreen from "expo-splash-screen";

SplashScreen.preventAutoHideAsync();

const { width, height } = Dimensions.get("window");

export default function Index() {
  const [videoDone, setVideoDone] = useState(false);

  useEffect(() => {
    SplashScreen.hideAsync(); // hide native splash immediately
  }, []);

  const handleVideoEnd = async () => {
    const userid = await AsyncStorage.getItem("userid");

    if (userid) {
      router.replace(`/homepage/${userid}`);
    } else {
      router.replace("/login");
    }
  };

  return (
    <View style={styles.container}>
      <Video
        source={require("../assets/videos/logo1.mp4")}
        style={styles.video}
        resizeMode={ResizeMode.CONTAIN}
        shouldPlay
        isLooping={false}
        onPlaybackStatusUpdate={(status) => {
          if (status.isLoaded && status.didJustFinish) {
            handleVideoEnd();
          }
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingBottom:100,
    justifyContent:"center",
    alignItems:'center',
    
  },
  video: {
    width,
    height,
      transform: [{ scale: 2.25 }]
  }
});
