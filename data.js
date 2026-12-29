// Default trip content. Phone edits are stored on the phone and override this.
// d = date, t = [中文, English] title, b = [中文, English] details
const DEFAULTS = {
  days: [
    {d:'2027-01-16', t:['抵达哈尔滨','Arrive in Harbin'], b:['下午/晚上 抵达，入住哈尔滨（第1晚）','Afternoon/evening: arrive and check in (night 1)']},
    {d:'2027-01-17', t:['早市 · 冰雪大世界','Morning market · Ice and Snow World'], b:['07:00–09:00 哈尔滨早市\n13:00–20:00 冰雪大世界\n住哈尔滨（第2晚）','07:00–09:00 Harbin morning market\n13:00–20:00 Ice and Snow World\nStay in Harbin (night 2)']},
    {d:'2027-01-18', t:['亚布力 · 雪乡','Yabuli · China Snow Town'], b:['06:39–08:01 建议高铁 哈尔滨 → 亚布力西\n08:01 司机在亚布力西站接\n09:00–11:30 马拉爬犁 · 土匪窝\n11:30–14:30 午餐、前往雪乡\n15:00–21:00 雪乡 · 雪韵大街','06:39–08:01 Suggested train Harbin → Yabuli West\n08:01 Driver meets us at Yabuli West station\n09:00–11:30 Horse sleigh · Bandit Village\n11:30–14:30 Lunch and drive to Snow Town\n15:00–21:00 Snow Town · Xueyun Street']},
    {d:'2027-01-19', t:['镜泊湖 · 二道白河','Jingpo Lake · Erdaobaihe'], b:['07:00 出发\n11:30–13:00 镜泊湖\n13:00–18:00 前往二道白河\n19:00–20:30 恩都里夜游','07:00 Depart\n11:30–13:00 Jingpo Lake\n13:00–18:00 Drive to Erdaobaihe\n19:00–20:30 Enduli night tour']},
    {d:'2027-01-20', t:['滑雪 · 雪地摩托 · 温泉','Skiing · Snowmobile · Hot spring'], b:['08:00–09:00 租滑雪服\n09:00–12:00 滑雪\n13:30–15:30 雪地摩托穿越\n16:30–18:30 火山温泉\n住长白山','08:00–09:00 Rent ski clothing\n09:00–12:00 Skiing\n13:30–15:30 Snowmobile ride\n16:30–18:30 Volcanic hot spring\nStay at Changbai Mountain']},
    {d:'2027-01-21', t:['长白山北坡','Changbai Mountain north slope'], b:['08:00–13:00 北坡景区\n14:30–16:30 冰钓\n18:00–20:00 雪屋火锅\n住长白山','08:00–13:00 North slope scenic area\n14:30–16:30 Ice fishing\n18:00–20:00 Snow house hotpot\nStay at Changbai Mountain']},
    {d:'2027-01-22', t:['返回哈尔滨 · 雪博会','Back to Harbin · Snow Expo'], b:['07:30–11:05 建议高铁 长白山 → 哈尔滨西\n12:30–15:30 雪博会\n16:30–19:30 中央大街\n住哈尔滨（与1/16、1/17同一酒店）','07:30–11:05 Suggested train Changbaishan → Harbin West\n12:30–15:30 Snow Expo\n16:30–19:30 Central Street\nSame Harbin hotel as 1/16 and 1/17']},
    {d:'2027-01-23', t:['返程 ✈️','Fly home ✈️'], b:['早上航班（建议起飞前3小时出发去机场）','Morning flight (leave for the airport about 3 hours before)']}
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
    {t:['行程时间','Schedule times'], b:['行程中的时间为大概估计，请与司机和导游确认。','Times in the schedule are rough estimates. Confirm with the driver and guide.']},
    {t:['天气','Weather'], b:['1月气温常在 -20°C 左右或更低。分层穿衣，室内很暖。','January is often around -20°C or colder. Dress in layers; indoors is warm.']},
    {t:['手机保暖','Keep your phone warm'], b:['低温会让手机快速掉电或关机。放在贴身口袋，带充电宝。','Cold drains phones fast. Keep it in an inner pocket and carry a power bank.']},
    {t:['紧急电话','Emergency numbers'], b:['警察 110\n急救 120\n火警 119\n交通事故 122','Police 110\nAmbulance 120\nFire 119\nTraffic accident 122']},
    {t:['安全','Safety'], b:['冰面很滑。不要用舌头或湿手碰金属。','Ice is slippery. Never touch metal with your tongue or wet hands.']}
  ]
};
