// Where each city sits, for its poster: what is on the horizon, what is in front, what grows there, and how it builds.
// far: P peaks, H hills, K karst, D dunes, M mesa, V volcano, C towers, F flat, S open sea
// water: h harbour, r river, b beach, l lake, c canal, n green, d dry ground.  near: p palm, f fir, t tree, c cactus, s blossom, g gum, v vines, a acacia, w tulips, n nothing
const SETTING = `
Phf vancouver bergen anchorage
Pht hobart
Phn stavanger
Prf calgary innsbruck salzburg trondheim boise manali
Plf bariloche queenstown wanaka annecy geneva lausanne zurich bern
Prt christchurch grenoble santiago la-paz bogota medellin nagano kathmandu turin denver boulder colorado-springs fort-collins salt-lake-city provo reno park-city
Pnt mendoza dehradun jammu
Plt srinagar
Pnf dharamshala shimla darjeeling asheville bend
Pbt timaru
Pbp santa-barbara
Pdc palm-springs las-vegas henderson
Hrf launceston whanganui spokane
Hhf dunedin wellington whangarei st-johns halifax seattle tacoma bellingham everett victoria oslo
Hhg burnie devonport adelaide
Hbg wollongong nowra
Hbp byron-bay noosa coffs-harbour airlie-beach napier santa-monica nha-trang phuket koh-samui mombasa puducherry
Hhp cairns townsville florianopolis rio-de-janeiro cartagena visakhapatnam eilat haifa
Hbv gisborne
Hbf nelson
Hlg canberra mount-gambier
Hlf bellevue kirkland redmond burlington ithaca
Hlt chattanooga kingston kandy udaipur madison syracuse
Hrg albury bathurst toowoomba
Hrp lismore rockhampton luang-prabang chiang-rai hue ubud cali
Hrt cordoba-ar hamilton-nz palmerston-north cambridge-nz montreal quebec-city pittsburgh knoxville cincinnati heidelberg freiburg tuebingen wurzburg stuttgart bath edinburgh sheffield durham florence perugia rome verona prague budapest vienna graz lyon coimbra porto ljubljana belgrade bratislava rishikesh haridwar guwahati kanazawa hiroshima daegu daejeon seoul chongqing hangzhou
Hnt athens-ga chiang-mai addis-ababa kigali birmingham-al greenville huntsville charlottesville nashville san-francisco berkeley oakland los-angeles pasadena austin kassel wiesbaden aachen goettingen madrid santiago-de-compostela granada sofia medellin belo-horizonte guatemala-city san-jose-cr pune shillong ranchi gwangju dalat
Hnv margaret-river orange blenheim santa-rosa stellenbosch kelowna dijon bordeaux
Hnp ooty madurai kota bandung nelspruit
Hng tamworth blue-mountains
Hns nara kyoto okayama taichung hsinchu
Hhs kobe busan yokohama
Hhn san-sebastian bilbao genoa naples marseille nice valparaiso lisbon
Hda pretoria arusha
Klf guilin
Krt kunming changsha
Khp krabi hong-kong da-nang cebu
Khn hanoi
Vlf rotorua taupo
Vbf new-plymouth
Vhf auckland
Vbp tauranga honolulu sunshine-coast jeju
Vht kagoshima catania
Vnt antigua puebla arequipa quito yogyakarta fukuoka
Vrt portland eugene salem-or vancouver-wa olympia
Mdc phoenix tucson scottsdale tempe mesa el-paso albuquerque santa-fe
Ddp dubai abu-dhabi doha riyadh sharjah ras-al-khaimah kuwait-city manama cairo luxor
Dda jaisalmer jodhpur bikaner marrakech
Dhp muscat hurghada jeddah
Ddc jaipur ajmer
Dlp pushkar
Cht buenos-aires toronto boston new-york jersey-city hoboken baltimore melbourne sydney hamburg rotterdam copenhagen stockholm liverpool dublin tallinn
Crt brisbane perth philadelphia providence hartford richmond rochester columbus indianapolis louisville st-louis kansas-city minneapolis st-paul omaha des-moines tulsa little-rock dallas fort-worth washington-dc arlington-va alexandria-va bethesda frankfurt london leeds newcastle manchester glasgow warsaw ottawa edmonton winnipeg rosario bucharest osaka sendai nanjing wuhan guangzhou tianjin shanghai ho-chi-minh-city phnom-penh bangkok delhi noida gurugram ahmedabad surat kolkata lucknow kanpur
Clt chicago milwaukee cleveland toledo buffalo hamilton detroit orlando nagoya
Cbp miami fort-lauderdale west-palm-beach tampa st-petersburg-fl gold-coast tel-aviv fortaleza recife mumbai natal panama-city beirut dar-es-salaam colombo pattaya
Chp singapore lagos accra manila jakarta surabaya kaohsiung johor-bahru xiamen san-diego long-beach mobile guayaquil barranquilla darwin
Cht qingdao dalian incheon tokyo
Cnt brussels atlanta charlotte raleigh durham greensboro winston-salem houston san-antonio plano denton arlington-tx dayton columbia beijing shenzhen chengdu xian suzhou taipei bangalore hyderabad nagpur indore johannesburg nairobi sao-paulo campinas curitiba goiania brasilia mexico-city monterrey guadalajara queretaro ankara amman milan essen dortmund bochum eindhoven sunnyvale santa-clara san-jose palo-alto mountain-view fremont irvine anaheim santa-ana
Cnp kuala-lumpur vientiane yangon asuncion
Fnt la-plata invercargill kitchener waterloo ann-arbor grand-rapids fort-wayne iowa-city lincoln wichita oklahoma-city lubbock lexington memphis chapel-hill cambridge-ma worcester new-haven newark albany oldenburg osnabrueck bielefeld hanover magdeburg erfurt leipzig nuremberg karlsruhe darmstadt bonn essen birmingham leicester nottingham coventry northampton oxford cambridge canterbury york norwich exeter chester brno lille rennes bologna padua zaragoza seville cordoba-es chandigarh ludhiana jalandhar amritsar bhopal gwalior jabalpur raipur dhanbad jamshedpur patna gorakhpur bodh-gaya prayagraj vadodara rajkot nashik kolhapur chhatrapati-sambhajinagar siliguri bhubaneswar bloemfontein bucaramanga
Fng ballarat bendigo
Frg dubbo shepparton wagga-wagga
Frv mildura
Fbn mar-del-plata
Flt regina potsdam munich muenster
Frt london-on saskatoon sioux-falls dresden cologne dusseldorf bremen mainz regensburg ulm berlin krakow wroclaw vilnius tartu paris strasbourg toulouse nantes basel groningen utrecht sacramento boise waco augsburg varanasi agra ujjain vijayawada tiruchirappalli thessaloniki
Fcw amsterdam the-hague
Fct bruges ghent antwerp venice
Fhn aalborg aarhus odense malmo gothenburg helsinki turku tampere riga gdansk kiel luebeck rostock reykjavik belfast galway cork cardiff bristol southampton plymouth brighton la-rochelle
Fnp fresno tallahassee gainesville-fl baton-rouge mysuru coimbatore thrissur tainan siem-reap merida
Frp new-orleans manaus belem
Slp alappuzha
Sbp mackay broome port-macquarie sarasota virginia-beach huntington-beach santa-cruz corpus-christi cancun playa-del-carmen tulum goa kozhikode kochi mangaluru thiruvananthapuram chennai hua-hin san-juan salvador durban
Sbg bunbury busselton mandurah warrnambool
Sbn biarritz la-serena gqeberha east-london
Shg fremantle geelong
Shp charleston savannah jacksonville hoi-an malacca penang naha montevideo malaga alicante valencia barcelona palermo bari faro funchal izmir tangier casablanca rabat tunis alexandria
Sht portland-me porto-alegre concepcion
Shn athens istanbul
Hdn jerusalem nazareth fes guanajuato san-miguel-de-allende cusco oaxaca cuenca zagreb braga montpellier aix-en-provence
Pht cape-town
Vlt sapporo
Pbn lima
Pls hualien
Mdg alice-springs
`;
const STYLE = {
  Argentina: 'colonial', Australia: 'verandah', Austria: 'domes', Bahrain: 'gulf', Belgium: 'gables', Bolivia: 'colonial', Brazil: 'colonial', Bulgaria: 'domes', Cambodia: 'wat', Canada: 'brickworks', Chile: 'colonial', China: 'pagodas', Colombia: 'colonial', 'Costa Rica': 'colonial', Croatia: 'domes', Czechia: 'domes', Denmark: 'gables', Ecuador: 'colonial', Egypt: 'mosque', Estonia: 'domes', Ethiopia: 'savanna', Finland: 'wood', France: 'haussmann', Germany: 'timber', Ghana: 'savanna', Greece: 'white', Guatemala: 'colonial', Hungary: 'domes', Iceland: 'wood', India: 'mughal', Indonesia: 'shophouse', Ireland: 'terraces', Israel: 'white', Italy: 'med', Jamaica: 'verandah', Japan: 'castlejp', Jordan: 'mosque', Kenya: 'savanna', Kuwait: 'gulf', Laos: 'wat', Latvia: 'domes', Lebanon: 'med', Lithuania: 'domes', Malaysia: 'shophouse', Mexico: 'colonial', Morocco: 'kasbah', Myanmar: 'wat', Nepal: 'stupa', Netherlands: 'gables', 'New Zealand': 'verandah', Nigeria: 'savanna', Norway: 'wood', Oman: 'mosque', Panama: 'colonial', Paraguay: 'colonial', Peru: 'colonial', Philippines: 'shophouse', Poland: 'gables', Portugal: 'med', 'Puerto Rico': 'colonial', Qatar: 'gulf', Romania: 'domes', Rwanda: 'savanna', 'Saudi Arabia': 'gulf', Serbia: 'domes', Singapore: 'shophouse', Slovakia: 'domes', Slovenia: 'domes', 'South Africa': 'savanna', 'South Korea': 'hanok', Spain: 'andalus', 'Sri Lanka': 'stupa', Sweden: 'wood', Switzerland: 'chalets', Taiwan: 'pagodas', Tanzania: 'savanna', Thailand: 'wat', Tunisia: 'white', Turkey: 'mosque', 'United Arab Emirates': 'gulf', 'United Kingdom': 'terraces', 'United States': 'mainstreet', Uruguay: 'colonial', Vietnam: 'pagodas',
};
const OWN = {
  downtown: 'melbourne brisbane perth sydney gold-coast toronto calgary edmonton winnipeg montreal vancouver frankfurt essen dortmund sao-paulo belo-horizonte campinas goiania curitiba recife fortaleza panama-city shenzhen guangzhou chongqing hong-kong tokyo osaka yokohama nagoya jakarta surabaya manila tel-aviv rotterdam johannesburg nairobi lagos monterrey atlanta austin baltimore bellevue boston charlotte chicago cincinnati cleveland columbus dallas denver detroit fort-lauderdale fort-worth hartford hoboken houston indianapolis jersey-city kansas-city long-beach los-angeles miami milwaukee minneapolis nashville new-york newark oakland orlando philadelphia pittsburgh plano portland san-antonio san-diego san-francisco san-jose seattle st-louis tampa tulsa omaha louisville leeds manchester jacksonville las-vegas arlington-va raleigh santiago bangalore noida gurugram colombo',
  mainstreet: 'ottawa regina kitchener', gables: 'hamburg bremen luebeck rostock kiel oldenburg muenster lille', domes: 'munich dresden berlin potsdam augsburg regensburg leipzig karlsruhe salzburg krakow warsaw nice geneva', wood: 'halifax st-johns charleston savannah new-orleans portland-me burlington bergen providence', haussmann: 'brussels buenos-aires madrid lausanne', med: 'marseille nice montpellier aix-en-provence annecy genoa bilbao valencia barcelona alicante beirut malaga san-sebastian valparaiso', timber: 'strasbourg rennes dijon york chester canterbury', brickworks: 'birmingham sheffield belfast albany buffalo rochester worcester toledo dayton syracuse durham greensboro winston-salem lubbock wichita des-moines sioux-falls fort-wayne grand-rapids memphis birmingham-al chattanooga st-paul spokane tacoma', castle: 'edinburgh glasgow bath cardiff exeter nottingham granada', duomo: 'florence milan perugia bologna turin verona padua rome', adobe: 'albuquerque santa-fe el-paso tucson phoenix tempe scottsdale mesa palm-springs henderson', white: 'faro tunis tangier casablanca rabat funchal cordoba-es', chalets: 'shimla manali shillong dehradun ooty srinagar innsbruck grenoble park-city bariloche queenstown wanaka',
  gopuram: 'chennai madurai coimbatore tiruchirappalli thrissur thiruvananthapuram mangaluru mysuru vijayawada visakhapatnam', shikhara: 'haridwar rishikesh varanasi ujjain prayagraj nashik kolhapur bhubaneswar guwahati gorakhpur patna jabalpur raipur ranchi siliguri dhanbad jamshedpur jammu indore nagpur vadodara rajkot', meru: 'ubud', oldcity: 'jerusalem nazareth haifa amman', haveli: 'jaipur jaisalmer jodhpur udaipur bikaner pushkar ajmer kota gwalior', stupa: 'bodh-gaya dharamshala darjeeling', mosque: 'jeddah sharjah manama muscat', verandah: 'kochi kozhikode alappuzha honolulu kingston sarasota gainesville-fl santa-cruz huntington-beach stellenbosch', shophouse: 'hoi-an ho-chi-minh-city malacca penang san-juan mumbai kolkata naha', colonial: 'santa-barbara goa puducherry',
};
// Some cities are known by one sight. The landmark, and anything special about it.
const SIGHT = { seattle: 'seattle', 'st-louis': 'st-louis', 'washington-dc': 'washington-dc', 'las-vegas': 'las-vegas', 'los-angeles': 'los-angeles', venice: 'venice', lisbon: 'lisbon', prague: 'prague', vienna: 'vienna', budapest: 'budapest', brussels: 'brussels', 'hong-kong': 'hong-kong', shanghai: 'shanghai', taipei: 'taipei', 'kuala-lumpur': 'kuala-lumpur', jaipur: 'jaipur', mumbai: 'mumbai', delhi: 'delhi', amritsar: 'amritsar', 'siem-reap': 'siem-reap', cologne: 'cologne', 'portland-me': 'lighthouse', alexandria: 'lighthouse', 'st-johns': 'lighthouse', albuquerque: 'balloons', bristol: 'balloons', pittsburgh: 'bridge', cincinnati: 'bridge', nashville: 'nashville', houston: 'houston', luxor: 'luxor', brasilia: 'brasilia', cancun: 'parasol', hurghada: 'parasol', 'playa-del-carmen': 'parasol', phuket: 'parasol', 'koh-samui': 'parasol', cusco: 'lima', hiroshima: 'kyoto', nara: 'kyoto', tulum: 'mexico-city', merida: 'mexico-city', kaohsiung: 'lighthouse' };
const of = new Map(); for (const l of SETTING.trim().split('\n')) { const [k, ...s] = l.split(' '); for (const c of s) if (!of.has(c)) of.set(c, k); }
const own = new Map(); for (const [k, l] of Object.entries(OWN)) for (const c of l.split(' ')) if (c && !own.has(c)) own.set(c, k);
export const known = (slug) => of.has(slug);
/** Everything a poster needs to know. A city nobody has placed yet gets a sensible guess from its country and how far north it is. */
export function placeOf(slug, country, lat = 40, seed = 0) {
  const k = of.get(slug) ?? (Math.abs(lat) < 24 ? ['Hrp', 'Frp', 'Cnp'] : Math.abs(lat) > 54 ? ['Hrf', 'Flf', 'Frt'] : ['Hrt', 'Frt', 'Cnt'])[seed % 3];
  return { far: k[0], water: k[1], near: k[2], street: own.get(slug) ?? STYLE[country] ?? 'med', sight: SIGHT[slug] };
}
