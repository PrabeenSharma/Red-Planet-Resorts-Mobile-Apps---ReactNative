import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { useWindowDimensions } from 'react-native';
import RenderHTML from 'react-native-render-html';

import { WebView } from 'react-native-webview';
import InstagramFeed from '../../components/InstagramFeed';
import MissionControlHub from '../../components/MissionControlHub';
import MissionControlHubFree from '../../components/MissionControlHubFree';
import MissionInformation from '../../components/MissionInformation';
import ProductStore from '../../components/Products';
import SpaceHistory from '../../components/SpaceHistory';
import SpaceNews from '../../components/SpaceNews';
import SubmitStoryModal from '../../components/SubmitYoursForm';

import usePassengerProfile from '@/hooks/usePassengerProfile';
import { useRank } from '@/hooks/useRank';

import { useState } from 'react';

import {
  Image,
  ImageBackground,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

import { BUY_TICKET_URL, isTicketOnlyRoute } from '@/constants/config';
import useMissionPage from '@/hooks/useMissionPage';

export default function MissionPage() {
  const router = useRouter();

  const [visible, setVisible] = useState(false); const { width } = useWindowDimensions(); const [submitted, setSubmitted] = useState(false); const [modalVisible, setModalVisible] = useState(false);


  const [registryModalVisible, setRegistryModalVisible] = useState(false);


  const { slug: slugParam } = useLocalSearchParams<{ slug?: string }>();
  const { page, loading, isFreeUser } = useMissionPage(slugParam);

  
const rawMessage: string = page?.acf?.captains_message || '';

// Extract iframe URL
const iframeMatch = rawMessage.match(
  /<iframe[^>]*src="([^"]+)"[^>]*><\/iframe>/i
);

const videoUrl = iframeMatch?.[1] ?? null;

// Remove iframe
let finalHtml = rawMessage.replace(
  /<iframe[\s\S]*?<\/iframe>/gi,
  ""
);

// 1. Paragraph separator: \r\n<br>\r\n
finalHtml = finalHtml.replace(
  /\r\n\s*<br\s*\/?>\s*\r\n/gi,
  "###PARAGRAPH###"
);

// 2. Remaining single newlines
finalHtml = finalHtml.replace(/\r\n/g, "<br/>");

// 3. Paragraph placeholders → <p>
finalHtml = `<p>${finalHtml
  .replace(/###PARAGRAPH###/g, "</p><p>")
}</p>`;

//console.log(finalHtml);


console.log(videoUrl);

//console.log('Final HTML:\n', finalHtml);
//console.log('Video URL:', videoUrl);

//console.log(JSON.stringify(rawMessage));


 const buttonText =
  page?.template === 'page-templates/tpl-mission.php'
    ? "Read Captain’s Message"
    : page?.template === 'page-templates/tpl-resort-update.php'
    ? 'READ WEEKLY BRIEFING'
    : page?.template === 'page-templates/tpl-mission-return.php'
    ? 'Read Captain’s Message'
    : '';    
    
  const topHeading =
  page?.template === 'page-templates/tpl-mission.php'
    ? "Captain's Log"
    : page?.template === 'page-templates/tpl-resort-update.php'
    ? 'RESORT UPDATE'
    : page?.template === 'page-templates/tpl-mission-return.php'
    ? 'Captain\'s Log'
    : '';      
  

const dash = (v?: string | number | null) =>
  v === undefined || v === null || v === '' ? '—' : String(v);

    function Row({ label, value }: { label: string; value?: string | number | null }) {
      return (
        <View style={styles.row}>
          <Text style={styles.label}>{label}</Text>
          <Text style={styles.value}>{dash(value)}</Text>
        </View>
      );
    }
  

const isLocked = (route: string) => isFreeUser && isTicketOnlyRoute(route);

const handleRefer = async () => {
  const message = `Join this mission! Buy your ticket here: https://trip.redplanetresorts.com/`;

  try {
    await Share.share(
      {
        message,
      },
      {
        dialogTitle: 'Invite your friends',
      }
    );
  } catch (error) {
    console.log(error);
  }
};

  const { slug } = useLocalSearchParams<{ slug?: string }>();
  const [typedId, setTypedId] = useState('');
  const [lookupId, setLookupId] = useState<string | undefined>(undefined);

  const {  error, missionCode, passenger, missionCount, reload } =
    usePassengerProfile(slug, lookupId);
  const rank = useRank(passenger, registryModalVisible);

