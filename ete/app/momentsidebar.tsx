
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
  PanResponder,
  Image,
  ScrollView,
  Modal
} from "react-native";
import axios from "axios";

const { height } = Dimensions.get("window");

const SHEET_HEIGHT = height * 0.5;
const HANDLE_HEIGHT = 30;
const CLOSED_POSITION = SHEET_HEIGHT - HANDLE_HEIGHT;

interface Probs {
  momentid: string;
  onNext: () => void;
  userid?:string;
  username?:string;
  profilepic?:string;
}

export interface Moment {
  moments: string;
  date: string;
  moments_type: string;
  description: string;
  viewed: string[];
  userviewed: {
    userId: string;
    name: string;
    profilepic:string;
  }[];
}


const SmartBottomBar = ({ momentid, onNext, userid,username,profilepic }: Probs) => {

    const [open1, setOpen1] = useState(false);
  const animation = useRef(new Animated.Value(0)).current;

 
  const [open, setOpen] = useState(false);

  const translateY = useRef(
    new Animated.Value(CLOSED_POSITION)
  ).current;

  const api=process.env.EXPO_PUBLIC_API_URL;
  const [list,setList]=useState()
  const [list1,setList1]=useState();
  const [userId1,setUserId1]=useState<string | null>(null);
  const [state,setState]=useState(false);
const [momentdata, setMomentdata] = useState<Moment | null>(null);


  useEffect(()=>{

    const fetchdata=async()=>{
     
      
const id=await AsyncStorage.getItem("userid");
  setUserId1(id)
   const res=await axios.get(`${api}/getuser/${id}`)
   const res1=await axios.get(`${api}/getuser/${userid}`)
   if(userid==id){
    setState(true);
   }
   console.log(id)
   await axios.post(`${api}/moments/view/${userid}/${momentid}`,{viewedid:id,username:res.data.name?res.data.name:res.data.phonenumber,profilepic:res.data.profile?res.data.profile:"https://via.placeholder.com/40"})
   const momentdata1=await axios.get(`${api}/getmoments3/${userid}/${momentid}`)
   setMomentdata(momentdata1.data)
   setList(res.data)
   setList1(res1.data)
   

    };fetchdata();
  },[momentid])

  const [views,setViews]=useState(false)
  const [descp,setDescp]=useState(false)
  const viewedHeight = useRef(new Animated.Value(0)).current;
const descHeight = useRef(new Animated.Value(0)).current;

  const panResponder = useRef(
    PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) =>
  Math.abs(g.dy) > Math.abs(g.dx) && Math.abs(g.dy) > 5,

      onPanResponderMove: (_, g) => {
        let newY = g.dy + (open ? 0 : CLOSED_POSITION);
        if (newY < 0) newY = 0;
        if (newY > CLOSED_POSITION) newY = CLOSED_POSITION;
        translateY.setValue(newY);
      },

      onPanResponderRelease: (_, g) => {
        if (g.dy > SHEET_HEIGHT / 4) {
          closeSheet();
        } else {
          openSheet();
        }
      },
    })
  ).current;

 const toggleviewed = () => {
    setViews(prev => !prev);
  setDescp(false);
   
   
  Animated.timing(viewedHeight, {
    toValue: views ? 0 : 150,
    duration: 300,
    useNativeDriver: false,
  }).start();

  Animated.timing(descHeight, {
    toValue: 0,
    duration: 300,
    useNativeDriver: false,
  }).start();
  };

   const toggledesc = () => {
   
    setDescp(prev => !prev);
  setViews(false);

  Animated.timing(descHeight, {
    toValue: descp ? 0 : 150,
    duration: 300,
    useNativeDriver: false,
  }).start();

  Animated.timing(viewedHeight, {
    toValue: 0,
    duration: 300,
    useNativeDriver: false,
  }).start();
  };
  


  const openSheet = () => {
    setOpen(true);
    Animated.timing(translateY, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };


  const closeSheet = () => {
    Animated.timing(translateY, {
      toValue: CLOSED_POSITION,
      duration: 300,
      useNativeDriver: true,
    }).start(() => setOpen(false));
  };
  const MAX_LIST_HEIGHT = 200; // or 250, whatever fits your UI
const animatedHeight = animation.interpolate({
  inputRange: [0, 1],
  outputRange: [0, MAX_LIST_HEIGHT], // slide-down max height
});


  return (
    <>
    
      {open && (
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={closeSheet}
        />
      )}

      <Animated.View
   
        style={[
          styles.bottomSheet,
          { transform: [{ translateY }] },
        ]}
      >
       
       <Animated.View
  {...panResponder.panHandlers}
  style={styles.handle}
>
  <View style={styles.handleBar} />
</Animated.View>


       <TouchableOpacity
  onPress={() => {
    closeSheet();   
    onNext(); 
 
        
  }}
>
  <Text style={styles.item}>📷 Next moment</Text>
</TouchableOpacity>

{state?(
  <ScrollView>
      <View >

<TouchableOpacity onPress={toggleviewed}>
  <Text style={styles.item}>🧮 Viewed</Text>
</TouchableOpacity>

<Animated.View style={{ height: viewedHeight, overflow: "hidden",backgroundColor:'white',margin:10,borderRadius:20 }}>
  <ScrollView  nestedScrollEnabled>
    {momentdata?.userviewed?.map((x, index) => (
      <View key={x.userId || index} style={styles.viewedRow}>
        <Image
source={
    x.profilepic && x.profilepic.trim().length>0
      ? { uri: x.profilepic }
      : require("./proimag.png")
  }
          style={styles.profileImage}
        />
        <Text style={styles.description}>{x.name}</Text>
      </View>
    ))}
  </ScrollView>
</Animated.View>
</View>
<View>
<TouchableOpacity onPress={toggledesc}>
  <Text style={styles.item}>🧮 Description</Text>
</TouchableOpacity>

<Animated.View
  style={{
    height: descHeight,overflow: "hidden",backgroundColor: "white",margin: 10,borderRadius: 20,}}>
  <ScrollView nestedScrollEnabled>
    <Text style={styles.description}>
      {momentdata?.description?.trim()
        ? momentdata.description
        : "Nothing"}
    </Text>
  </ScrollView>
</Animated.View>

</View>
     
</ScrollView>

):(
  <ScrollView>
<View>
<TouchableOpacity onPress={toggledesc}>
  <Text style={styles.item}>🧮 Description</Text>
</TouchableOpacity>

<Animated.View
  style={{
    height: descHeight,overflow: "hidden",backgroundColor: "white",margin: 10,borderRadius: 20,}}>
  <ScrollView nestedScrollEnabled>
    <View style={{display:'flex',justifyContent:'center',alignItems:'center'}}>
    <Text style={styles.description}>
      {momentdata?.description?.trim()
        ? momentdata.description
        : "Nothing"}
    </Text>
    </View>
  </ScrollView>
</Animated.View>

</View>
        </ScrollView>

)}
    
       
      </Animated.View>
    </>
  );
};

export default SmartBottomBar;


const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0,0,0,0.4)",
    zIndex: 1,
  },

  bottomSheet: {
    position: "absolute",
    bottom: 0,
   width: Dimensions.get("window").width - 20,
    height: SHEET_HEIGHT,
    backgroundColor: "#FF4C4C",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    zIndex: 2,
  },

  handle: {
    height: HANDLE_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
  },

  handleBar: {
    width: 50,
    height: 5,
    backgroundColor: "#e9ecf1ff",
    borderRadius: 10,
  },

  item: {
    color: "#fff",
    fontSize: 16,
    marginVertical: 14,
    paddingHorizontal: 20,
    fontWeight:'bold',
  },
  description: {
  padding: 10,
  marginTop: 5,


  borderRadius: 8,
  fontSize: 14,
  lineHeight: 20,
  fontWeight:"bold",
  color:"#FF4C4C",
},viewedRow: {
  flexDirection: "row",
  alignItems: "center",
},
profileImage: {
  width: 45,
  height: 45,
  marginTop:10,
  marginRight: 10,
   borderRadius: 22.5,
    marginHorizontal: 15,
    borderWidth: 1,
    borderColor: "#FF4C4C",
},


});
