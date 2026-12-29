// Default trip content. Phone edits are stored on the phone and override this.
// d = date, t = [中文, English] title, b = [中文, English] details
const DEFAULTS = {
  days: [
    {d:'2027-01-16', t:['抵达哈尔滨','Arrive in Harbin'], b:['入住哈尔滨（第1晚）','Check in at Harbin hotel (night 1)']},
    {d:'2027-01-17', t:['早市 · 冰雪大世界','Morning market · Ice and Snow World'], b:['哈尔滨早市\n冰雪大世界\n住哈尔滨（第2晚）','Harbin morning market\nIce and Snow World\nStay in Harbin (night 2)']},
    {d:'2027-01-18', t:['亚布力 · 雪乡','Yabuli · China Snow Town'], b:['建议高铁 06:39 哈尔滨 → 08:01 亚布力西\n司机在亚布力西站接\n马拉爬犁 · 土匪窝\n雪乡 · 雪韵大街','Suggested train 06:39 Harbin → 08:01 Yabuli West\nDriver meets us at Yabuli West station\nHorse sleigh · Bandit Village\nSnow Town · Xueyun Street']},
    {d:'2027-01-19', t:['镜泊湖 · 二道白河','Jingpo Lake · Erdaobaihe'], b:['出发镜泊湖\n前往二道白河\n恩都里夜游','Drive to Jingpo Lake\nContinue to Erdaobaihe\nEnduli night tour']},
    {d:'2027-01-20', t:['滑雪 · 雪地摩托 · 温泉','Skiing · Snowmobile · Hot spring'], b:['出发租滑雪服\n滑雪\n雪地摩托穿越\n火山温泉\n住长白山','Rent ski clothing\nSkiing\nSnowmobile ride\nVolcanic hot spring\nStay at Changbai Mountain']},
    {d:'2027-01-21', t:['长白山北坡','Changbai Mountain north slope'], b:['北坡景区\n冰钓\n雪屋火锅\n住长白山','North slope scenic area\nIce fishing\nSnow house hotpot\nStay at Changbai Mountain']},
    {d:'2027-01-22', t:['返回哈尔滨 · 雪博会','Back to Harbin · Snow Expo'], b:['建议高铁 07:30 长白山 → 11:05 哈尔滨西\n雪博会\n中央大街\n住哈尔滨（与1/16、1/17同一酒店）','Suggested train 07:30 Changbaishan → 11:05 Harbin West\nSnow Expo\nCentral Street\nSame Harbin hotel as 1/16 and 1/17']},
    {d:'2027-01-23', t:['返程 ✈️','Fly home ✈️'], b:['早上航班','Morning flight']}
  ],
  transport: [
    {t:['1/18 建议车次：8503','1/18 suggested train: 8503'], b:['哈尔滨 06:39 → 亚布力西 08:01（1小时22分）\n二等座约 ¥76\n司机在亚布力西站接','Harbin 06:39 → Yabuli West 08:01 (1h22)\n2nd class about ¥76\nDriver meets us at Yabuli West']},
    {t:['1/18 备选车次：7969','1/18 backup train: 7969'], b:['哈尔滨 07:58 → 亚布力西 09:08（1小时10分）\n二等座约 ¥76','Harbin 07:58 → Yabuli West 09:08 (1h10)\n2nd class about ¥76']},
    {t:['1/22 建议车次：551','1/22 suggested train: 551'], b:['长白山 07:30 → 哈尔滨西 11:05（3小时35分）\n二等座约 ¥221','Changbaishan 07:30 → Harbin West 11:05 (3h35)\n2nd class about ¥221']},
    {t:['订票提醒','Booking reminder'], b:['时刻为2026-12-30的班次，仅供参考。请在12306核对车次字母和时间。\n开车前约两周放票，请尽早购买。','Times are from the 30 Dec 2026 timetable. Check the train letter and time on 12306.\nTickets open about two weeks ahead; book early.']},
    {t:['司机','Driver'], b:['姓名 / 电话 / 车牌：（点编辑填写）','Name / phone / plate: (tap Edit to fill in)']},
    {t:['哈尔滨酒店（1/16、1/17、1/22）','Harbin hotel (1/16, 1/17, 1/22)'], b:['名称 / 地址：（点编辑填写）','Name / address: (tap Edit to fill in)']},
    {t:['长白山住宿（1/20、1/21）','Changbai Mountain stay (1/20, 1/21)'], b:['名称 / 地址：（点编辑填写）','Name / address: (tap Edit to fill in)']},
    {t:['1/23 航班','1/23 flight'], b:['航班号 / 时间：（点编辑填写）','Flight number / time: (tap Edit to fill in)']}
  ],
  packing: [
    ['护照与签证','Passport and visa'],['长款厚羽绒服','Long heavy down jacket'],['保暖内衣','Thermal underwear'],
    ['防水防滑雪地靴','Waterproof non-slip snow boots'],['厚羊毛袜','Thick wool socks'],['帽子、围巾、面罩','Hat, scarf, face cover'],
    ['防水手套','Waterproof gloves'],['暖宝宝','Heat packs'],['雪镜 / 墨镜','Ski goggles / sunglasses'],
    ['泳衣（温泉）','Swimsuit (hot spring)'],['润唇膏和保湿霜','Lip balm and moisturiser'],['充电宝','Power bank'],['常用药','Medicine']
  ].map(t => ({t, done:false})),
  tips: [
    {t:['天气','Weather'], b:['1月气温常在 -20°C 左右或更低。分层穿衣，室内很暖。','January is often around -20°C or colder. Dress in layers; indoors is warm.']},
    {t:['手机保暖','Keep your phone warm'], b:['低温会让手机快速掉电或关机。放在贴身口袋，带充电宝。','Cold drains phones fast. Keep it in an inner pocket and carry a power bank.']},
    {t:['紧急电话','Emergency numbers'], b:['警察 110\n急救 120\n火警 119\n交通事故 122','Police 110\nAmbulance 120\nFire 119\nTraffic accident 122']},
    {t:['安全','Safety'], b:['冰面很滑。不要用舌头或湿手碰金属。','Ice is slippery. Never touch metal with your tongue or wet hands.']}
  ]
};
