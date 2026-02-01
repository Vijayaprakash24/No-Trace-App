import { useEffect, useState } from "react";
import { Text, TouchableOpacity, View, StyleSheet, TextInput } from "react-native";
import { Image ,ScrollView,ImageBackground} from "react-native";
import { router } from "expo-router";
import RadioButtonGroup, { RadioButtonItem } from "expo-radio-button";
import axios from 'axios'

import { Picker } from '@react-native-picker/picker';
import AsyncStorage from "@react-native-async-storage/async-storage";





interface User{
  name:String,
  phonenumber:String, 
}


export default function Index() {
const api=process.env.EXPO_PUBLIC_API_URL;
const [loginbutton,setLoginbutton]=useState('otp1')
const [list,setList]=useState();
const [mobilenumber,setMobilenumber]=useState('')
const [userorchannel,setUserorchannel]=useState("user")
const [show,setShow]=useState('mobile')
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
const [mobileotp,setMobileotp]=useState('')


const [channellogin,setChannellogin]=useState("mobile")
const [channellogin1,setChannellogin1]=useState("emailotp")

 const sendOtp = async () => {
  if (!email) return alert("Enter email");

  setLoading(true);
  try {
    const res = await axios.post(`${api}/send-email-otp`, {
      email: email,phonenumber:mobilenumber
     
    });

    if (res.data.success) {
      setStep(2);
       setLoginbutton('eotp')
      alert("OTP sent to your email");
    } else {
      alert(res.data.message );
    }

  } catch (err: any) {
    console.log("BACKEND ERROR:", err.response?.data || err.message);
    alert("Failed to send OTP");
  }

  setLoading(false);
};


  const verifyOtp = async () => {
  
    if (!otp) return alert("Enter OTP");

    try {
      const res = await axios.post(
        `${api}/emailchannelverify-otp`,
        { email, otp,phonenumber:mobilenumber }
      );

      await AsyncStorage.setItem("token", res.data.token);
      await AsyncStorage.setItem("userid",res.data.userId);
      alert("Email verified & logged in");
      setLoginbutton("elogbutf")
    } catch (err) {
      alert("Invalid or expired OTP");
    }
  };
 
                                                    /*End of email verification----------------------------------------------------*/

useEffect(()=>{
  const fetchfunction=async()=>{

 
    const list=await axios.get(`${process.env.EXPO_PUBLIC_API_URL}/user`)
  


  };fetchfunction();  
},[])


                                                    /*Otp of mobile verification----------------------------------------------------*/



useEffect(()=>{
  const fetchfunction1=async()=>{
   if(mobilenumber.length===10) { 
   
       if(userorchannel=="channel" && channellogin=="email"){
         const res=await axios.post(`${api}/channelverify-otp1`,{phonenumber:mobilenumber})

         
          if(res.data.success){
            alert("Next Email verification")
             setLoginbutton('elogbut')
             return;
          }else{
            alert("Mobile Number not exists")
            return ;
          }
          return;
        
       }else if(userorchannel=='channel'){
          

          const res=await axios.post(`${api}/new1`,{phonenumber:mobilenumber})

        
          if(res.data.success){
            const res=await axios.post(`${api}/request-otp`,{phonenumber:mobilenumber})
            alert(res.data.message)
        
             setLoginbutton("eotp")
             return;
          }else{
            alert(res.data.message)
            return ;
          }
       }
      const res=await axios.post(`${api}/request-otp`,{phonenumber:mobilenumber,usercheck:true});
    if(res.data.success){
    alert("Check your Message Inbox to Verify Otp")
    setLoginbutton('otp')
    alert(mobilenumber)}else{
      alert("Failed to send OTP");
      alert(res.data.message);
      setLoginbutton('otp1');
    }
   
  }
    else if(mobilenumber.length<10 && mobilenumber.length>0){ 
      setLoginbutton('otp1')
    }
  };fetchfunction1();
},[mobilenumber])



const otpverify=async()=>{
try{
  if(userorchannel=="channel"){
     
         if(channellogin=="email"){
          const res=await axios.post(`${api}/channelverify-otp1`,{phonenumber:mobilenumber})
           if(res.data.success){
setLoginbutton('logbut'); 
alert('OTP Verified');
    alert("Otp Verfied")
           }else{
            alert("False")
           }
         }



    const res=await axios.post(`${api}/channelverify-otp`,{phonenumber:mobilenumber,otp:mobileotp})

   if(res.data.success){
setLoginbutton('logbut'); 
alert('OTP Verified');
    alert("Otp Verfied")
   setList(res.data)
  }else{
     alert(res.data.message || "Invalid OTP");
  }
  }
   const res=await axios.post(`${api}/verify-otp`,{phonenumber:mobilenumber,otp:mobileotp})
 
   if(res.data.success){
setLoginbutton('logbut'); alert('OTP Verified');
    alert("Otp Verfied")
   setList(res.data)
   await AsyncStorage.setItem("token",res.data.token)
   await AsyncStorage.setItem("userid",String(res.data.userId))
  }else{
     alert(res.data.message || "Invalid OTP");
  }

}catch(err){
  console.log(err)
}
}

const emailmobileotpverify=async()=>{
try{
   const res=await axios.post(`${api}/channelverify-otp`,{phonenumber:mobilenumber,otp:mobileotp})
    if(res.data.success){

alert('OTP Verified'); setLoginbutton('elogbut');

           }else{
            alert("False")
           }
}catch(err){
  alert("Enter valid OTP")
  console.log(err)
}
}

                                                    /*End of mobile otp verification----------------------------------------------------*/

  return (
    <View style={{flex:1}}> 
    <ImageBackground
      source={require("../assets/images/ion1.png")} 
      style={styles.background}
      resizeMode="cover"
    > 
    <View style={styles.overlay}>
      <View style={[{display:'flex',alignItems:'center',paddingTop:80}]}>
       <Image
      source={
          
          require("../assets/images/ion.png")
        }
                style={styles.profileImage}
              />
              </View>
              
              <ScrollView contentContainerStyle={styles.box}>
                <View style={{display:'flex',justifyContent:'center',alignItems:'center',paddingTop:20}}>
                  <Text style={{fontWeight:'bold',fontSize:20,color:'#FF4C4C'}}>Login Page</Text>
                </View>
      <View style={{borderWidth:1,borderColor:'#FF4C4C',marginTop:20,marginHorizontal:50,borderRadius:15}}>
        <Picker
    selectedValue={userorchannel}
    onValueChange={(itemValue) => setUserorchannel(itemValue)}
  >
    <Picker.Item label="User" value="user" />
    <Picker.Item label="Channel" value="channel" />
  </Picker>
    </View>

    


  {/*userlogin code start's 👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤
*/}

       {userorchannel=="user"?(
         <View>
      
      <TouchableOpacity style={{borderWidth:1,borderColor:'#FF4C4C',marginTop:20,marginHorizontal:50,borderRadius:15}}>
        <TextInput keyboardType='numeric' maxLength={10} editable={loginbutton=='otp1'} onChangeText={setMobilenumber} style={{paddingVertical:10,paddingHorizontal:10}} placeholder="Enter the Number"/>
      </TouchableOpacity>



  {loginbutton=='otp'?(  
    <View> 
  <TouchableOpacity style={{borderWidth:1,borderColor:'#FF4C4C',marginTop:20,marginHorizontal:140,borderRadius:15}}>
        <TextInput keyboardType='numeric' onChangeText={setMobileotp} style={{paddingVertical:10,paddingHorizontal:10}} placeholder="Enter the OTP"/>
      </TouchableOpacity>
      <Text style={{paddingHorizontal:60,paddingVertical:10,fontFamily:'San Francisco',color:'#302e2eff'}}>Check this is your <Text style={{color:'#FF4C4C',fontWeight:'bold'}}>{mobilenumber}</Text> number?</Text>

     <TouchableOpacity style={styles.otpbutton} activeOpacity={0.5} onPress={()=>{  otpverify(); }}>
  <Text  style={[styles.btntext,styles.font]} >OTP-VERIFY</Text>
</TouchableOpacity>
<Text style={{paddingHorizontal:60,paddingVertical:10,color:'#333333'}}>Do You Want to Change Your Number? <TouchableOpacity onPress={() => { alert("it changed"); setLoginbutton('otp1'); }}>
    <Text style={{ fontWeight: 'bold', fontFamily: 'San Francisco', color: '#FF4C4C' }}>
      Change Number.
    </Text>
  </TouchableOpacity></Text>
</View>
):(<View></View>)}




{loginbutton=='logbut'?(
  <View>
    <View style={{display:'flex',flexDirection:'row',alignItems:'center',justifyContent:'center',paddingTop:15}}>
     <Image 
      source={require("../assets/verify.gif")} 
      style={{ width: 40, height: 40 ,borderRadius: 20, overflow: "hidden",marginRight:15}}
    /><Text style={[{color:'#2E2E2E'},styles.font]}>Otp Verfied sucessfully.</Text>

    </View>
    <TouchableOpacity style={styles.button} onPress={async()=>
        router.push(`/homepage/${await AsyncStorage.getItem('userid')}`)}>
  
  <Text  style={styles.btntext}>Login1</Text>
</TouchableOpacity></View>

):(<View></View>)
}
    </View>):


  /*Channel Loggin 💵💵💵💵💵💱💱💱💱💱💱💱💱💱💱💱💱💱💱💱💱💱💱💱💱💱💱💱💱💱💱💱💲💲💲💲💲💲💲💲💲💲💲💲💲💲💲💲💲💲💲💲💲💲💲💲💲💲💲💲💲💲
*/

    (
    <View>
  

   <View style={{borderWidth:1,borderColor:'#FF4C4C',marginTop:20,marginHorizontal:50,borderRadius:15}}>
        <Picker
    selectedValue={channellogin}
    onValueChange={(itemValue) => setChannellogin(itemValue)}
  >
    <Picker.Item label="mobilenumber and email otp verify" value="mobile" />
    <Picker.Item label="email otp verfiy" value="email" />
  </Picker>
    </View>
      
      {show=='mobile'?(
        <>
      <TouchableOpacity style={{borderWidth:1,borderColor:'#FF4C4C',marginTop:20,marginHorizontal:50,borderRadius:15}}>
        <TextInput keyboardType='numeric' maxLength={10} editable={loginbutton=='otp1'} onChangeText={setMobilenumber} style={{paddingVertical:10,paddingHorizontal:10}} placeholder="Enter the Number"/>
      </TouchableOpacity>

{/*otp verify button ⏩⏩⏩⏩⏩⏩⏩⏩*/}

       {loginbutton=='eotp'?(  
     
    <View> 
  <TouchableOpacity style={{borderWidth:1,borderColor:'#FF4C4C',marginTop:20,marginHorizontal:140,borderRadius:15}}>
        <TextInput keyboardType='numeric'onChangeText={setMobileotp} style={{paddingVertical:10,paddingHorizontal:10}} placeholder="Enter the OTP"/>
      </TouchableOpacity>
      <Text style={{paddingHorizontal:60,paddingVertical:10,fontFamily:'San Francisco',color:'#302e2eff'}}>Check this is your <Text style={{color:'#FF4C4C',fontWeight:'bold'}}>{mobilenumber}</Text> number?</Text>

     <TouchableOpacity style={styles.otpbutton} activeOpacity={0.5} onPress={()=>{  emailmobileotpverify();}}>
  <Text  style={[styles.btntext,styles.font]} >OTP-VERIFY</Text>
</TouchableOpacity>
<Text style={{paddingHorizontal:60,paddingVertical:10,color:'#333333'}}>Do You Want to Change Your Number? <TouchableOpacity onPress={() => {  setLoginbutton('otp1'); }}>
    <Text style={{ fontWeight: 'bold', fontFamily: 'San Francisco', color: '#FF4C4C' }}>
      Change Number.
    </Text>
  </TouchableOpacity></Text>
</View>

):(null)}


{/*login code for button ⏩⏩⏩⏩⏩⏩⏩⏩*/}


{loginbutton=='elogbut'?(
 
  <View>
    <View style={{display:'flex',flexDirection:'row',alignItems:'center',justifyContent:'center',paddingTop:15}}>
     <Image 
      source={require("../assets/verify.gif")} 
      style={{ width: 40, height: 40 ,borderRadius: 20, overflow: "hidden",marginRight:15}}
    /><Text style={[{color:'#2E2E2E'},styles.font]}>Otp Verfied sucessfully.</Text>

    </View>
    <TouchableOpacity style={styles.button} onPress={()=>setShow('email')}>
  
  <Text  style={styles.btntext}>Login With Email</Text>
</TouchableOpacity></View>

):(null)
}
</>
):(null)
}

{/*login through email 💵💵💵💵💵💱💱💱💱💱💱💱💱💱💱💱💱💱💱💱💱💱💱*/}

{show=='email'?(

    <>
      <TouchableOpacity style={{borderWidth:1,borderColor:'#FF4C4C',marginTop:20,marginHorizontal:50,borderRadius:15}}>
        <TextInput keyboardType='email-address' editable={show=='email'} onChangeText={setEmail} style={{paddingVertical:10,paddingHorizontal:10}} placeholder="Enter the Email"/>
      </TouchableOpacity>
       <TouchableOpacity style={styles.otpbutton} activeOpacity={0.5} onPress={async()=>{ alert('OTP send to vaild emial address'); 
       
       sendOtp();
       }}>
  <Text  style={[styles.btntext,styles.font]} >OTP-VERIFY</Text>
</TouchableOpacity>
{/*otp verify button ⏩⏩⏩⏩⏩⏩⏩⏩*/}

       {loginbutton=='eotp'?(  
     
    <View> 
  <TouchableOpacity style={{borderWidth:1,borderColor:'#FF4C4C',marginTop:20,marginHorizontal:140,borderRadius:15}}>
        <TextInput keyboardType='numeric'  value={otp}
  onChangeText={setOtp}   style={{paddingVertical:10,paddingHorizontal:10}} placeholder="Enter the OTP"/>
      </TouchableOpacity>
      <Text style={{paddingHorizontal:60,paddingVertical:10,fontFamily:'San Francisco',color:'#302e2eff'}}>Check this is your <Text style={{color:'#FF4C4C',fontWeight:'bold'}}>{email}</Text> Mail?</Text>

     <TouchableOpacity style={styles.otpbutton} activeOpacity={0.5} onPress={verifyOtp}>
  <Text  style={[styles.btntext,styles.font]} >OTP-VERIFY for email</Text>
</TouchableOpacity>
<Text style={{paddingHorizontal:60,paddingVertical:10,color:'#333333'}}>Do You Want to Change Your Email? <TouchableOpacity onPress={() => { alert("it changed"); setLoginbutton('otp1'); }}>
    <Text style={{ fontWeight: 'bold', fontFamily: 'San Francisco', color: '#FF4C4C' }}>
      Change E-Mail.
    </Text>
  </TouchableOpacity></Text>
</View>

):(null)}


{/*login code for button ⏩⏩⏩⏩⏩⏩⏩⏩*/}


{loginbutton=='elogbutf'?(
 
  <View>
    <View style={{display:'flex',flexDirection:'row',alignItems:'center',justifyContent:'center',paddingTop:15}}>
     <Image 
      source={require("../assets/verify.gif")} 
      style={{ width: 40, height: 40 ,borderRadius: 20, overflow: "hidden",marginRight:15}}
    /><Text style={[{color:'#2E2E2E'},styles.font]}>Otp Verfied sucessfully.</Text>

    </View>
    <TouchableOpacity style={styles.button} onPress={async()=> {

      
      router.push(`/homepage/${await AsyncStorage.getItem('userid')}`)}}>
  
  <Text  style={styles.btntext}>Login</Text>
</TouchableOpacity></View>

):(null)
}
</>

):(null)}


    </View>
    )}
  
  
  </ScrollView> 
  </View>
  </ImageBackground>

  {/* finish entire code for Loggin 💵💵💵💵💵💱💱💱💱💱💱💱💱💱💱💱💱💱💱💱💱💱💱💱💱💱💱💱💱💱*/}
    </View>

  );
}

const styles=StyleSheet.create({
  button:{
 backgroundColor: '#FF4C4C',
borderRadius:15,
paddingVertical:7,

marginTop:30,
marginHorizontal:150,
  },  otpbutton:{backgroundColor: '#FF4C4C',borderRadius:15,paddingVertical:7,marginTop:10,marginHorizontal:140,
  },

  btntext:{ color:'#FFFFFF',fontSize:12,fontWeight:'bold',textAlign:'center',},
  font:{fontFamily:'San Francisco'},
  
profileImage: {
  width: 95,
  height: 95,
  marginTop:10,
  marginRight: 10,
   borderRadius: 22.5,
    marginHorizontal: 15,
  
    borderColor: "#FF4C4C",
},
box:{
   borderWidth:1,
   borderColor:'red',marginHorizontal:30,
   borderRadius:20,
   marginTop:10,
   paddingBottom:20,
    backgroundColor:'rgba(255, 255, 255, 0.88)',
    

   
},background: {
    flex: 1,
  },
  overlay: {

    flex:1,
  backgroundColor: "rgba(22, 21, 21, 0.28)", 
},

})
