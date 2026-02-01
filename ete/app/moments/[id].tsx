import {
  View,
  StyleSheet,
  Image,
  Text,
  TouchableOpacity,
  Animated,
  Dimensions,
} from "react-native";
import { useEffect, useRef, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { VideoView, useVideoPlayer } from "expo-video";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import Momentsidebar from "../momentsidebar";
import { Ionicons } from "@expo/vector-icons";
import Svg, { Rect } from "react-native-svg";

const STATUS_DURATION = 30000;

// 🔷 Border config
const STROKE_WIDTH = 3;
const BORDER_RADIUS = 18;
const OFFSET = 6;
const INSET = OFFSET + STROKE_WIDTH / 2;

const { width, height } = Dimensions.get("window");

interface Moment {
  moments: string;
  date: string;
  moments_type: "image" | "video";
  description: string;
  viewed: string[];
  _id: string;
}

interface List {
  name: string;
  profile: string;
  moments: Moment[];
  phonenumber:string;
  _id:string;
}

const AnimatedRect = Animated.createAnimatedComponent(Rect);

const MomentView = () => {
  const api = process.env.EXPO_PUBLIC_API_URL;
  const { id: userId } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const goNextMoment = () => {
  if (currentIndex < visibleMoments.length - 1) {
    setCurrentIndex(currentIndex + 1);
  } else {
    router.back(); // if last moment, exit
  }
};


  const [list, setList] = useState<List | null>(null);
  const [loggedUserId, setLoggedUserId] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const progress = useRef(new Animated.Value(0)).current;

  
  const rectWidth = width - INSET * 2;
  const rectHeight = height - INSET * 2;

 
  const perimeter =
    2 * (rectWidth + rectHeight - 2 * BORDER_RADIUS) +
    2 * Math.PI * BORDER_RADIUS;

  useEffect(() => {
    AsyncStorage.getItem("userid").then(setLoggedUserId);
  }, []);

  useEffect(() => {
    if (!userId) return;

    axios
      .get(`${api}/getuser/${userId}`)
      .then((res) => setList(res.data))
      .catch(console.error);
  }, [userId]);

  const visibleMoments =
    list && loggedUserId
      ? list.moments.filter((m) => m.viewed.includes(loggedUserId))
      : [];

  const visibleMoments1 =
  list && loggedUserId
    ? list.moments
        .filter(m => m.viewed?.includes(loggedUserId))
        .map(m => m._id)
    : [];

  const moment = visibleMoments[currentIndex];


  useEffect(() => {
    if (!moment) return;

    progress.setValue(0);

    Animated.timing(progress, {
      toValue: 1,
      duration: STATUS_DURATION,
      useNativeDriver: false,
    }).start();

    timerRef.current = setTimeout(() => {
      if (currentIndex < visibleMoments.length - 1) {
        setCurrentIndex((i) => i + 1);
      } else {
        router.back();
      }
    }, STATUS_DURATION);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [moment]);

  const player = useVideoPlayer(moment?.moments ?? "", (player) => {
    if (moment?.moments_type === "video") {
      player.play();
    }
  });

  if (!moment) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.emptyText}>No moments shared with you</Text>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.root}>
    
      <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
        <AnimatedRect
          x={INSET}
          y={INSET}
          width={rectWidth}
          height={rectHeight}
          rx={BORDER_RADIUS}
          ry={BORDER_RADIUS}
          stroke="#FF4C4C"
          strokeWidth={STROKE_WIDTH}
          fill="transparent"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={perimeter}
          strokeDashoffset={progress.interpolate({
            inputRange: [0, 1],
            outputRange: [perimeter, 0],
          })}
        />
      </Svg>

     
      <SafeAreaView style={styles.container}>
      
        <View style={styles.topview}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={26} color="white" />
          </TouchableOpacity>

          <Image source={
    list?.profile && list?.profile.trim().length>0
      ? { uri: list?.profile }
      : require("../proimag.png")} style={styles.avatar} />
          <Text style={styles.topName}>{list?.name?list?.name:list?.phonenumber}</Text>
        </View>

        {moment.moments_type === "image" ? (
          
          <SafeAreaView>
          <Image source={{ uri: moment.moments }} style={styles.media} />
          
          <Momentsidebar momentid={moment._id} userid={list?._id} username={list?.name} profilepic={list?.profile} onNext={goNextMoment}/>
          </SafeAreaView>
        ) : (
          <VideoView
            player={player}
            style={styles.media}
            contentFit="cover"
          />
        )}

        
      </SafeAreaView>
    </View>
  );
};

export default MomentView;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "black",
  
  },
  container: {
    flex: 1,
    padding:10
    ,paddingTop:40
  },
  media: {
    width: "100%",
    height: "100%",
  },
  topview: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "rgba(0,0,0,0.6)",
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  avatar: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    marginHorizontal: 12,
    borderWidth: 1,
    borderColor: "white",
  },
  topName: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
  },
  emptyText: {
    color: "white",
    textAlign: "center",
    marginTop: 40,
  },
});
