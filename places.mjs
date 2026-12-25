export const sites=[
["moscow","莫斯科中山大学","苏联 · 莫斯科","1925 — 1930","在同一所学校里，黄埔一期学员、从法国转来的青年和来自国内的学生一起学习。点开屈武，还能看到他和蒋经国在北京的往事。",[7,9,10,36,37,38,39,41,47],[0,1,17,18,19,29,42,43],[
["同校求学","邓小平:从法国转来的学生 蒋经国:1925年入学的学生 张闻天:专题课学员 乌兰夫:专题课学员 屈武:赴苏留学生 左权:黄埔一期留学生 邓文仪:黄埔一期留学生 王明:学生公社主席 谷正鼎:学习小组成员 杨尚昆:留苏学生 林伯渠:留苏学员 廖承志:留苏学生"],
["来校人员","邵力子:驻校监察人员"]]],
["whampoa","黄埔军校","中国 · 广州","1924 — 1925","长洲岛上的军校开办时，校长、政治教官和第一期学生走进同一座校园。陈赓与宋希濂在珠江边读过同一张招生简章，26年后又在重庆相见。",[5,6,30,31,34],[6,7,10,11,12,14,17,29,30,33,43],[
["创办与教学","孙中山:军校总理 蒋介石:校长 廖仲恺:党代表 周恩来:政治部主任 叶剑英:教授部副主任 何应钦:总教官 李济深:教练部主任 王柏龄:教授部主任 戴季陶:首任政治部主任 聂荣臻:政治部秘书兼教官"],
["第一期学员","陈赓:一期学员 宋希濂:一期学员 徐向前:一期学员 左权:一期学员 蒋先云:一期学员 贺衷寒:一期学员 邓文仪:一期学员 关麟征:一期学员 王尔琢:一期学员 许继慎:一期学员"]]],
["montargis","蒙达尔纪","法国 · 杜吉公园","1920 年 7 月","新民学会的留法会员从工厂和学校赶来，在公园里讨论如何改造社会。这里选录六人，完整的十三人名单见会议记录。",[19],[20,21,44,45,46,47,49],[
["新民学会与会会员","蔡和森:新民学会会员 向警予:新民学会会员 蔡畅:留法女学生 李维汉:留法勤工俭学生 张昆弟:留法勤工俭学生 罗学瓒:留法勤工俭学生"]]],
["lyon","里昂中法大学","法国 · 里昂","1921 年 9 月","他们来到校门口争取入学机会。赵世炎负责交涉，陈毅向当地民众说明诉求。这里记录的是争取入学的学生，并非正式学籍名册。",[22,23],[22,23,44,48,49,50],[
["争取入学的学生","陈毅:先发队宣传负责人 赵世炎:先发队总代表 李立三:学生组织者 蔡和森:学生组织者 李维汉:学生组织者"]]],
["redhall","北京大学红楼","中国 · 北京沙滩","1918 — 1920","一楼的图书馆主任室和阅览室，二楼的校长与文科学长办公室，串起五个人在北大的工作。毛泽东在阅览室登记报刊和读者姓名。",[44],[34,35,4],[
["图书馆与校务","蔡元培:北京大学校长 李大钊:图书馆主任 毛泽东:图书馆助理员 陈独秀:文科学长 胡适:文科教授"]]],
["shanghai","上海中共一大会址","中国 · 望志路106号","1921 年 7 月","这座石库门是李汉俊和哥哥李书城的寓所。大会在这里开幕，最后转到嘉兴南湖。下列人物以出席上海会议为准。",[45],[36,37,38,39,40,41,51,52],[
["中方代表","李汉俊:上海代表 李达:上海代表 毛泽东:长沙代表 何叔衡:长沙代表 董必武:武汉代表 陈潭秋:武汉代表 王尽美:济南代表 邓恩铭:济南代表 张国焘:北京代表 刘仁静:北京代表 陈公博:广州代表 周佛海:旅日学生代表 包惠僧:陈独秀委派代表"],
["共产国际代表","马林:共产国际代表 尼科尔斯基:共产国际代表"]]]
].map(([id,title,where,era,intro,events,refs,sections])=>({id,title,where,era,intro,events,refs,sections:sections.map(([label,str])=>({label,entries:str.split(" ").map(t=>t.split(":"))}))}));
export const later={
邓小平:"后来主持改革开放，曾任中央军委主席。",蒋经国:"1937年归国，1978年在台湾就任总统。",张闻天:"曾在中共中央负总责，后任驻苏联大使。",乌兰夫:"主持内蒙古自治区早期工作，后任国家副主席。",屈武:"后来担任民革中央主席，参与两岸交流。",左权:"任八路军副参谋长，1942年在山西辽县突围时牺牲。",邓文仪:"回国后历任黄埔军校政治部副主任、代理主任。",王明:"毕业后留校任教，后来担任中共驻共产国际代表。",谷正鼎:"后来担任国民党中央组织部部长。",杨尚昆:"1988年当选中华人民共和国主席。",林伯渠:"曾主持陕甘宁边区政府工作，后任全国人大常委会副委员长。",廖承志:"长期从事侨务和对外交流，曾任国务院侨务办公室主任。",邵力子:"后来任甘肃、陕西省政府主席，曾任驻苏联大使。",
孙中山:"1924年底北上，次年3月在北京病逝。",蒋介石:"担任北伐军总司令，后任中华民国总统。",廖仲恺:"1925年8月在广州遇刺身亡。",周恩来:"1949年出任政务院总理，后任国务院总理。",叶剑英:"1955年获授元帅军衔，后任全国人大常委会委员长。",何应钦:"1945年在南京代表中国战区接受日军投降。",李济深:"1948年当选民革中央主席，后任中央人民政府副主席。",王柏龄:"参加北伐，曾任国民革命军第一军第一师师长。",戴季陶:"后来出任考试院院长，长期主持考试院工作。",聂荣臻:"1955年获授元帅军衔，长期领导国防科技工作。",
陈赓:"1950年在重庆探望宋希濂，后主持创办哈军工，获授大将军衔。",宋希濂:"1949年被俘，1959年获特赦，后任黄埔军校同学会副会长。",徐向前:"曾任红四方面军总指挥，1955年获授元帅军衔。",蒋先云:"参加北伐，1927年在河南临颍战斗中阵亡。",贺衷寒:"后来从事国民党军队政工工作，1950年在台湾出任交通部长。",关麟征:"参加长城抗战，后来担任陆军总司令。",王尔琢:"任红四军参谋长，1928年在江西崇义遇害。",许继慎:"曾任红一军军长，1931年在鄂豫皖苏区被错杀。",
蔡和森:"参与中共早期理论工作，主编《向导》，1931年在广州遇害。",向警予:"参与领导早期妇女运动，1928年在武汉遇害。",蔡畅:"回国后长期从事妇女工作，1949年当选全国妇联主席。",李维汉:"曾任中共中央统战部部长，参与筹备新政协。",张昆弟:"在北方从事工人运动，后来在洪湖地区牺牲。",罗学瓒:"回国后参与湖南农民运动，后来任中共浙江省委书记。",
陈毅:"回国后参加南昌起义部队，曾任上海市长、外交部长。",赵世炎:"参与领导上海工人武装起义，1927年在上海遇害。",李立三:"参与领导安源路矿工人罢工，后任中央人民政府劳动部部长。",
蔡元培:"后来主持创办中央研究院，并任首任院长。",李大钊:"参与创建中国共产党，1927年在北京遇害。",毛泽东:"1949年任中央人民政府主席，1954年当选国家主席。",陈独秀:"在中共一大上当选中央局书记，后来离开中共。",胡适:"曾任中国驻美大使，抗战胜利后出任北大校长。",
李汉俊:"后来离开中共，任湖北省教育厅厅长，1927年在武汉遇害。",李达:"曾任中共中央局宣传主任，后来担任武汉大学校长。",何叔衡:"参加中央苏区工作，1935年在福建长汀突围时牺牲。",董必武:"后来任国家副主席，曾代行国家主席职权。",陈潭秋:"后赴新疆工作，1943年在迪化遇害。",王尽美:"在山东等地组织工人运动，1925年在青岛病逝。",邓恩铭:"参与领导青岛工人运动，1931年在济南遇害。",张国焘:"曾领导鄂豫皖苏区工作，1938年转投国民党。",刘仁静:"后来从事翻译和编辑工作，曾任国务院参事。",陈公博:"后来在汪精卫政权任职，1946年被判死刑并执行。",周佛海:"后来在汪精卫政权任职，1948年病死狱中。",包惠僧:"后来离开中共，曾任国务院参事。",马林:"回到荷兰后投身反纳粹抵抗运动，1942年被捕遇害。",尼科尔斯基:"回苏后在远东地区工作，1938年被处决。"
};


