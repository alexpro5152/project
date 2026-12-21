/* Android app only: an AdMob banner at the bottom, and the EU consent form before it.
   build.mjs adds this file to the app; the web page never loads it.
   window.ADS_CONFIG comes from ads.config.json. */
(function(){
  const C = window.Capacitor;
  if(!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  const AdMob = C.Plugins && C.Plugins.AdMob, CFG = window.ADS_CONFIG;
  if(!AdMob || !CFG) return;
  const root = document.documentElement;

  // New text, Estonian first; the other languages follow later.
  const TEXT = {'Privacy and ads':{et:'Privaatsus ja reklaamid'}};
  const say = s => (TEXT[s] && TEXT[s][LANG]) || tr(s);
  const SHIELD = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';

  // Where the EU rules ask for it, Settings gets a row to change the ad consent later.
  let privacyRow = false;
  const baseSettings = renderSettings;
  renderSettings = function(){
    baseSettings();
    const list = app.querySelector('.set-list');
    if(!privacyRow || !list) return;
    list.insertAdjacentHTML('beforeend', `<button type="button" class="set-item" id="set-privacy"><span class="set-ico">${SHIELD}</span><span class="set-name">${say('Privacy and ads')}</span><span class="set-chev" aria-hidden="true">&rsaquo;</span></button>`);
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
