/* Android app only: an AdMob banner at the bottom, and the EU consent form before it.
   build.mjs adds this file to the app; the web page never loads it.
   window.ADS_CONFIG comes from ads.config.json. */
(function(){
  const C = window.Capacitor;
  if(!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  const AdMob = C.Plugins && C.Plugins.AdMob, CFG = window.ADS_CONFIG;
  if(!AdMob || !CFG) return;
  const root = document.documentElement;

  // The one text only the Android app has (English is the key; en-US/en-GB come from tr).
  const TEXT = {'Privacy and ads':{
    et:'Privaatsus ja reklaamid', es:'Privacidad y anuncios', fr:'Confidentialité et publicités', de:'Datenschutz und Werbung',
    pt:'Privacidade e anúncios', ru:'Конфиденциальность и реклама', zh:'隐私与广告', hi:'गोपनीयता और विज्ञापन',
    ko:'개인정보 및 광고', ar:'الخصوصية والإعلانات', bn:'গোপনীয়তা ও বিজ্ঞাপন', id:'Privasi dan iklan',
    ur:'رازداری اور اشتہارات', ja:'プライバシーと広告', mr:'गोपनीयता आणि जाहिराती', vi:'Quyền riêng tư và quảng cáo',
    te:'గోప్యత మరియు ప్రకటనలు', tr:'Gizlilik ve reklamlar', pa:'ਪਰਦੇਦਾਰੀ ਅਤੇ ਇਸ਼ਤਿਹਾਰ', sw:'Faragha na matangazo',
    fil:'Privacy at mga ad', ta:'தனியுரிமை மற்றும் விளம்பரங்கள்', fa:'حریم خصوصی و تبلیغات', th:'ความเป็นส่วนตัวและโฆษณา',
    it:'Privacy e pubblicità', ne:'गोपनीयता र विज्ञापन', ms:'Privasi dan iklan', pl:'Prywatność i reklamy',
    uk:'Конфіденційність і реклама', nl:'Privacy en advertenties'}};
  const say = s => (TEXT[s] && TEXT[s][LANG]) || tr(s);
  const SHIELD = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';

  // Where the EU rules ask for it, Settings gets a row to change the ad consent later.
  let privacyRow = false;
  const baseSettings = renderSettings;
  renderSettings = function(){
    baseSettings();
    const list = app.querySelector('.set-list');
    if(!privacyRow || !list) return;
    list.insertAdjacentHTML('beforeend', `<button type="button" class="set-item" id="set-privacy"><span class="set-ico">${SHIELD}</span><span class="set-name">${say('Privacy and ads')}</span><span class="set-chev" aria-hidden="true" style="margin-inline-start:auto">&rsaquo;</span></button>`);
    document.getElementById('set-privacy').onclick = () => AdMob.showPrivacyOptionsForm().catch(e => console.warn('privacy form', e));
  };

  async function start(){
    await AdMob.initialize({initializeForTesting: CFG.testing});
    let info = null;
    try {
      info = await AdMob.requestConsentInfo();
      if(info.isConsentFormAvailable && info.status === 'REQUIRED') info = await AdMob.showConsentForm();
    } catch(e){ console.warn('consent', e); }
    privacyRow = !!info && info.privacyOptionsRequirementStatus === 'REQUIRED';
    if(privacyRow && location.hash === '#settings') renderSettings();
    if(info && !info.canRequestAds) return;     // no consent: no ads
    // The banner lies over the page, so the page leaves room for it at the bottom.
    AdMob.addListener('bannerAdSizeChanged', s => root.style.setProperty('--ad-h', ((s && s.height) || 0) + 'px'));
    await AdMob.showBanner({adId: CFG.bannerId, adSize: 'ADAPTIVE_BANNER', position: 'BOTTOM_CENTER', margin: 0, isTesting: CFG.testing});
  }
  start().catch(e => console.warn('ads', e));
})();