export const faces={
 "邓小平": [
  "portraits/deng-1.jpg",
  "https://commons.wikimedia.org/wiki/File:Deng_Xiaoping_(cropped).jpg",
  "摄影者未详",
  "公有领域"
 ],
 "张闻天": [
  "portraits/fd71cc241111.jpg",
  "https://commons.wikimedia.org/wiki/File:Zhang_Wentian-2.jpg",
  "摄影者未详",
  "公有领域"
 ],
 "乌兰夫": [
  "portraits/5c7e60f1f4cc.jpg",
  "https://commons.wikimedia.org/wiki/File:Ulanhu1955.jpg",
  "摄影者未详",
  "公有领域"
 ],
 "杨尚昆": [
  "portraits/1d1deb4026ec.jpg",
  "https://commons.wikimedia.org/wiki/File:Yang_Shangkun_2.jpg",
  "摄影者未详",
  "公有领域"
 ],
 "林伯渠": [
  "portraits/82d907cd5c0e.jpg",
  "https://commons.wikimedia.org/wiki/File:Lin_Boqu2.jpg",
  "吴印咸，Wu Yinxian",
  "公有领域"
 ],
 "廖承志": [
  "portraits/daa372f563e2.jpg",
  "https://commons.wikimedia.org/wiki/File:Liao_Chengzhi.jpg",
  "摄影者未详",
  "公有领域"
 ],
 "周恩来": [
  "portraits/zhou-enlai-1924.jpg",
  "https://commons.wikimedia.org/wiki/File:ZhouEnlai3.jpg",
  "摄影者未详",
  "中国大陆公有领域（来源页标注）"
 ],
 "叶剑英": [
  "portraits/9c5874b3bf40.jpg",
  "https://commons.wikimedia.org/wiki/File:Ye_Jianying.jpg",
  "解放军画报 刘峰",
  "公有领域"
 ],
 "聂荣臻": [
  "portraits/ffe2c3c2a57c.jpg",
  "https://commons.wikimedia.org/wiki/File:Marshal_Nie_Rongzhen.jpg",
  "​《新华社》记者 郑景康",
  "公有领域"
 ],
 "徐向前": [
  "portraits/47ea998400ab.jpg",
  "https://commons.wikimedia.org/wiki/File:Xu_Xiangqian.jpg",
  "​《新华社》记者 齐观山",
  "公有领域"
 ],
 "陈毅": [
  "portraits/e66b747a9150.jpg",
  "https://commons.wikimedia.org/wiki/File:Chen_Yi(communist).jpg",
  "​《新华社》记者 齐观山",
  "公有领域"
 ],
 "毛泽东": [
  "portraits/mao-6.jpg",
  "https://commons.wikimedia.org/wiki/File:Mao_Zedong_(1920)_01.jpg",
  "摄影者未详",
  "公有领域"
 ],
 "董必武": [
  "portraits/3e8f68aea6b9.jpg",
  "https://commons.wikimedia.org/wiki/File:%E8%91%A3%E5%BF%85%E6%AD%A6%E4%B8%BB%E5%B8%AD.jpg",
  "摄影者未详",
  "公有领域"
 ],
 "蒋经国": [
  "encounter-chiang.jpg",
  "https://www.president.gov.tw/Page/85",
  "总统府 · 国史馆提供",
  "开放授权",
  "https://commons.wikimedia.org/wiki/File:蔣經國總統_1.jpg"
 ],
 "邓文仪": [
  "place-portraits/1.jpg",
  "https://commons.wikimedia.org/wiki/File:鄧文儀.jpg",
  "國民大會秘書處編",
  "公有领域"
 ],
 "孙中山": [
  "place-portraits/10.jpg",
  "https://commons.wikimedia.org/wiki/File:孙中山肖像.jpg",
  "上海波尔照相馆",
  "公有领域"
 ],
 "廖仲恺": [
  "place-portraits/11.jpg",
  "https://commons.wikimedia.org/wiki/File:廖仲恺.jpg",
  "摄影者未详",
  "公有领域"
 ],
 "屈武": [
  "place-portraits/2.jpg",
  "https://commons.wikimedia.org/wiki/File:Qu_Wu.jpg",
  "摄影者未详",
  "公有领域"
 ],
 "王尔琢": [
  "place-portraits/22.jpg",
  "https://commons.wikimedia.org/wiki/File:Wang-erzhuo.jpg",
  "摄影者未详",
  "公有领域"
 ],
 "蔡和森": [
  "place-portraits/25.jpg",
  "https://commons.wikimedia.org/wiki/File:蔡和森（戴眼镜）.jpg",
  "摄影者未详",
  "公有领域"
 ],
 "向警予": [
  "place-portraits/26.jpg",
  "https://commons.wikimedia.org/wiki/File:向警予.jpg",
  "The original uploader was Juansheng at Chinese Wikipedia.",
  "公有领域"
 ],
 "李维汉": [
  "place-portraits/27.org&utm_campaign=parser&utm_content=thumbnail_unscaled",
  "https://commons.wikimedia.org/wiki/File:Li_Weihan1.jpg",
  "摄影者未详",
  "公有领域"
 ],
 "谷正鼎": [
  "place-portraits/3.jpg",
  "https://commons.wikimedia.org/wiki/File:谷正鼎.jpg",
  "立法院立法委員名鑑指導委員會, 民42",
  "公有领域"
 ],
 "李立三": [
  "place-portraits/34.png",
  "https://commons.wikimedia.org/wiki/File:Lilisan.png",
  "已佚",
  "公有领域"
 ],
 "蔡元培": [
  "place-portraits/35.jpg",
  "https://commons.wikimedia.org/wiki/File:Cai_Yuanpei_(Cropped).jpg",
  "The Library of Congress",
  "公有领域"
 ],
 "李大钊": [
  "place-portraits/36.jpg",
  "https://commons.wikimedia.org/wiki/File:1930_Li_Dazhao_Chinese_comintern.jpg",
  "摄影者未详",
  "公有领域"
 ],
 "陈潭秋": [
  "place-portraits/41.png",
  "https://commons.wikimedia.org/wiki/File:陈潭秋.png",
  "摄影者未详",
  "公有领域"
 ],
 "何叔衡": [
  "place-portraits/42.jpg",
  "https://commons.wikimedia.org/wiki/File:HeShuHeng.jpg",
  "摄影者未详",
  "公有领域"
 ],
 "王尽美": [
  "place-portraits/43.jpg",
  "https://commons.wikimedia.org/wiki/File:王尽美.jpg",
  "摄影者未详",
  "公有领域"
 ],
 "邓恩铭": [
  "place-portraits/44.jpg",
  "https://commons.wikimedia.org/wiki/File:Deng_Enming.jpg",
  "摄影者未详",
  "公有领域"
 ],
 "张国焘": [
  "place-portraits/45.jpg",
  "https://commons.wikimedia.org/wiki/File:Zhang_Guotao3.jpg",
  "摄影者未详",
  "公有领域"
 ],
 "刘仁静": [
  "place-portraits/46.org&utm_campaign=parser&utm_content=thumbnail_unscaled",
  "https://commons.wikimedia.org/wiki/File:Liu_Renjing.jpg",
  "摄影者未详",
  "公有领域"
 ],
 "陈公博": [
  "place-portraits/47.png",
  "https://commons.wikimedia.org/wiki/File:Portrait_of_Chen_Gongbo_cropped.png",
  "摄影者未详",
  "公有领域"
 ],
 "周佛海": [
  "place-portraits/48.jpg",
  "https://commons.wikimedia.org/wiki/File:Zhou_Fohai.jpg",
  "Unknown; scanned by 天竺鼠 (talk) 14:07, 20 December 2010 (UTC)",
  "公有领域"
 ],
 "包惠僧": [
  "place-portraits/49.jpg",
  "https://commons.wikimedia.org/wiki/File:Bao_Huiseng.jpg",
  "摄影者未详",
  "公有领域"
 ],
 "尼科尔斯基": [
  "place-portraits/51.jpg",
  "https://commons.wikimedia.org/wiki/File:1920_Comintern_in_China_Nitkersky.jpg",
  "摄影者未详",
  "公有领域"
 ],
 "王明": [
  "place-portraits/6.png",
  "https://commons.wikimedia.org/wiki/File:陈绍禹标志像.png",
  "摄影者未详",
  "公有领域"
 ],
 "左权": [
  "place-portraits/60.jpg",
  "https://commons.wikimedia.org/wiki/File:Zuo_Quan.jpg",
  "Chinese Soviet Republic",
  "公有领域"
 ],
 "陈赓": [
  "place-portraits/61.jpg",
  "https://commons.wikimedia.org/wiki/File:Chengeng.jpg",
  "摄影者未详",
  "公有领域"
 ],
 "蔡畅": [
  "place-portraits/62.jpg",
  "https://commons.wikimedia.org/wiki/File:年轻时的蔡畅.jpg",
  "摄影者未详",
  "公有领域"
 ],
 "赵世炎": [
  "place-portraits/63.jpg",
  "https://commons.wikimedia.org/wiki/File:Zhao_Shiyan.jpg",
  "摄影者未详",
  "公有领域"
 ],
 "蒋介石": [
  "place-portraits/64.png",
  "https://www.president.gov.tw/Page/83",
  "总统府",
  "开放授权",
  "https://commons.wikimedia.org/wiki/File:蔣中正總統玉照_(9to12).png"
 ],
 "蒋先云": [
  "place-portraits/65.jpg",
  "https://commons.wikimedia.org/wiki/File:Jiang_Xianyun_(2).jpg",
  "摄影者未详",
  "公有领域"
 ],
 "何应钦": [
  "place-portraits/66.jpg",
  "https://commons.wikimedia.org/wiki/File:何應欽(擷取).jpg",
  "摄影者未详",
  "公有领域"
 ],
 "邵力子": [
  "place-portraits/67.jpg",
  "https://commons.wikimedia.org/wiki/File:Shao_Lizi.jpg",
  "Unknown; scanned by 天竺鼠 (talk) 09:22, 22 August 2009 (UTC)",
  "公有领域"
 ],
 "贺衷寒": [
  "place-portraits/70.jpg",
  "https://commons.wikimedia.org/wiki/File:He_Zhong_Han.jpg",
  "various authors；unknown；as shown",
  "公有领域"
 ],
 "戴季陶": [
  "place-portraits/71.jpg",
  "https://commons.wikimedia.org/wiki/File:戴季陶Tai_Chi-tao.jpg",
  "摄影者未详",
  "公有领域"
 ],
 "李济深": [
  "place-portraits/72.jpg",
  "https://commons.wikimedia.org/wiki/File:李济深将军.jpg",
  "摄影者未详",
  "公有领域"
 ],
 "关麟征": [
  "place-portraits/73.jpg",
  "https://commons.wikimedia.org/wiki/File:Guan_Linzheng2.jpg",
  "Unknown; scanned by 天竺鼠 and Sgsg (talk) 23:54, 30 March 2012 (UTC)",
  "公有领域"
 ],
 "陈独秀": [
  "place-portraits/80.jpg",
  "https://commons.wikimedia.org/wiki/File:Chen_Duxiu.jpg",
  "Unknown; scanned by 天竺鼠 (talk) 15:14, 3 January 2011 (UTC)",
  "公有领域"
 ],
 "胡适": [
  "place-portraits/81.jpg",
  "https://commons.wikimedia.org/wiki/File:Hu_Shih_1917.jpg",
  "摄影者未详",
  "公有领域"
 ],
 "李汉俊": [
  "place-portraits/82.jpg",
  "https://commons.wikimedia.org/wiki/File:Li_Hanjun.jpg",
  "摄影者未详",
  "公有领域"
 ],
 "李达": [
  "place-portraits/83.jpg",
  "https://commons.wikimedia.org/wiki/File:Lida_Philosopher.jpg",
  "摄影者未详",
  "公有领域"
 ],
 "马林": [
  "place-portraits/84.png",
  "https://commons.wikimedia.org/wiki/File:Henk_Sneevliet.png",
  "Henk Sneevliet",
  "公有领域"
 ],
 "宋希濂": [
  "place-portraits/85.jpg",
  "https://commons.wikimedia.org/wiki/File:宋希濂.jpg",
  "《中國當代名人傳》 作者: 傅潤華主編 出版社: 世界文化服務社 出版日期: 1948.06",
  "公有领域"
 ],
 "王柏龄": [
  "place-portraits/91.jpg",
  "https://commons.wikimedia.org/wiki/File:Wang_Bailing.jpg",
  "摄影者未详",
  "公有领域"
 ],
 "许继慎": [
  "place-portraits/92.jpg",
  "https://commons.wikimedia.org/wiki/File:Xujishen.jpg",
  "摄影者未详",
  "公有领域"
 ]
};