if (loading) {
  return (
    <View style={styles.loaderContainer}>
      <Image
        source={require('../../assets/images/loading.gif')}
        style={{ width: 150, height: 150 }}
        resizeMode="contain"
      />
    </View>
  );
}

  if (!page) {
    return <Text style={{ color: '#fff' }}>No data found</Text>;
  }

  

  return (
  <ScrollView style={{ flex: 1 }}>
    <View style={{ flex: 1 }}>
      <View style={styles.mainContent}>

        

        {isFreeUser && (
            <>
              <MissionControlHubFree/>
              <Pressable style={({ pressed }) => [
                    styles.linkStyleCaptainLog,
                    pressed && styles.pressed,
                    isLocked('#') && styles.locked,
                  ]}
                  disabled={isLocked('/dashboard/DistanceProgressIndicator')}
                  accessibilityState={{ disabled: isLocked('/dashboard/DistanceProgressIndicator') }}
                  onPress={() => router.push('/dashboard/DistanceProgressIndicator')}>
                  <LinearGradient
                    colors={[
                      '#0C2046',
                      '#004F99',
                    ]}
                    locations={[0.03, 0.99]}
                    start={{ x: 0, y: 0 }}  
                    end={{ x: 1, y: 0 }}  
                    style={styles.anchorBoxCaptainLog}
                  >
                  {isLocked('/dashboard/DistanceProgressIndicator')}

                    <View style={styles.CaptainLogBtn}> 
                      <Image
                        source={require('../../assets/images/captain-msg-icon.png')}
                        style={{ width: 35, height: 36 }}
                        resizeMode="contain"
                      />
                      <Text style={{ color: '#fff', fontFamily: 'Audiowide_400Regular', fontSize: 19, fontWeight: '400', textTransform: 'uppercase', marginBottom:0, textAlign: 'center' }}>Captain's Log</Text>
                    </View> 
                    </LinearGradient>
                    
              </Pressable>
            </>

        )}
       

        {isFreeUser && (
          <>
          <Pressable style={({ pressed }) => [
                  styles.linkStyle,
                  pressed && styles.pressed
                ]}
                onPress={() => setRegistryModalVisible(true)}>
                <LinearGradient
                  colors={[
                      '#0C2046',
                      '#004F99',
                    ]}
                    locations={[0.03, 0.99]}
                  start={{ x: 0, y: 0 }}  
                  end={{ x: 1, y: 0 }}  
                  style={styles.anchorBoxPassport}
                >
                <View style={styles.passportBtn}>
                  <View style={{ width:26, flexShrink:0, }}>
                    <Image
                        source={require('../../assets/images/passport-icon.png')}
                        style={{ width: 26, height: 29 }}
                        resizeMode="contain"
                      />
                  </View>
                  <Text style={{ color: '#fff', fontFamily: 'Audiowide_400Regular', fontSize: 13, fontWeight: '400', textTransform: 'uppercase', marginBottom:0, textAlign: 'center' }}>MARS ENTRY AND CLEARANCE {'\n'}OFFICE REGISTRY</Text>
                </View>
              </LinearGradient>
            </Pressable>


            <View style={styles.hsitoryContainer}>
              <Text style={styles.headingCenter}>
                Space History
              </Text>
              <SpaceHistory/>
            </View>

            <View style={{ flexDirection:'row', gap:11,marginVertical:15, paddingHorizontal:17,}}>
          <TouchableOpacity onPress={() => Linking.openURL(page?.acf?.earth_view)} style={{ flexGrow:1}}>
            <LinearGradient
              colors={['#0C2046', '#004F99']}
              locations={[0.1624, 0.816]}
              start={{ x: 0.85, y: 0.15 }}
              end={{ x: 0.15, y: 0.85 }}
              style={styles.optionGradient2}
            >
              <Image
                  source={require('../../assets/images/earthIcon.png')}
                  style={{ width: 22, height: 22 }}
                />
              <Text style={styles.optionText}>
                Earth view
              </Text>
              <Image
                  source={require('../../assets/images/arrow.png')}
                  style={{ width: 14, height: 11 }}
                />
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => Linking.openURL(page?.acf?.space_map) } style={{ flexGrow:1}}>
            <LinearGradient
              colors={['#0C2046', '#004F99']}
              locations={[0.1624, 0.816]}
              start={{ x: 0.85, y: 0.15 }}
              end={{ x: 0.15, y: 0.85 }}
              style={styles.optionGradient2}
            >
              <Image
                  source={require('../../assets/images/spaceIcon.png')}
                  style={{ width: 22, height: 22 }}
                />
              <Text style={styles.optionText}>
                Space Map
              </Text>
              <Image
                  source={require('../../assets/images/arrow.png')}
                  style={{ width: 14, height: 11 }}
                />
            </LinearGradient>
          </TouchableOpacity>
        </View>

            </>
        )}
        
        


        {!isFreeUser && (

          <>
          <MissionInformation/>

          <Pressable style={({ pressed }) => [
                  styles.linkStyle,
                  pressed && styles.pressed
                ]}
                onPress={() => setRegistryModalVisible(true)}>
                <LinearGradient
                  colors={[
                      '#0C2046',
                      '#004F99',
                    ]}
                    locations={[0.03, 0.99]}
                  start={{ x: 0, y: 0 }}  
                  end={{ x: 1, y: 0 }}  
                  style={styles.anchorBoxPassport}
                >
                <View style={styles.passportBtn}>
                  <View style={{ width:26, flexShrink:0, }}>
                    <Image
                        source={require('../../assets/images/passport-icon.png')}
                        style={{ width: 26, height: 29 }}
                        resizeMode="contain"
                      />
                  </View>
                  <Text style={{ color: '#fff', fontFamily: 'Audiowide_400Regular', fontSize: 13, fontWeight: '400', textTransform: 'uppercase', marginBottom:0, textAlign: 'center' }}>MARS ENTRY AND CLEARANCE{'\n'} OFFICE REGISTRY</Text>
                </View>
              </LinearGradient>
            </Pressable>

           </>

        )}



        {!isFreeUser && (
        <>

        {(() => {
        const rtn = page?.acf?.rtn_date;

        if (!rtn) return false;

        // YYYYMMDD -> YYYY-MM-DD
        const formatted =
          rtn.slice(0, 4) + '-' +
          rtn.slice(4, 6) + '-' +
          rtn.slice(6, 8);

        const rtnDate = new Date(formatted);
        const today = new Date();

        today.setHours(0, 0, 0, 0);

        return rtnDate < today;
      })() && (
        <View style={styles.resupplyBox}>
          <Text style={styles.resupplyText}>
            Thanks for being part of the mission {'\n'}
          </Text>

          <Text style={styles.journeyCom}>
            Your journey is now complete.
          </Text>

          <Text style={styles.referText}>
            Book your next ticket and refer a friend to join the experience.
          </Text>

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
            <TouchableOpacity
              style={styles.resupplyBtn}
              onPress={() =>
                Linking.openURL('https://trip.redplanetresorts.com/')
              }
            >
              <Text style={styles.resupplyBtnText}>Buy Ticket</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.resupplyBtn}
              onPress={handleRefer}
            >
              <Text style={styles.resupplyBtnText}>Refer Friend</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

        <View
          style={{
            backgroundColor: '#000f1e',
            borderRadius: 10,
            overflow: 'hidden',
            marginTop: 17,
            height: 243,
          }}
        >
          <ImageBackground
              source={
                page?.template === 'page-templates/tpl-resort-update.php'
                  ? require('../../assets/images/resort.jpg')
                  : require('../../assets/images/captainImage.jpg')
              }
              style={{
                width: '100%',
                height: 243, 
              }}
              resizeMode="cover"
            >
            <View style={{ paddingTop: 17, paddingHorizontal: 17, position:'absolute', width:'100%', bottom:15,  }}>
              <Text style={styles.captainLogs}>{topHeading}</Text>
              <Text style={styles.informationHeading}>
                Mission Status
              </Text>
              <Text style={styles.information}>
                {page?.acf?.information}
              </Text>

              <TouchableOpacity style={{ alignSelf:'center',  }} onPress={() => setVisible(true)}>
                <LinearGradient
                  colors={['#0C2046', '#004F99']}
                  locations={[0.1624, 0.816]}
                  start={{ x: 0.85, y: 0.15 }}
                  end={{ x: 0.15, y: 0.85 }}
                  style={styles.optionGradient}
                >
                  <Text style={styles.optionText}>
                    {buttonText}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </ImageBackground>
        </View>

        

   </>
)}


       
      

      </View>


    {!isFreeUser && (
      <>
      <MissionControlHub/>
      <View style={styles.hsitoryContainerTicket}>
          <Text style={styles.headingCenter}>
            Space History
          </Text>
          <SpaceHistory/>
        </View>


         <View style={{ flexDirection:'row', gap:11,marginVertical:15, paddingHorizontal:17,}}>
          <TouchableOpacity onPress={() => Linking.openURL(page?.acf?.earth_view)} style={{ flexGrow:1}}>
            <LinearGradient
              colors={['#0C2046', '#004F99']}
              locations={[0.1624, 0.816]}
              start={{ x: 0.85, y: 0.15 }}
              end={{ x: 0.15, y: 0.85 }}
              style={styles.optionGradient2}
            >
              <Image
                  source={require('../../assets/images/earthIcon.png')}
                  style={{ width: 22, height: 22 }}
                />
              <Text style={styles.optionText}>
                Earth view
              </Text>
              <Image
                  source={require('../../assets/images/arrow.png')}
                  style={{ width: 14, height: 11 }}
                />
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => Linking.openURL(page?.acf?.space_map) } style={{ flexGrow:1}}>
            <LinearGradient
              colors={['#0C2046', '#004F99']}
              locations={[0.1624, 0.816]}
              start={{ x: 0.85, y: 0.15 }}
              end={{ x: 0.15, y: 0.85 }}
              style={styles.optionGradient2}
            >
              <Image
                  source={require('../../assets/images/spaceIcon.png')}
                  style={{ width: 22, height: 22 }}
                />
              <Text style={styles.optionText}>
                Space Map
              </Text>
              <Image
                  source={require('../../assets/images/arrow.png')}
                  style={{ width: 14, height: 11 }}
                />
            </LinearGradient>
          </TouchableOpacity>
        </View>


        </>
    )}

      

      <View style={styles.communityContainer}>
        <Text style={styles.headingCenter}>
          Mars Community
        </Text>
      </View>
      <View style={{ paddingHorizontal:17, paddingBottom:17,}}>
      
              <LinearGradient
                  colors={[
                  'rgba(24,58,86,0.2)',
                  'rgba(63,125,139,0.2)',
                  'rgba(24,58,86,0.2)',
                  ]}
                  locations={[0.03, 0.51, 0.99]}
                  start={{ x: 0, y: 0 }}  
                  end={{ x: 1, y: 0 }}  
                  style={styles.historyBox}
              >
              


                  {isFreeUser && (
                    <>
                      <Image
                        source={{ uri: page.mc_image_url_free  }}
                        style={{ width: '100%' , aspectRatio: 1,}} resizeMode="cover"
                      />

                      <Text style={styles.communityHeading}>{ page?.acf?.mc_sub_heading_free }</Text>
                      <Text style={styles.communityContent}>{ page?.acf?.mc_content_free ?.replace(/<br\s*\/?>/gi, '\n')}</Text>

                      </>
                  )}

                  {!isFreeUser && (
                    <>
                      <Image
                        source={{ uri: page.mc_image_url  }}
                        style={{ width: '100%' , aspectRatio: 1,}} resizeMode="cover"
                      />
                      <Text style={styles.communityHeading}>{ page?.acf?.mc_sub_heading }</Text>
                      <Text style={styles.communityContent}>{ page?.acf?.mc_content ?.replace(/<br\s*\/?>/gi, '\n')}</Text>

                      </>
                  )}

                  
                  

                  

                  {submitted ? (
                  <Text style={[styles.optionText, { textAlign: 'center', marginTop: 10 }]}>
                    Thank you! Submitted successfully
                  </Text>
                ) : (
                  <TouchableOpacity onPress={() => setModalVisible(true)}>
                    <LinearGradient
                      colors={['#0C2046', '#004F99']}
                      locations={[0.1624, 0.816]}
                      start={{ x: 0.85, y: 0.15 }}
                      end={{ x: 0.15, y: 0.85 }}
                      style={styles.optionGradient}
                    >
                      <Text style={styles.optionText}>
                        submit yours
                      </Text>
                    </LinearGradient>
                  </TouchableOpacity>
                )}
                  
              </LinearGradient>
      
      
            
      </View>

      <SpaceNews/>

      <InstagramFeed/>

      <ProductStore/>


        {isFreeUser && (
          <View
            style={{ width: '100%', padding: 30, alignItems: 'center', justifyContent: 'center', }}>
            <Text style={{ paddingBottom: 30, fontSize: 12,fontWeight: '400',textAlign: 'center',color: '#fff', lineHeight:17,fontFamily: 'Audiowide_400Regular', textTransform:'uppercase', }}
            >
              Unlocks the full app, 26-Month trip updates & upgrades status to MECO Approved
            </Text>

            <View style={{  flexDirection: 'column', gap: 20 }}>
              <Pressable style={({ pressed }) => [
                    styles.imagelinkStyle,
                    pressed && styles.pressed
                  ]}
                  onPress={() => router.push('/scanner')}>
                <Text style={{ color: '#fff', fontFamily: 'Audiowide_400Regular', fontSize: 14, fontWeight: '400', textTransform: 'uppercase', marginBottom:14, textAlign: 'center' }}>Scan your ticket</Text>
                
                  <Image
                  source={require('../../assets/images/scannerImage.png')}
                  style={{ width: 140, height: 137 }}
                />
              </Pressable>
              <Pressable
                style={({ pressed }) => [
                  styles.imagelinkStyle,
                  pressed && styles.pressed
                ]}
                onPress={() =>
                  Linking.openURL('https://redplanetresorts.com/pages/plan-your-trip')
                }
              >
                <Text style={{ color: '#fff', fontFamily: 'Audiowide_400Regular', fontSize: 14, fontWeight: '400', textTransform: 'uppercase', marginBottom:14, textAlign: 'center' }}>Buy Ticket</Text>
                  
                  <Image
                  source={require('../../assets/images/ticket.png')}
                  style={{ width: 161, height: 105 }}
                />


              </Pressable>
            </View>
          </View>

        )}


