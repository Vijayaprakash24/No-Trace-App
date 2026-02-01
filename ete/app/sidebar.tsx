import { useRef, useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
  PanResponder,
  TextInput,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Calendar } from "react-native-calendars";
import { useRouter } from "expo-router";
import { Modal } from "react-native";
import axios from "axios";
import { AntDesign ,Feather,Foundation,MaterialIcons} from "@expo/vector-icons";




const { width, height } = Dimensions.get("window");

const HANDLE_HEIGHT = 80;
const SIDEBAR_WIDTH = width * 0.65;
const START_Y = height * 0.4;

const SmartSidebar = () => {
  const [open, setOpen] = useState(false);
  const [activeScreen, setActiveScreen] = useState<
    "menu" | "notes" | "calculator" | "calendar"
  >("menu");

    const [visible, setVisible] = useState(false);
  const [input, setInput] = useState("");

  // Notes state
  const [text, setText] = useState("");
  const [notes, setNotes] = useState<string[]>([]);

  // Calculator state
  const [calcInput, setCalcInput] = useState("");
const router=useRouter();
  // Load notes from AsyncStorage
  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    try {
      const saved = await AsyncStorage.getItem("@notes");
      if (saved) setNotes(JSON.parse(saved));
    } catch (e) {
      console.log("Failed to load notes:", e);
    }
  };

  const saveNotes = async (newNotes: string[]) => {
    try {
      await AsyncStorage.setItem("@notes", JSON.stringify(newNotes));
    } catch (e) {
      console.log("Failed to save notes:", e);
    }
  };

  const [input1,setInput1]=useState('');
  const addNote = () => {
    if (text.trim() === "") return;
    const updatedNotes = [text, ...notes];
    setNotes(updatedNotes);
    saveNotes(updatedNotes);
    setText("");
  };
  const [ph1,setPh1]=useState('')

  const deleteid=async()=>{
    const userid=await AsyncStorage.getItem("userid");
     const res=await axios.delete(`${api}/deleteuser/${userid}`,{data:{phonenumber:input,otp:input1}})
     if(res.data.success){
      await AsyncStorage.removeItem('userid');
      alert("Account Deleted");
       router.push("/login")
    }else{
      alert("Otp Wrong")
    }
  }
