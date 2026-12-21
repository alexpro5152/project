# Cube Algorithms – Androidi äpp

Androidi äpp on tehtud veebiäpist (`../index.html`) [Capacitori](https://capacitorjs.com) abil.
Kogu äpp töötab telefonis ilma internetita. Internetti on vaja ainult reklaamide jaoks.

## Kaust
| Fail | Mis see on |
| --- | --- |
| `ads.config.json` | AdMobi ID-d. **Praegu on siin Google'i test-ID-d**, mis näitavad ainult testreklaame. |
| `ads.js` | Reklaamiriba allservas ja EL-i nõusolekuaken. See on ainult Androidi äpis, veebilehel seda ei ole. |
| `build.mjs` | Teeb `../index.html` põhjal kausta `www/` ja paneb AdMobi rakenduse ID Androidi projekti. |
| `android/` | Androidi projekt (Android Studio / Gradle). |
| `store/` | Play Store'i pildid (ikoon 512×512). |

## Pärast iga muudatust `index.html` failis
```
npm install          # ainult esimesel korral
npm run sync         # kopeerib uue index.html Androidi projekti
```

## Ehitamine
Vaja: JDK 21 ja Android SDK (Android Studio paigaldab selle).
```
cd android
./gradlew assembleDebug     # APK telefonis proovimiseks: app/build/outputs/apk/debug/
./gradlew bundleRelease     # AAB Play Store'i jaoks: app/build/outputs/bundle/release/
```

## Enne avaldamist
1. `ads.config.json`: pane sinna oma AdMobi **rakenduse ID** (`~` märgiga) ja **ribareklaami ID** (`/` märgiga), muuda `"testing": false` ja käivita `npm run sync`.
2. Allkirjastamisvõti: tee `android/keystore.properties`:
   ```
   storeFile=../upload-key.jks
   storePassword=...
   keyAlias=upload
   keyPassword=...
   ```
   Võtmefail ja see fail **ei lähe kunagi GitHubi** (`.gitignore`). Hoia neist varukoopiat. Ilma selle võtmeta ei saa äppi hiljem uuendada.
3. Iga uue versiooni jaoks suurenda failis `android/app/build.gradle` numbrit `versionCode` (1, 2, 3 …) ja muuda `versionName`.

Äpi ID on `com.cubealgorithms.app`. Seda saab muuta ainult **enne** esimest Play Store'i üleslaadimist.
