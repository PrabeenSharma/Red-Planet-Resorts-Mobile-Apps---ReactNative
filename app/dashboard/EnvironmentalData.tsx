import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams } from 'expo-router';
import {
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import EarthWeather from '../../components/EarthTemperature';
import MarsWeather from '../../components/MarsTemperature';

import MissionControlHubFree from '../../components/MissionControlHubFree';

import useMissionPage from '@/hooks/useMissionPage';

export default function MissionPage() {

  const { slug: slugParam } = useLocalSearchParams<{ slug?: string }>();
  const { page, loading } = useMissionPage(slugParam);

  const screenWidth = Dimensions.get('window').width;
  const imageHeight = screenWidth / 5.12;

  return (
    
    <ScrollView style={{ flex: 1 }}>
          <View style={styles.mainContent}>
            <MissionControlHubFree/>
            <View style={styles.pageContent}>
              <LinearGradient
                  colors={[
                    '#071737',
                    '#0C285D',
                    '#0C285D',
                    '#071737',
                  ]}
                  locations={[0.0438, 0.3991, 0.549, 0.8476]}
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  style={styles.pageBox}
                >
                  
                  
                    <View style={styles.mainInnerContent}>
                       <LinearGradient
                        colors={['#0C2046', '#004F99']}
                        locations={[0.1633, 0.8162]}
                        start={{ x: 0.85, y: 0.15 }}
                        end={{ x: 0.15, y: 0.85 }}
                        style={styles.pageInnerheading}
                        >
                          <Text style={styles.sectionheading}>Environmental Data</Text>
                        </LinearGradient>

                        <Text style={styles.contentHeadingMain}>Temperature </Text>


                        <View style={styles.temBox}>
                          <View
                            style={{
                              padding: 5, 
                              borderRadius: 100,
                              borderColor:'rgba(2, 221, 241, .37)',
                              borderWidth:0.7,
                              alignSelf:'center',
                              marginTop:10,
                              marginBottom:10,
                            }}
                          >
                            <Image
                              source={require('../../assets/images/mars.gif')}
                              style={{ width: 55, height: 55, borderRadius:100,  }}
                            />
                          </View>
                          <Text style={styles.temLocationHeading}>Mars Temperature at{'\n'}Elysium Planitia</Text>
                          <MarsWeather/>
                        </View>
                       
                        <View style={styles.temBox}>
                          <View
                            style={{
                              padding: 5, 
                              borderRadius: 100,
                              borderColor:'rgba(2, 221, 241, .37)',
                              borderWidth:0.7,
                              alignSelf:'center',
                              marginTop:10,
                              marginBottom:10,
                            }}
                          >
                            <Image
                              source={require('../../assets/images/earth.gif')}
                              style={{ width: 55, height: 55, borderRadius:100, }}
                            />
                          </View>
                          <Text style={styles.temLocationHeading}>Earth Temperature (Houston)</Text>
                          <EarthWeather/>
                        </View>

                        


                    </View>
                  <Image
                    source={require('../../assets/images/envioronmentBg.png')}
                    style={{
                      position: 'absolute',
                      bottom: 0,
                      width: '100%',
                      height:'auto',
                      aspectRatio: 5.12,
                    }}
                    resizeMode="contain"
                  />

                  <View style={{ height: imageHeight }} />
                  
                </LinearGradient>
            </View>
          </View>
    </ScrollView>  

          
  );
}

const styles = StyleSheet.create({
  mainContent: {  paddingHorizontal: 10,    paddingVertical: 17,    alignSelf:'center',    width:'100%',  },
  pageContent:{ marginTop:20,  paddingHorizontal: 10, },
  pageBox:{ padding:0, borderRadius:20, borderColor: 'rgba(101, 129, 135, 1)' , borderWidth:0.5,  overflow:'hidden', paddingBottom:0,},
  mainInnerContent:{ paddingHorizontal:17, paddingBottom:60, paddingTop:17,},
  pageInnerheading:{ textAlign:'center', paddingHorizontal:15, paddingVertical:10, color:'#CCF6FF', fontSize:13, fontFamily: 'Audiowide_400Regular',  textTransform: 'uppercase', borderRadius:10, borderWidth:0.5, borderColor:'rgba(101, 129, 135, 1)', boxShadow: '0px 4px 9.6px rgba(0,0,0,0.2)', marginBottom:25,},
  sectionheading:{  fontSize: 13, textAlign:'center', lineHeight: 20,  color: '#CCF6FF',  fontFamily: 'Audiowide_400Regular',  textTransform: 'uppercase', },
  contentHeading:{  fontSize: 11, textAlign:'center', lineHeight: 20, color: '#CCF6FF',  fontFamily: 'Audiowide_400Regular',  textTransform: 'uppercase', marginBottom:10,},
  contentHeadingMain:{  fontSize: 22, textAlign:'center', lineHeight: 22, color: '#CCF6FF',  fontFamily: 'Audiowide_400Regular', marginBottom:10,},
  temLocationHeading:{fontSize: 11, textAlign:'center', lineHeight: 14, color: '#CCF6FF',  fontFamily: 'Audiowide_400Regular', marginBottom:10, fontWeight:400, textTransform:'uppercase'},
  temBox:{ borderColor:'#658187' , borderWidth:1, borderRadius:10, paddingVertical:15, paddingHorizontal:30, marginBottom:15, marginTop:10,},
});