const [visible1,setVisible1]=useState(false)
const api=process.env.EXPO_PUBLIC_API_URL;
const [ph,setPh]=useState("")
  const confirmDelete = async() => {
    
    const userid=await AsyncStorage.getItem("userid")
    const res=await axios.post(`${api}/request-otp1`,{
      phonenumber:input
    })
    if(res.data.success){
      alert("Otp Send")
      setVisible(false);
      setVisible1(true);

      
 
    }else{
      alert("Invalid phonenumber")
    }
  
  };
  // Handle vertical position
  const panY = useRef(new Animated.Value(START_Y)).current;

  // Sidebar slide animation
  const slideX = useRef(new Animated.Value(SIDEBAR_WIDTH)).current;

  // Gesture handler
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gesture) => {
        let newY = START_Y + gesture.dy;
        newY = Math.max(60, newY);
        newY = Math.min(height - HANDLE_HEIGHT - 60, newY);
        panY.setValue(newY);

        if (gesture.dx < -50) openSidebar();
      },
    })
  ).current;

  const openSidebar = () => {
    setOpen(true);
    Animated.timing(slideX, {
      toValue: 0,
      duration: 250,
      useNativeDriver: true,
    }).start();
  };

  const closeSidebar = () => {
    Animated.timing(slideX, {
      toValue: SIDEBAR_WIDTH,
      duration: 250,
      useNativeDriver: true,
    }).start(() => {
      setOpen(false);
      setActiveScreen("menu");
    });
  };

  // --- Screens ---
  const renderNotesScreen = () => (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={{ flex: 1 }}>
        <Text style={styles.sidebarTitle}>📝 Notes</Text>
        <View style={styles.inputContainer}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Type a note..."
            style={styles.input}
            multiline
          />
          <TouchableOpacity style={styles.addButton} onPress={addNote}>
            <Text style={{ color: "#fff", fontWeight: "bold" }}>Add</Text>
          </TouchableOpacity>
        </View>
        <FlatList
          data={notes}
          keyExtractor={(_, index) => index.toString()}
          renderItem={({ item }) => (
            <View style={styles.noteItem}>
              <Text style={styles.noteText}>{item}</Text>
            </View>
          )}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      </View>
    </KeyboardAvoidingView>
  );

  const renderCalculatorScreen = () => {
    const handleButtonPress = (value: string) => {
      if (value === "=") {
        try {
          // eslint-disable-next-line no-eval
          setCalcInput(eval(calcInput).toString());
        } catch {
          setCalcInput("Error");
        }
      } else if (value === "C") {
        setCalcInput("");
      } else {
        setCalcInput(calcInput + value);
      }
    };

    const buttons = [
      ["7", "8", "9", "/"],
      ["4", "5", "6", "*"],
      ["1", "2", "3", "-"],
      ["0", ".", "C", "+"],
      ["="],
    ];

    return (
      <View style={{ flex: 1 }}>
        <Text style={styles.sidebarTitle}>🧮 Calculator</Text>
        <View style={styles.calcDisplay}>
          <Text style={styles.calcText}>{calcInput || "0"}</Text>
        </View>
        <View style={styles.calcButtons}>
          {buttons.map((row, rowIndex) => (
            <View key={rowIndex} style={styles.calcRow}>
              {row.map((btn) => (
                <TouchableOpacity
                  key={btn}
                  style={styles.calcButton}
                  onPress={() => handleButtonPress(btn)}
                >
                  <Text style={styles.calcButtonText}>{btn}</Text>
                </TouchableOpacity>
              ))}
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderCalendarScreen = () => (
    <View style={{ flex: 1 }}>
      <Text style={styles.sidebarTitle}>📅 Calendar</Text>
      <Calendar
        style={{ borderRadius: 10 }}
        theme={{
          backgroundColor: "#111827",
          calendarBackground: "#111827",
          textSectionTitleColor: "#fff",
          selectedDayBackgroundColor: "#FF4C4C",
          selectedDayTextColor: "#fff",
          todayTextColor: "#FF4C4C",
          dayTextColor: "#fff",
          textDisabledColor: "#888",
          arrowColor: "#FF4C4C",
        }}
        onDayPress={(day) => alert(`Selected date: ${day.dateString}`)}
      />
    </View>
  );

  const renderMenu = () => (
    <>
    
      <View style={{display:'flex',flexDirection:'row',gap:6}}>
        <AntDesign name="calculator" size={20} color="#FF4C4C" style={{marginVertical:14}}/>
      <Text style={styles.item} onPress={() => setActiveScreen("calculator")}>
         Calculator
      </Text>
      </View>
      <View style={{display:'flex',flexDirection:'row', gap:6}}>
        <Foundation name="clipboard-notes" size={24} color="#FF4C4C" style={{marginVertical:14}} />
      <Text style={styles.item} onPress={() => setActiveScreen("notes")}>
        Notes
      </Text>
      </View>
      <View style={{display:'flex',flexDirection:'row',gap:6}}>
        <AntDesign name="calendar" size={20} color="#FF4C4C" style={{marginVertical:14}} />
      <Text style={styles.item} onPress={() => setActiveScreen("calendar")}>
        Calendar
      </Text>
       </View>
      <View style={{display:'flex',flexDirection:'row',gap:6}}>
        <Feather name="settings" size={20} color="#FF4C4C" style={{marginVertical:14}} />
      <Text style={styles.item} onPress={() => router.push("/firstprofile")}>
        Settings
      </Text>
      </View>
        
        <View style={{display:'flex',flexDirection:'row',gap:6}}>
          <MaterialIcons name="logout" size={20} color="#FF4C4C" style={{marginVertical:14}} />
        <Text style={styles.item} onPress={async() => {
        await AsyncStorage.removeItem('userid');
        router.push("/login")
      }}>
        Logout
      </Text>
      </View>



      <View>

      {/* Open popup */}
      <View style={{display:'flex',flexDirection:'row',gap:6}}>
      <MaterialIcons name="delete-forever" size={20} color="#FF4C4C"  style={{marginVertical:14}}/>
      <Text style={styles.item} onPress={() => setVisible(true)}>
        Delete Your Account
      </Text>
      </View>

      {/* INPUT POPUP */}
      <Modal transparent animationType="fade" visible={visible}>
        <View style={styles.overlay1}>
          <View style={styles.popup}>
            <Text style={styles.title}>Confirm Delete</Text>

            <TextInput
              placeholder="Type Mobile Number"
              keyboardType="numeric"
              value={input}
              onChangeText={setInput}
              style={styles.input1}
              autoFocus
            />

            <View style={styles.row}>
              <TouchableOpacity
                style={styles.cancel}
                onPress={() => setVisible(false)}
              >
                <Text>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.delete}
                onPress={confirmDelete}
              >
                <Text style={{ color: "white" }}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>




 <Modal transparent animationType="fade" visible={visible1}>
        <View style={styles.overlay1}>
          <View style={styles.popup}>
            <Text style={styles.title}>Enter Otp</Text>

            <TextInput
              placeholder="Type Otp"
              keyboardType="numeric"
              value={input1}
              onChangeText={setInput1}
              style={styles.input1}
              autoFocus
            />

            <View style={styles.row}>
              <TouchableOpacity
                style={styles.cancel}
                onPress={() => setVisible1(false)}
              >
                <Text>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.delete}
                onPress={deleteid}
              >
                <Text style={{ color: "white" }}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>









    </View>
    </>
  );

  return (
    <>
      {open && (
        <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={closeSidebar} />
      )}

      <Animated.View style={[styles.sidebar, { transform: [{ translateX: slideX }] }]}>
        {activeScreen === "menu"
          ? renderMenu()
          : activeScreen === "notes"
          ? renderNotesScreen()
          : activeScreen === "calculator"
          ? renderCalculatorScreen()
          : renderCalendarScreen()}
      </Animated.View>

      {!open && (
        <Animated.View {...panResponder.panHandlers} style={[styles.handle, { top: panY }]}>
          <TouchableOpacity onPress={openSidebar}>
            <Text style={styles.handleText}>❯</Text>
          </TouchableOpacity>
        </Animated.View>
      )}
    </>
  );
};

export default SmartSidebar;

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0,0,0,0.3)",
    zIndex: 1,
  },
  sidebar: {
    position: "absolute",
    right: 0,
    top: height * 0.25,
    width: SIDEBAR_WIDTH,
    height: height * 0.6,
    backgroundColor: "#111827",
    borderTopLeftRadius: 18,
    borderBottomLeftRadius: 18,
    padding: 20,
    zIndex: 2,
  },
  item: {
    color: "#fff",
    fontSize: 16,
    marginVertical: 14,
  },
  handle: {
    position: "absolute",
    right: 0,
    width: 30,
    height: HANDLE_HEIGHT,
    backgroundColor: "#FF4C4C",
    borderTopLeftRadius: 14,
    borderBottomLeftRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 3,
  },
  handleText: {
    color: "#fff",
    fontSize: 22,
  },
  sidebarTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 12,
  },
  inputContainer: {
    flexDirection: "row",
    marginBottom: 12,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 10,
    color: "#000",
    backgroundColor: "#fff",
  },
  addButton: {
    backgroundColor: "#FF4C4C",
    paddingHorizontal: 12,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
    marginLeft: 8,
  },
  noteItem: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },
  noteText: {
    color: "#fff",
  },
  calcDisplay: {
    backgroundColor: "#000",
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
  },
  calcText: {
    color: "#fff",
    fontSize: 24,
    textAlign: "right",
  },
  calcButtons: {
    flex: 1,
  },
  calcRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  calcButton: {
    flex: 1,
    margin: 2,
    backgroundColor: "#FF4C4C",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 12,
  },
  calcButtonText: {
    color: "#fff",
    fontSize: 18,
  },
   item1: {
    fontSize: 18,
    color: "red",
    margin: 20,
  },
  overlay1: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  popup: {
    backgroundColor: "white",
    width: "80%",
    padding: 20,
    borderRadius: 10,
  },
  title: {
    fontSize: 17,
    fontWeight: "bold",
    marginBottom: 10,
  },
  input1: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    borderRadius: 6,
    marginBottom: 15,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  cancel: {
    padding: 10,
  },
  delete: {
    backgroundColor: "red",
    padding: 10,
    borderRadius: 6,
  },
});