<Modal
  visible={registryModalVisible}
  transparent={true}
  animationType="fade"
  statusBarTranslucent={true}
  onRequestClose={() => setRegistryModalVisible(false)}
>
  <Pressable
    style={styles.modalOverlay}
    onPress={() => setRegistryModalVisible(false)}
  >
    <Pressable
      style={styles.registryModal}
      onPress={() => {}}
    >

      

         <TouchableOpacity
               onPress={() => setRegistryModalVisible(false)}
              style={styles.closeBtn}
            >
              <Image
                source={require('../../assets/images/close.png')}
                style={{ width: 14, height: 14 }}
              />
            </TouchableOpacity>




       {!isFreeUser && <Text style={styles.mission}>{dash(missionCode)}</Text>}

            {isFreeUser ? (
              <View style={styles.freeBox}>
                <Text style={styles.msg}>You are registered as a free user.</Text>
                <TouchableOpacity onPress={() => Linking.openURL(BUY_TICKET_URL)}>
                  <Text style={styles.freeLink}>Buy Ticket</Text>
                </TouchableOpacity>
              </View>
            ) : passenger ? (
              <>
                <LinearGradient
                  colors={['rgba(24,58,86,0.2)', 'rgba(63,125,139,0.2)', 'rgba(24,58,86,0.2)']}
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  style={styles.card2}
                >
                  <Text style={styles.name}>
                    {passenger.first_name} {passenger.last_name}
                  </Text>
                  <Text style={styles.sub}>
                    NASA ID: {passenger.nasa_id}
                    
                  </Text>
                </LinearGradient>
      
                <View style={styles.card}>
                  <Text style={styles.section}>Trip</Text>
                  <Row label="Status" value={passenger.trip_status} />
                  <Row label="Launch" value={passenger.launch_date} />
                  <Row label="Return" value={passenger.return_date} />
                  <Row label="Tier" value={passenger.tier} />
                  <Row label="Gift ticket" value={passenger.gift_ticket} />
                </View>
      
                <View style={styles.card}>
                  <Text style={styles.section}>Points</Text>
                  <Row label="Earned" value={passenger.points_earned} />
                  <Row label="Adjustment" value={passenger.adjustment} />
                  <Row label="Total" value={passenger.total_points} />
                  <Row label="Rank" value={rank} />
                </View>
      
                {/* <View style={styles.card}>
                  <Text style={styles.section}>Profile</Text>
                  <Row label="Email" value={passenger.email} />
                  <Row label="Birthday" value={passenger.birthday} />
                  <Row
                    label="Location"
                    value={[passenger.city, passenger.state, passenger.country]
                      .filter(Boolean)
                      .join(', ')}
                  />
                  <Row label="Instagram" value={passenger.instagram_handle} />
                  <Row label="Discord" value={passenger.discord_username} />
                  <Row label="NFT minted" value={passenger.nft_minted} />
                </View> */}
              </>
            ) : (
              <Text>No passenger data found.</Text>
            )}

    </Pressable>
  </Pressable>
</Modal>

      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={() => setVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>

            <Text style={styles.mainHeadingBlack}>
              {page?.acf?.cap_heading || 'Title'}
            </Text>
           
            <ScrollView
              contentContainerStyle={{ paddingBottom: 20 }}
            >
              <RenderHTML
  contentWidth={width}
  source={{
    html: finalHtml ,
  }}

  systemFonts={[
    'Audiowide_400Regular',
  ]}

  baseStyle={{
    fontFamily: 'Audiowide_400Regular',
    fontSize: 12,
    lineHeight: 20,
    color: '#000',
  }}


  tagsStyles={{
    
    body: {
      fontSize: 12,
      lineHeight: 20,
      marginBottom: 10,
      color: '#000',
      fontFamily: 'Audiowide_400Regular',
    },
    p: {
      fontSize: 12,
      lineHeight: 20,
      marginBottom: 10,
      color: '#000',
      fontFamily: 'Audiowide_400Regular',
    },

    ul: {
      paddingLeft: 10,
      marginTop: 10,
      marginBottom: 10,
    },

    li: {
      fontSize: 12,
      lineHeight: 20,
      marginBottom: 10,
      color: '#000',
      fontFamily: 'Audiowide_400Regular',
    },
  }}

  
/>
{videoUrl && (
  <WebView
    source={{ uri: videoUrl, headers: {
      Referer: "https://redplanetresorts.com/",
    }, }} 
    style={{ height: 220 }}
  javaScriptEnabled
  domStorageEnabled
  allowsFullscreenVideo
  mediaPlaybackRequiresUserAction={false}
  originWhitelist={['*']}
  mixedContentMode="always"
  allowsInlineMediaPlayback
  startInLoadingState
  />
)}


            </ScrollView>
            <TouchableOpacity
              onPress={() => setVisible(false)}
              style={styles.closeBtn}
            >
              <Image
                source={require('../../assets/images/close.png')}
                style={{ width: 14, height: 14 }}
              />
            </TouchableOpacity>

          </View>
        </View>
      </Modal>

      <SubmitStoryModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSuccess={() => setSubmitted(true)} 
      />
    
    </View>

    
    
  </ScrollView>


  );
}

const styles = StyleSheet.create({
  thereeColumns: {  flexDirection: 'row',  flexWrap: 'wrap',   gap: 12,  justifyContent: 'space-between', },
  mainContent: {  paddingHorizontal: 17,    paddingVertical: 17,    alignSelf:'center',    width:'100%',  },
  mainHeading: {  fontSize: 16, lineHeight: 31,  color: '#fff', fontFamily: 'Audiowide_400Regular',  textTransform: 'uppercase',  marginBottom: 17,  },
  mainHeadingBlack: { fontSize: 16, lineHeight: 31, color: '#000',  fontFamily: 'Audiowide_400Regular',  textTransform: 'uppercase',  marginBottom: 17,  },
  headingCenter: {  fontSize: 16,  lineHeight: 31, color: '#fff',  fontFamily: 'Audiowide_400Regular',  textTransform: 'uppercase',  marginBottom: 17, textAlign:'center', },
  topContentHolder: {  marginBottom: 8,},
  modalContent:{ fontSize: 13, lineHeight: 20,  color: '#000',  fontFamily: 'Audiowide_400Regular',   marginBottom: 0, },
  topHeading: {  fontSize: 9, color: '#fff', fontFamily: 'Audiowide_400Regular',  marginBottom: 5, textTransform: 'uppercase',},
  topContent: {  fontSize: 10,  color: 'rgba(0, 221, 241, 1)',   fontFamily: 'Audiowide_400Regular',  marginBottom: 5,  textTransform: 'uppercase',  },
  captainLogs: {  fontSize: 31,  color: '#fff',  fontFamily: 'Audiowide_400Regular',  textAlign: 'center',  marginBottom: 15, textTransform: 'uppercase', },
  information: {  color: '#fff',  fontFamily: 'Audiowide_400Regular',  fontSize: 10,  textAlign: 'center',  marginBottom: 12, lineHeight:15, textTransform: 'uppercase',},
  informationHeading: { color: '#fff', fontFamily: 'Audiowide_400Regular', fontSize: 15, textAlign: 'center',  marginBottom: 15, textTransform: 'uppercase',},
  optionGradient: { height: 36,  borderRadius: 6, justifyContent: 'center', alignItems: 'center', paddingHorizontal:15,},
  optionGradient2: { height: 36,  borderRadius: 6, justifyContent: 'center', alignItems: 'center', flexDirection:'row',  gap:8,},
  optionText: {  fontFamily: 'Audiowide_400Regular',  fontSize: 12,  textTransform: 'uppercase',  color: '#fff',},
  modalOverlay: {  flex: 1,  backgroundColor: 'rgba(0,0,0,0.6)',  justifyContent: 'center',  alignItems: 'center',
  },
  freeBox: { alignItems: 'center', gap: 20, paddingTop: 36, paddingBottom: 12 },
  freeLink: { color: '#00DDF1', fontFamily: 'Audiowide_400Regular', fontSize: 14, textTransform: 'uppercase', textDecorationLine: 'underline' },
  modalBox: {  width: '85%',  maxHeight: '80%', backgroundColor: '#fff',  padding: 20,  borderRadius: 12,  elevation: 5,},
  closeBtn: { backgroundColor: '#004F99', padding: 10, borderRadius: 8, alignItems: 'center',  position:'absolute', top:10, right:10,},
  row: {  flexDirection: 'row', justifyContent: 'space-between',  marginBottom: 12, },
  box: {  width: '48%',  alignItems: 'center', },
  linkStyle:{  width:'100%', marginTop:30},
  linkStyleCaptainLog:{  width:'auto', flexDirection:'row', alignItems:'center', gap:14, height:67, paddingHorizontal:30, justifyContent:'center', marginTop:20, marginBottom:0},
  locked: { opacity: 0.45 },
  lockIcon: { position: 'absolute', top: 6, right: 10 },
  pressed: { opacity: 0.6, },
  anchorBox:{ width:'100%', height:50, borderRadius:10, justifyContent:'center', alignItems:'center', borderColor:'rgba(101, 129, 135, 1)', borderWidth:1, borderStyle:'solid', paddingHorizontal:5, },
  anchorBoxPassport:{ width:'100%', height:67, borderRadius:10, justifyContent:'center', alignItems:'center', borderColor:'rgba(101, 129, 135, 1)', borderWidth:1, borderStyle:'solid', paddingHorizontal:5, marginBottom:25,},
  
  anchorBoxCaptainLog:{ width:'100%', height:67, borderRadius:10, justifyContent:'center', alignItems:'center', borderColor:'#658187', borderWidth:1, borderStyle:'solid', paddingHorizontal:5, opacity:0.5 , marginBottom:30, fontSize:19,},



  hsitoryContainer:{},
  hsitoryContainerTicket:{ marginTop:0,  paddingHorizontal:17, },
  communityContainer:{ marginTop:15,} ,
  historyBox:{ borderStyle:'solid', borderWidth:1, borderColor:'rgba(101, 129, 135, 1)', borderRadius:10, paddingVertical:20, paddingHorizontal:20,},
  communityHeading:{ textAlign:'center', fontFamily: 'Audiowide_400Regular', fontWeight:400,  fontSize: 16,   textTransform: 'uppercase',  color: '#00DDF1', paddingTop:20, paddingBottom:15,},
  communityContent:{ textAlign:'center', fontFamily: 'Audiowide_400Regular', fontWeight:400,  fontSize: 12,   textTransform: 'uppercase',  color: '#CCF6FF', marginBottom:25,},
  loading:{ width:109, height:16,},
  loaderContainer:{  flex: 1,  justifyContent: 'center',  alignItems: 'center',  backgroundColor: '#000',},

  resupplyBox: {
  marginTop: 20,
  padding: 32,
  borderRadius: 10,
  borderWidth: 1,
  borderColor: '#00DDF1',
  backgroundColor: '#000',
},

resupplyText: {
  color: '#00ddf1',
  fontSize: 16,
  lineHeight:20,
  textAlign: 'center',
  fontFamily: 'Audiowide_400Regular',
  textTransform: 'uppercase',
  marginBottom:5,
},

referText:{ color: '#fff',
  fontSize: 11,
  lineHeight:20,
  textAlign: 'center',
  fontFamily: 'Audiowide_400Regular',
  textTransform: 'uppercase',
  marginBottom:10,},


journeyCom:{ color: '#a8d7ff',
  fontSize: 12,
  lineHeight:20,
  textAlign: 'center',
  fontFamily: 'Audiowide_400Regular',
  textTransform: 'uppercase',
  marginBottom:10,},

  
resupplyBtn: {
  flex: 1,
  height: 36,
  borderRadius: 6,
  backgroundColor: '#004F99',
  justifyContent: 'center',
  alignItems: 'center',
},

resupplyBtnText: {
  color: '#fff',
  fontSize: 11,
  fontFamily: 'Audiowide_400Regular',
  textTransform: 'uppercase',
},
CaptainLogBtn:{ alignItems:'center', gap:14, flexDirection:'row' , height:67,},
passportBtn:{ flexDirection:'row', alignItems:'center', justifyContent:'center', gap:10, height:36, marginBottom:5, paddingHorizontal:15, fontSize:14, },
imagelinkStyle:{ backgroundColor:'rgba(217,217,217, 0.12)', paddingVertical:17, paddingHorizontal:17, borderRadius:10, alignItems:'center', justifyContent:'center', width:'100%',},



registryModal: {
  width: '85%',
  maxWidth: 400,
  backgroundColor: '#0C2046',
  borderWidth: 1,
  borderColor: '#D4A63A',
  borderRadius: 12,
  padding: 25,
  alignItems: 'center',
},

modalClose: {
  alignSelf: 'flex-end',
  padding: 5,
},

closeText: {
  color: '#F6D78B',
  fontSize: 22,
},

modalTitle: {
  color: '#F6D78B',
  fontFamily: 'Audiowide_400Regular',
  fontSize: 16,
  textAlign: 'center',
  marginVertical: 20,
},

modalDescription: {
  color: '#FFFFFF',
  fontSize: 13,
  textAlign: 'center',
  lineHeight: 22,
  marginBottom: 25,
},

modalButton: {
  backgroundColor: '#D4A63A',
  paddingVertical: 14,
  paddingHorizontal: 18,
  borderRadius: 6,
  width: '100%',
},

modalButtonText: {
  color: '#0C2046',
  fontFamily: 'Audiowide_400Regular',
  fontSize: 11,
  textAlign: 'center',
},









  mission: { color: '#F6D78B', fontFamily: 'Audiowide_400Regular', fontSize: 22, textAlign: 'center', textTransform: 'uppercase', letterSpacing: 2 },
  card: { borderWidth: 1, borderColor: '#658187', borderRadius: 10, padding: 18, gap: 10, backgroundColor: 'rgba(12,32,70,0.35)', width:'100%', marginBottom: 10 },
  card2: { borderWidth: 1, borderColor: '#658187', borderRadius: 10, padding: 18, gap: 10, backgroundColor: 'rgba(12,32,70,0.35)', width:'100%', marginBottom: 10, marginTop:20, }, 
  name: { color: '#fff', fontFamily: 'Audiowide_400Regular', fontSize: 22, textAlign: 'center' },
  sub: { color: '#CCF6FF', fontFamily: 'Audiowide_400Regular', fontSize: 12, textAlign: 'center' },
  section: { color: '#00DDF1', fontFamily: 'Audiowide_400Regular', fontSize: 14, textTransform: 'uppercase', marginBottom: 4 },
  label: { color: '#9fb6c3', fontFamily: 'Audiowide_400Regular' , fontSize: 12 },
  value: { color: '#fff', fontFamily: 'Audiowide_400Regular', fontSize: 12, flexShrink: 1, textAlign: 'right' },
  msg: { color: '#fff', fontFamily: 'Audiowide_400Regular', fontSize: 14, textAlign: 'center', lineHeight: 22 },
  input: { borderWidth: 1, borderColor: '#658187', borderRadius: 6, color: '#fff', fontFamily: 'Audiowide_400Regular', padding: 12 },

});